import { test } from "node:test";
import assert from "node:assert/strict";
import { displayUndertone } from "./undertone-display";

// Real rows, Lab values from the catalog (2026-11-03).
const shakespeareTan = { undertone: "Neutral", lab_a: -0.25, lab_b_val: 24.7 }; // BM 228
const chantillyLace = { undertone: "Neutral", lab_a: -1.5401, lab_b_val: 2.167 }; // BM 2121-70
const cosmicBlue = { undertone: "Neutral", lab_a: -4.76, lab_b_val: -40.43 }; // Valspar 4008-10C

test("Shakespeare Tan and Cosmic Blue lose the neutral label, Chantilly Lace keeps it", () => {
  assert.equal(displayUndertone(shakespeareTan), null);
  assert.equal(displayUndertone(cosmicBlue), null);
  assert.equal(displayUndertone(chantillyLace), "Neutral");
});

test("no label returns null", () => {
  assert.equal(displayUndertone({ undertone: null, lab_a: 1, lab_b_val: 1 }), null);
  assert.equal(displayUndertone({ undertone: "  ", lab_a: 1, lab_b_val: 1 }), null);
});

test("chroma of 20 or more returns null for any label", () => {
  assert.equal(displayUndertone({ undertone: "Warm (Golden)", lab_a: 12, lab_b_val: 16 }), null); // C* 20.0
  assert.equal(displayUndertone({ undertone: "Warm (Golden)", lab_a: 12, lab_b_val: 15.9 }), "Warm (Golden)"); // C* 19.9
});

// Points chosen outside the D8 and sage bands, which print "Warm".
test("Neutral needs C* under 10 and b* under 5", () => {
  assert.equal(displayUndertone({ undertone: "Neutral", lab_a: -5, lab_b_val: 10 }), null);
  assert.equal(displayUndertone({ undertone: "Neutral", lab_a: -3, lab_b_val: 5 }), null);
  assert.equal(displayUndertone({ undertone: "Neutral", lab_a: -3, lab_b_val: 4.9 }), "Neutral");
  assert.equal(displayUndertone({ undertone: "Neutral", lab_a: -9.9, lab_b_val: 0 }), "Neutral");
  assert.equal(displayUndertone({ undertone: "Neutral", lab_a: 10, lab_b_val: 0 }), null);
});

test("Warm with a negative b* is contradicted", () => {
  assert.equal(displayUndertone({ undertone: "Warm (Pink)", lab_a: 8, lab_b_val: -1 }), null);
  assert.equal(displayUndertone({ undertone: "Warm (Pink)", lab_a: 8, lab_b_val: 0 }), "Warm (Pink)");
});

test("Cool with b* over 5 and a* of 0 or more is contradicted", () => {
  assert.equal(displayUndertone({ undertone: "Cool (Green)", lab_a: 2, lab_b_val: 5.1 }), null);
  assert.equal(displayUndertone({ undertone: "Cool (Green)", lab_a: -1, lab_b_val: 5.1 }), "Cool (Green)");
  assert.equal(displayUndertone({ undertone: "Cool (Blue)", lab_a: 2, lab_b_val: 5 }), "Cool (Blue)");
});

test("Lab values that are missing cannot contradict the label", () => {
  assert.equal(displayUndertone({ undertone: "Neutral" }), "Neutral");
  assert.equal(displayUndertone({ undertone: "Cool (Blue)", lab_a: null, lab_b_val: null }), "Cool (Blue)");
});

test("string Lab values from a numeric column are read as numbers", () => {
  assert.equal(displayUndertone({ undertone: "Neutral", lab_a: "-0.25", lab_b_val: "24.7" }), null);
});

// ---- D8 band, sourced overrides, and labels before and after the relabel ----
// Lab values read from the catalog on 2026-12-22. Every row below was stored
// "Neutral" then; `after` is what scripts/lib/undertone.ts gives it, pinned
// there in undertone.test.ts (the build does not ship scripts/, so it is not
// imported here).

import { colorUndertone, displayUndertone as du, undertoneKey } from "./undertone-display";

// a* and b* for a given chroma and hue angle.
const at = (c: number, h: number) => ({
  lab_a: c * Math.cos((h * Math.PI) / 180),
  lab_b_val: c * Math.sin((h * Math.PI) / 180),
});

