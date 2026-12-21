/**
 * Builds src/generated/paint-catalog.json: every current paint with its CIELAB
 * values, in the compact form src/lib/paint-catalog.ts reads. Palettes,
 * harmonies and the inspiration pages search it for the closest paint, so
 * those lookups never touch the database.
 * Runs before dev and build, beside build-search-words.ts.
 */
import dotenv from "dotenv";
import { mkdir, writeFile, rename } from "node:fs/promises";
import { resolve } from "node:path";
import type { PaintCatalogFile, PaintRow } from "../src/lib/closest-paint";

dotenv.config({ path: resolve(process.cwd(), ".env.local"), quiet: true });

const OUT = "src/generated/paint-catalog.json";

async function main() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) throw new Error("Supabase environment required to build the paint catalog");
  const { supabase } = await import("../src/lib/supabase");
  const { data: brands, error: brandError } = await supabase.from("brands").select("id, name, slug").order("slug");
  if (brandError) throw brandError;
  const brandIndex = new Map((brands ?? []).map((b, i) => [b.id as string, i]));

  const paints: PaintRow[] = [];
  let after: string | undefined;
  while (true) {
    let query = supabase
      .from("colors")
      .select("id, name, slug, hex, color_number, brand_id, lab_l, lab_a, lab_b_val")
      .eq("availability", "current")
      .order("id", { ascending: true })
      .limit(1000);
    if (after) query = query.gt("id", after);
    const { data, error } = await query;
    if (error) throw error;
    if (!data?.length) break;
    for (const c of data) {
      const brand = brandIndex.get(c.brand_id);
      const lab = [c.lab_l, c.lab_a, c.lab_b_val].map((v) => (v === null ? NaN : Number(v)));
      if (brand === undefined) throw new Error(`Color ${c.id} has no brand`);
      if (!lab.every(Number.isFinite)) throw new Error(`Color ${c.id} has no CIELAB values`);
      // The search's early stop relies on this range.
      if (lab[0] < 0 || lab[0] > 100) throw new Error(`Color ${c.id} has L* ${lab[0]}`);
      paints.push([c.id, c.name, c.slug, c.hex, c.color_number, brand, lab[0], lab[1], lab[2]]);
    }
    const next = data[data.length - 1].id as string;
    if (next === after) throw new Error("Color pagination did not advance");
    after = next;
  }

  const { count, error: countError } = await supabase.from("colors").select("id", { count: "exact", head: true }).eq("availability", "current");
  if (countError) throw countError;
  if (paints.length < 1000 || paints.length !== count) throw new Error(`Refusing a paint catalog with ${paints.length} paints; the table holds ${count}`);

  const file: PaintCatalogFile = { brands: (brands ?? []).map((b) => ({ id: b.id, name: b.name, slug: b.slug })), paints };
  await mkdir("src/generated", { recursive: true });
  await writeFile(`${OUT}.tmp`, JSON.stringify(file));
  await rename(`${OUT}.tmp`, OUT);
  console.log(`paint-catalog.json: ${paints.length} current paints, ${brands?.length} brands`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
