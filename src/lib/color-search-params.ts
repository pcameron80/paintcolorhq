import { NAV_BRANDS } from "./site-nav";
import { normalizeSearchQuery, type NormalizedSearch } from "./search-query";

// The parameters of the public /api/color-search lookup.

export const DEFAULT_SEARCH_LIMIT = 10;
export const MAX_SEARCH_LIMIT = 25;
export const MIN_QUERY_LENGTH = 2;
export const MAX_QUERY_LENGTH = 80;

export const HEX_QUERY_ERROR =
  "q looks like a hex or RGB value, not a color name or number. Use /api/color-match?hex=AABBCC to find the closest paints.";

export type ColorSearchParams =
  | { ok: true; query: string; search: NormalizedSearch; brand: string | null; limit: number }
  | { ok: false; error: string };

/**
 * Joins a one or two letter prefix to its number: "Vista Paint C 1182" is
 * C-1182, a different paint from 1182, but the site parser reads the C as a name
 * and returns 1182. Longer prefixes ("HC 154") are joined by the parser itself.
 */
export function parseLookupQuery(query: string): NormalizedSearch {
  const n = normalizeSearchQuery(query);
  // The name's last word, so "Olympic Circle K 1182" is joined too. "No 1182" is
  // a number, not a prefix.
  const prefix = n.name.match(/(?:^|\s)([a-z]{1,2})$/)?.[1];
  if (!prefix || prefix === "no" || n.codes.length === 0) return n;
  const joined = query.replace(new RegExp(`(^|\\s)(${prefix})\\s+(?=\\d)`, "i"), "$1$2-");
  return joined === query ? n : normalizeSearchQuery(joined);
}

export function parseColorSearchParams(params: URLSearchParams): ColorSearchParams {
  const query = (params.get("q") ?? "").trim();
  if (query.length < MIN_QUERY_LENGTH || query.length > MAX_QUERY_LENGTH) {
    return {
      ok: false,
      error: `Missing or invalid q parameter. Send a color name or number of ${MIN_QUERY_LENGTH} to ${MAX_QUERY_LENGTH} characters, for example q=agreeable+gray or q=SW+7029.`,
    };
  }

  let brand: string | null = null;
  if (params.has("brand")) {
    brand = (params.get("brand") ?? "").trim().toLowerCase();
    if (!NAV_BRANDS.some((b) => b.slug === brand)) {
      return {
        ok: false,
        error: `Unknown brand slug: ${brand.slice(0, 40)}. Use one of: ${NAV_BRANDS.map((b) => b.slug).join(", ")}`,
      };
    }
  }

  const search = parseLookupQuery(query);
  if (!search.name && search.codes.length === 0) {
    return {
      ok: false,
      error: search.hex ? HEX_QUERY_ERROR : "q has no color name or number in it. Add one, for example q=SW+7029.",
    };
  }

  const n = parseInt(params.get("limit") ?? "", 10);
  const limit = Number.isFinite(n) ? Math.min(Math.max(n, 1), MAX_SEARCH_LIMIT) : DEFAULT_SEARCH_LIMIT;
  return { ok: true, query, search, brand, limit };
}
