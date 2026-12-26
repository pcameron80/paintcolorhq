import assert from "node:assert/strict";
import { test } from "node:test";
import { matchBoxHex, otherBrandMatches, type MatchRow } from "./match-box";

test("color values go to the hex lookup", () => {
  assert.equal(matchBoxHex("#D1CBC1"), "#d1cbc1");
  assert.equal(matchBoxHex(" d1cbc1 "), "#d1cbc1");
  assert.equal(matchBoxHex("#abc"), "#aabbcc");
  assert.equal(matchBoxHex("209, 203, 193"), "#d1cbc1");
  assert.equal(matchBoxHex("#DE6228"), "#de6228");
  assert.equal(matchBoxHex("rgb(209 203 193)"), "#d1cbc1");
});

test("paint numbers and names stay a search", () => {
  for (const term of ["968", "7029", "SW 7029", "2138-60", "facade", "agreeable gray", "#zzz", "", "790700", "DE6228", "de6374", "DEFD39", "DEA187"]) {
    assert.equal(matchBoxHex(term), null, term);
  }
});

test("the picked color's own brand and empty brands are left out, order kept", () => {
  const match = { id: "1", name: "x", colorNumber: null, hex: "#ffffff", colorSlug: "x", deltaE: 1 };
  const rows: MatchRow[] = [
    { brandName: "Sherwin-Williams", brandSlug: "sherwin-williams", match },
    { brandName: "Benjamin Moore", brandSlug: "benjamin-moore", match },
    { brandName: "RAL", brandSlug: "ral", match: null },
    { brandName: "Behr", brandSlug: "behr", match },
  ];
  assert.deepEqual(otherBrandMatches(rows, "sherwin-williams").map((r) => r.brandSlug), ["benjamin-moore", "behr"]);
  assert.equal(otherBrandMatches(rows, null).length, 3);
});
