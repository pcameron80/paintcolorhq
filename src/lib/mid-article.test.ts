import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h, Fragment, isValidElement, type ReactNode } from "react";
import { withMidArticle } from "./mid-article";
import { getAllPosts } from "./blog-posts";

const AD = h("aside", { id: "ad" });
const body = (n: number) => h(Fragment, null, ...Array.from({ length: n }, (_, i) => [h("h2", { key: `h${i}` }, `S${i}`), h("p", { key: `p${i}` }, "x")]).flat());
const isAd = (k: ReactNode) => isValidElement(k) && k.key?.toString().includes("mid-article-ad");

test("short guides come back unchanged", () => {
  const c = body(3);
  assert.equal(withMidArticle(c, AD), c);
});

test("a long guide gets one unit, before the middle h2", () => {
  const out = withMidArticle(body(6), AD) as ReactNode[];
  assert.ok(Array.isArray(out));
  const at = out.findIndex(isAd);
  assert.equal(out.filter(isAd).length, 1);
  assert.equal((out[at + 1] as { type: string }).type, "h2");
  assert.equal((out[at + 1] as { props: { children: string } }).props.children, "S3");
});

test("non-fragment bodies are left alone", () => {
  const c = h("div", null, h("h2", null, "a"));
  assert.equal(withMidArticle(c, AD), c);
});

test("most live guides are long enough for a mid-article unit", () => {
  const posts = getAllPosts();
  const long = posts.filter((p) => Array.isArray(withMidArticle(p.content(), AD)));
  assert.ok(long.length / posts.length > 0.5, `${long.length} of ${posts.length}`);
});
