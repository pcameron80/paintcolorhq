import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isProductionBuild, matchDataUrl, readBuiltMatchFile } from "./match-data-source";

test("only the production build phase reads local files", () => {
  assert.equal(isProductionBuild({ NEXT_PHASE: "phase-production-build" }), true);
  assert.equal(isProductionBuild({ NEXT_PHASE: "phase-production-server" }), false);
  assert.equal(isProductionBuild({}), false);
});

test("the runtime URL changes with each deployment", () => {
  const host = { VERCEL_PROJECT_PRODUCTION_URL: "example.com" };
  const a = matchDataUrl("abc", { ...host, VERCEL_DEPLOYMENT_ID: "dpl_1" });
  assert.equal(a, "https://example.com/match-data/abc.json?v=dpl_1");
  assert.notEqual(a, matchDataUrl("abc", { ...host, VERCEL_DEPLOYMENT_ID: "dpl_2" }));
  assert.equal(matchDataUrl("abc", { ...host, VERCEL_GIT_COMMIT_SHA: "sha" }), "https://example.com/match-data/abc.json?v=sha");
  assert.equal(matchDataUrl("abc", {}), null);
});

test("built files are read from disk, and a missing one is null", () => {
  const dir = mkdtempSync(join(tmpdir(), "match-data-"));
  try {
    writeFileSync(join(dir, "abc.json"), "[]");
    assert.equal(readBuiltMatchFile("abc", dir), "[]");
    assert.equal(readBuiltMatchFile("nope", dir), null);
  } finally {
    rmSync(dir, { recursive: true });
  }
});
