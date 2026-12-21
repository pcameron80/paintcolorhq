import { test } from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "./safe-next";

const ORIGIN = "https://www.paintcolorhq.com";

test("off-site and malformed targets fall back to /dashboard", () => {
  for (const raw of [
    ".evil.example",
    "@evil.example",
    "//evil.example",
    "/\\evil.example",
    "\\\\evil.example",
    "https://evil.example/dashboard",
    "https://www.paintcolorhq.com/dashboard",
    "javascript:alert(1)",
    "/\t/evil.example",
    "/\n/evil.example",
    "",
    null,
    undefined,
  ]) {
    assert.equal(safeNext(raw, ORIGIN), "/dashboard", `input: ${JSON.stringify(raw)}`);
  }
});

test("paths that normalize to a protocol-relative target fall back", () => {
  for (const raw of [
    "/.//evil.example",
    "/..//evil.example",
    "/x/..//evil.example",
    "/a/b/../..//evil.example",
    "/%2e//evil.example",
    "/%2E%2e//evil.example",
    "/./\\evil.example",
    "/.\\/evil.example",
    "/.///evil.example",
    "/.//evil.example/dashboard?x=1#y",
    "/.//",
  ]) {
    assert.equal(safeNext(raw, ORIGIN), "/dashboard", `input: ${JSON.stringify(raw)}`);
  }
});

test("dot segments and inner double slashes that stay on-site still work", () => {
  assert.equal(safeNext("/./dashboard", ORIGIN), "/dashboard");
  assert.equal(safeNext("/x/../dashboard", ORIGIN), "/dashboard");
  assert.equal(safeNext("/colors//behr", ORIGIN), "/colors//behr");
  assert.equal(safeNext("/compare?next=//x", ORIGIN), "/compare?next=//x");
});

test("real same-site paths pass through with search and hash", () => {
  assert.equal(safeNext("/dashboard", ORIGIN), "/dashboard");
  assert.equal(
    safeNext("/colors/sherwin-williams/agreeable-gray-7029", ORIGIN),
    "/colors/sherwin-williams/agreeable-gray-7029",
  );
  assert.equal(safeNext("/compare?a=1&b=2#result", ORIGIN), "/compare?a=1&b=2#result");
});

test("custom fallback is honored", () => {
  assert.equal(safeNext("//evil.example", ORIGIN, "/"), "/");
});
