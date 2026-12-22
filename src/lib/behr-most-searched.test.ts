import assert from "node:assert/strict";
import { test } from "node:test";
import { BEHR_MOST_SEARCHED, searchRank, getPostBySlug } from "./blog-posts";
import { closenessLabel } from "./closeness";

test("the Behr list is in rank order and ties share a rank", () => {
  const volumes = BEHR_MOST_SEARCHED.map((c) => c.searches);
  assert.deepEqual(volumes, [...volumes].sort((a, b) => b - a));
  assert.deepEqual(
    BEHR_MOST_SEARCHED.map((c) => searchRank(BEHR_MOST_SEARCHED, c.searches)),
    [1, 2, 3, 3, 3, 3, 7, 8, 9, 9, 9, 9, 9, 9],
  );
});

test("the Behr list leaves out the generic phrases and uses the 2027 Grounded", () => {
  const slugs = BEHR_MOST_SEARCHED.map((c) => c.slug);
  assert.ok(!slugs.includes("sage-green-icc-77"));
  assert.ok(!slugs.includes("dove-hdc-md-21"));
  assert.ok(slugs.includes("grounded-t27-01"));
  assert.ok(!slugs.includes("grounded-240d-5"));
});

test("the Behr copy's exceptions and FAQ figures match the table", () => {
  const notNearlyIdentical = BEHR_MOST_SEARCHED.flatMap((c) =>
    [c.sherwinWilliams, c.benjaminMoore]
      .filter((m) => closenessLabel(m.deltaE) !== "Nearly identical")
      .map((m) => `${c.name}: ${m.name}`),
  );
  assert.deepEqual(notNearlyIdentical, ["Cracked Pepper: Peppercorn", "Hidden Gem: Jack Pine"]);

  const post = getPostBySlug("best-behr-paint-colors")!;
  const faq = post.faq!;
  assert.equal(faq[0].question, "What is the most popular Behr paint color?");
  const [first, second] = BEHR_MOST_SEARCHED;
  for (const c of [first, second]) {
    assert.ok(faq[0].answer.includes(c.name) && faq[0].answer.includes(c.searches.toLocaleString("en-US")), c.name);
    assert.ok(faq[0].answer.includes(`(${c.code})`), c.code);
  }
  for (const c of BEHR_MOST_SEARCHED.filter((c) => searchRank(BEHR_MOST_SEARCHED, c.searches) === 3)) {
    assert.ok(faq[0].answer.includes(c.name), c.name);
  }
  assert.ok(post.excerpt.includes(`${first.name} leads`));
  assert.ok(post.title.length >= 50 && post.title.length <= 60, post.title);
  assert.ok(post.excerpt.length >= 140 && post.excerpt.length <= 160, String(post.excerpt.length));
});
