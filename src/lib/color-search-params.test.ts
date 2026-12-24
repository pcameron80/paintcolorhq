import { test } from "node:test";
import assert from "node:assert/strict";
import { HEX_QUERY_ERROR, parseColorSearchParams, parseLookupQuery } from "./color-search-params";
import { correctedQuery } from "./search-spelling";

const parse = (qs: string) => parseColorSearchParams(new URLSearchParams(qs));

test("a name, a number and a name with a brand parse", () => {
  const name = parse("q=Agreeable+Gray");
  assert.ok(name.ok);
  assert.equal(name.query, "Agreeable Gray");
  assert.equal(name.search.name, "agreeable gray");
  assert.equal(name.brand, null);
  assert.equal(name.limit, 10);

  const code = parse("q=SW+7029");
  assert.ok(code.ok);
  assert.deepEqual(code.search.codes, ["7029"]);
  assert.equal(code.search.brandSlug, "sherwin-williams");

  const both = parse("q=hale+navy+benjamin+moore");
  assert.ok(both.ok);
  assert.equal(both.search.brandSlug, "benjamin-moore");
  assert.equal(both.search.name, "hale navy");
});

test("limit is clamped to 1..25 and falls back to 10", () => {
  for (const [raw, want] of [["0", 1], ["-3", 1], ["7", 7], ["999", 25], ["abc", 10], ["", 10]] as const) {
    const r = parse(`q=white&limit=${raw}`);
    assert.ok(r.ok);
    assert.equal(r.limit, want, raw);
  }
});

test("missing, short and long queries are errors", () => {
  for (const qs of ["", "q=", "q=a", "q=+a+", `q=${"a".repeat(81)}`]) assert.equal(parse(qs).ok, false, qs);
});

test("an unknown or empty brand is an error that lists the slugs", () => {
  for (const qs of ["q=white&brand=glidden", "q=white&brand="]) {
    const r = parse(qs);
    assert.ok(!r.ok, qs);
    assert.match(r.error, /benjamin-moore/);
  }
  const ok = parse("q=white&brand=Behr");
  assert.ok(ok.ok);
  assert.equal(ok.brand, "behr");
});

test("an explicit hex or RGB points to color-match; a hex-shaped code is searched", () => {
  for (const q of ["%237F9B8E", "rgb(127,155,142)"]) {
    const r = parse(`q=${q}`);
    assert.ok(!r.ok, q);
    assert.equal(r.error, HEX_QUERY_ERROR);
  }
  const code = parse("q=DEFD39");
  assert.ok(code.ok);
  assert.ok(code.search.codes.includes("DEFD39"));
});

test("a brand with no color in it is an error", () => {
  const r = parse("q=sherwin+williams");
  assert.ok(!r.ok);
  assert.match(r.error, /no color name or number/);
});

test("correctedQuery fixes name words and keeps brand words and codes", () => {
  const words = { aegean: 3, teal: 9 };
  assert.equal(correctedQuery("agean teal", words), "aegean teal");
  assert.equal(correctedQuery("agean teal behr", words), "aegean teal behr");
  assert.equal(correctedQuery("teal", words), null);
  assert.equal(correctedQuery("SW 7029", words), null);
});

test("a one or two letter prefix typed apart is joined to its number", () => {
  for (const [q, code] of [
    ["Vista Paint C 1182", "C1182"],
    ["vista paint k 1040", "K1040"],
    ["C 1182", "C1182"],
    ["h 0001 hirshfields", "H0001"],
    ["kilz TB 01", "TB01"],
  ]) {
    const n = parseLookupQuery(q);
    assert.deepEqual(n.codes, [code], q);
    assert.equal(n.name, "", q);
  }
});

test("joining leaves names, brand prefixes and known prefixes alone", () => {
  assert.equal(parseLookupQuery("vitamin c").name, "vitamin c");
  assert.equal(parseLookupQuery("october mist 1495").name, "october mist");
  assert.deepEqual(parseLookupQuery("SW 7029").codes, ["7029"]);
  assert.deepEqual(parseLookupQuery("HC 154").codes, ["HC154"]);
  assert.equal(parseLookupQuery("bm 2136-40").brandSlug, "benjamin-moore");
});

test("a spaced prefix after a color name is joined and the name kept", () => {
  const n = parseLookupQuery("Vista Paint Olympic Circle K 1182");
  assert.deepEqual(n.codes, ["K1182"]);
  assert.equal(n.name, "olympic circle");
  assert.equal(n.brandSlug, "vista-paint");
  assert.deepEqual(parseLookupQuery("lilacs in spring no 1182").codes, ["1182"]);
});
