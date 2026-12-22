/**
 * Per-row decision for apply-published-lrv.ts: write the brand's published
 * LRV, leave the row alone, or skip it under a named rule. Pure, so the skip
 * rules are unit-tested (published-lrv.test.ts).
 */

export type SkipRule = 'no-published-value' | 'published-is-lstar' | 'gap-over-max';

export type LrvDecision =
  | { action: 'set'; to: number }
  | { action: 'same' }
  | { action: 'skip'; rule: SkipRule };

/** A published LRV within this of the row's L* is the brand printing L* by mistake... */
export const LSTAR_TOLERANCE = 0.6;
/** ...when it also differs from ours by at least this much. */
export const LSTAR_MIN_GAP = 2;

export interface LrvInput {
  /** our stored LRV */
  from: number | null;
  /** the brand's published LRV */
  published: number | null | undefined;
  /** the row's CIELAB L* */
  lstar: number | null;
  /** changes smaller than this are not written */
  minDiff: number;
  /** changes this large or larger are skipped: a data error on one side, not a better value */
  maxDelta: number;
}

export function decideLrv({ from, published, lstar, minDiff, maxDelta }: LrvInput): LrvDecision {
  // Feeds encode a missing LRV as 0 (Sherwin-Williams 6995 Superwhite); no paint has a published LRV of 0.
  if (published == null || !Number.isFinite(published) || published <= 0) {
    return { action: 'skip', rule: 'no-published-value' };
  }
  const to = Math.round(published * 10) / 10;
  const delta = from === null ? null : Math.abs(from - to);
  if (delta !== null && delta < Math.max(minDiff, 1e-9)) return { action: 'same' };
  if (lstar !== null && Math.abs(to - lstar) <= LSTAR_TOLERANCE + 1e-9 && (delta === null || delta >= LSTAR_MIN_GAP)) {
    return { action: 'skip', rule: 'published-is-lstar' };
  }
  if (delta !== null && delta >= maxDelta) return { action: 'skip', rule: 'gap-over-max' };
  return { action: 'set', to };
}
