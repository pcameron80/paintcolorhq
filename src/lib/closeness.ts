// Single closeness vocabulary for the whole site. CIEDE2000 Delta E maps to
// exactly three labels. Never print the raw number in user-facing copy.
//
//   < 2      Nearly identical
//   2 to < 5 Very similar
//   >= 5     Visible difference
//
// Every surface that recommends a substitute should also carry a short
// "digital match, confirm with a physical sample" caveat.

export const NEARLY_IDENTICAL_MAX = 2;
export const VERY_SIMILAR_MAX = 5;

/**
 * Delta E to 2 decimals without crossing a label boundary. Plain rounding
 * turned a true 1.996 into 2.00, which reads "Very similar" instead of
 * "Nearly identical" (and 4.996 into 5.00); 3,767 stored pairs sat at exactly
 * 2.00 (code review 2026-12-20). Values just under a boundary round down to
 * 1.99 / 4.99, so the stored or displayed number always gets the true label.
 */
export function roundDeltaE(deltaE: number): number {
  const rounded = Math.round(deltaE * 100) / 100;
  for (const edge of [NEARLY_IDENTICAL_MAX, VERY_SIMILAR_MAX]) {
    if (deltaE < edge && rounded >= edge) return edge - 0.01;
  }
  return rounded;
}

export type ClosenessLabel = "Nearly identical" | "Very similar" | "Visible difference";
/** The three labels, closest first, for copy that names them all. */
export const CLOSENESS_LABELS: readonly ClosenessLabel[] = ["Nearly identical", "Very similar", "Visible difference"];

export type ClosenessTier = "nearly-identical" | "very-similar" | "visible-difference";

export function closenessTier(deltaE: number): ClosenessTier {
  if (deltaE < NEARLY_IDENTICAL_MAX) return "nearly-identical";
  if (deltaE < VERY_SIMILAR_MAX) return "very-similar";
  return "visible-difference";
}

export function closenessLabel(deltaE: number): ClosenessLabel {
  const tier = closenessTier(deltaE);
  if (tier === "nearly-identical") return "Nearly identical";
  if (tier === "very-similar") return "Very similar";
  return "Visible difference";
}

/** Lowercase form for mid-sentence use, e.g. "These two are nearly identical". */
export function closenessLabelLower(deltaE: number): Lowercase<ClosenessLabel> {
  return closenessLabel(deltaE).toLowerCase() as Lowercase<ClosenessLabel>;
}

/**
 * The label for a paint matched to a photo. It names the photo, because the
 * reading can sit well off the real wall: a wall in Behr Shark Fin read as a
 * different gray, and every match to that gray was "Nearly identical"
 * (2026-12-24).
 */
export function photoClosenessLabel(deltaE: number): string {
  const label = closenessLabel(deltaE);
  return label === "Visible difference" ? `${label} from your photo` : `${label} to your photo`;
}
