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

// Manual ad units. Rules (loosened 2026-12-05, see docs/monetization.md):
// in-page units are placed by hand, never by Auto ads; one unit may sit right
// under a page's main answer, never inside a tool; long pages (color, brand,
// guides) carry 3 to 4 units spaced between sections, never two back to back;
// every unit keeps a fixed-height box; one mobile bottom anchor is allowed
// (anchorAllowed below); no vignettes or other interstitials; none on utility
// pages. Hub pages carry none except three (added 2026-12-05): the brand A to Z
// lists, the /colors index and the /match index, one low unit each. The
// homepage and the other index pages stay ad-free.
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
  colorAfterAnswer: { id: COLOR_A, kind: "display" },
  colorAfterMatches: { id: COLOR_A, kind: "display" },
  colorBeforeSimilar: { id: COLOR_B, kind: "display" },
  colorBeforeFaq: { id: COLOR_B, kind: "display" },
  brandAfterAlternatives: { id: BRAND, kind: "display" },
  brandAfterGrid: { id: BRAND, kind: "display" },
  brandBeforeFaq: { id: BRAND, kind: "display" },
  colorGridInFeed: { id: "4869926448", kind: "in-feed", layoutKey: "-fb+5w+4e-db+86" }, // "brand grid infeed", brand + family grids
  blogMidArticle: { id: "4609412856", kind: "in-article" }, // "blog in-article"
  blogAfterArticle: { id: "4609412856", kind: "in-article" },
  blogBeforeTools: { id: BLOG, kind: "display" },
  inspirationAfterPalette: { id: BLOG, kind: "display" },
  matchAfterResult: { id: MATCH, kind: "display" },
  matchTableInFeed: { id: "6605854951", kind: "in-feed", layoutKey: "-fb+5w+4e-db+86" }, // "match table infeed"
  matchAfterFaq: { id: MATCH, kind: "display" },
  searchAfterResults: { id: SEARCH, kind: "display" },
  brandAtoZ: { id: BRAND, kind: "display" },
  colorsIndexAfterFamilies: { id: COLOR_B, kind: "display" },
  matchIndexAfterPairs: { id: MATCH, kind: "display" },
  toolAfterIntro: { id: TOOLS, kind: "display" },
  toolBeforeFaq: { id: TOOLS, kind: "display" },
} as const satisfies Record<string, AdSlot>;

export type AdSlotName = keyof typeof AD_SLOTS;

/** Reserved height in px for display units, so the page does not shift when the ad fills. */
export const AD_UNIT_MIN_HEIGHT = 280;
/** Reserved height for in-feed and in-article (fluid) units. */
export const AD_FLUID_MIN_HEIGHT = 150;

/** Slots whose box is reserved from the server render, so the content under
 *  them never moves when the ad loads: the high units, plus the hub units.
 *  A to Z visitors often land on or jump to a letter (#m), so a box inserted
 *  above it after hydration would push the list they are reading. */
export const RESERVED_SLOTS: ReadonlySet<AdSlotName> = new Set<AdSlotName>([
  "colorAfterAnswer",
  "matchAfterResult",
  "brandAtoZ",
  "colorsIndexAfterFamilies",
  "matchIndexAfterPairs",
]);

/**
 * "collapsed-bottom" = the regular anchor bar, bottom only. Plain "bottom" also
 * allows Google's collapsible anchor, which opened at 338 px on a 812 px phone
 * screen (2026-12-05); the regular bar measured 87 px.
 */
export const ANCHOR_OVERLAYS = "collapsed-bottom";

/** Widest viewport that gets the bottom anchor, in px. AdSense counts screens
 *  over 1000 px as desktop. */
export const ANCHOR_MAX_WIDTH = 999;

// Content pages only. Tools and compare are left out so the bar never covers a
// tool's controls; the homepage and utility pages carry no ads at all.
const ANCHOR_PATHS = [/^\/colors\//, /^\/match\//, /^\/brands\/[^/]+/, /^\/blog\/[^/]+/, /^\/inspiration\/[^/]+/];

/**
 * Whether the loader asks AdSense for its bottom anchor (data-overlays, value
 * ANCHOR_OVERLAYS).
 * That attribute turns the anchor on even with Auto ads off in the dashboard,
 * and nothing else: no vignettes, no auto-placed in-page units.
 */
export function anchorAllowed(pathname: string, viewportWidth: number): boolean {
  return viewportWidth <= ANCHOR_MAX_WIDTH && ANCHOR_PATHS.some((re) => re.test(pathname));
}
