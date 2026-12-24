import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyWhiteGain, gainForWhite, highlightLuminance, knownWhiteGain, KNOWN_WHITES, linearToSrgb,
  overshootsWhite, photoWarning, sameInPhoto, srgbToLinear, UNKNOWN_WHITE, whiteGainFromReference,
} from "./white-reference";
import { deltaE2000, hexToRgb, rgbToLab } from "./color-utils";

const flat = (hex: string, n = 49) => {
  const { r, g, b } = hexToRgb(hex);
  return Array.from({ length: n }, () => [r, g, b, 255]).flat();
};
/** `hex` as a camera would record it with these linear channel multipliers. */
const shoot = (hex: string, cast: [number, number, number]) => applyWhiteGain(hex, cast);
const lab = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  return rgbToLab(r, g, b);
};
const PAPER = KNOWN_WHITES[0];

test("sRGB and linear round-trip every 8-bit value", () => {
  for (let v = 0; v <= 255; v++) assert.equal(linearToSrgb(srgbToLinear(v)), v);
});

test("a neutral reference changes nothing", () => {
  const r = whiteGainFromReference("#e0e0e0");
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(applyWhiteGain("#8a7f70", r.gain), "#8a7f70");
});

test("a warm reference becomes neutral and pulls samples cooler", () => {
  const r = whiteGainFromReference("#f0e0c0");
  assert.ok(r.ok);
  if (!r.ok) return;
  const ref = applyWhiteGain("#f0e0c0", r.gain);
  const [rr, gg, bb] = [ref.slice(1, 3), ref.slice(3, 5), ref.slice(5, 7)].map((h) => parseInt(h, 16));
  assert.ok(Math.max(rr, gg, bb) - Math.min(rr, gg, bb) <= 1, `reference not neutral: ${ref}`);
  const sample = applyWhiteGain("#b0a090", r.gain);
  assert.ok(parseInt(sample.slice(5, 7), 16) > 0x90, "blue should rise");
  assert.ok(parseInt(sample.slice(1, 3), 16) < 0xb0, "red should fall");
});

test("accepts white trim under a warm bulb", () => {
  assert.equal(whiteGainFromReference("#ffc080").ok, true);
});

test("rejects dark, strongly colored and malformed references", () => {
  assert.deepEqual(whiteGainFromReference("#101010"), { ok: false, reason: "too-dark" });
  assert.deepEqual(whiteGainFromReference("#c03020"), { ok: false, reason: "too-colorful" });
  assert.deepEqual(whiteGainFromReference("nope"), { ok: false, reason: "invalid" });
});

test("a known white brings back a paint shot dim and warm", () => {
  const paint = "#c2cdc5"; // Rainwashed SW 6211
  const cast: [number, number, number] = [0.78, 0.7, 0.57];
  const seen = shoot(paint, cast);
  const paper = shoot(PAPER.hex!, cast);
  const known = gainForWhite(paper, PAPER, flat(paper));
  const tint = gainForWhite(paper, UNKNOWN_WHITE, flat(paper));
  assert.ok(known.ok && tint.ok);
  if (!known.ok || !tint.ok) return;
  const off = (hex: string) => deltaE2000(lab(hex), lab(paint));
  assert.ok(off(applyWhiteGain(seen, known.gain)) < 1);
  assert.ok(off(applyWhiteGain(seen, tint.gain)) > 5, "tint alone leaves it too dark");
});

test("a known white shot true changes nothing", () => {
  for (const w of KNOWN_WHITES) {
    const r = knownWhiteGain(w.hex!, w.hex!);
    if (!r.ok) { assert.equal(r.reason, "too-bright"); continue; }
    assert.equal(applyWhiteGain("#8a7f70", r.gain), "#8a7f70");
  }
});

test("a known white accepts a dim photo but not a near-black one", () => {
  assert.equal(knownWhiteGain("#757575", PAPER.hex!).ok, true);
  assert.deepEqual(knownWhiteGain("#5a5a5a", PAPER.hex!), { ok: false, reason: "too-dark" });
});

test("a known white refuses washed-out, part-clipped and uneven spots", () => {
  assert.deepEqual(knownWhiteGain("#fffef0", PAPER.hex!), { ok: false, reason: "too-bright" });
  const part = [...flat("#e0e0e0", 30), ...flat("#ffffff", 19)];
  assert.deepEqual(gainForWhite("#e0e0e0", PAPER, part), { ok: false, reason: "too-bright" });
  const edge = [...flat("#e0e0e0", 30), ...flat("#808080", 19)];
  assert.deepEqual(gainForWhite("#e0e0e0", PAPER, edge), { ok: false, reason: "uneven" });
  // Same green on both sides of the edge.
  const colored = [...flat("#8cd28c", 25), ...flat("#d2d2d2", 24)];
  assert.deepEqual(gainForWhite("#8cd28c", PAPER, colored), { ok: false, reason: "uneven" });
  // Paper against a pale wall in a dim photo.
  const dimEdge = [...flat("#9c917f", 28), ...flat("#83816c", 21)];
  assert.deepEqual(gainForWhite("#9c917f", PAPER, dimEdge), { ok: false, reason: "uneven" });
  // Grainy but clean paper in good light is fine.
  const grainy = [...flat("#d8d8d8", 30), ...flat("#c9c9c9", 19)];
  assert.equal(gainForWhite("#d8d8d8", PAPER, grainy).ok, true);
  // An unnamed white keeps working as before.
  assert.equal(gainForWhite("#ffc080", UNKNOWN_WHITE, flat("#ffc080")).ok, true);
});

test("overshootsWhite spots paint in brighter light than the white", () => {
  const r = knownWhiteGain("#909090", PAPER.hex!);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(overshootsWhite("#808080", r.gain), false);
  assert.equal(overshootsWhite("#c0c0c0", r.gain), true);
});

test("photoWarning puts the tapped spot ahead of a dim photo", () => {
  assert.equal(photoWarning(flat("#c2cdc5"), 0.8), null);
  assert.equal(photoWarning(flat("#c2cdc5"), 0.1), "dim");
  assert.equal(photoWarning(flat("#ffffff"), 0.1), "washed-out");
  assert.equal(photoWarning([...flat("#e0e0e0", 25), ...flat("#808080", 24)], 0.1), "uneven");
  // A textured wall: shaded bumps around the same paint.
  assert.equal(photoWarning([...flat("#7d7d7d", 30), ...flat("#606060", 19)], 0.8), "uneven");
  // Noise on a dark paint is not texture.
  assert.equal(photoWarning([...flat("#2a2a2a", 30), ...flat("#222222", 19)], 0.8), null);
});

test("highlightLuminance reads the bright end of a photo", () => {
  assert.ok(highlightLuminance([...flat("#202020", 80), ...flat("#f0f0f0", 20)]) > 0.8);
  assert.ok(highlightLuminance(flat("#404040", 100)) < 0.1);
});

test("sameInPhoto catches the paint tapped as the white", () => {
  assert.equal(sameInPhoto("#83816c", "#85806d"), true);
  assert.equal(sameInPhoto("#83816c", "#9c917f"), false);
  assert.equal(sameInPhoto("nope", "#9c917f"), false);
});
