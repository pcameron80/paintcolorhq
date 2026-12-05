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
// manual placement, never Auto ads; no ads above the fold; 3 per page at most;
// fixed sizes; no sticky or interstitial units; none on utility pages).
// Ids come from AdSense > Ads > By ad unit. An empty id renders nothing, so a
// placement stays dark until its unit exists. One unit may serve several
// placements; AdSense reports per unit, so keep one unit per page type.
export type AdKind = "display" | "in-feed" | "in-article";
export interface AdSlot {
  id: string;
  kind: AdKind;
  /** In-feed units only: the data-ad-layout-key from the AdSense snippet. */
  layoutKey?: string;
}

const COLOR_A = "6019356582"; // "color after matches"
const COLOR_B = "1729978976"; // "color before similar"
const BRAND = "4514703227"; // "brand after grid"
const BLOG = "5675916669"; // "blog"
const MATCH = "8650610541"; // "match"
const SEARCH = "6024447206"; // "search"
const TOOLS = "5979168991"; // "tools"

export const AD_SLOTS = {
  colorAfterMatches: { id: COLOR_A, kind: "display" },
  colorBeforeSimilar: { id: COLOR_B, kind: "display" },
  colorBeforeFaq: { id: COLOR_B, kind: "display" },
  brandAfterGrid: { id: BRAND, kind: "display" },
  colorGridInFeed: { id: "4869926448", kind: "in-feed", layoutKey: "-fb+5w+4e-db+86" }, // "brand grid infeed", brand + family grids
  blogAfterArticle: { id: "4609412856", kind: "in-article" }, // "blog in-article"
  blogBeforeTools: { id: BLOG, kind: "display" },
  inspirationAfterPalette: { id: BLOG, kind: "display" },
  matchAfterMethod: { id: MATCH, kind: "display" },
  matchBeforeExplore: { id: MATCH, kind: "display" },
  matchTableInFeed: { id: "6605854951", kind: "in-feed", layoutKey: "-fb+5w+4e-db+86" }, // "match table infeed"
  matchAfterFaq: { id: MATCH, kind: "display" },
  searchAfterResults: { id: SEARCH, kind: "display" },
  toolAfterIntro: { id: TOOLS, kind: "display" },
  toolBeforeFaq: { id: TOOLS, kind: "display" },
} as const satisfies Record<string, AdSlot>;

export type AdSlotName = keyof typeof AD_SLOTS;

/** Reserved height in px for display units, so the page does not shift when the ad fills. */
export const AD_UNIT_MIN_HEIGHT = 280;
/** Reserved height for in-feed and in-article (fluid) units. */
export const AD_FLUID_MIN_HEIGHT = 150;
