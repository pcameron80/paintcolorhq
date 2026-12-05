import { test } from "node:test";
import assert from "node:assert/strict";
import { adBeforeGroup } from "./a-z-ad";

test("short lists put the ad after the list", () => {
  assert.equal(adBeforeGroup([10, 20, 30, 40]), -1);
  assert.equal(adBeforeGroup([300, 300]), -1);
});

test("long lists put it before the first group past the halfway mark", () => {
  assert.equal(adBeforeGroup([100, 100, 100, 100]), 2);
  assert.equal(adBeforeGroup([50, 50, 50, 50, 50, 50]), 3);
});

test("never before the first group, never after the last", () => {
  const i = adBeforeGroup([900, 10, 10, 10]);
  assert.ok(i > 0 && i < 4, String(i));
});
