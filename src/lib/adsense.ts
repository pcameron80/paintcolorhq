import { isNonTrackedPath } from "./consent";

// AdSense publisher id. It matches the google.com line in public/ads.txt.
export const ADSENSE_CLIENT = "ca-pub-6269963973031881";

export const ADSENSE_SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;

/**
 * Where the AdSense loader may run, before consent is considered: the
 * production host only (previews and local dev would serve or log ads against
 * the live account), and never on the embed widget or the private dashboard.
 */
export function adSensePageAllowed(hostname: string, pathname: string): boolean {
  return hostname === "www.paintcolorhq.com" && !isNonTrackedPath(pathname);
}

// Manual ad units (Philip's standing rule, docs/plans/2026-03-10-adsense-integration.md:
// manual placement, never Auto ads; no ads above the fold; 2 or 3 per page at
// most; fixed sizes; no sticky or interstitial units; none on utility pages).
// Slot ids come from AdSense > Ads > By ad unit. An empty id renders nothing,
// so a placement stays dark until its unit exists.
export const AD_SLOTS = {
  colorAfterMatches: "6019356582",
  colorBeforeSimilar: "1729978976",
  brandAfterGrid: "4514703227",
} as const;

export type AdSlotName = keyof typeof AD_SLOTS;

/** Reserved height in px, so the page does not shift when the ad fills. */
export const AD_UNIT_MIN_HEIGHT = 280;
