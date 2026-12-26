// Affiliate / sample-purchase links for color pages.
//
// Affiliate IDs are read from env vars — nothing is hardcoded, so no secrets are
// committed. When an ID isn't set, the link falls back to the plain (unmonetized
// but still useful) destination, so a link is never broken or missing. The day
// you add the IDs in Vercel, the same links start earning — no code change.
//
// Env (set in Vercel → Project → Settings → Environment Variables; NOT committed):
//   NEXT_PUBLIC_SAMPLIZE_AFFILIATE_PREFIX
//     Samplize runs on CJ Affiliate (Commission Junction), 12% commission,
//     30-day cookie. This is your CJ deep-link prefix, ending in "?url=" — e.g.
//     "https://www.jdoqocy.com/click-<PID>-<AID>?url="
//     (the CJ redirect domain — jdoqocy/anrdoezrs/kqzyfj/tkqlhce — is
//     interchangeable; PID = your website ID, AID = a deep-link-enabled link).
//     The URL-encoded Samplize product URL is appended, then "&sid=<colorSlug>"
//     for per-color attribution in CJ Insights. Pull a real link from CJ → Links
//     → Tools → Deep Link Generator (or Links → Search → Samplize → Get Code →
//     Click URL).
//   NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG
//     Amazon Associates store tag. Optional — defaults to PaintColorHQ's own
//     "paintcolorhq-20" tracking ID when unset.
//   NEXT_PUBLIC_HOMEDEPOT_AFFILIATE_PREFIX
//     Home Depot affiliate (Impact) deep-link prefix ending right before the
//     target URL — the existing homedepot.com link is appended, URL-encoded.
//   NEXT_PUBLIC_LOWES_AFFILIATE_PREFIX
//     Lowe's affiliate (Impact/CJ) deep-link prefix, same format.
//   NEXT_PUBLIC_ACE_AFFILIATE_PREFIX
//     Ace Hardware affiliate deep-link prefix, same format. Ace stocks Benjamin
//     Moore, so BM colors route their buy CTA to an Ace search (BM .com stays as
//     the "View official color" reference).
//   NEXT_PUBLIC_AWIN_PUBLISHER_ID
//     Awin publisher ID. Optional — defaults to PaintColorHQ's own 3135251.
// Note: Sherwin-Williams has no consumer affiliate program (own stores) — its
// brand link stays plain and Samplize captures that purchase intent instead.

export interface SampleLink {
  label: string;
  url: string;
  /** true once an affiliate ID is configured for this destination */
  affiliate: boolean;
  /** render as the prominent primary CTA */
  primary?: boolean;
}

interface SampleInfo {
  brandSlug: string;
  colorSlug: string;
  brandName: string;
  colorName: string;
  colorNumber?: string | null;
  /**
   * Whether a live Samplize product page exists for this color (colors.samplize_available).
   * Samplize's catalog is not a superset of ours — ~1/3 of our SW colors 404 — so the
   * sample CTA is rendered only when this is true, never blindly. null/undefined =
   * unchecked → CTA hidden (fail safe, no 404). Populated by check-samplize-availability.ts.
   */
  samplizeAvailable?: boolean | null;
  /**
   * Exact samplize.com product handle, used verbatim when it differs from the
   * default `<colorSlug>-12x12` (size-variant `-9x1475` or accent/spelling colors
   * the URL crawl couldn't guess — recovered from the CJ feed). When null/absent,
   * the CTA falls back to `<colorSlug>-12x12`. From colors.samplize_handle.
   */
  samplizeHandle?: string | null;
}

/** Brands Samplize actually stocks peel-and-stick samples for. Behr was added
 *  2026-12-22 (scripts/sync-samplize-behr.ts). Its handles never follow the
 *  `<slug>-12x12` default, so every Behr row carries samplize_handle. */
const SAMPLIZE_BRANDS = new Set(["sherwin-williams", "benjamin-moore", "farrow-ball", "behr"]);

const SAMPLIZE_PREFIX = process.env.NEXT_PUBLIC_SAMPLIZE_AFFILIATE_PREFIX;
// Amazon Associates tag. Defaults to PaintColorHQ's paintcolorhq-20 (the
// tracking ID set in Vercel 2026-07-05), not the sunset GreatPickDeals tag.
const AMAZON_TAG = process.env.NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG || "paintcolorhq-20";
// Awin publisher ID. It is public in every Awin link, so like AMAZON_TAG it has
// a coded fallback and needs no Vercel variable.
const AWIN_PUBLISHER_ID = process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID || "3135251";
// ECOS Paints on Awin (8%, 60-day cookie). ECOS is not a catalog brand.
const ECOS_AWIN_MERCHANT_ID = "92075";
// Wallshoppe on Awin (advertiser 126215), joined 2026-12. Wallpaper only.
const WALLSHOPPE_AWIN_MERCHANT_ID = "126215";
const HOMEDEPOT_PREFIX = process.env.NEXT_PUBLIC_HOMEDEPOT_AFFILIATE_PREFIX;
const LOWES_PREFIX = process.env.NEXT_PUBLIC_LOWES_AFFILIATE_PREFIX;
const ACE_PREFIX = process.env.NEXT_PUBLIC_ACE_AFFILIATE_PREFIX;

