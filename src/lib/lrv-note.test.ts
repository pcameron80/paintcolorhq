import { test } from "node:test";
import assert from "node:assert/strict";
import { LRV_NOTE, LRV_PROPERTY_NAME, lrvSchemaProperty } from "./lrv-note";
import { generateMetaDescription } from "./color-description";
import { colorMatchesDescription, legacyMatchesArmDescription } from "./title-test";
import { buildPinDescription } from "./color-page-copy";

function color(over: Record<string, unknown> = {}) {
  return {
    name: "Agreeable Gray",
    color_number: "7029",
    hex: "#D1CBC1",
    lrv: 60.1,
    undertone: "Neutral",
    color_family: "gray",
    brand: { name: "Sherwin-Williams", slug: "sherwin-williams" },
    ...over,
  } as never;
}

function match(name: string, brand: string, de: number) {
  return {
    id: name,
    delta_e_score: de,
    match_color: { name, slug: name.toLowerCase().replace(/\s+/g, "-"), hex: "#cccccc", brand: { name: brand, slug: brand.toLowerCase().replace(/\s+/g, "-") } },
  } as never;
}

test("the Product schema names the LRV as an estimate and keeps the value", () => {
  const p = lrvSchemaProperty(60.123);
  assert.equal(p["@type"], "PropertyValue");
  assert.equal(p.name, "Estimated LRV");
  assert.equal(LRV_PROPERTY_NAME, "Estimated LRV");
  assert.equal(p.value, "60.1");
  assert.equal(p.description, LRV_NOTE);
  assert.match(LRV_NOTE, /^Estimated light reflectance value\./);
  assert.match(LRV_NOTE, /manufacturer's published LRV/);
  assert.doesNotMatch(LRV_NOTE, /\u2014/);
});

test("every color meta description labels LRV as est. and never states a bare LRV", () => {
  const bare = /(^|[^.] )LRV \d/;
  const metas = [
    generateMetaDescription(color(), [match("Wish", "Benjamin Moore", 3)]),
    generateMetaDescription(color(), [], { legacy: true }),
    colorMatchesDescription(color(), [match("Wish", "Benjamin Moore", 3)])!,
    legacyMatchesArmDescription("Agreeable Gray", 60, [match("Wish", "Benjamin Moore", 3)])!,
  ];
  for (const m of metas) {
    assert.match(m, /est\. LRV 60/, m);
    assert.doesNotMatch(m, bare, m);
    assert.ok(m.length <= 160, `${m.length}: ${m}`);
  }
});

test("long names stay within 160 characters and keep the lead", () => {
  const long = color({ name: "Afternoon Tea Service In The Garden", color_number: "DEW-1234-LONG", brand: { name: "Dunn-Edwards", slug: "dunn-edwards" } });
  const d = colorMatchesDescription(long, [match("Very Long Matching Color Name Here", "Benjamin Moore", 3), match("Wish", "Behr", 4)])!;
  assert.ok(d.length <= 160, `${d.length}: ${d}`);
  assert.match(d, /^Closest match to Afternoon Tea Service In The Garden:/);
  const legacy = generateMetaDescription(long, [], { legacy: true });
  assert.ok(legacy.length <= 160, `${legacy.length}: ${legacy}`);
});

test("the pin description labels LRV as est.", () => {
  assert.match(buildPinDescription(color() as never, false), /, est\. LRV 60/);
});

test("when est. LRV and undertone do not both fit, the undertone goes first", () => {
  // 35-character name: est. LRV plus undertone runs past 160, est. LRV alone fits.
  const name = "A".repeat(35);
  const d = colorMatchesDescription(color({ name }), [match("Swiss Coffee", "Benjamin Moore", 3)])!;
  assert.ok(d.length <= 160, `${d.length}: ${d}`);
  assert.match(d, /, plus est\. LRV 60\.$/);
  assert.doesNotMatch(d, /undertone/);
});
