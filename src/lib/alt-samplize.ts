// Samplize sample links for colors of brands Samplize does not sell (Valspar,
// PPG, Glidden, Dutch Boy, Dunn-Edwards and the rest). The page offers a sample
// of the color's closest match in a brand Samplize does sell, labeled as a
// different paint. Only "Nearly identical" or "Very similar" matches (CIEDE2000
// under 5) qualify, at most two, one per brand, and only ones with a confirmed
// live Samplize product (the brand's closest stocked match).

import { SAMPLIZE_BRAND_SLUGS, getSamplizeProductLink } from "./affiliate";
import { VERY_SIMILAR_MAX, closenessLabel } from "./closeness";

/** How many alternates the color page shows. */
export const ALT_SAMPLIZE_MAX = 2;

export interface AltMatchInput {
  deltaE: number;
  color: { id: string; name: string; slug: string; hex: string; brand: { slug: string; name: string } };
}

export interface SamplizeFlags { available: boolean | null; handle: string | null }

export interface AltSampleLink {
  id: string;
  name: string;
  brandName: string;
  hex: string;
  closeness: string;
  url: string;
  affiliate: boolean;
}

/** True when this page should look for alternates: the brand is not one Samplize sells. */
export function wantsAltSamplize(brandSlug: string): boolean {
  return !SAMPLIZE_BRAND_SLUGS.has(brandSlug);
}

/** Candidates to check availability for: Samplize-brand matches under 5, best
 *  first, capped so the flag lookup stays one small query. */
export const ALT_CANDIDATE_CAP = 20;

export function altSamplizeCandidates(matches: AltMatchInput[]): AltMatchInput[] {
  return matches
    .filter((m) => SAMPLIZE_BRAND_SLUGS.has(m.color.brand.slug) && m.deltaE < VERY_SIMILAR_MAX)
    .sort((a, b) => a.deltaE - b.deltaE)
    .slice(0, ALT_CANDIDATE_CAP);
}

/** The links to render: per brand, the closest candidate with a live Samplize
 *  product; at most two brands, closest first. */
export function altSamplizeLinks(
  candidates: AltMatchInput[],
  flags: Map<string, SamplizeFlags>,
  colorSlug: string,
): AltSampleLink[] {
  const sid = `alt-${colorSlug}`.slice(0, 64);
  const out: AltSampleLink[] = [];
  const brands = new Set<string>();
  for (const m of candidates) {
    const f = flags.get(m.color.id);
    if (!f || f.available !== true || brands.has(m.color.brand.slug)) continue;
    brands.add(m.color.brand.slug);
    const { url, affiliate } = getSamplizeProductLink(m.color.slug, f.handle, sid);
    out.push({
      id: m.color.id,
      name: m.color.name,
      brandName: m.color.brand.name,
      hex: m.color.hex,
      closeness: closenessLabel(m.deltaE),
      url,
      affiliate,
    });
    if (out.length === ALT_SAMPLIZE_MAX) break;
  }
  return out;
}
