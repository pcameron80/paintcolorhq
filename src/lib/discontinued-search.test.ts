import { test } from "node:test";
import assert from "node:assert/strict";
import { discontinuedSearchStatus, orderDiscontinuedResults } from "./discontinued-search";
import type { ColorAvailability, ColorWithBrand } from "./types";

const color = (name: string, brand: string, availability?: ColorAvailability) =>
  ({ id: `${brand}-${name}`, name, availability, brand: { slug: brand, name: brand } }) as unknown as ColorWithBrand;
const names = (r: ColorWithBrand[]) => r.map((c) => `${c.brand.slug}/${c.name}`);

test("retired colors lead when no name is exact", () => {
  const r = orderDiscontinuedResults([color("Nomadic Desert", "sw", "current"), color("Nomadic Tan", "behr", "retired")], "nomad");
  assert.deepEqual(names(r), ["behr/Nomadic Tan", "sw/Nomadic Desert"]);
});

test("an exact current name beats a partial retired one", () => {
  const r = orderDiscontinuedResults([color("Repose Gray Light", "behr", "retired"), color("Repose Gray", "sw", "current")], " repose gray ");
  assert.deepEqual(names(r), ["sw/Repose Gray", "behr/Repose Gray Light"]);
});

test("the browsed brand breaks ties, and other ties keep the search order", () => {
  const rows = [color("Clay A", "sw", "retired"), color("Clay B", "behr", "retired"), color("Clay C", "sw", "retired")];
  assert.deepEqual(names(orderDiscontinuedResults(rows, "clay", "behr")), ["behr/Clay B", "sw/Clay A", "sw/Clay C"]);
  assert.deepEqual(names(orderDiscontinuedResults(rows, "clay")), ["sw/Clay A", "behr/Clay B", "sw/Clay C"]);
});

test("a missing availability is never called current", () => {
  assert.equal(discontinuedSearchStatus(color("A", "b")), null);
  assert.equal(discontinuedSearchStatus(color("A", "b", "current")), "Still current");
  assert.equal(discontinuedSearchStatus(color("A", "b", "retired")), "Retired");
  assert.equal(discontinuedSearchStatus(color("A", "b", "discontinued")), "Discontinued");
});
