import { test } from "node:test";
import assert from "node:assert/strict";
import { parseBrandsParam, parsePerBrand, readBrands } from "./brands-param";
import { NAV_BRANDS } from "./site-nav";
import { BRAND_COUNT } from "./site-facts";

test("brands=all returns every listed brand", () => {
  const r = parseBrandsParam("all");
  assert.ok(r.ok);
  assert.equal(r.brands.length, BRAND_COUNT);
  assert.deepEqual(r.brands.map((b) => b.slug), NAV_BRANDS.map((b) => b.slug));
});

test("a list keeps the caller's order, trims, lowercases and drops repeats", () => {
  const r = parseBrandsParam(" behr, Sherwin-Williams,behr,,");
  assert.ok(r.ok);
  assert.deepEqual(r.brands, [
    { slug: "behr", name: "Behr" },
    { slug: "sherwin-williams", name: "Sherwin-Williams" },
  ]);
});

test("unknown, empty and mixed-with-all values are errors that list the valid slugs", () => {
  for (const raw of ["glidden", "behr,glidden", "", " , ", "all,behr"]) {
    const r = parseBrandsParam(raw);
    assert.equal(r.ok, false, raw);
    if (!r.ok) assert.match(r.error, /benjamin-moore/);
  }
});

test("a long unknown slug is cut in the error", () => {
  const r = parseBrandsParam("x".repeat(5000));
  assert.ok(!r.ok && r.error.length < 400);
});

test("readBrands is null without brands, so every older request is untouched", () => {
  for (const q of ["hex=123456", "hex=123456&brand=behr", "hex=123456&perBrand=1", "hex=123456&limit=5"]) {
    assert.equal(readBrands(new URLSearchParams(q), false), null, q);
  }
});

test("brands is refused next to brand, even an empty one, and with a batch", () => {
  assert.equal(readBrands(new URLSearchParams("brands=all&brand=behr"), false)?.ok, false);
  assert.equal(readBrands(new URLSearchParams("brand=&brands=all"), false)?.ok, false);
  assert.equal(readBrands(new URLSearchParams("brands=all"), true)?.ok, false);
  assert.equal(readBrands(new URLSearchParams("brands=all"), false)?.ok, true);
});

test("perBrand defaults to 3 and stays between 1 and 5", () => {
  assert.equal(parsePerBrand(null), 3);
  assert.equal(parsePerBrand("abc"), 3);
  assert.equal(parsePerBrand("1"), 1);
  assert.equal(parsePerBrand("0"), 1);
  assert.equal(parsePerBrand("50"), 5);
});
