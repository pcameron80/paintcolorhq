import { test } from "node:test";
import assert from "node:assert/strict";
import { closenessLabel, photoClosenessLabel, closenessLabelLower, closenessTier, roundDeltaE } from "./closeness";

test("labels follow the 2 and 5 CIEDE2000 thresholds", () => {
  assert.equal(closenessLabel(0), "Nearly identical");
  assert.equal(closenessLabel(1.99), "Nearly identical");
  assert.equal(closenessLabel(2), "Very similar");
  assert.equal(closenessLabel(4.99), "Very similar");
  assert.equal(closenessLabel(5), "Visible difference");
  assert.equal(closenessLabel(30), "Visible difference");
});

test("lowercase helper and tier agree with the label", () => {
  assert.equal(closenessLabelLower(1), "nearly identical");
  assert.equal(closenessLabelLower(3), "very similar");
  assert.equal(closenessLabelLower(9), "visible difference");
  assert.equal(closenessTier(3), "very-similar");
});

test("roundDeltaE rounds to 2 decimals without crossing a label boundary", () => {
  assert.equal(roundDeltaE(1.234), 1.23);
  assert.equal(roundDeltaE(1.996), 1.99);
  assert.equal(roundDeltaE(1.995), 1.99);
  assert.equal(roundDeltaE(2), 2);
  assert.equal(roundDeltaE(2.004), 2);
  assert.equal(roundDeltaE(4.996), 4.99);
  assert.equal(roundDeltaE(5.004), 5);
  for (const v of [1.9951, 1.999999, 4.9951, 4.999999, 0.004, 7.126]) {
    assert.equal(closenessLabel(roundDeltaE(v)), closenessLabel(v), `label changed for ${v}`);
  }
});

test("the photo label keeps the same three tiers and names the photo", () => {
  assert.equal(photoClosenessLabel(1), "Nearly identical to your photo");
  assert.equal(photoClosenessLabel(3), "Very similar to your photo");
  assert.equal(photoClosenessLabel(9), "Visible difference from your photo");
});
