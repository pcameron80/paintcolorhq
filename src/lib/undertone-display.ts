// The undertone label a page prints, checked against the color's own Lab
// values. Every surface that prints an undertone (lede, meta, FAQ, pin, hero,
// technical profile, JSON-LD, the related-reading card, the brand chart, the
// Pinterest seed, the paid API's undertoneDisplay field) goes through this, so
// they agree with each other.
//
// Order of the rules:
// 1. A sourced override (src/lib/undertone-overrides.ts) wins over every
//    generic rule below. It needs the color's "brand-slug/color-slug" key.
// 2. No stored label prints nothing.
// 3. C* 20 or more prints nothing: saturated colors have a color, not an
//    undertone.
// 4. D8, the greige band (docs/data-audit-2026-11.md): at C* 3 to 10 and hue
//    75 to 100 the page prints the temperature only, "Warm". The classifier
//    files the whole band as Warm (Golden), but published sources disagree
//    on the sub-tone of these greiges too often to print it.
//    The sage band does the same at hue 104 up to (not including) 112 and C* 10
//    or more (below the C* 20 cutoff): the classifier's golden sector ends at
//    112, and "Golden" reads wrong on a yellow-leaning sage (BM Burgess Green,
//    Guilford Green), which designers describe as warm. Unlike D8 it only
//    rewrites a stored "Warm (Golden)": before the relabel these rows are
//    stored Neutral or Cool (Green), and printing Warm on a color the Cool
//    filter lists would contradict the visitor's choice. The relabel files
//    them as Warm (Golden), which switches the rule on.
// 5. Labels the Lab values contradict print nothing. These caught about 5,100
//    pages that said "neutral undertone" for colors whose a*/b* plainly lean
//    one way (Benjamin Moore Shakespeare Tan: Neutral, but b* 24.7).
//
// Storage keeps the six labels in undertone-utils.ts. Filters and counts read
// the stored label; only printing goes through this guard. D8 says not to
// reduce this guard to rules 2 and 3 after the relabel.

import { overrideLabel } from "./undertone-overrides";

export interface UndertoneInput {
  undertone?: string | null;
  lab_a?: number | string | null;
  lab_b_val?: number | string | null;
}

/** D8 band edges, inclusive. */
export const D8_CHROMA_MIN = 3;
export const D8_CHROMA_MAX = 10;
export const D8_HUE_MIN = 75;
export const D8_HUE_MAX = 100;
/** Sage band: hue [104, 112), C* 10 or more. */
export const SAGE_CHROMA_MIN = 10;
export const SAGE_HUE_MIN = 104;
export const SAGE_HUE_MAX = 112;

// Chroma (C*) from the Lab a* and b* pair, or null when either is missing.
export function chroma(a: number | null, b: number | null): number | null {
  return a == null || b == null ? null : Math.sqrt(a * a + b * b);
}

/** Hue angle in degrees, 0 to 360, or null when either value is missing. */
export function hueAngle(a: number | null, b: number | null): number | null {
  return a == null || b == null ? null : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
}

const num = (v: number | string | null | undefined): number | null => {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/** The color's key for the override table, from its brand and color slugs. */
export function undertoneKey(brandSlug: string | null | undefined, colorSlug: string | null | undefined): string | null {
  return brandSlug && colorSlug ? `${brandSlug}/${colorSlug}` : null;
}

/** The undertone label to show, or null when it should not be shown. `key`
 *  is "brand-slug/color-slug"; pass it wherever it is known so sourced
 *  overrides apply. A color with no Lab values cannot contradict its label,
 *  so the label stands. */
export function displayUndertone(color: UndertoneInput, key?: string | null): string | null {
  const sourced = overrideLabel(key);
  if (sourced) return sourced;

  const label = color.undertone?.trim();
  if (!label) return null;
  const a = num(color.lab_a);
  const b = num(color.lab_b_val);
  const c = chroma(a, b);
  if (c != null && c >= 20) return null;

  const h = hueAngle(a, b);
  if (c != null && h != null && c >= D8_CHROMA_MIN && c <= D8_CHROMA_MAX && h >= D8_HUE_MIN && h <= D8_HUE_MAX) {
    return "Warm";
  }
  if (label === "Warm (Golden)" && c != null && h != null && c >= SAGE_CHROMA_MIN && h >= SAGE_HUE_MIN && h < SAGE_HUE_MAX) {
    return "Warm";
  }

  const kind = label.toLowerCase();
  if (kind.startsWith("neutral") && ((c != null && c >= 10) || (b != null && b >= 5))) return null;
  if (kind.startsWith("warm") && b != null && b < 0) return null;
  if (kind.startsWith("cool") && b != null && b > 5 && a != null && a >= 0) return null;
  return label;
}

/** displayUndertone() for a color row that carries its own slug and brand
 *  slug (ColorWithBrand and similar), so the override key is never left out. */
export function colorUndertone(color: UndertoneInput & { slug?: string | null; brand?: { slug?: string | null } | null }): string | null {
  return displayUndertone(color, undertoneKey(color.brand?.slug, color.slug));
}
