/**
 * sync-samplize-behr.ts
 *
 * Behr counterpart of sync-samplize-feed.ts. The CJ feed that script reads has no
 * Behr products, so this one reads Samplize's own Shopify catalog instead:
 *   https://samplize.com/collections/behr/products.json?limit=250&page=N
 * (public, read-only). The pulled list is cached in scripts/data with the date.
 *
 * For every Behr product it parses the color code from the title's parentheses
 * ("Swiss Coffee (12)" -> 12) and matches it to our Behr colors by color_number or
 * alternate_numbers. A match counts only when the code hits exactly one of our
 * colors AND the name agrees (normalized). Anything else is unmatched or
 * ambiguous and gets no link. Behr handles do not follow the `<slug>-12x12`
 * default, so the exact handle is always stored in samplize_handle.
 *
 * Writes only Behr rows, only samplize_available/samplize_handle, only for
 * matched colors. Every apply writes a backup of the Behr rows' prior values
 * first, then re-reads and reconciles against the plan.
 *
 * Auth: SUPABASE_SERVICE_ROLE_KEY from .env.local, loaded in-process (never
 * printed). From a worktree, point PCHQ_ENV_FILE at the main checkout's file.
 *
 * Usage:
 *   tsx scripts/sync-samplize-behr.ts --dry-run          # pull, cache, match, report
 *   tsx scripts/sync-samplize-behr.ts --from-cache FILE  # reuse a cached pull
 *   tsx scripts/sync-samplize-behr.ts --apply            # backup, write, reconcile
 */
import * as dotenv from "dotenv";
import * as fs from "fs";
import * as path from "path";
import { createClient } from "@supabase/supabase-js";
import { matchBehrProducts, type BehrProduct, type BehrColor } from "./lib/samplize-behr-match";

dotenv.config({ path: process.env.PCHQ_ENV_FILE || path.resolve(__dirname, "../.env.local") });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { global: { fetch: (url, init) => fetch(url, { ...init, cache: "no-store" }) } },
);

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const cacheArg = args.includes("--from-cache") ? args[args.indexOf("--from-cache") + 1] : null;
const today = new Date().toISOString().slice(0, 10);
const DATA_DIR = path.resolve(__dirname, "data");

async function pullCatalog(): Promise<BehrProduct[]> {
  const out: BehrProduct[] = [];
  for (let page = 1; page < 100; page++) {
    const res = await fetch(`https://samplize.com/collections/behr/products.json?limit=250&page=${page}`, {
      headers: { "User-Agent": "paintcolorhq-catalog-sync" },
    });
    if (!res.ok) throw new Error(`Samplize page ${page}: HTTP ${res.status}`);
    const { products } = (await res.json()) as { products: Array<{ handle: string; title: string; vendor: string; variants: Array<{ available: boolean }> }> };
    if (!products.length) break;
    for (const p of products) {
      out.push({ handle: p.handle, title: p.title, vendor: p.vendor, available: p.variants.some((v) => v.available) });
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  return out;
}

async function fetchBehrColors(): Promise<{ brandId: string; colors: Array<BehrColor & { samplize_available: boolean | null; samplize_handle: string | null }> }> {
  const { data: brand, error } = await supabase.from("brands").select("id").eq("slug", "behr").single();
  if (error || !brand) throw error ?? new Error("behr brand missing");
  const colors: Array<BehrColor & { samplize_available: boolean | null; samplize_handle: string | null }> = [];
  for (let from = 0; ; from += 1000) {
    const { data, error: e } = await supabase
      .from("colors").select("id, slug, name, color_number, alternate_numbers, samplize_available, samplize_handle")
      .eq("brand_id", brand.id).order("id", { ascending: true }).range(from, from + 999);
    if (e) throw e;
    if (!data?.length) break;
    colors.push(...(data as typeof colors));
    if (data.length < 1000) break;
  }
  return { brandId: brand.id as string, colors };
}

async function main() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("SUPABASE_SERVICE_ROLE_KEY not loaded (set PCHQ_ENV_FILE)");
  let catalog: BehrProduct[];
  if (cacheArg) {
    catalog = JSON.parse(fs.readFileSync(cacheArg, "utf8")).products;
    console.log(`Catalog from cache ${cacheArg}: ${catalog.length} products`);
  } else {
    catalog = await pullCatalog();
    const file = path.join(DATA_DIR, `samplize-behr-products-${today}.json`);
    fs.writeFileSync(file, JSON.stringify({ source: "https://samplize.com/collections/behr/products.json", pulled: today, products: catalog }, null, 1) + "\n");
    console.log(`Catalog pulled: ${catalog.length} products, cached to ${path.relative(process.cwd(), file)}`);
  }

  const { brandId, colors } = await fetchBehrColors();
  const result = matchBehrProducts(catalog, colors);
  const s = result.stats;
  console.log(`\nOur Behr colors: ${colors.length}`);
  console.log(`Samplize Behr products: ${s.products} (no parsable code ${s.noCode}, sold out ${s.soldOut})`);
  console.log(`  matched (one color, name agrees): ${s.matched}`);
  console.log(`  unmatched (code not in our data): ${s.unmatched}`);
  console.log(`  ambiguous (code hits >1 color, or >1 product per color): ${s.ambiguous}`);
  console.log(`  name mismatch on a single code hit: ${s.nameMismatch}`);
  if (result.examples.length) console.log("  examples of rejects:", result.examples.slice(0, 8).join(" | "));

  const planFile = path.join(DATA_DIR, `samplize-behr-plan-${today}.json`);
  fs.writeFileSync(planFile, JSON.stringify({ brandId, matches: result.matches }, null, 1) + "\n");
  console.log(`Plan: ${result.matches.length} rows -> ${path.relative(process.cwd(), planFile)}`);
  if (!apply) { console.log("\n(dry run, no DB writes)"); return; }

  // Backup every Behr row's prior values, then write matched rows only.
  // Timestamped and created exclusively, so a second apply never overwrites the
  // first run's pre-sync state.
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFile = path.join(DATA_DIR, `samplize-behr-backup-${stamp}.json`);
  fs.writeFileSync(backupFile, JSON.stringify(colors.map((c) => ({ id: c.id, samplize_available: c.samplize_available, samplize_handle: c.samplize_handle })), null, 0) + "\n", { flag: "wx" });
  console.log(`Backup of ${colors.length} Behr rows -> ${path.relative(process.cwd(), backupFile)}`);

  let written = 0;
  for (const m of result.matches) {
    const { data, error } = await supabase.from("colors")
      .update({ samplize_available: true, samplize_handle: m.handle })
      .eq("id", m.id).eq("brand_id", brandId)
      .select("id");
    if (error) throw error;
    if (data?.length !== 1) throw new Error(`update of ${m.slug} touched ${data?.length ?? 0} rows`);
    written++;
  }
  console.log(`Written: ${written}`);

  // Reconcile: re-read and compare against the plan.
  const after = (await fetchBehrColors()).colors;
  const planned = new Map(result.matches.map((m) => [m.id, m.handle]));
  let ok = 0, wrong = 0, unexpected = 0;
  for (const c of after) {
    const h = planned.get(c.id);
    if (h) { if (c.samplize_available === true && c.samplize_handle === h) ok++; else wrong++; }
    else if (c.samplize_available !== null || c.samplize_handle !== null) unexpected++;
  }
  const missing = planned.size - ok - wrong;
  console.log(`Reconcile: ${ok} of ${planned.size} match the plan, ${wrong} differ, ${missing} missing on reread, ${unexpected} unplanned Behr rows flagged`);
  if (ok !== planned.size || unexpected) process.exit(2);
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
