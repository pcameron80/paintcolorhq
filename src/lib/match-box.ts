import { parseColorInput } from "@/lib/color-input";

// Dunn-Edwards numbers (DE6228, DEFD39, DEC700) are also six hex digits.
const DUNN_EDWARDS_NUMBER = /^de[a-f]{0,2}\d{2,4}$/i;

/**
 * The color value typed into the /match search box, or null when the text is a
 * name or a paint number. Stricter than parseColorInput, because short codes
 * and words are also valid hex: "968" is Benjamin Moore Dune White and
 * "facade" is a paint name. Those stay a search; "#968" is a color value.
 */
export function matchBoxHex(term: string): string | null {
  const s = term.trim();
  const explicit = s.startsWith("#") || /^rgba?\s*\(/i.test(s) || s.includes(",");
  const bareHex = /^[0-9a-f]{6}$/i.test(s) && /[0-9]/.test(s) && /[a-f]/i.test(s) && !DUNN_EDWARDS_NUMBER.test(s);
  return explicit || bareHex ? parseColorInput(s) : null;
}

export interface MatchRow {
  brandName: string;
  brandSlug: string;
  match: { id: string; name: string; colorNumber: string | null; hex: string; colorSlug: string; deltaE: number } | null;
}

/** Brands with a match, without the picked color's own brand. API order is kept. */
export function otherBrandMatches(rows: MatchRow[], ownBrandSlug: string | null) {
  return rows.filter(
    (r): r is MatchRow & { match: NonNullable<MatchRow["match"]> } => r.match !== null && r.brandSlug !== ownBrandSlug,
  );
}
