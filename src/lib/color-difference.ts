// One plain sentence on how two colors differ: which is lighter, and which way
// the other one leans. The closeness label says how far apart two colors are;
// this says in what direction.
//
// Everything is read from the swatches' CIELAB values, so each clause is a
// statement about the digital colors, not the wall. a* runs green to red and
// b* runs blue to yellow. Only the larger of the two leans is named.
//
// Brand LRVs sometimes disagree with the brand's own swatch (lrv-gap.ts). The
// lightness clause is dropped when the LRVs point the other way, so the page
// never prints two contradictory lightness claims.

import { deltaE2000, type Lab } from "./color-utils";
import { lrvLightnessGap, usableLrv } from "./lrv-gap";

/** Below this, in CIEDE2000-like units, a difference is not worth naming. */
const MIN_STEP = 1;
const SLIGHT_MAX = 3;
const MUCH_LIGHTNESS_MIN = 20;
/** LRV points two colors can differ by and still be called about as light. */
const SAME_LRV_MAX = 2;
/** An a* or b* this close to zero is gray, not a hue to have "more" of. */
const NEUTRAL_MAX = 0.5;

export interface DifferenceInput {
  name: string;
  brandName: string;
  number?: string | null;
  lab: Lab;
  lrv: unknown;
}

/** The shortest names that tell the two apart. */
function pairNames(a: DifferenceInput, b: DifferenceInput): [string, string] {
  if (a.name.toLowerCase() !== b.name.toLowerCase()) return [a.name, b.name];
  if (a.brandName !== b.brandName) return [`${a.brandName} ${a.name}`, `${b.brandName} ${b.name}`];
  if (a.number && b.number && a.number !== b.number) return [`${a.name} ${a.number}`, `${b.name} ${b.number}`];
  return ["Color 1", "Color 2"];
}

function lightnessClause(dL: number): string | null {
  const size = Math.abs(dL);
  if (size < MIN_STEP) return null;
  const word = dL > 0 ? "lighter" : "darker";
  if (size < SLIGHT_MAX) return `slightly ${word}`;
  return size >= MUCH_LIGHTNESS_MIN ? `much ${word}` : word;
}

/** e.g. "slightly less yellow": how `a` leans next to `b`. */
function leanClause(a: Lab, b: Lab): string | null {
  // The same a*b* step is harder to see in a strong color than near gray.
  // This is CIEDE2000's own chroma weight.
  const chroma = (Math.hypot(a.a, a.b) + Math.hypot(b.a, b.b)) / 2;
  const weight = 1 + 0.045 * chroma;
  const da = (a.a - b.a) / weight;
  const db = (a.b - b.b) / weight;
  const onB = Math.abs(db) >= Math.abs(da);
  const step = onB ? db : da;
  const size = Math.abs(step);
  if (size < MIN_STEP) return null;
  const own = onB ? a.b : a.a;
  const [plus, minus] = onB ? ["yellow", "blue"] : ["red", "green"];
  // Name the hue the first color sits in, so "more" and "less" stay literally true.
  const word = step > 0 ? (own > NEUTRAL_MAX ? `more ${plus}` : `less ${minus}`) : own < -NEUTRAL_MAX ? `more ${minus}` : `less ${plus}`;
  return size < SLIGHT_MAX ? `slightly ${word}` : word;
}

/**
 * How `a` differs from `b`, e.g. "Agreeable Gray is much darker than
 * Alabaster." Returns null when there is nothing safe to say.
 */
export function differenceSentence(a: DifferenceInput, b: DifferenceInput): string | null {
  const values = [a.lab.L, a.lab.a, a.lab.b, b.lab.L, b.lab.a, b.lab.b];
  if (!values.every(Number.isFinite)) return null;
  const [nameA, nameB] = pairNames(a, b);
  const dL = a.lab.L - b.lab.L;
  const lrvA = usableLrv(a.lrv);
  const lrvB = usableLrv(b.lrv);
  const dLrv = lrvA !== null && lrvB !== null ? lrvA - lrvB : null;

  const lrvDisagrees = dLrv !== null && dLrv !== 0 && Math.sign(dLrv) !== Math.sign(dL);
  const lightness = lrvDisagrees ? null : lightnessClause(dL);
  // The LRV note under the verdict says one is lighter; do not call them even.
  const lrvNote = lrvLightnessGap(a, b, deltaE2000(a.lab, b.lab)) !== null;
  const sameLightness = Math.abs(dL) < MIN_STEP && !lrvNote && (dLrv === null || Math.abs(dLrv) <= SAME_LRV_MAX);
  const lean = leanClause(a.lab, b.lab);

  if (lightness && lean) return `${nameA} is ${lightness} and ${lean} than ${nameB}.`;
  if (lightness) return `${nameA} is ${lightness} than ${nameB}.`;
  if (lean) return `${nameA} is ${lean} than ${nameB}${sameLightness ? ", at about the same lightness" : ""}.`;
  return sameLightness ? "On screen, the two have no clear difference in lightness or hue." : null;
}
