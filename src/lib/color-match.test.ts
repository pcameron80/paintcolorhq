import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreCandidates, type CandidateRow } from "./color-match";

// SW Agreeable Gray as stored on 2026-12-22: Neutral, Lab in the D8 band.
const agreeableGray: CandidateRow = {
  id: "ag", name: "Agreeable Gray", hex: "#D1CBC1", slug: "agreeable-gray-7029", color_number: "7029",
  rgb_r: 209, rgb_g: 203, rgb_b: 193, lab_l: 82.13, lab_a: 0.33, lab_b_val: 5.72,
  undertone: "Neutral", lrv: 60, color_family: "gray",
  brand_name: "Sherwin-Williams", brand_slug: "sherwin-williams",
};
const passive: CandidateRow = {
  ...agreeableGray, id: "p", name: "Passive", slug: "passive-7064", color_number: "7064",
  lab_a: -0.89, lab_b_val: 1.37,
};
const lab = { L: 82, a: 0.3, b: 5.7 };

test("paid tier keeps the stored undertone and adds the printed one", () => {
  const [m] = scoreCandidates(lab, [agreeableGray], true);
  assert.equal(m.undertone, "Neutral");
  assert.equal(m.undertoneDisplay, "Warm");
});

test("paid tier undertoneDisplay applies sourced overrides by brand and color slug", () => {
  const [m] = scoreCandidates(lab, [passive], true);
  assert.equal(m.undertone, "Neutral");
  assert.equal(m.undertoneDisplay, "Cool (Blue)");
});

test("free tier carries neither undertone field", () => {
  const [m] = scoreCandidates(lab, [agreeableGray], false);
  assert.equal("undertone" in m, false);
  assert.equal("undertoneDisplay" in m, false);
});
