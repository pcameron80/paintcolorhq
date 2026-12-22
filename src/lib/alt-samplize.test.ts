import { test } from "node:test";
import assert from "node:assert/strict";
import { altSamplizeCandidates, altSamplizeLinks, wantsAltSamplize, type AltMatchInput } from "./alt-samplize";

const m = (id: string, brand: string, deltaE: number): AltMatchInput => ({
  deltaE,
  color: { id, name: `Color ${id}`, slug: `color-${id}`, hex: "#ccc", brand: { slug: brand, name: brand } },
});
const stocked = (...ids: string[]) => new Map(ids.map((id) => [id, { available: true, handle: null }]));

test("only brands Samplize does not sell get alternates", () => {
  assert.equal(wantsAltSamplize("valspar"), true);
  assert.equal(wantsAltSamplize("ppg"), true);
  for (const b of ["sherwin-williams", "benjamin-moore", "farrow-ball", "behr"]) assert.equal(wantsAltSamplize(b), false);
});

test("candidates: Samplize brands under 5, best first; Visible difference and other brands never", () => {
  const c = altSamplizeCandidates([m("a", "sherwin-williams", 3.2), m("b", "ppg", 0.5), m("c", "behr", 5), m("d", "benjamin-moore", 1.1), m("e", "behr", 4.99)]);
  assert.deepEqual(c.map((x) => x.color.id), ["d", "a", "e"]);
});

test("links: at most two, one per brand, closest stocked per brand", () => {
  const c = altSamplizeCandidates([m("a", "sherwin-williams", 1), m("b", "sherwin-williams", 1.5), m("c", "benjamin-moore", 2), m("d", "behr", 3)]);
  const links = altSamplizeLinks(c, stocked("b", "c", "d"), "lizard-green-1234");
  assert.deepEqual(links.map((l) => l.id), ["b", "c"]);
  assert.deepEqual(links.map((l) => l.closeness), ["Nearly identical", "Very similar"]);
});

test("unstocked or unchecked candidates give no link", () => {
  const c = altSamplizeCandidates([m("a", "sherwin-williams", 1)]);
  assert.equal(altSamplizeLinks(c, new Map([["a", { available: null, handle: null }]]), "x").length, 0);
  assert.equal(altSamplizeLinks(c, new Map(), "x").length, 0);
});

test("sid is alt-<colorSlug>, and the exact handle is used", () => {
  const prefix = process.env.NEXT_PUBLIC_SAMPLIZE_AFFILIATE_PREFIX;
  const [l] = altSamplizeLinks(altSamplizeCandidates([m("a", "behr", 1)]), new Map([["a", { available: true, handle: "swiss-coffee-12" }]]), "lizard-green-1234");
  const target = prefix ? decodeURIComponent(l.url) : l.url;
  assert.ok(target.includes("samplize.com/products/swiss-coffee-12"));
  if (prefix) assert.match(l.url, /&sid=alt-lizard-green-1234$/);
});
