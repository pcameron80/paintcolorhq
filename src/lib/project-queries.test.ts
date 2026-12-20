import { test } from "node:test";
import assert from "node:assert/strict";
import { isUuid } from "./project-queries";

test("isUuid accepts UUIDs and rejects anything else", () => {
  assert.ok(isUuid("3f2b8c1e-9a4d-4e6f-8b2a-1c3d5e7f9a0b"));
  assert.ok(!isUuid("not-a-uuid"));
  assert.ok(!isUuid("3f2b8c1e9a4d4e6f8b2a1c3d5e7f9a0b"));
  assert.ok(!isUuid(undefined));
});
