import assert from "node:assert/strict";
import { test } from "node:test";
import { SW_MOST_SEARCHED, searchRank, getPostBySlug } from "./blog-posts";
import { closenessLabel } from "./closeness";

test("the list is in rank order and ties share a rank", () => {
  const volumes = SW_MOST_SEARCHED.map((c) => c.searches);
  assert.deepEqual(volumes, [...volumes].sort((a, b) => b - a));
  assert.deepEqual(SW_MOST_SEARCHED.map((c) => searchRank(SW_MOST_SEARCHED, c.searches)), [1, 2, 3, 3, 3, 3, 7, 8, 9, 10, 10, 10, 10]);
});

test("the copy's exceptions and FAQ figures match the table", () => {
  const notNearlyIdentical = SW_MOST_SEARCHED.flatMap((c) =>
    [c.benjaminMoore, c.behr].filter((m) => closenessLabel(m.deltaE) !== "Nearly identical").map((m) => `${c.name}: ${m.name}`),
  );
  assert.deepEqual(notNearlyIdentical, ["Clary Sage: Nature Lover", "Pewter Green: Dark Olive"]);

  const faq = getPostBySlug("best-sherwin-williams-paint-colors")!.faq!;
  const [first, second, third] = SW_MOST_SEARCHED;
  for (const c of [first, second, third]) {
    assert.ok(faq[0].answer.includes(c.name) && faq[0].answer.includes(c.searches.toLocaleString("en-US")), c.name);
  }
  assert.ok(faq[1].answer.includes(third.behr.name) && faq[1].answer.includes(third.benjaminMoore.name));
});
