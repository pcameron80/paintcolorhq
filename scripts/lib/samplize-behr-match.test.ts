import { test } from "node:test";
import assert from "node:assert/strict";
import { matchBehrProducts, parseTitle } from "./samplize-behr-match";

const color = (id: string, slug: string, name: string, num: string, alt: string[] | null = null) =>
  ({ id, slug, name, color_number: num, alternate_numbers: alt });

test("parseTitle takes the last code with a digit", () => {
  assert.deepEqual(parseTitle("Swiss Coffee (12)"), { name: "Swiss Coffee", code: "12" });
  assert.deepEqual(parseTitle("Whisper White (HDC-MD-08)"), { name: "Whisper White", code: "HDC-MD-08" });
  assert.equal(parseTitle("Gift Card").code, "");
});

test("exact code plus agreeing name matches, with the exact handle", () => {
  const r = matchBehrProducts(
    [{ handle: "swiss-coffee-12", title: "Swiss Coffee (12)", available: true }],
    [color("1", "swiss-coffee-12", "Swiss Coffee", "12", ["1812"])],
  );
  assert.deepEqual(r.matches, [{ id: "1", slug: "swiss-coffee-12", handle: "swiss-coffee-12" }]);
});

test("alternate number matches; name mismatch, unknown code and sold out do not", () => {
  const colors = [color("1", "swiss-coffee-12", "Swiss Coffee", "12", ["1812"]), color("2", "grounded-t27-01", "Grounded", "T27-01")];
  const r = matchBehrProducts([
    { handle: "a", title: "Swiss Coffee (1812)", available: true },
    { handle: "b", title: "Something Else (T27-01)", available: true },
    { handle: "c", title: "Nope (ZZ-999)", available: true },
    { handle: "d", title: "Grounded (T27-01)", available: false },
  ], colors);
  assert.deepEqual(r.matches.map((m) => m.handle), ["a"]);
  assert.equal(r.stats.nameMismatch, 1);
  assert.equal(r.stats.unmatched, 1);
  assert.equal(r.stats.soldOut, 1);
});

test("a shared code resolves by name; two products for one color are dropped", () => {
  const colors = [color("1", "a-1", "Alpha", "100"), color("2", "b-1", "Beta", "100")];
  const r1 = matchBehrProducts([{ handle: "beta", title: "Beta (100)", available: true }], colors);
  assert.deepEqual(r1.matches.map((m) => m.id), ["2"]);
  const r2 = matchBehrProducts([
    { handle: "x", title: "Alpha (100)", available: true },
    { handle: "y", title: "Alpha (100)", available: true },
  ], colors);
  assert.equal(r2.matches.length, 0);
  assert.equal(r2.stats.ambiguous, 2);
});