test("D8 band chroma edges: 2.99 out, 3 and 10 in, 10.01 out", () => {
  assert.equal(du({ undertone: "Warm (Golden)", ...at(2.99, 85) }), "Warm (Golden)");
  assert.equal(du({ undertone: "Warm (Golden)", ...at(3, 85) }), "Warm");
  assert.equal(du({ undertone: "Warm (Golden)", ...at(10, 85) }), "Warm");
  assert.equal(du({ undertone: "Warm (Golden)", ...at(10.01, 85) }), "Warm (Golden)");
});

test("D8 band hue edges: 74.9 out, 75 and 100 in, 100.1 out", () => {
  assert.equal(du({ undertone: "Warm (Golden)", ...at(6, 74.9) }), "Warm (Golden)");
  assert.equal(du({ undertone: "Warm (Golden)", ...at(6, 75) }), "Warm");
  assert.equal(du({ undertone: "Warm (Golden)", ...at(6, 100) }), "Warm");
  assert.equal(du({ undertone: "Warm (Golden)", ...at(6, 100.1) }), "Warm (Golden)");
});

test("in the band a stored Cool label without an override prints Warm too", () => {
  // The whole band sits in the classifier's golden sector (hue 30 to 112).
  assert.equal(du({ undertone: "Cool (Green)", ...at(6, 95) }), "Warm");
});

test("below C* 3 a stored Neutral stays Neutral", () => {
  assert.equal(du({ undertone: "Neutral", ...at(2.99, 85) }), "Neutral");
});

const rows = {
  agreeableGray: { key: "sherwin-williams/agreeable-gray-7029", lab_a: 0.33, lab_b_val: 5.72, after: "Warm (Golden)" },
  alabaster: { key: "sherwin-williams/alabaster-7008", lab_a: -0.72, lab_b_val: 5.21, after: "Warm (Golden)" },
  reverePewter: { key: "benjamin-moore/revere-pewter-hc-172", lab_a: -0.7, lab_b_val: 7.62, after: "Warm (Golden)" },
  seaSalt: { key: "sherwin-williams/sea-salt-6204", lab_a: -3.15, lab_b_val: 3.36, after: "Cool (Green)" },
  haleNavy: { key: "benjamin-moore/hale-navy-hc-154", lab_a: -0.48, lab_b_val: -7.57, after: "Cool (Blue)" },
  whiteDove: { key: "benjamin-moore/white-dove-oc-17", lab_a: -1.2278, lab_b_val: 4.4675, after: "Warm (Golden)" },
  passive: { key: "sherwin-williams/passive-7064", lab_a: -0.89, lab_b_val: 1.37, after: "Cool (Blue)" },
  dimity: { key: "farrow-ball/dimity-2008", lab_a: 1.08, lab_b_val: 9.15, after: "Warm (Pink)" },
  schoolHouseWhite: { key: "farrow-ball/school-house-white-291", lab_a: 0, lab_b_val: 7.7, after: "Neutral" },
};
type Row = (typeof rows)[keyof typeof rows];
const before = (r: Row) => du({ undertone: "Neutral", lab_a: r.lab_a, lab_b_val: r.lab_b_val }, r.key);
const relabel = (r: Row) => r.after;
const after = (r: Row) => du({ undertone: relabel(r), lab_a: r.lab_a, lab_b_val: r.lab_b_val }, r.key);

test("Agreeable Gray, Alabaster and Revere Pewter print Warm before and after the relabel", () => {
  for (const r of [rows.agreeableGray, rows.alabaster, rows.reverePewter]) {
    assert.equal(relabel(r), "Warm (Golden)", r.key);
    assert.equal(before(r), "Warm", r.key);
    assert.equal(after(r), "Warm", r.key);
  }
});

test("Sea Salt prints Neutral before the relabel and Cool (Green) after", () => {
  assert.equal(before(rows.seaSalt), "Neutral");
  assert.equal(relabel(rows.seaSalt), "Cool (Green)");
  assert.equal(after(rows.seaSalt), "Cool (Green)");
});

test("Hale Navy prints Neutral before the relabel and Cool (Blue) after", () => {
  assert.equal(before(rows.haleNavy), "Neutral");
  assert.equal(relabel(rows.haleNavy), "Cool (Blue)");
  assert.equal(after(rows.haleNavy), "Cool (Blue)");
});

