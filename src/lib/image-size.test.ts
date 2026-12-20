import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { knownImageSize } from "./image-size";
import { publicImageSize } from "./image-size-fs";
import { getAllPosts } from "./blog-posts";

test("publicImageSize reads the real size of the default share image", () => {
  assert.deepEqual(publicImageSize("/og-image.webp"), { width: 1200, height: 800 });
  assert.deepEqual(publicImageSize("/logo.webp"), { width: 981, height: 229 });
  assert.equal(publicImageSize("/does-not-exist.webp"), null);
});

test("every blog cover image exists and has a readable size", () => {
  for (const post of getAllPosts()) {
    if (!post.coverImage) continue;
    assert.ok(existsSync(join(process.cwd(), "public", post.coverImage)), `${post.slug}: ${post.coverImage} missing`);
    assert.ok(publicImageSize(post.coverImage), `${post.slug}: ${post.coverImage} size unreadable`);
  }
});

test("image-sizes.json matches the files (rerun scripts/build-image-sizes.ts if this fails)", () => {
  for (const post of getAllPosts()) {
    if (!post.coverImage) continue;
    assert.deepEqual(knownImageSize(post.coverImage), publicImageSize(post.coverImage), post.coverImage);
  }
  assert.deepEqual(knownImageSize("/og-image.webp"), publicImageSize("/og-image.webp"));
});
