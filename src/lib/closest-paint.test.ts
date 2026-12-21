import { test } from "node:test";
import assert from "node:assert/strict";
import { closestBounds, findClosest, hexToLabTarget, pickClosest, REACHES, type LabTarget } from "./closest-paint";
import { deltaE2000 } from "./color-utils";

const paint = (id: string, L: number, a: number, b: number) => ({ id, lab_l: L, lab_a: a, lab_b_val: b });
type Paint = ReturnType<typeof paint>;
const inside = (pool: Paint[], bounds: ReturnType<typeof closestBounds>) =>
  pool.filter((p) => bounds.every(([column, low, high]) => p[column] >= low && p[column] <= high));

test("ranks by CIEDE2000, not by RGB or list order", () => {
  const target = { L: 80, a: 0, b: 5 };
  assert.equal(pickClosest(target, [paint("far", 74, 0, 5), paint("near", 79, 0, 5)])?.paint.id, "near");
});

test("ties go to the lower id, and rows without CIELAB are skipped", () => {
  const target = { L: 50, a: 0, b: 0 };
  assert.equal(pickClosest(target, [paint("b", 51, 0, 0), paint("a", 51, 0, 0)])?.paint.id, "a");
  assert.equal(pickClosest(target, [{ id: "x", lab_l: null, lab_a: 0, lab_b_val: 0 }]), null);
  assert.equal(pickClosest(target, [{ id: "s", lab_l: "50.5", lab_a: "0", lab_b_val: "0" }])?.paint.id, "s");
});

test("every paint within the reach is inside the box, across the whole gamut", () => {
  let checked = 0;
  for (const hex of ["#07060f", "#f7fafb", "#d6d0c4", "#2b4c6f", "#0000ff", "#0099ff", "#006699", "#1d1829", "#87b5b0", "#c4a87c", "#ff0000", "#00ff00"]) {
    const target: LabTarget = hexToLabTarget(hex);
    for (const reach of [1.5, 5, 12]) {
      const box = closestBounds(target, reach);
      for (let dL = -24; dL <= 24; dL += 3)
        for (let da = -60; da <= 60; da += 4)
          for (let db = -60; db <= 60; db += 4) {
            const p = paint("p", target.L + dL, target.a + da, target.b + db);
            if (p.lab_l < 0 || p.lab_l > 100) continue;
            if (deltaE2000(target, { L: p.lab_l, a: p.lab_a, b: p.lab_b_val }) > reach) continue;
            checked++;
            assert.equal(inside([p], box).length, 1, `${hex} reach ${reach}: ${dL}, ${da}, ${db}`);
          }
    }
  }
  assert.ok(checked > 500);
});

test("a first find that may not be the closest triggers one wider read", async () => {
  // The corner paint sits inside the first box, the closer one just outside it.
  const target = { L: 50, a: 0, b: 0 };
  const corner = paint("corner", 51.8, 1.4, 1.9);
  const closer = paint("closer", 52.4, 0, 0);
  let reads = 0;
  const found = await findClosest(target, async (bounds) => { reads++; return inside([corner, closer], bounds); });
  assert.equal(found?.id, "closer");
  assert.equal(reads, 2);
});

test("a wider read that comes back short keeps the closer paint already found", async () => {
  const near = paint("near", 51.4, 1.4, 1.4);
  let reads = 0;
  const found = await findClosest({ L: 50, a: 0, b: 0 }, async () => (reads++ === 0 ? [near] : [paint("far", 60, 0, 0)]));
  assert.equal(found?.id, "near");
});

test("keeps widening, then gives up with null", async () => {
  let reads = 0;
  assert.equal(await findClosest({ L: 50, a: 0, b: 0 }, async () => { reads++; return [] as Paint[]; }), null);
  assert.equal(reads, REACHES.length);
});