test("White Dove, just outside the band at hue 105, keeps its full label", () => {
  assert.equal(before(rows.whiteDove), "Neutral");
  assert.equal(after(rows.whiteDove), "Warm (Golden)");
});

test("SW Passive: the sourced Cool (Blue) override beats C* 1.6", () => {
  assert.equal(before(rows.passive), "Cool (Blue)");
  assert.equal(after(rows.passive), "Cool (Blue)");
  // Without its key the generic rules apply.
  assert.equal(du({ undertone: "Neutral", lab_a: rows.passive.lab_a, lab_b_val: rows.passive.lab_b_val }), "Neutral");
});

test("F&B Dimity: the sourced Warm (Pink) override beats the D8 band", () => {
  assert.equal(before(rows.dimity), "Warm (Pink)");
  assert.equal(after(rows.dimity), "Warm (Pink)");
  assert.equal(du({ undertone: "Neutral", lab_a: rows.dimity.lab_a, lab_b_val: rows.dimity.lab_b_val }), "Warm");
});

test("F&B School House White: the sourced Neutral override beats the b* >= 5 rule", () => {
  assert.equal(before(rows.schoolHouseWhite), "Neutral");
  assert.equal(after(rows.schoolHouseWhite), "Neutral");
});

test("every stored label, before and after the relabel, prints one of the allowed strings or null", () => {
  const allowed = new Set(["Warm", "Warm (Golden)", "Warm (Pink)", "Cool (Blue)", "Cool (Green)", "Cool (Violet)", "Neutral", null]);
  const stored = ["Warm (Golden)", "Warm (Pink)", "Cool (Blue)", "Cool (Green)", "Cool (Violet)", "Neutral"];
  for (const r of Object.values(rows)) {
    for (const label of [...stored, relabel(r)]) {
      assert.ok(allowed.has(du({ undertone: label, lab_a: r.lab_a, lab_b_val: r.lab_b_val }, r.key)), `${r.key} ${label}`);
    }
  }
});

test("colorUndertone builds the key from the row's slugs", () => {
  const passive = { undertone: "Neutral", lab_a: -0.89, lab_b_val: 1.37, slug: "passive-7064", brand: { slug: "sherwin-williams" } };
  assert.equal(colorUndertone(passive), "Cool (Blue)");
  assert.equal(undertoneKey("sherwin-williams", "passive-7064"), "sherwin-williams/passive-7064");
  assert.equal(undertoneKey(null, "passive-7064"), null);
});

test("sage band hue edges: 103.9 out, 104 and 111.9 in, 112 out", () => {
  assert.equal(du({ undertone: "Warm (Golden)", ...at(12, 103.9) }), "Warm (Golden)");
  assert.equal(du({ undertone: "Warm (Golden)", ...at(12, 104) }), "Warm");
  assert.equal(du({ undertone: "Warm (Golden)", ...at(12, 111.9) }), "Warm");
  assert.equal(du({ undertone: "Cool (Green)", ...at(12, 112) }), "Cool (Green)");
});

test("sage band chroma edges: 9.9 out, 10 in, 20 still prints nothing", () => {
  assert.equal(du({ undertone: "Warm (Golden)", ...at(9.9, 108) }), "Warm (Golden)");
  assert.equal(du({ undertone: "Warm (Golden)", ...at(10, 108) }), "Warm");
  assert.equal(du({ undertone: "Warm (Golden)", ...at(19.9, 108) }), "Warm");
  assert.equal(du({ undertone: "Warm (Golden)", ...at(20, 108) }), null);
});

test("sage band rewrites only a stored Warm (Golden); overrides still win", () => {
  // Before the relabel these rows are stored Neutral or Cool (Green). Printing
  // Warm on a color the Cool filter lists would contradict the filter.
  assert.equal(du({ undertone: "Cool (Green)", ...at(12, 104) }), "Cool (Green)");
  assert.equal(du({ undertone: "Cool (Green)", ...at(12, 111.9) }), "Cool (Green)");
  assert.equal(du({ undertone: "Neutral", ...at(12, 108) }), null);
  assert.equal(du({ undertone: "Warm (Golden)", ...at(12, 108) }, "farrow-ball/lime-white-1"), "Cool (Green)");
});
