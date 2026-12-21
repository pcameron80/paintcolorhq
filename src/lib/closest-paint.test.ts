import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPaintIndex, pickPalette, type PaintRow } from "./closest-paint";
import { deltaE2000, hexToRgb, rgbToLab } from "./color-utils";

const brands = [
  { id: "b1", name: "One", slug: "one" },
  { id: "b2", name: "Two", slug: "two" },
];
const lab = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  return rgbToLab(r, g, b);
};
const paint = (id: string, hex: string, brand = 0): PaintRow => {
  const { L, a, b } = lab(hex);
  return [id, id, id, hex, null, brand, L, a, b];
};
const index = (...paints: PaintRow[]) => buildPaintIndex({ brands, paints });
const ids = (picks: ({ id: string } | null)[]) => picks.map((p) => p?.id ?? null);

// Every eighth sRGB step, plus the vivid and gray targets Codex found the
// database search getting wrong on 2026-12-20.
const grid: PaintRow[] = [];
for (let r = 0; r < 256; r += 36) for (let g = 0; g < 256; g += 36) for (let b = 0; b < 256; b += 36)
  grid.push(paint(`p${grid.length}`, `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`));

test("matches a full ranking of the catalog, vivid colors and near blacks included", () => {
  const all = index(...grid);
  for (const hex of ["#a221ff", "#dc00ff", "#7b8889", "#07060f", "#f7fafb", "#0099ff", "#d6d0c4", "#000000", "#ffffff"]) {
    const target = lab(hex);
    const nearest = Math.min(...grid.map((p) => deltaE2000(target, { L: p[6], a: p[7], b: p[8] })));
    const [pick] = pickPalette(all, [hex]);
    assert.equal(deltaE2000(target, lab(pick!.hex)), nearest, hex);
  }
});

test("a brand filter only returns that brand, and an unknown brand returns nothing", () => {
  const all = index(paint("one", "#808080"), paint("two", "#909090", 1));
  assert.deepEqual(ids(pickPalette(all, ["#808080"], { brandId: "b2" })), ["two"]);
  assert.deepEqual(ids(pickPalette(all, ["#808080"], { brandId: "nope" })), [null]);
});

test("a palette never repeats a color, and the closer hex keeps the paint", () => {
  const all = index(paint("white", "#fafafa"), paint("cream", "#f0ead8"));
  assert.deepEqual(ids(pickPalette(all, ["#f4f2ec", "#fafafa"])), ["cream", "white"]);
  // The same hex in another brand is still the same swatch.
  assert.deepEqual(ids(pickPalette(index(paint("a", "#fafafa"), paint("b", "#FAFAFA", 1)), ["#fafafa", "#fafafa"])), ["a", null]);
});

test("a fallback never takes another hex's first choice", () => {
  const all = index(paint("80", "#808080"), paint("90", "#909090"), paint("a0", "#a0a0a0"));
  assert.deepEqual(ids(pickPalette(all, ["#808080", "#818181", "#929292"])), ["80", "a0", "90"]);
});

test("the page's own color is never offered back", () => {
  const all = index(paint("self", "#808080"), paint("other", "#8a8a8a"));
  assert.deepEqual(ids(pickPalette(all, ["#808080"], { avoid: ["#808080"] })), ["other"]);
});

test("ties go to the lower id", () => {
  assert.deepEqual(ids(pickPalette(index(paint("b", "#808080", 1), paint("a", "#808080")), ["#808080"])), ["a"]);
});
