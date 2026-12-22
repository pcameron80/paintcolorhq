import { test } from "node:test";
import assert from "node:assert/strict";
import { buildColorFaq, buildPinDescription, colorMetadataText, pageUndertone } from "./color-page-copy";
import { generateColorLede, generateMetaDescription } from "./color-description";

// SW Agreeable Gray, a head color, as stored on 2026-12-22 (Neutral) and after
// the relabel (Warm (Golden)). Its Lab sits in the D8 band, so every head-page
// builder prints "warm" either way, and none prints "neutral".
function agreeableGray(undertone: string) {
  return {
    id: "ag",
    name: "Agreeable Gray",
    slug: "agreeable-gray-7029",
    color_number: "7029",
    hex: "#D1CBC1",
    lrv: 60,
    undertone,
    lab_a: 0.33,
    lab_b_val: 5.72,
    color_family: "gray",
    brand: { name: "Sherwin-Williams", slug: "sherwin-williams" },
  } as never;
}

for (const stored of ["Neutral", "Warm (Golden)"]) {
  test(`head page copy prints warm for Agreeable Gray stored as ${stored}`, () => {
    const c = agreeableGray(stored);
    assert.equal(pageUndertone(c, true), "Warm");
    const faq = buildColorFaq(c, [], true);
    const q = faq.find((f) => f.question.startsWith("What undertone"));
    assert.ok(q);
    assert.match(q!.answer, /has a warm undertone/);
    assert.match(buildPinDescription(c, true), /, warm undertone\./);
    assert.match(generateColorLede(c, [], { legacy: true }), /a warm undertone/);
    assert.match(generateMetaDescription(c, [], { legacy: true }), /, warm undertone/);
    const meta = colorMetadataText({ color: c, brandSlug: "sherwin-williams", colorSlug: "agreeable-gray-7029", matches: [], isHead: true });
    for (const text of [JSON.stringify(faq), buildPinDescription(c, true), meta.description]) {
      assert.doesNotMatch(text, /neutral undertone/i);
      assert.doesNotMatch(text, /golden/i);
    }
  });
}

test("head page copy drops the undertone for a contradicted label", () => {
  // Shakespeare Tan's Lab (b* 24.7) contradicts a stored Neutral.
  const c = { ...(agreeableGray("Neutral") as object), lab_a: -0.25, lab_b_val: 24.7 } as never;
  assert.equal(pageUndertone(c, true), null);
  assert.ok(!buildColorFaq(c, [], true).some((f) => f.question.startsWith("What undertone")));
  assert.doesNotMatch(buildPinDescription(c, true), /undertone/);
  assert.doesNotMatch(generateColorLede(c, [], { legacy: true }), /undertone/);
});
