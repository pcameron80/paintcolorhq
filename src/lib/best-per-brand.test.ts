import { test } from "node:test";
import assert from "node:assert/strict";
import { pickBestPerBrand, missingBigThree, bigThreeRows, currentFirstRows } from "./best-per-brand";

const sorted = [
  { id: "a", brandSlug: "ppg", deltaE: 0.4 },
  { id: "b", brandSlug: "ppg", deltaE: 0.6 },
  { id: "c", brandSlug: "behr", deltaE: 0.9 },
  { id: "d", brandSlug: "sherwin-williams", deltaE: 1.2 },
  { id: "e", brandSlug: "behr", deltaE: 1.3 },
];

test("keeps the first (closest) entry per brand, in Delta E order", () => {
  assert.deepEqual(
    pickBestPerBrand(sorted).map((m) => m.id),
    ["a", "c", "d"],
  );
});

test("names the big-three brands with no entry", () => {
  assert.deepEqual(missingBigThree(pickBestPerBrand(sorted)), ["benjamin-moore"]);
  assert.deepEqual(missingBigThree([]), ["sherwin-williams", "benjamin-moore", "behr"]);
});

test("big-three rows come back in SW, BM, Behr order and skip missing brands", () => {
  const best = pickBestPerBrand(sorted);
  assert.deepEqual(
    bigThreeRows(best).map((m) => m.brandSlug),
    ["sherwin-williams", "behr"],
  );
});

test("a retired row steps aside for its brand's current color and is kept beside it", () => {
  const rows = [
    { id: "sw", brandSlug: "sherwin-williams", deltaE: 1 },
    { id: "behr-old", brandSlug: "behr", deltaE: 0.5, availability: "retired" },
  ];
  const current = [
    { id: "sw-other", brandSlug: "sherwin-williams", deltaE: 1 },
    { id: "behr-new", brandSlug: "behr", deltaE: 1.4 },
  ];
  const out = currentFirstRows<{ id: string; brandSlug: string; deltaE: number; availability?: string }>(rows, current);
  assert.deepEqual(out.map((r) => [r.lead.id, r.retired?.id ?? null]), [["sw", null], ["behr-new", "behr-old"]]);
});

test("a retired row keeps leading when no current color is known", () => {
  const rows = [{ id: "behr-old", brandSlug: "behr", deltaE: 0.5, availability: "discontinued" }];
  assert.deepEqual(currentFirstRows(rows, []), [{ lead: rows[0], retired: null }]);
});
