import { test } from "node:test";
import assert from "node:assert/strict";
import { sampleBothLinks, sampleBothSid } from "./sample-both";

const agreeableGray = {
  name: "Agreeable Gray", slug: "agreeable-gray-7029", hex: "#D1CBC1",
  brandName: "Sherwin-Williams", brandSlug: "sherwin-williams", samplizeAvailable: true, samplizeHandle: null,
};
const balboaMist = {
  name: "Balboa Mist", slug: "balboa-mist-oc-27", hex: "#DAD3C7",
  brandName: "Benjamin Moore", brandSlug: "benjamin-moore", samplizeAvailable: true, samplizeHandle: "balboa-mist-oc-27-9x1475",
};

const PREFIX = process.env.NEXT_PUBLIC_SAMPLIZE_AFFILIATE_PREFIX;

test("both Samplize colors: two links, source first, handle override used", () => {
  const links = sampleBothLinks(agreeableGray, balboaMist);
  assert.ok(links);
  assert.deepEqual(links.map((l) => l.name), ["Agreeable Gray", "Balboa Mist"]);
  const target = (l: { url: string }) => (PREFIX ? decodeURIComponent(l.url) : l.url);
  assert.ok(target(links[0]).includes("https://samplize.com/products/agreeable-gray-7029-12x12"));
  assert.ok(target(links[1]).includes("https://samplize.com/products/balboa-mist-oc-27-9x1475"));
});

test("CJ wrapping follows the prefix: wrapped with sid match-<source>, else plain", () => {
  const links = sampleBothLinks(agreeableGray, balboaMist)!;
  for (const l of links) {
    if (PREFIX) {
      assert.ok(l.url.startsWith(PREFIX));
      assert.match(l.url, /&sid=match-agreeable-gray-7029$/);
      assert.equal(l.affiliate, true);
    } else {
      assert.match(l.url, /^https:\/\/samplize\.com\/products\//);
      assert.equal(l.affiliate, false);
    }
  }
});

test("no block unless both colors qualify", () => {
  assert.equal(sampleBothLinks(agreeableGray, { ...balboaMist, samplizeAvailable: false }), null);
  assert.equal(sampleBothLinks(agreeableGray, { ...balboaMist, samplizeAvailable: null }), null);
  assert.equal(sampleBothLinks({ ...agreeableGray, samplizeAvailable: undefined }, balboaMist), null);
  assert.equal(sampleBothLinks(agreeableGray, { ...balboaMist, brandSlug: "valspar", brandName: "Valspar" }), null);
  assert.equal(sampleBothLinks({ ...agreeableGray, brandSlug: "ppg" }, balboaMist), null);
});

test("sid is capped at CJ's 64 characters", () => {
  assert.equal(sampleBothSid("agreeable-gray-7029"), "match-agreeable-gray-7029");
  assert.equal(sampleBothSid("x".repeat(80)).length, 64);
});
