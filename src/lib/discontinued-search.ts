import { normalizeSearchQuery } from "@/lib/search-query";
import type { ColorWithBrand } from "@/lib/types";

/** /api/search returns at most this many rows, so a full page may be cut off. */
export const SEARCH_CAP = 50;

const isGone = (c: ColorWithBrand) => c.availability === "retired" || c.availability === "discontinued";

/**
 * Order for the retired and discontinued search. Someone searching here
 * expects retired colors, but an exact name still beats a partial one:
 * "repose gray" must lead with the current Repose Gray, not a retired color
 * whose name only contains it. Ties keep the search's own order, after the
 * brand being browsed. A query with a color number or hex keeps the search's
 * order as it is, because that already puts the exact code first.
 */
export function orderDiscontinuedResults(results: ColorWithBrand[], term: string, brandSlug?: string): ColorWithBrand[] {
  const { name, codes, hex } = normalizeSearchQuery(term);
  if (codes.length > 0 || hex) return results;
  // The name without its brand, so "sherwin williams repose gray" is exact too.
  const wanted = name || term.trim().toLowerCase();
  const rank = (c: ColorWithBrand) =>
    (c.name.toLowerCase() === wanted ? 0 : 4) + (isGone(c) ? 0 : 2) + (brandSlug && c.brand.slug !== brandSlug ? 1 : 0);
  return results
    .map((c, i) => ({ c, i, r: rank(c) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.c);
}

/** Status text for a result, or null when the search did not return one. */
export function discontinuedSearchStatus(c: ColorWithBrand): string | null {
  if (c.availability === "retired") return "Retired";
  if (c.availability === "discontinued") return "Discontinued";
  if (c.availability === "current") return "Still current";
  return null;
}
