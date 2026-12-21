import { test } from "node:test";
import assert from "node:assert/strict";
import { isHeic, looksLikePhoto, photoErrorMessage } from "./photo-file";

test("HEIC is recognized by type or by name", () => {
  assert.ok(isHeic({ name: "x", type: "image/heic" }));
  assert.ok(isHeic({ name: "x", type: "image/heif" }));
  assert.ok(isHeic({ name: "IMG_1.HEIC", type: "" }));
  assert.ok(!isHeic({ name: "wall.jpg", type: "image/jpeg" }));
});

test("a HEIC with no reported type still counts as a photo; other files do not", () => {
  assert.ok(looksLikePhoto({ name: "IMG_1.HEIC", type: "" }));
  assert.ok(looksLikePhoto({ name: "wall.png", type: "image/png" }));
  assert.ok(!looksLikePhoto({ name: "quote.pdf", type: "application/pdf" }));
});

test("each failure gets its own message", () => {
  assert.match(photoErrorMessage({ name: "a.heic", type: "" }), /HEIC/);
  assert.match(photoErrorMessage({ name: "a.pdf", type: "application/pdf" }), /not a photo/);
  assert.match(photoErrorMessage({ name: "a.jpg", type: "image/jpeg" }), /damaged/);
});
