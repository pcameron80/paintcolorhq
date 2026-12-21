import { test } from "node:test";
import assert from "node:assert/strict";
import { differenceSentence, type DifferenceInput } from "./color-difference";

// Stored rows, 2026-12-20. Supabase returns numerics as strings.
const SW = "Sherwin-Williams";
const BM = "Benjamin Moore";
const c = (name: string, brandName: string, L: number, a: number, b: number, lrv: unknown = null, number?: string): DifferenceInput => ({ name, brandName, number, lab: { L, a, b }, lrv });
const agreeable = c("Agreeable Gray", SW, 81.9, 0.33, 5.72, "60.1");
const accessible = c("Accessible Beige", SW, 80.66, 0.94, 8.75, "57.9");
const alabaster = c("Alabaster", SW, 92.68, -0.72, 5.21, "82.2");
const whiteDove = c("White Dove", BM, 93.9508, -1.2278, 4.4675, "83.2");
const swissCoffee = c("Swiss Coffee", BM, 93.28, -1.23, 5.56, "81.9");
const haleNavy = c("Hale Navy", BM, 32, -0.48, -7.57, "8.4");
const naval = c("Naval", SW, 25.15, -1.37, -10.96, "4.5");

test("names lightness and the larger lean", () => {
  assert.equal(differenceSentence(agreeable, accessible), "Agreeable Gray is slightly lighter and slightly less yellow than Accessible Beige.");
  assert.equal(differenceSentence(haleNavy, naval), "Hale Navy is lighter and slightly less blue than Naval.");
  assert.equal(differenceSentence(haleNavy, alabaster), "Hale Navy is much darker and more blue than Alabaster.");
});

test("reads the same way when the colors are swapped", () => {
  assert.equal(differenceSentence(accessible, agreeable), "Accessible Beige is slightly darker and slightly more yellow than Agreeable Gray.");
});

test("leaves out a lean too small to see", () => {
  assert.equal(differenceSentence(whiteDove, alabaster), "White Dove is slightly lighter than Alabaster.");
  assert.equal(differenceSentence(whiteDove, swissCoffee), "On screen, the two have no clear difference in lightness or hue.");
});

test("tells apart two colors that share a name", () => {
  const sw = { ...agreeable, name: "Gray", number: "1" };
  assert.match(differenceSentence(sw, { ...accessible, name: "Gray", brandName: BM })!, /^Sherwin-Williams Gray .* than Benjamin Moore Gray\.$/);
  assert.match(differenceSentence(sw, { ...accessible, name: "gray", number: "2" })!, /^Gray 1 .* than gray 2\.$/);
});

test("drops the lightness claim when the brands' LRVs point the other way", () => {
  const a = c("A", SW, 80, 0, 5, 50);
  const b = c("B", BM, 78, 0, 5, 60);
  assert.equal(differenceSentence(a, b), null);
  assert.equal(differenceSentence({ ...a, lab: { L: 80, a: 0, b: 12 } }, b), "A is more yellow than B.");
});

test("never calls colors equally light when their LRVs are apart", () => {
  const a = c("A", SW, 28.35, 0, 3, 5.6);
  const b = c("B", BM, 28.58, 0, 0, 9);
  assert.equal(differenceSentence(a, b), "A is slightly more yellow than B.");
  assert.equal(differenceSentence(a, { ...b, lrv: 5.8 }), "A is slightly more yellow than B, at about the same lightness.");
});

test("gray is less red than red, never more green", () => {
  const gray = c("Gray", SW, 53.585, -0.00001, 0.00001);
  const red = c("Red", BM, 53.24, 80.09, 67.2);
  assert.equal(differenceSentence(gray, red), "Gray is less red than Red, at about the same lightness.");
});

test("does not call colors equally light when the LRV note says one is lighter", () => {
  const a = c("A", SW, 28, 0, 2, 5.6);
  const b = c("B", BM, 28, 0, 0, 7.6);
  assert.equal(differenceSentence(a, b), "A is slightly more yellow than B.");
});

test("works before the LRVs load, and says nothing without Lab values", () => {
  assert.equal(differenceSentence({ ...whiteDove, lrv: undefined }, { ...alabaster, lrv: undefined }), "White Dove is slightly lighter than Alabaster.");
  assert.equal(differenceSentence({ ...whiteDove, lab: { L: NaN, a: 0, b: 0 } }, alabaster), null);
});
