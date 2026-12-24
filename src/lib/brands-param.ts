import { NAV_BRANDS } from "@/lib/site-nav";

// The `brands` and `perBrand` parameters of /api/color-match: the closest few
// matches in several brands from one request.

export const DEFAULT_PER_BRAND = 3;
export const MAX_PER_BRAND = 5;

const NAME_BY_SLUG = new Map(NAV_BRANDS.map((b) => [b.slug, b.name]));

export type BrandsParam =
  | { ok: true; brands: { slug: string; name: string }[] }
  | { ok: false; error: string };

/** `all`, or comma-separated brand slugs. Keeps the caller's order, drops repeats. */
export function parseBrandsParam(raw: string): BrandsParam {
  const slugs = [...new Set(raw.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean))];
  if (slugs.length === 1 && slugs[0] === "all") {
    return { ok: true, brands: NAV_BRANDS.map(({ slug, name }) => ({ slug, name })) };
  }
  const valid = `Use all, or a comma-separated list of: ${[...NAME_BY_SLUG.keys()].join(", ")}`;
  if (slugs.length === 0) return { ok: false, error: `Empty brands parameter. ${valid}` };
  const unknown = slugs.filter((s) => !NAME_BY_SLUG.has(s));
  if (unknown.length > 0) {
    return { ok: false, error: `Unknown brand slug: ${unknown[0].slice(0, 40)}. ${valid}` };
  }
  return { ok: true, brands: slugs.map((slug) => ({ slug, name: NAME_BY_SLUG.get(slug)! })) };
}

/**
 * Reads `brands` from a request. null when it is absent. It cannot be combined
 * with `brand` (even an empty one) or with a batch of hexes.
 */
export function readBrands(params: URLSearchParams, isBatch: boolean): BrandsParam | null {
  const raw = params.get("brands");
  if (raw === null) return null;
  if (isBatch || params.has("brand")) {
    return { ok: false, error: "Use brands with a single hex and without the brand parameter." };
  }
  return parseBrandsParam(raw);
}

/** Matches per brand: 1 to 5, or 3 when missing or not a number. */
export function parsePerBrand(raw: string | null): number {
  const n = parseInt(raw ?? "", 10);
  return Number.isFinite(n) ? Math.min(Math.max(n, 1), MAX_PER_BRAND) : DEFAULT_PER_BRAND;
}
