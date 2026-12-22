import { test } from "node:test";
import assert from "node:assert/strict";
import { perDeployHeaders } from "./supabase";

test("perDeployHeaders carries the deployment id, so each deploy gets its own fetch cache key", () => {
  assert.deepEqual(perDeployHeaders({ VERCEL_DEPLOYMENT_ID: "dpl_a" }), { "x-pchq-deploy": "dpl_a" });
  assert.notDeepEqual(perDeployHeaders({ VERCEL_DEPLOYMENT_ID: "dpl_a" }), perDeployHeaders({ VERCEL_DEPLOYMENT_ID: "dpl_b" }));
  assert.deepEqual(perDeployHeaders({ VERCEL_GIT_COMMIT_SHA: "abc" }), { "x-pchq-deploy": "abc" });
  assert.deepEqual(perDeployHeaders({}), { "x-pchq-deploy": "local" });
});
