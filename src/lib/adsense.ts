import { isNonTrackedPath } from "./consent";
import { MEDIAVINE_ENABLED } from "./mediavine";

// AdSense publisher id. It matches the google.com line in public/ads.txt.
export const ADSENSE_CLIENT = "ca-pub-6269963973031881";

export const ADSENSE_SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;

/**
 * Where the AdSense loader may run, before consent is considered: the
 * production host only (previews and local dev would serve or log ads against
 * the live account), and never on the embed widget or the private dashboard.
 * Off everywhere once Journey by Mediavine is on, so only one network serves ads.
 */
export function adSensePageAllowed(hostname: string, pathname: string): boolean {
  return !MEDIAVINE_ENABLED && hostname === "www.paintcolorhq.com" && !isNonTrackedPath(pathname);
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
export type AdKind = "display" | "in-feed";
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
  colorAfterAnswer: { id: "7970127266", kind: "display" }, // "paintcolorhq color after answer", own unit since 2026-12-20
  colorAfterMatches: { id: COLOR_A, kind: "display" },
  colorBeforeFaq: { id: COLOR_B, kind: "display" },
  brandAfterAlternatives: { id: BRAND, kind: "display" },
  brandAfterGrid: { id: BRAND, kind: "display" },
  brandBeforeFaq: { id: "6657045593", kind: "display" }, // "paintcolorhq brand before faq", own unit since 2026-12-20
  colorGridInFeed: { id: "4869926448", kind: "in-feed", layoutKey: "-fb+5w+4e-db+86" }, // "brand grid infeed", brand + family grids
  // Both used the fluid "blog in-article" unit (4609412856) until 2026-12-05.
  // Fluid in-article ads cannot take an exact size and served 280 to 812 px
  // tall, so these are display units at the exact sizes below.
  blogMidArticle: { id: "3751167308", kind: "display" }, // "paintcolorhq blog mid article", own unit since 2026-12-20
  blogAfterArticle: { id: BLOG, kind: "display" },
  blogBeforeTools: { id: BLOG, kind: "display" },
  inspirationAfterPalette: { id: BLOG, kind: "display" },
  matchAfterResult: { id: MATCH, kind: "display" },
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
/** Reserved height for in-feed (fluid) rows. */
export const AD_FLUID_MIN_HEIGHT = 150;
/** An in-page unit loads once its box is within about one viewport of the
 *  screen (IntersectionObserver rootMargin; percentages are of the viewport). */
export const AD_LAZY_ROOT_MARGIN = "100% 0px 100% 0px";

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

/** Widest viewport that counts as a phone for ad sizing, in px. */
export const PHONE_MAX_WIDTH = 767;

/** Exact display size on tablets and desktops: the 336x280 large rectangle,
 *  as tall as the reserved box, so the box and the ad match exactly. */
export const WIDE_AD_SIZE = { width: 336, height: 280 } as const;

/**
 * Exact ad size for a phone (AdSense's "exact size per screen width" method,
 * support.google.com/adsense/answer/9183363): 300x250, or 250x250 when the
 * screen is too narrow for 300 px plus the page's 24 px gutters. Always within
 * the 280 px reserved box. null above PHONE_MAX_WIDTH.
 */
export function phoneAdSize(viewportWidth: number): { width: number; height: number } | null {
  if (viewportWidth > PHONE_MAX_WIDTH) return null;
  return viewportWidth >= 348 ? { width: 300, height: 250 } : { width: 250, height: 250 };
}

/** Exact size for a display unit at any viewport width: the phone size, or
 *  WIDE_AD_SIZE above PHONE_MAX_WIDTH. */
export function displayAdSize(viewportWidth: number): { width: number; height: number } {
  return phoneAdSize(viewportWidth) ?? { ...WIDE_AD_SIZE };
}

export interface AdPresentation {
  slotId: string;
  /** Exact width and height in px, or null for fluid in-feed rows. */
  exact: { width: number; height: number } | null;
  /** data-ad-* attributes for fluid in-feed rows. Empty for exact sizes: the
   *  exact-size method requires dropping data-ad-format and
   *  data-full-width-responsive. */
  formatProps: Record<string, string>;
}

/**
 * How one unit renders at a given viewport width. Display units always get an
 * exact size, so no in-page ad can grow past its 280 px box: responsive units
 * served 375 to 812 px tall on a 375 px phone and 280 or 305 px on a 1366 px
 * desktop, where a 25 px growth in view pushed the FAQ down (2026-12-05).
 * In-feed rows stay fluid: they measured 120 px on desktop and 135 to 150 px
 * on a phone, inside their 150 px box.
 */
export function adPresentation(unit: AdSlot, viewportWidth: number): AdPresentation {
  if (unit.kind === "in-feed") {
    return { slotId: unit.id, exact: null, formatProps: { "data-ad-format": "fluid", "data-ad-layout-key": unit.layoutKey ?? "" } };
  }
  return { slotId: unit.id, exact: displayAdSize(viewportWidth), formatProps: {} };
}
