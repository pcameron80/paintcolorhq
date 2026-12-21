import assert from "node:assert/strict";
import { test } from "node:test";
import { hasDirectAnswer, pairDirectAnswer } from "./brand-pair-answer";

const tiers = (near: number, similar: number, visible: number) => ({
  "nearly-identical": near,
  "very-similar": similar,
  "visible-difference": visible,
});

test("only Farrow & Ball to Sherwin-Williams opens with the answer", () => {
  assert.equal(hasDirectAnswer("farrow-ball", "sherwin-williams"), true);
  assert.equal(hasDirectAnswer("sherwin-williams", "farrow-ball"), false);
  for (const [a, b] of [["sherwin-williams", "behr"], ["sherwin-williams", "valspar"], ["behr", "sherwin-williams"]]) {
    assert.equal(hasDirectAnswer(a, b), false, `${a} to ${b} is in the title test`);
  }
});

test("states each tier, singular for one, and ends with the sample caveat", () => {
  assert.equal(
    pairDirectAnswer("Farrow & Ball", "Sherwin-Williams", 144, tiers(95, 48, 1)),
    "Yes, you can match most Farrow & Ball colors in Sherwin-Williams. Of the 144 Farrow & Ball colors in the current palette, 95 have a nearly identical match, 48 have a very similar match, and 1 has nothing closer than a visible difference. These are digital matches, so confirm with a physical sample before you buy.",
  );
});

test("drops empty tiers and says some when under half are usable", () => {
  const out = pairDirectAnswer("A", "B", 10, tiers(3, 0, 7));
  assert.match(out!, /^Yes, you can match some A colors in B\. Of the 10 A colors in the current palette, 3 have a nearly identical match and 7 have nothing closer than a visible difference\./);
});

test("does not say yes when nothing is closer than a visible difference", () => {
  assert.match(pairDirectAnswer("A", "B", 2, tiers(0, 0, 2))!, /^Not closely: no A color/);
});

test("gives no answer when match data is missing or incomplete", () => {
  assert.equal(pairDirectAnswer("A", "B", 144, tiers(0, 0, 0)), null);
  assert.equal(pairDirectAnswer("A", "B", 144, tiers(95, 47, 1)), null);
  assert.equal(pairDirectAnswer("A", "B", 0, tiers(0, 0, 0)), null);
});
