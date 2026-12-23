import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPaintIndex, type PaintRow } from "./closest-paint";
import { hexToRgb, labToHex, rgbToLab } from "./color-utils";
import { generatePairings, paintPairings, pickPaint } from "./room-pairings";

const brands = ["dutch-boy", "sherwin-williams", "farrow-ball"].map((slug) => ({ id: slug, name: slug, slug }));
const paint = (name: string, hex: string, brand: number): PaintRow => {
  const { r, g, b } = hexToRgb(hex);
  const lab = rgbToLab(r, g, b);
  return [name, name, name, hex, null, brand, lab.L, lab.a, lab.b];
};
const index = (...paints: PaintRow[]) => buildPaintIndex({ brands, paints });

test("the page's own brand wins when it is nearly identical, even if another is closer", () => {
  const i = index(paint("own", "#808182", 0), paint("other", "#808080", 1));
  assert.equal(pickPaint(i, ["#808080"], "dutch-boy", [])?.name, "own");
});

test("another brand is used only when it is nearly identical and the own brand is not", () => {
  const near = index(paint("own", "#8a8a8a", 0), paint("other", "#808080", 2));
  assert.equal(pickPaint(near, ["#808080"], "dutch-boy", [])?.name, "other");
  const nobody = index(paint("own", "#8a8a8a", 0), paint("other", "#898989", 2));
  assert.equal(pickPaint(nobody, ["#808080"], "dutch-boy", [])?.name, "own");
});

test("among other brands a major one is preferred", () => {
  const i = index(paint("own", "#ffffff", 0), paint("major", "#818180", 1), paint("minor", "#808080", 2));
  assert.equal(pickPaint(i, ["#808080"], "dutch-boy", [])?.name, "major");
});

test("a close shade in the own brand beats leaving the brand", () => {
  const i = index(paint("own", "#707070", 0), paint("other", "#808080", 1));
  assert.equal(pickPaint(i, ["#808080", "#707070"], "dutch-boy", [])?.name, "own");
});

test("other brands get to try the close shades too", () => {
  const i = index(paint("own", "#ffffff", 0), paint("far", "#8a8a8a", 1), paint("near", "#707070", 1));
  assert.equal(pickPaint(i, ["#808080", "#707070"], "dutch-boy", [])?.name, "near");
});

test("with nothing nearly identical, the own brand's best shade of any kind keeps the place", () => {
  const i = index(paint("own", "#777777", 0), paint("other", "#898989", 2));
  assert.equal(pickPaint(i, ["#a0a0a0", "#707070"], "dutch-boy", [])?.name, "own");
});

test("a visible difference in the own brand gives way to the closest paint anywhere", () => {
  const i = index(paint("own", "#ffffff", 0), paint("other", "#898989", 2));
  assert.equal(pickPaint(i, ["#808080"], "dutch-boy", [])?.name, "other");
});

test("darker and lighter are true on the site's own lightness scale, bright walls included", () => {
  const L = (hex: string) => {
    const { r, g, b } = hexToRgb(hex);
    return rgbToLab(r, g, b).L;
  };
  for (const hex of ["#ffed00", "#ffc923", "#1fa9c3", "#2a39b0", "#000000", "#ffffff", "#8b2526", "#95978a", "#d1cbc1", "#494d8b"]) {
    for (const { name, accent } of generatePairings(hex)) {
      for (const h of accent.hexes) {
        if (/darker/.test(accent.desc)) assert.ok(L(h) < L(hex) - 8, `${hex} ${name} ${h}`);
        if (/lighter/.test(accent.desc)) assert.ok(L(h) > L(hex) + 8, `${hex} ${name} ${h}`);
      }
    }
  }
});

test("a CIELAB round trip keeps the color", () => {
  for (const hex of ["#000000", "#ffffff", "#7a8076", "#123456", "#ffed00"]) {
    const { r, g, b } = hexToRgb(hex);
    const back = hexToRgb(labToHex(rgbToLab(r, g, b)));
    for (const k of ["r", "g", "b"] as const) assert.ok(Math.abs(back[k] - { r, g, b }[k]) <= 1, hex);
  }
});

test("every wall color gives four recipes with valid hexes and no em dash", () => {
  for (const hex of ["#000000", "#ffffff", "#808080", "#f6e2a5", "#2f3d4c", "#d1cbc1", "#8b2526", "#00ff00", "#fffffe"]) {
    const recipes = generatePairings(hex);
    assert.deepEqual(recipes.map((r) => r.name), ["Classic", "Bold Contrast", "Warm Neutral", "Cool Modern"]);
    for (const r of recipes) {
      for (const h of [r.trim.hex, ...r.accent.hexes]) assert.match(h, /^#[0-9a-f]{6}$/i, `${hex} ${r.name}`);
      assert.doesNotMatch([r.description, r.trim.desc, r.accent.desc].join(" "), /\u2014/);
    }
  }
});

test("a palette never repeats the wall or its own trim, and an unfillable one is left out", () => {
  const i = index(paint("wall", "#f1f2ec", 0), paint("a", "#eeeee9", 0), paint("b", "#5e717d", 0));
  for (const p of paintPairings(i, { hex: "#f1f2ec", brandId: "dutch-boy" })) {
    assert.equal(new Set(["wall", p.trim.name, p.accent.name]).size, 3);
  }
  assert.deepEqual(paintPairings(index(paint("wall", "#f1f2ec", 0)), { hex: "#f1f2ec", brandId: "dutch-boy" }), []);
});
