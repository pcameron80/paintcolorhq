import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// .vercelignore leaves out scripts/* except for an allow list. A prebuild
// script missing from it passes every local check and then fails the deploy.
test("every script the build runs is uploaded to Vercel", () => {
  const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));
  const allowed = new Set(readFileSync(".vercelignore", "utf8").split("\n").map((line) => line.trim()));
  const used: string[] = `${scripts.prebuild} ${scripts.build}`.match(/scripts\/[\w./-]+\.ts/g) ?? [];
  assert.ok(used.length > 0);
  for (const file of used) assert.ok(allowed.has(`!${file}`), `${file} is missing from .vercelignore`);
});
