// "Order peel-and-stick samples of both" on cross-brand match pages. A match
// page is a two-color comparison, and Samplize buyers order several colors at
// once, so when both colors have a live Samplize product the page links to
// both. Two links, not one cart: Samplize is a Shopify store, and a Shopify
// multi-item cart link needs each product's numeric variant ID, which the
// catalog does not store.

import { SAMPLIZE_BRAND_SLUGS, getSamplizeProductLink } from "./affiliate";

export interface SampleBothColor {
  name: string;
  slug: string;
  hex: string;
  brandName: string;
  brandSlug: string;
  samplizeAvailable?: boolean | null;
  samplizeHandle?: string | null;
}

export interface SampleBothLink {
  name: string;
  brandName: string;
  hex: string;
  url: string;
  affiliate: boolean;
}

/** CJ caps a SID at 64 characters. */
const SID_MAX = 64;

/** The CJ SID for the match page of this source color: "match-<sourceSlug>". */
export function sampleBothSid(sourceSlug: string): string {
  return `match-${sourceSlug}`.slice(0, SID_MAX);
}

function qualifies(c: SampleBothColor): boolean {
  return SAMPLIZE_BRAND_SLUGS.has(c.brandSlug) && Boolean(c.slug) && c.samplizeAvailable === true;
}

/** Both colors' Samplize links, source first, or null unless both qualify
 *  (a Samplize brand and a confirmed live product page). */
export function sampleBothLinks(source: SampleBothColor, match: SampleBothColor): [SampleBothLink, SampleBothLink] | null {
  if (!qualifies(source) || !qualifies(match)) return null;
  const sid = sampleBothSid(source.slug);
  const link = (c: SampleBothColor): SampleBothLink => {
    const { url, affiliate } = getSamplizeProductLink(c.slug, c.samplizeHandle, sid);
    return { name: c.name, brandName: c.brandName, hex: c.hex, url, affiliate };
  };
  return [link(source), link(match)];
}
