import { test } from "node:test";
import assert from "node:assert/strict";
import { adPresentation, AD_UNIT_MIN_HEIGHT, AD_FLUID_MIN_HEIGHT, displayAdSize, WIDE_AD_SIZE, phoneAdSize, AD_SLOTS, type AdSlot, ADSENSE_CLIENT, ADSENSE_SRC, ANCHOR_OVERLAYS, adSensePageAllowed, anchorAllowed, RESERVED_SLOTS } from "./adsense";

test("loads on public pages of the production host", () => {
  assert.equal(adSensePageAllowed("www.paintcolorhq.com", "/"), true);
  assert.equal(adSensePageAllowed("www.paintcolorhq.com", "/colors/behr/cracked-pepper-ppu18-1"), true);
  assert.equal(adSensePageAllowed("www.paintcolorhq.com", "/embed"), true);
});

test("never loads on previews, local dev or the bare domain", () => {
  assert.equal(adSensePageAllowed("paintcolorhq-git-x.vercel.app", "/"), false);
  assert.equal(adSensePageAllowed("localhost", "/"), false);
  assert.equal(adSensePageAllowed("paintcolorhq.com", "/"), false);
});

test("never loads on the embed widget or the private dashboard", () => {
  assert.equal(adSensePageAllowed("www.paintcolorhq.com", "/embed/match"), false);
  assert.equal(adSensePageAllowed("www.paintcolorhq.com", "/admin"), false);
  assert.equal(adSensePageAllowed("www.paintcolorhq.com", "/admin/live"), false);
});

test("loader URL carries the publisher id from ads.txt", () => {
  assert.equal(ADSENSE_CLIENT, "ca-pub-6269963973031881");
  assert.ok(ADSENSE_SRC.endsWith(`?client=${ADSENSE_CLIENT}`));
});

test("slot ids are empty (dark) or numeric AdSense ids", () => {
  for (const [name, slot] of Object.entries(AD_SLOTS) as [string, AdSlot][]) {
    assert.match(slot.id, /^(\d{8,12})?$/, `${name} has a malformed slot id`);
    if (slot.kind === "in-feed" && slot.id) {
      assert.ok(slot.layoutKey, `${name} is in-feed and needs its layout key`);
    }
  }
});

test("the bottom anchor shows on phones and tablets, on content pages only", () => {
  assert.equal(anchorAllowed("/colors/behr/cracked-pepper-ppu18-1", 390), true);
  assert.equal(anchorAllowed("/match/behr/x-to-sherwin-williams", 390), true);
  assert.equal(anchorAllowed("/brands/behr", 820), true);
  assert.equal(anchorAllowed("/blog/best-greige-paint-colors", 390), true);
  assert.equal(anchorAllowed("/inspiration/coastal-calm", 390), true);
});

test("no anchor on desktop, tools, compare, the homepage or utility pages", () => {
  assert.equal(anchorAllowed("/colors/behr/cracked-pepper-ppu18-1", 1280), false);
  assert.equal(anchorAllowed("/colors/behr/cracked-pepper-ppu18-1", 1000), false);
  for (const p of ["/", "/tools/room-visualizer", "/compare", "/about", "/privacy", "/brands", "/blog", "/dashboard/1", "/search"]) {
    assert.equal(anchorAllowed(p, 390), false, p);
  }
});

test("reserved slots are real slots", () => {
  for (const name of RESERVED_SLOTS) assert.ok(AD_SLOTS[name].id, `${name} has no id`);
});

test("the anchor is the regular bar, not the large collapsible one", () => {
  assert.equal(ANCHOR_OVERLAYS, "collapsed-bottom");
});

test("on phones, display units get an exact size inside the reserved box", () => {
  for (const w of [320, 360, 375, 390, 430, 767]) {
    const size = phoneAdSize(w)!;
    assert.ok(size, String(w));
    assert.ok(size.height <= AD_UNIT_MIN_HEIGHT, `${w}: ${size.height}`);
    assert.ok(size.width + 48 <= w + 1 || w < 348, `${w}: ${size.width} too wide`);
  }
  const display = adPresentation(AD_SLOTS.matchIndexAfterPairs, 375);
  assert.deepEqual(display.exact, { width: 300, height: 250 });
  assert.deepEqual(display.formatProps, {});
});

test("tablets and desktops get the exact 336x280, never taller than the box", () => {
  for (const w of [768, 1024, 1366, 1920]) {
    assert.deepEqual(displayAdSize(w), { width: 336, height: 280 }, String(w));
    const p = adPresentation(AD_SLOTS.colorBeforeFaq, w);
    assert.deepEqual(p.exact, { width: 336, height: 280 });
    assert.deepEqual(p.formatProps, {});
  }
  assert.ok(WIDE_AD_SIZE.height <= AD_UNIT_MIN_HEIGHT);
});

test("no display unit is left on responsive or fluid sizing", () => {
  for (const [name, slot] of Object.entries(AD_SLOTS) as [string, AdSlot][]) {
    if (slot.kind !== "display") continue;
    for (const w of [375, 1366]) {
      const p = adPresentation(slot, w);
      assert.ok(p.exact, `${name} at ${w}`);
      assert.ok(p.exact.height <= AD_UNIT_MIN_HEIGHT, `${name} at ${w}`);
      assert.equal(p.formatProps["data-ad-format"], undefined, `${name} at ${w}`);
    }
  }
  assert.equal(AD_SLOTS.blogMidArticle.kind, "display");
  assert.equal(AD_SLOTS.blogAfterArticle.kind, "display");
});

test("in-feed rows stay fluid on every screen", () => {
  for (const w of [375, 1366]) {
    const p = adPresentation(AD_SLOTS.colorGridInFeed, w);
    assert.equal(p.exact, null);
    assert.equal(p.formatProps["data-ad-format"], "fluid");
    assert.ok(p.formatProps["data-ad-layout-key"]);
  }
  assert.ok(AD_FLUID_MIN_HEIGHT >= 150);
});
