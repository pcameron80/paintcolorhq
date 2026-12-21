// The closest paint to any hex: the rules behind palettes, harmonies and the
// inspiration pages. Ranked by CIEDE2000, the measure every match on the site uses.
//
// The database can only filter on ranges, so candidates are read from a CIELAB
// box around the target. A pick counts only when the box was wide enough that
// nothing outside it could be closer.

import { deltaE2000, hexToRgb, rgbToLab } from "./color-utils";
import { chromaWeight } from "./nearby-colors";

export interface PaintCandidate {
  id: string;
  lab_l: number | string | null;
  lab_a: number | string | null;
  lab_b_val: number | string | null;
}

export interface LabTarget {
  L: number;
  a: number;
  b: number;
}

/** CIEDE2000 distances tried in turn, until a box holds a paint that close. */
export const REACHES = [2, 5, 10, 18, 40];

/**
 * The blues have a rotation term that shrinks a step, more so over a long
 * distance: up to 2.1 times at 5 and 2.9 times at 12, measured across the sRGB cube.
 */
const BLUE_B = -5;
const blueMargin = (reach: number) => 2 + 0.08 * reach;

export function hexToLabTarget(hex: string): LabTarget {
  const { r, g, b } = hexToRgb(hex);
  const lab = rgbToLab(r, g, b);
  return { L: lab.L, a: lab.a, b: lab.b };
}

/** CIEDE2000's lightness weight: 1 at mid lightness, up to 1.75 near black and white. */
function lightnessWeight(L: number): number {
  const d = (L - 50) ** 2;
  return 1 + (0.015 * d) / Math.sqrt(20 + d);
}

/** How far L* can move in one direction before the lightness term alone passes `reach`. */
function lightnessSpan(L: number, reach: number, direction: 1 | -1): number {
  let span = reach;
  while (span < 100 && span / lightnessWeight(L + (direction * span) / 2) < reach) span += 0.25;
  return span;
}

/** Columns and bounds of a box that holds every paint within `reach` (CIEDE2000) of the target. */
export function closestBounds(target: LabTarget, reach: number) {
  // The chroma weight is taken halfway to the candidate, which can be the stronger color.
  const halfway = 1 - Math.min(0.0225 * reach, 0.6);
  const ab = ((reach * chromaWeight(target.a, target.b)) / halfway) * (target.b < BLUE_B ? blueMargin(reach) : 1);
  return [
    ["lab_l", target.L - lightnessSpan(target.L, reach, -1), target.L + lightnessSpan(target.L, reach, 1)],
    ["lab_a", target.a - ab, target.a + ab],
    ["lab_b_val", target.b - ab, target.b + ab],
  ] as const;
}

export function pickClosest<T extends PaintCandidate>(target: LabTarget, pool: readonly T[]): { paint: T; distance: number } | null {
  let best: { paint: T; distance: number } | null = null;
  for (const paint of pool) {
    if (paint.lab_l == null || paint.lab_a == null || paint.lab_b_val == null) continue;
    const distance = deltaE2000(target, { L: Number(paint.lab_l), a: Number(paint.lab_a), b: Number(paint.lab_b_val) });
    if (!Number.isFinite(distance)) continue;
    // The id breaks ties, so a page shows the same paint on every render.
    if (!best || distance < best.distance || (distance === best.distance && paint.id < best.paint.id)) best = { paint, distance };
  }
  return best;
}

/**
 * Finds the closest paint, asking `read` for each box. A box is sure to hold
 * the closest paint once its best is within the box's reach. When it is not,
 * one more read, sized from that paint's distance, settles it. Null when
 * nothing is within the last reach.
 */
export async function findClosest<T extends PaintCandidate>(
  target: LabTarget,
  read: (bounds: ReturnType<typeof closestBounds>) => Promise<T[]>,
): Promise<T | null> {
  for (const reach of REACHES) {
    const best = pickClosest(target, await read(closestBounds(target, reach)));
    if (!best) continue;
    if (best.distance <= reach) return best.paint;
    const wider = pickClosest(target, await read(closestBounds(target, best.distance)));
    // A read that stopped early must not replace a closer paint already found.
    return wider && wider.distance < best.distance ? wider.paint : best.paint;
  }
  return null;
}
