import { test } from "node:test";
import assert from "node:assert/strict";
import { labBounds, needsWiderPool, pickLighterDarker, pickSimilar, NARROW_BOX, WIDE_BOX, type NearbyCandidate } from "./nearby-colors";

const c = (id: string, L: number, a: number, b: number, lrv: number | null, extra: Partial<NearbyCandidate> = {}): NearbyCandidate => ({
  id, name: `Color ${id}`, hex: `#${id.padStart(6, "0")}`, lab_l: String(L), lab_a: String(a), lab_b_val: String(b), lrv, availability: "current", ...extra,
});
const source = c("1", 80, 0, 6, 57);

test("similar colors are ranked by closeness, whatever order the rows arrive in", () => {
  const near = c("2", 80.5, 0, 6, 58);
  const mid = c("3", 82, 0, 6, 60);
  const far = c("4", 86, 1, 8, 68);
  assert.deepEqual(pickSimilar(source, [far, mid, near], 2).map((x) => x.id), ["2", "3"]);
});

test("the same paint under a second number is not listed as similar", () => {
  const twin = c("2", 80, 0, 6, 57, { name: source.name, hex: source.hex });
  const neighbor = c("3", 81, 0, 6, 59);
  const neighborTwin = c("4", 81, 0, 6, 59, { name: neighbor.name, hex: neighbor.hex });
  assert.deepEqual(pickSimilar(source, [twin, neighbor, neighborTwin]).map((x) => x.id), ["3"]);
});

test("steps go the right way and keep the hue", () => {
  const lighter = c("2", 84.5, 0, 6, 65);
  const wrongHue = c("3", 84.5, 0, 14, 65);
  const darker = c("4", 75.5, 0, 6, 49);
  const got = pickLighterDarker(source, [wrongHue, darker, lighter]);
  assert.equal(got.lighter?.id, "2");
  assert.equal(got.darker?.id, "4");
});

test("too small, too large, retired or hue-shifted colors are not a step", () => {
  const pool = [c("2", 81, 0, 6, 59), c("3", 95, 0, 6, 88), c("4", 84.5, 0, 6, 65, { availability: "retired" }), c("5", 84.5, 6, 6, 65)];
  assert.deepEqual(pickLighterDarker(source, pool), { lighter: null, darker: null });
});

test("a color whose LRV disagrees with its swatch, or is missing, is never called lighter", () => {
  assert.equal(pickLighterDarker(source, [c("2", 84.5, 0, 6, 55), c("3", 84.5, 0, 6, null)]).lighter, null);
});

test("a sparse neighborhood asks for the wider pool", () => {
  const close = [2, 3, 4, 5, 6, 7].map((i) => c(String(i), 80 + i / 10, 0, 6, 57));
  assert.equal(needsWiderPool(source, close), false);
  assert.equal(needsWiderPool(source, close.slice(0, 3)), true);
  assert.equal(needsWiderPool(source, [...close.slice(0, 5), c("9", 87, 0, 6, 70)]), true);
});

test("a visibly different color is never called similar, even when nothing is closer", () => {
  assert.deepEqual(pickSimilar(source, [c("2", 60, 20, 6, 28)]), []);
});

test("a step that still reads as nearly identical is skipped", () => {
  const nearBlack = c("1", 10, 0, 0, 1.1);
  assert.equal(pickLighterDarker(nearBlack, [c("2", 13.1, 0, 0, 1.6)]).lighter, null);
  assert.equal(pickLighterDarker(nearBlack, [c("3", 15, 0, 0, 1.9)]).lighter?.id, "3");
});

test("no CIELAB, no query and no picks", () => {
  const blank = { ...source, lab_l: null };
  assert.equal(labBounds(blank, NARROW_BOX), null);
  assert.deepEqual(pickSimilar(blank, [c("2", 80, 0, 6, 57)]), []);
});

// The eight sources Codex found on 2026-12-20 were all blues: Commodore's list
// left out Bridgeport because the box was too narrow in b*.
test("a blue's box reaches qualifying colors much bluer than the source", () => {
  const commodore = c("1", 29.26, -0.33, -24.06, 5.9);
  const bridgeport = c("2", 29.46, 6.25, -39.51, 6);
  assert.deepEqual(pickSimilar(commodore, [bridgeport]).map((x) => x.id), ["2"]);
  const inBox = (box: typeof WIDE_BOX) =>
    labBounds(commodore, box)!.every(([column, low, high]) => Number(bridgeport[column]) >= low && Number(bridgeport[column]) <= high);
  assert.equal(inBox(WIDE_BOX), true);
  assert.equal(inBox({ ...WIDE_BOX, blueAb: WIDE_BOX.ab }), false);
});

test("blues read a wider narrow box too, other hues do not", () => {
  const width = (b: number) => { const [, , [, low, high]] = labBounds(c("1", 63.98, -2.2, b, 32.8), NARROW_BOX)!; return high - low; };
  assert.ok(Math.abs(width(-22.09) / width(22.09) - NARROW_BOX.blueAb / NARROW_BOX.ab) < 1e-9);
});
