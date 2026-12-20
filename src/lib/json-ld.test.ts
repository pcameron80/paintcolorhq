import { test } from "node:test";
import assert from "node:assert/strict";
import { jsonLd } from "./json-ld";

test("jsonLd escapes < so a value cannot close the script tag", () => {
  const out = jsonLd({ name: "</script><b>x" });
  assert.ok(!out.includes("<"));
  assert.deepEqual(JSON.parse(out), { name: "</script><b>x" });
});
