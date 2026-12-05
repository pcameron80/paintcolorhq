import { test } from "node:test";
import assert from "node:assert/strict";
import { AD_SLOTS, type AdSlot, ADSENSE_CLIENT, ADSENSE_SRC, adSensePageAllowed } from "./adsense";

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
