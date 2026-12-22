import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { deployVersion, perDeployKey } from "./deploy-version";

test("a redeploy of the same commit gets a new version", () => {
  const sha = { VERCEL_GIT_COMMIT_SHA: "sha" };
  assert.equal(deployVersion({ ...sha, VERCEL_DEPLOYMENT_ID: "dpl_1" }), "dpl_1");
  assert.equal(deployVersion({ ...sha, VERCEL_DEPLOYMENT_ID: "dpl_2" }), "dpl_2");
});

test("falls back to the commit, then to undefined outside Vercel", () => {
  assert.equal(deployVersion({ VERCEL_GIT_COMMIT_SHA: "sha", VERCEL_DEPLOYMENT_ID: "" }), "sha");
  assert.equal(deployVersion({}), undefined);
});

test("the retired list is cached per deployment", () => {
  assert.notDeepEqual(perDeployKey("k", { VERCEL_DEPLOYMENT_ID: "dpl_1" }), perDeployKey("k", { VERCEL_DEPLOYMENT_ID: "dpl_2" }));
  assert.deepEqual(perDeployKey("k", {}), ["k", "local"]);
  // The page cannot be imported here, so check that its cache uses the key.
  const page = readFileSync("src/app/discontinued/page.tsx", "utf8");
  assert.match(page, /unstable_cache\([\s\S]*perDeployKey\("discontinued-hub-v1"\),\s*\{ revalidate: 604800 \}/);
});