/** True when at least one affiliate program is configured — gates the FTC disclosure.
 *  The Amazon tag has a fallback, so this is always true; a disclosure that sits
 *  next to one specific link should check that link's own `affiliate` flag. */
export const AFFILIATE_ENABLED = Boolean(
  SAMPLIZE_PREFIX || AMAZON_TAG || HOMEDEPOT_PREFIX || LOWES_PREFIX || ACE_PREFIX
);

/** True when a non-Amazon program (Samplize or a store) is configured, so
 *  copy that says those links are plain must not be shown. */
export const STORE_AFFILIATE_ENABLED = Boolean(SAMPLIZE_PREFIX || HOMEDEPOT_PREFIX || LOWES_PREFIX || ACE_PREFIX);

/**
 * Tagged Amazon search link. Search links (not ASINs) by design — product
 * listings churn, searches don't, so these never rot. Used by the color-page
 * sample links and the paint-calculator supply list.
 */
export function getAmazonSearchUrl(query: string): string {
  return `https://www.amazon.com/s?k=${encodeURIComponent(query)}&tag=${AMAZON_TAG}`;
}

/**
 * Awin deep link to a page on ecospaints.net. `clickref` names the surface
 * ("nursery-guide") so Awin reports split sales by placement.
 * ECOS's program terms require a visible FTC disclosure naming ECOS and Awin on
 * every page that carries one of these links.
 */
export function getEcosAwinUrl(destination: string, clickref: string): string {
  return `https://www.awin1.com/cread.php?awinmid=${ECOS_AWIN_MERCHANT_ID}&awinaffid=${AWIN_PUBLISHER_ID}&ued=${encodeURIComponent(destination)}&clickref=${encodeURIComponent(clickref)}`;
}

/**
 * Tagged Amazon product link from an ASIN (10 uppercase letters or digits).
 * Throws on a malformed ASIN so a typo fails the build instead of shipping a
 * dead affiliate link.
 */
export function getAmazonProductUrl(asin: string): string {
  if (!/^[A-Z0-9]{10}$/.test(asin)) throw new Error(`Invalid ASIN: ${asin}`);
  return `https://www.amazon.com/dp/${asin}?tag=${AMAZON_TAG}`;
}

/**
 * Awin deep link to a page on wallshoppe.com, same shape as getEcosAwinUrl.
 * Every page that carries one needs a visible disclosure naming Wallshoppe
 * and Awin next to the link.
 */
export function getWallshoppeAwinUrl(destination: string, clickref: string): string {
  return `https://www.awin1.com/cread.php?awinmid=${WALLSHOPPE_AWIN_MERCHANT_ID}&awinaffid=${AWIN_PUBLISHER_ID}&ued=${encodeURIComponent(destination)}&clickref=${encodeURIComponent(clickref)}`;
}

/**
 * Wrap an existing retailer URL in an affiliate deep-link when a program is
 * configured for that retailer. Returns the plain URL + affiliate:false otherwise,
 * so a missing ID never breaks a link. Used on the "Buy at …" retailer links.
 */
export function affiliatizeRetailer(url: string): { url: string; affiliate: boolean } {
  if (HOMEDEPOT_PREFIX && url.includes("homedepot.com")) {
    return { url: `${HOMEDEPOT_PREFIX}${encodeURIComponent(url)}`, affiliate: true };
  }
  if (LOWES_PREFIX && url.includes("lowes.com")) {
    return { url: `${LOWES_PREFIX}${encodeURIComponent(url)}`, affiliate: true };
  }
  if (ACE_PREFIX && url.includes("acehardware.com")) {
    return { url: `${ACE_PREFIX}${encodeURIComponent(url)}`, affiliate: true };
  }
  if (AMAZON_TAG && url.includes("amazon.com")) {
    const sep = url.includes("?") ? "&" : "?";
    return { url: `${url}${sep}tag=${AMAZON_TAG}`, affiliate: true };
  }
  return { url, affiliate: false };
}

