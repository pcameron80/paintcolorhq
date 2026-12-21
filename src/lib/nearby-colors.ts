// Same-brand neighbors for a color page: the closest colors, and one step
// lighter and one step darker in the same hue.
//
// Everything is measured on the swatches' CIELAB values. A brand's own LRV has
// to agree before a color is called lighter or darker, so the names, the
// swatches and the LRVs on the page never contradict each other.

import { deltaE2000 } from "./color-utils";
import { usableLrv } from "./lrv-gap";

/** Supabase returns numerics as strings or numbers, so every value goes through Number(). */
export interface NearbySource {
  id: string;
  name: string;
  hex: string;
  lab_l: number | string | null;
  lab_a: number | string | null;
  lab_b_val: number | string | null;
  lrv: number | string | null;
}

export interface NearbyCandidate extends NearbySource {
  availability?: string | null;
}

/** A step has to be visible, and still read as the same color. L* units. */
export const STEP_MIN = 3;
export const STEP_MAX = 10;
const STEP_IDEAL = 4.5;
/** How far the hue and strength may drift, in CIEDE2000-like units. */
export const STEP_MAX_DRIFT = 2.5;

function lab(c: NearbySource) {
  if (c.lab_l == null || c.lab_a == null || c.lab_b_val == null) return null;
  const v = { L: Number(c.lab_l), a: Number(c.lab_a), b: Number(c.lab_b_val) };
  return Number.isFinite(v.L) && Number.isFinite(v.a) && Number.isFinite(v.b) ? v : null;
}

/** CIEDE2000's own chroma weight: the same a*b* step is harder to see in a strong color. */
export function chromaWeight(a: number, b: number): number {
  return 1 + 0.045 * Math.hypot(a, b);
}

/** The same paint listed again under another number is not a neighbor. */
function isSamePaint(a: NearbySource, b: NearbySource): boolean {
  return a.id === b.id || (a.hex.toLowerCase() === b.hex.toLowerCase() && a.name.toLowerCase() === b.name.toLowerCase());
}

/**
 * Half-widths of the CIELAB box the pool is read from. The narrow box holds
 * every step candidate. A color outside it is at least about this far away, so
 * six picks inside `NARROW_COMPLETE` are the true six; otherwise read the wide box.
 */
export const NARROW_BOX = { L: STEP_MAX, ab: 4 };
export const WIDE_BOX = { L: 25, ab: 12 };
const NARROW_COMPLETE = 3.5;

export function needsWiderPool(source: NearbySource, similar: readonly NearbySource[], limit = 6): boolean {
  if (similar.length < limit) return true;
  const from = lab(source);
  const last = lab(similar[similar.length - 1]);
  return !from || !last || deltaE2000(from, last) > NARROW_COMPLETE;
}

/** Columns and bounds for the pool query, or null when the color has no CIELAB. */
export function labBounds(source: NearbySource, box: { L: number; ab: number }) {
  const from = lab(source);
  if (!from) return null;
  const ab = box.ab * chromaWeight(from.a, from.b);
  return [
    ["lab_l", from.L - box.L, from.L + box.L],
    ["lab_a", from.a - ab, from.a + ab],
    ["lab_b_val", from.b - ab, from.b + ab],
  ] as const;
}

export function pickSimilar<T extends NearbyCandidate>(source: NearbySource, pool: readonly T[], limit = 6): T[] {
  const from = lab(source);
  if (!from) return [];
  const ranked = pool
    .flatMap((c) => {
      const to = lab(c);
      return to && !isSamePaint(source, c) ? [{ c, d: deltaE2000(from, to) }] : [];
    })
    .sort((x, y) => x.d - y.d || (x.c.id < y.c.id ? -1 : 1));
  const seen = new Set<string>();
  const out: T[] = [];
  for (const { c } of ranked) {
    const key = `${c.name}|${c.hex}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(c);
    if (out.length === limit) break;
  }
  return out;
}

function pickStep<T extends NearbyCandidate>(source: NearbySource, pool: readonly T[], direction: 1 | -1): T | null {
  const from = lab(source);
  const fromLrv = usableLrv(source.lrv);
  if (!from || fromLrv === null) return null;
  let best: { c: T; cost: number } | null = null;
  for (const c of pool) {
    // A step is a suggestion to buy, so retired colors are left out.
    if (c.availability && c.availability !== "current") continue;
    const to = lab(c);
    const lrv = usableLrv(c.lrv);
    if (!to || lrv === null || isSamePaint(source, c)) continue;
    const step = (to.L - from.L) * direction;
    if (step < STEP_MIN || step > STEP_MAX || (lrv - fromLrv) * direction <= 0) continue;
    const weight = chromaWeight((from.a + to.a) / 2, (from.b + to.b) / 2);
    const drift = Math.hypot(to.a - from.a, to.b - from.b) / weight;
    if (drift > STEP_MAX_DRIFT) continue;
    const cost = drift + 0.5 * Math.abs(step - STEP_IDEAL);
    if (!best || cost < best.cost || (cost === best.cost && c.id < best.c.id)) best = { c, cost };
  }
  return best?.c ?? null;
}

export function pickLighterDarker<T extends NearbyCandidate>(source: NearbySource, pool: readonly T[]): { lighter: T | null; darker: T | null } {
  return { lighter: pickStep(source, pool, 1), darker: pickStep(source, pool, -1) };
}
