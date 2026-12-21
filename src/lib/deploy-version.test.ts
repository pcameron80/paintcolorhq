import { test } from "node:test";
import assert from "node:assert/strict";
import { deployVersion } from "./deploy-version";

test("a redeploy of the same commit gets a new version", () => {
  const sha = { VERCEL_GIT_COMMIT_SHA: "sha" };
  assert.equal(deployVersion({ ...sha, VERCEL_DEPLOYMENT_ID: "dpl_1" }), "dpl_1");
  assert.equal(deployVersion({ ...sha, VERCEL_DEPLOYMENT_ID: "dpl_2" }), "dpl_2");
});

test("falls back to the commit, then to undefined outside Vercel", () => {
  assert.equal(deployVersion({ VERCEL_GIT_COMMIT_SHA: "sha", VERCEL_DEPLOYMENT_ID: "" }), "sha");
  assert.equal(deployVersion({}), undefined);
});
