import { supabase } from "@/lib/supabase";
import { getAllBrands } from "@/lib/queries";
import { dropSnapshotNonCurrent } from "@/lib/availability-snapshot";

// Data for /tools/lrv-finder: current colors from the four brands whose LRVs
// we hold as manufacturer-published values, filtered by LRV
// range, brand and family.

export const LRV_FINDER_BRANDS = [
  { slug: "sherwin-williams", name: "Sherwin-Williams" },
  { slug: "benjamin-moore", name: "Benjamin Moore" },
  { slug: "behr", name: "Behr" },
  { slug: "dutch-boy", name: "Dutch Boy" },
] as const;

export const LRV_FINDER_LIMIT = 60;
// Over-fetch so rows that repeat a color already shown (same brand, name and
// hex under a second code) can be dropped and the page still fills 60 cards.
// Same-name rows with different hexes (Behr's several Ultra Pure Whites) are
// distinct catalog entries and stay.
const FETCH_LIMIT = LRV_FINDER_LIMIT + 40;

export interface LrvFilters {
  brand: string | null; // one of LRV_FINDER_BRANDS, or null for all four
  family: string | null; // color_families.slug
  min: number; // inclusive, 0-100
  max: number; // inclusive, 0-100
  sort: "high" | "low";
}

export interface LrvFinderColor {
  id: string;
  name: string;
  slug: string;
  hex: string;
  colorNumber: string | null;
  lrv: number;
  family: string | null;
  brandName: string;
  brandSlug: string;
}

export interface LrvFinderResult {
  colors: LrvFinderColor[];
  total: number;
}

function clampLrv(raw: string | undefined, fallback: number): number {
  if (raw == null || raw.trim() === "") return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(100, Math.max(0, n));
}

/** Read filters from the query string. Unknown or bad values fall back to defaults. */
export function parseLrvFilters(
  params: Record<string, string | undefined>,
  familySlugs: readonly string[],
): LrvFilters {
  const brand = LRV_FINDER_BRANDS.some((b) => b.slug === params.brand) ? params.brand! : null;
  const family = params.family && familySlugs.includes(params.family) ? params.family : null;
  let min = clampLrv(params.min, 0);
  let max = clampLrv(params.max, 100);
  if (min > max) [min, max] = [max, min];
  return {
    brand,
    family,
    min,
    max,
    sort: params.sort === "low" ? "low" : "high",
  };
}

interface Row {
  id: string;
  name: string;
  slug: string;
  hex: string;
  color_number: string | null;
  lrv: number | string;
  color_family: string | null;
  brand: { name: string; slug: string } | { name: string; slug: string }[] | null;
}

export async function findColorsByLrv(filters: LrvFilters): Promise<LrvFinderResult> {
  const brands = await getAllBrands();
  const wanted = filters.brand ? [filters.brand] : LRV_FINDER_BRANDS.map((b) => b.slug as string);
  const brandIds = brands.filter((b) => wanted.includes(b.slug)).map((b) => b.id);
  if (brandIds.length === 0) return { colors: [], total: 0 };

  let q = supabase
    .from("colors")
    .select("id, name, slug, hex, color_number, lrv, color_family, brand:brand_id (name, slug)", { count: "exact" })
    .in("brand_id", brandIds)
    .eq("availability", "current")
    .not("lrv", "is", null)
    .gte("lrv", filters.min)
    .lte("lrv", filters.max);
  if (filters.family) q = q.eq("color_family", filters.family);
  const { data, error, count } = await q
    .order("lrv", { ascending: filters.sort === "low" })
    .order("name")
    .order("id")
    .limit(FETCH_LIMIT);
  if (error) throw error;

  // Rows can come from the 24-hour fetch cache: drop colors retired since.
  const rows = (data ?? []) as unknown as Row[];
  const live = dropSnapshotNonCurrent(rows, (r) => r.id);
  const all = live.map((r): LrvFinderColor => {
    const brand = Array.isArray(r.brand) ? r.brand[0] : r.brand;
    return {
      id: r.id,
      name: r.name,
      slug: r.slug,
      hex: r.hex,
      colorNumber: r.color_number,
      lrv: Number(r.lrv),
      family: r.color_family,
      brandName: brand?.name ?? "",
      brandSlug: brand?.slug ?? "",
    };
  });

  // Same brand, same name, same hex: one card. The first row wins, which is
  // the highest (or lowest) LRV in the requested order.
  const seen = new Set<string>();
  const colors: LrvFinderColor[] = [];
  for (const c of all) {
    const key = `${c.brandSlug}|${c.name.trim().toLowerCase()}|${c.hex.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    colors.push(c);
    if (colors.length === LRV_FINDER_LIMIT) break;
  }

  return { colors, total: count == null ? colors.length : Math.max(count - (rows.length - live.length), colors.length) };
}
