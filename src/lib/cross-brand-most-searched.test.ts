import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  BEHR_MOST_SEARCHED,
  CROSS_BRAND_CUTOFF,
  CROSS_BRAND_MOST_SEARCHED,
  searchRank,
  getPostBySlug,
} from "./blog-posts";
import { closenessLabel } from "./closeness";

const LIST = CROSS_BRAND_MOST_SEARCHED;

test("the cross-brand list is in rank order and ties share a rank", () => {
  const volumes = LIST.map((c) => c.searches);
  assert.deepEqual(volumes, [...volumes].sort((a, b) => b - a));
  assert.deepEqual(
    LIST.map((c) => searchRank(LIST, c.searches)),
    [1, 2, 2, 4, 4, 4, 4, 4, 9, 9, 11, 11, 13, 14, 14, 14, 14],
  );
  assert.ok(LIST.every((c) => c.searches >= CROSS_BRAND_CUTOFF));
  assert.equal(LIST.filter((c) => c.brandSlug === "sherwin-williams").length, 13);
  assert.equal(LIST.filter((c) => c.brandSlug === "benjamin-moore").length, 4);
  assert.equal(new Set(LIST.map((c) => `${c.brandSlug}/${c.slug}`)).size, LIST.length);
});

test("no color from the other brands reaches the cutoff", () => {
  assert.ok(BEHR_MOST_SEARCHED.every((c) => c.searches < CROSS_BRAND_CUTOFF));
  const snap = JSON.parse(
    readFileSync(new URL("../../scripts/seo/snapshots/cross-brand-most-searched-2026-12-22.json", import.meta.url), "utf8"),
  ) as { cutoff: number; exact: { keyword: string; search_volume: number | null }[] };
  assert.equal(snap.cutoff, CROSS_BRAND_CUTOFF);
  const others = snap.exact.filter((e) => !e.keyword.startsWith("sherwin williams "));
  assert.ok(others.length > 0);
  for (const e of others) assert.ok((e.search_volume ?? 0) < CROSS_BRAND_CUTOFF, e.keyword);
  const top = Math.max(...others.map((e) => e.search_volume ?? 0));
  assert.equal(top, 5400);
});

test("the copy's exceptions, white figures and FAQ match the table", () => {
  const notNearlyIdentical = LIST.flatMap((c) =>
    [c.otherBigBrand, c.behr]
      .filter((m) => closenessLabel(m.deltaE) !== "Nearly identical")
      .map((m) => `${c.name}: ${m.name}`),
  );
  assert.deepEqual(notNearlyIdentical, ["Clary Sage: Nature Lover", "Pewter Green: Dark Olive"]);

  const whites = LIST.filter((c) => Number(c.lrv) >= 74);
  assert.equal(whites.length, 8);
  assert.equal(whites.reduce((n, c) => n + c.searches, 0), 299100);
  assert.equal(LIST.reduce((n, c) => n + c.searches, 0), 607000);
  assert.equal(Math.max(...LIST.map((c) => Number(c.lrv))), 90);

  const post = getPostBySlug("most-popular-paint-colors")!;
  const [popular, white] = post.faq!;
  assert.equal(popular.question, "What is the most popular paint color?");
  assert.equal(white.question, "What is the most popular white paint color?");
  const first = LIST[0];
  for (const a of [popular.answer, white.answer]) {
    assert.ok(a.includes(`${first.brandName} ${first.name} (${first.code}`), a);
    assert.ok(a.includes(first.searches.toLocaleString("en-US")));
  }
  for (const c of LIST.filter((c) => [2, 4].includes(searchRank(LIST, c.searches)))) {
    assert.ok(popular.answer.includes(c.name), c.name);
    assert.ok(popular.answer.includes(c.searches.toLocaleString("en-US")), c.name);
  }
  const [, secondWhite, thirdWhite, fourthWhite] = whites;
  for (const c of [secondWhite, thirdWhite, fourthWhite]) {
    assert.ok(white.answer.includes(`${c.name} (${c.code})`), c.name);
  }
  assert.ok(white.answer.includes(BEHR_MOST_SEARCHED[0].searches.toLocaleString("en-US")));

  assert.ok(post.excerpt.includes(`${first.brandName} ${first.name} leads`));
  assert.ok(post.title.length >= 50 && post.title.length <= 60, post.title);
  assert.ok(post.excerpt.length >= 140 && post.excerpt.length <= 160, String(post.excerpt.length));
});
