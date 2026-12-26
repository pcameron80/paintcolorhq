import { test } from "node:test";
import assert from "node:assert/strict";
import { getEcosAwinUrl, getSampleLinks, getWallshoppeAwinUrl, getAmazonProductUrl, topSampleSid } from "./affiliate";
import { HEAD_COLOR_PUSH } from "./head-colors";

const info = (
  brandSlug: string,
  colorSlug: string,
  colorName: string,
  brandName = "Brand",
  colorNumber?: string | null,
) => ({
  brandSlug,
  colorSlug,
  brandName,
  colorName,
  colorNumber,
});

test("ECOS Awin link carries the program, publisher, encoded destination and surface", () => {
  assert.equal(
    getEcosAwinUrl("https://ecospaints.net/browse-all/lullaby-eggshell-paint", "nursery-guide"),
    "https://www.awin1.com/cread.php?awinmid=92075&awinaffid=3135251&ued=https%3A%2F%2Fecospaints.net%2Fbrowse-all%2Flullaby-eggshell-paint&clickref=nursery-guide",
  );
});

test("Wallshoppe Awin link uses advertiser 126215 and our publisher id", () => {
  assert.equal(
    getWallshoppeAwinUrl("https://www.wallshoppe.com/products/odette-wallpaper-by-wallshoppe-aged-olive", "bedroom-guide"),
    "https://www.awin1.com/cread.php?awinmid=126215&awinaffid=3135251&ued=https%3A%2F%2Fwww.wallshoppe.com%2Fproducts%2Fodette-wallpaper-by-wallshoppe-aged-olive&clickref=bedroom-guide",
  );
});

test("color pages no longer carry an ECOS link", () => {
  const colors = [
    info("behr", "swiss-coffee-12", "Swiss Coffee", "Behr", "12"),
    info("benjamin-moore", "saybrook-sage-hc-114", "Saybrook Sage", "Benjamin Moore", "HC-114"),
    ...HEAD_COLOR_PUSH.map((key) => info(key.split("/")[0], key.split("/")[1], "Head Color")),
  ];
  for (const c of colors) {
    const links = getSampleLinks(c);
    assert.equal(links.some((l) => /awin1\.com|ecospaints/.test(l.url)), false, c.colorSlug);
    assert.match(links[links.length - 1].url, /amazon\.com/);
  }
});

test("Amazon product link is a tagged /dp/ URL and rejects malformed ASINs", () => {
  assert.equal(getAmazonProductUrl("B0ABC12345"), "https://www.amazon.com/dp/B0ABC12345?tag=paintcolorhq-20");
  assert.throws(() => getAmazonProductUrl("b0abc12345"));
  assert.throws(() => getAmazonProductUrl("B0ABC"));
});

test("top sample button SID keeps the placement first and names the color, within CJ's 64 characters", () => {
  assert.equal(topSampleSid("phone-top", "rainwashed-6211"), "phone-top-rainwashed-6211");
  assert.equal(topSampleSid("desktop-top", "swiss-coffee-oc-45"), "desktop-top-swiss-coffee-oc-45");
  assert.equal(topSampleSid("desktop-top", "x".repeat(80)).length, 64);
});
