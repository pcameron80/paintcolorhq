import assert from "node:assert/strict";
import { test } from "node:test";
import { BM_MOST_SEARCHED, searchRank, getPostBySlug } from "./blog-posts";
import { closenessLabel } from "./closeness";

test("the Benjamin Moore list is in rank order and ties share a rank", () => {
  const volumes = BM_MOST_SEARCHED.map((c) => c.searches);
  assert.deepEqual(volumes, [...volumes].sort((a, b) => b - a));
  assert.deepEqual(BM_MOST_SEARCHED.map((c) => searchRank(BM_MOST_SEARCHED, c.searches)), [1, 2, 3, 4, 5, 5, 7, 7, 7, 10, 10, 10, 13]);
});

test("the Benjamin Moore copy's exception and FAQ figures match the table", () => {
  const notNearlyIdentical = BM_MOST_SEARCHED.flatMap((c) =>
    [c.sherwinWilliams, c.behr].filter((m) => closenessLabel(m.deltaE) !== "Nearly identical").map((m) => `${c.name}: ${m.name}`),
  );
  assert.deepEqual(notNearlyIdentical, ["Saybrook Sage: Cascade Green"]);

  const post = getPostBySlug("best-benjamin-moore-paint-colors")!;
  const faq = post.faq!;
  assert.equal(faq[0].question, "What is the most popular Benjamin Moore paint color?");
  const [first, second, third] = BM_MOST_SEARCHED;
  for (const c of [first, second, third]) {
    assert.ok(faq[0].answer.includes(c.name) && faq[0].answer.includes(c.searches.toLocaleString("en-US")), c.name);
    assert.ok(faq[0].answer.includes(`(${c.code})`), c.code);
  }
  assert.ok(post.excerpt.includes(`${first.name} leads`));
  assert.ok(post.title.length >= 50 && post.title.length <= 60, post.title);
  assert.ok(post.excerpt.length >= 140 && post.excerpt.length <= 160, String(post.excerpt.length));
});
