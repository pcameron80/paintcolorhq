import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { OPENAPI_DOCUMENT as doc } from "./openapi";
import { ATTRIBUTION } from "./attribution";
import { closenessLabel } from "./closeness";
import { NAV_BRANDS } from "./site-nav";
import { BRAND_COUNT } from "./site-facts";

const schemas = doc.components.schemas as Record<string, { required?: string[]; properties: Record<string, unknown> }>;

test("every documented path has a route", () => {
  for (const path of Object.keys(doc.paths)) assert.ok(existsSync(`src/app${path}/route.ts`), path);
});

test("every $ref resolves and every schema is used", () => {
  const refs = new Set([...JSON.stringify(doc).matchAll(/"#\/components\/schemas\/(\w+)"/g)].map((m) => m[1]));
  assert.deepEqual([...refs].sort(), Object.keys(schemas).sort());
});

test("required fields exist in their schema", () => {
  for (const [name, s] of Object.entries(schemas)) {
    for (const field of s.required ?? []) assert.ok(field in s.properties, `${name}.${field}`);
  }
});

test("operation ids are unique and parameters are well formed", () => {
  const ops = Object.values(doc.paths).map((p) => p.get);
  assert.equal(new Set(ops.map((o) => o.operationId)).size, ops.length);
  for (const op of ops) {
    for (const p of op.parameters) {
      assert.equal(p.in, "query");
      assert.ok(p.schema.type && p.description, p.name);
    }
  }
});

test("brands, credit and closeness labels match the site", () => {
  const search = doc.paths["/api/color-search"].get.parameters.find((p) => p.name === "brand");
  assert.deepEqual((search?.schema as { enum: string[] }).enum, NAV_BRANDS.map((b) => b.slug));
  assert.ok(doc.info.description.includes(`${BRAND_COUNT} brands`));
  assert.deepEqual(schemas.Attribution.required, Object.keys(ATTRIBUTION));
  const closeness = doc.components.schemas.BrandNearest.properties.match.properties.closeness.enum;
  assert.deepEqual(closeness, [1.9, 2, 5].map(closenessLabel));
});
