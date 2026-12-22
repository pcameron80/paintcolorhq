import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decideLrv, type LrvInput } from './published-lrv';

const d = (from: number | null, published: number | null | undefined, lstar: number | null, extra: Partial<LrvInput> = {}) =>
  decideLrv({ from, published, lstar, minDiff: 0.05, maxDelta: 15, ...extra });

test('writes the published value when it differs by less than the cap', () => {
  assert.deepEqual(d(14.9, 14, 45.2), { action: 'set', to: 14 }); // Midnight Garden DE5657
  assert.deepEqual(d(60, 74.9, 88), { action: 'set', to: 74.9 });
  assert.deepEqual(d(4.4, 5, 26), { action: 'set', to: 5 });
});

test('rounds the published value to one decimal', () => {
  assert.deepEqual(d(40, 41.26, 70), { action: 'set', to: 41.3 });
});

test('leaves values within --min-diff alone', () => {
  assert.deepEqual(d(32.7, 32.7, 64), { action: 'same' });
  assert.deepEqual(d(32.72, 32.7, 64), { action: 'same' });
  assert.deepEqual(d(32, 32.4, 64, { minDiff: 0.5 }), { action: 'same' });
});

test('skips a missing or zero published value', () => {
  for (const p of [undefined, null, 0, -1, Number.NaN]) {
    assert.deepEqual(d(40, p as number | null | undefined, 70), { action: 'skip', rule: 'no-published-value' });
  }
});

test('skips a gap at or above the cap (Wasabi DE5578 publishes 5)', () => {
  assert.deepEqual(d(42, 5, 71), { action: 'skip', rule: 'gap-over-max' });
  assert.deepEqual(d(30, 45, 80), { action: 'skip', rule: 'gap-over-max' });
  assert.deepEqual(d(30, 44.9, 80), { action: 'set', to: 44.9 });
});

test('skips a published value that is really L*', () => {
  // Vista R132 Tannic Tea: page shows 32.7, its L*; its LRV is about 7.
  assert.deepEqual(d(7.1, 32.7, 32.4), { action: 'skip', rule: 'published-is-lstar' });
  // The L* rule wins over the gap rule, so the report names the real cause.
  assert.deepEqual(d(40, 69.8, 70.3), { action: 'skip', rule: 'published-is-lstar' });
  // Near L* but within 2 of ours: a real LRV that happens to sit near L*.
  assert.deepEqual(d(95, 96.5, 97), { action: 'set', to: 96.5 });
  // More than 0.6 from L*: not the L* rule.
  assert.deepEqual(d(40, 47, 47.7), { action: 'set', to: 47 });
  // Exactly 0.6 from L* counts.
  assert.deepEqual(d(40, 47, 47.6), { action: 'skip', rule: 'published-is-lstar' });
});

test('a row with no LRV of its own takes the published value unless it is L*', () => {
  assert.deepEqual(d(null, 40, 70), { action: 'set', to: 40 });
  assert.deepEqual(d(null, 70, 70.2), { action: 'skip', rule: 'published-is-lstar' });
});