export function getSampleLinks(info: SampleInfo): SampleLink[] {
  const query = [info.brandName, info.colorName].filter(Boolean).join(" ");
  const links: SampleLink[] = [];

  // Samplize — peel-and-stick samples (CJ Affiliate, 12%). Only Sherwin-Williams,
  // Benjamin Moore, Farrow & Ball and Behr are stocked, and the product slug matches
  // our colorSlug (SW, BM, F&B; Behr always stores its exact handle), so we deep-link straight
  // to the color's page (e.g. agreeable-gray-7029-12x12) — the highest-intent next
  // step. BUT Samplize's catalog is not a superset of ours, so we render this CTA
  // ONLY when a live product page is confirmed (samplizeAvailable === true);
  // otherwise the page falls back to its Amazon/brand CTAs instead of deep-linking
  // to a 404. See colors.samplize_available / check-samplize-availability.ts.
  if (SAMPLIZE_BRANDS.has(info.brandSlug) && info.colorSlug && info.samplizeAvailable === true) {
    const { url, affiliate } = getSamplizeProductLink(info.colorSlug, info.samplizeHandle, info.colorSlug);
    links.push({
      label: "Order a peel-and-stick sample",
      url,
      affiliate,
      primary: true,
    });
  }

  // Amazon — sample pots, swatch cards, and painting supplies (all brands).
  const amazonUrl = getAmazonSearchUrl(`${query} paint sample`);
  links.push({
    label: "Samples & supplies on Amazon",
    url: amazonUrl,
    affiliate: true,
  });

  // ECOS Paints' color-match link was removed from color pages on 2026-12-12:
  // 6 clicks and no sales in its first 30 days, under the 10-click kill rule.
  // ECOS stays in the nursery color guide (getEcosAwinUrl, clickref "nursery-guide").

  return links;
}

/**
 * Samplize's evergreen bulk offer (CJ link 15736719). Surfaced on multi-color
 * pages (compare, inspiration, palette generator, room visualizer) to nudge
 * sampling several colors at once — bigger basket, and genuinely better for
 * comparing. Single source of truth: update the copy here, or remove this export's
 * usages, if Samplize changes the offer. Factual/no-urgency by design.
 *
 * Checked 2026-10-24 against samplize.com/pages/tiered-promo: free overnight
 * shipping on 10+ samples (a bundle counts as 1), then 1 free sample at 13 and
 * another at 17. The free-sample tiers are left out of the copy; the shipping
 * threshold is the part a visitor can act on.
 */
export const SAMPLIZE_OFFER = {
  short: "ships 10 or more samples free overnight",
};

/** Brands Samplize stocks — exported for surfaces that pre-filter before hitting
 *  the availability check (e.g. the color-identifier match results). */
export const SAMPLIZE_BRAND_SLUGS = SAMPLIZE_BRANDS;

/**
 * Direct Samplize product link for one color — the single source of truth for
 * building the peel-and-stick deep link (used by getSampleLinks on color pages
 * and by /api/samplize-check for tool surfaces). Callers MUST have verified
 * samplize_available first; this builds the URL, it does not gate it.
 * CJ deep link: prefix ends in "?url=", so append the encoded destination, then
 * "&sid=…" so CJ Insights shows which colors/surfaces drive sales.
 */
export function getSamplizeProductLink(
  colorSlug: string,
  handle?: string | null,
  sid?: string,
): { url: string; affiliate: boolean } {
  // Use the exact feed handle when present, else the default `<slug>-12x12`.
  const target = `https://samplize.com/products/${handle || `${colorSlug}-12x12`}`;
  if (!SAMPLIZE_PREFIX) return { url: target, affiliate: false };
  return {
    url: `${SAMPLIZE_PREFIX}${encodeURIComponent(target)}&sid=${encodeURIComponent(sid || colorSlug)}`,
    affiliate: true,
  };
}

/**
 * SID for the sample button at the top of a color page: placement first, so
 * CJ Insights can still total "phone-top" against "desktop-top", then the color
 * so each sale names the page it came from. CJ caps SIDs at 64 characters.
 */
export function topSampleSid(placement: "phone-top" | "desktop-top", colorSlug: string): string {
  return `${placement}-${colorSlug}`.slice(0, 64);
}

/**
 * Generic Samplize "shop all samples" link for multi-color contexts (where we
 * can't deep-link one specific color), with a per-surface SID for CJ attribution.
 * Affiliate-wrapped when NEXT_PUBLIC_SAMPLIZE_AFFILIATE_PREFIX is set, else plain.
 */
export function getSamplizeShopLink(sid: string): { url: string; affiliate: boolean } {
  const target = "https://samplize.com/pages/shop/samples/";
  if (!SAMPLIZE_PREFIX) return { url: target, affiliate: false };
  return {
    url: `${SAMPLIZE_PREFIX}${encodeURIComponent(target)}&sid=${encodeURIComponent(sid)}`,
    affiliate: true,
  };
}
