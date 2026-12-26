import { parseColorInput } from "@/lib/color-input";

// Dunn-Edwards is the one brand with six-hex-digit paint numbers: DE1925,
// DE5000-5999, DE6000-6399, DEA000-199, DEC700-799 and DEFD01-62 (checked in
// the colors table 2026-12-25). Other DE values are color values.
const DUNN_EDWARDS_NUMBER = /^de(1925|5\d{3}|6[0-3]\d{2}|a[01]\d{2}|c7\d{2}|fd[0-6]\d)$/i;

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
