import dotenv from "dotenv";
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { isColorIndexable } from "../src/lib/indexing";
import { coordinatingColorKeys } from "../src/lib/coordinating-colors";
import { MATCH_SHARD_SOURCE_COLORS } from "../src/lib/popular-colors";
dotenv.config({ path: ".env.local", quiet: true });
async function main() {
  const snapshot = JSON.parse(await readFile("src/generated/sitemap.json", "utf8"));
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  // Independent reverse-order pass validates the generated URL set against the
  // catalog, rather than comparing the generator with its own output.
  const expected = new Set<string>();
  // brandSlug/colorSlug -> availability, for the shard source colors check.
  const live = new Map<string, string | null>();
  let before: string | undefined;
  let total = 0;
  while (true) {
    let q = client.from("colors").select("id,slug,name,color_number,lrv,undertone,color_family,availability,brand:brand_id(slug)").order("id", { ascending: false }).limit(1000);
    if (before) q = q.lt("id", before);
    const { data, error } = await q;
    if (error) throw error;
    if (!data?.length) break;
    total += data.length;
    for (const c of data) {
      const brand = c.brand as unknown as { slug: string };
      if (brand && isColorIndexable(c)) {
        expected.add(`${brand.slug}/${c.slug}`);
        live.set(`${brand.slug}/${c.slug}`, c.availability ?? null);
      }
    }
    before = data[data.length - 1].id;
  }
  const urls = snapshot.colors.map((c: {brandSlug:string;colorSlug:string}) => `${c.brandSlug}/${c.colorSlug}`);
  const actual = new Set<string>(urls);
  const missing = [...expected].filter(x => !actual.has(x));
  const extra = [...actual].filter(x => !expected.has(x));
  const duplicates = urls.length - actual.size;
  // Every curated popular color must be a live, indexable, current color. A
  // dead slug is dropped silently by the brand page and the match sitemap
  // shard (three Behr entries were dead until 2026-10-24).
  const deadPopular = MATCH_SHARD_SOURCE_COLORS
    .map(({ brandSlug, colorSlug }) => `${brandSlug}/${colorSlug}`)
    .filter((key) => !live.has(key) || (live.get(key) ?? "current") !== "current");
  // A URL that next.config.ts redirects must never be listed: Google treats a
  // redirecting sitemap URL as an error. 547 were in a stale local snapshot in
  // 2026-12 (none live); this keeps it that way.
  const redirectSources = new Set(Object.keys(JSON.parse(await readFile("src/data/color-redirects.json", "utf8"))));
  const redirected = urls.filter((u: string) => redirectSources.has(u));
  console.log(JSON.stringify({ redirected: redirected.length }));
  if (redirected.length) throw new Error(`Sitemap lists ${redirected.length} redirected color URL(s), e.g. ${redirected.slice(0, 5).join(", ")}`);
  console.log(JSON.stringify({ catalogRows: total, eligible: expected.size, sitemap: actual.size, excluded: total - expected.size, duplicates, missing: missing.length, extra: extra.length, popular: MATCH_SHARD_SOURCE_COLORS.length, deadPopular }));
  if (deadPopular.length) throw new Error(`MATCH_SHARD_SOURCE_COLORS has ${deadPopular.length} slug(s) that are missing, not indexable or not current: ${deadPopular.join(", ")}`);
  // Same rule for the named coordinating sets: a dead partner silently drops
  // the whole section from its page.
  const deadCoordinating = coordinatingColorKeys().filter((key) => !live.has(key) || (live.get(key) ?? "current") !== "current");
  if (deadCoordinating.length) throw new Error(`COORDINATING_SETS names ${deadCoordinating.length} color(s) that are missing, not indexable or not current: ${deadCoordinating.join(", ")}`);
  if (duplicates || missing.length || extra.length) throw new Error("Sitemap/catalog mismatch");
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
