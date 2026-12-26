import { jsonLd } from "@/lib/json-ld";
import { lrvSchemaProperty } from "@/lib/lrv-note";
import { AdUnit } from "@/components/ad-unit";
import { ColorDecisionGuide } from "@/components/color-decision-guide";
import { extractVariantSuffix, isColorIndexable } from "@/lib/indexing";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { LighterDarker } from "@/components/lighter-darker";
import { ColorCard } from "@/components/color-card";
import { ComplementaryColors } from "@/components/complementary-colors";
import { CuratedPalettes } from "@/components/curated-palettes";
import { SaveToProject } from "@/components/save-to-project";
import { ShareButton } from "@/components/share-button";
import { PinterestSaveButton } from "@/components/pinterest-save-button";
import { permanentRedirect } from "next/navigation";
import { getColorBySlug, getColorSlugByNumber, getCrossBrandMatches, getNearbyColorsFromSameBrand, getMoreFromFamily, getSamplizeFlags } from "@/lib/queries";
import { altSamplizeCandidates, altSamplizeLinks, wantsAltSamplize } from "@/lib/alt-samplize";
import { closestPaints, roomPairings } from "@/lib/paint-catalog";
import { generateColorLede, nearestMatchesPerBrand } from "@/lib/color-description";
import { buildColorFaq, buildPinDescription, codeForCopy, colorMetadataText, pageUndertone } from "@/lib/color-page-copy";
import { withManufacturerFamily } from "@/lib/manufacturer-family";
import { colorLastmod } from "@/lib/content-dates";
import { codeSuffix, displayColorNumber } from "@/lib/text";
import { getColorEditorial } from "@/lib/color-editorial";
import { SamplizeOffer } from "@/components/samplize-offer";
import { getUndertoneDotClass } from "@/lib/undertone-utils";
import { getRetailerLinks, isAffiliateRetailer } from "@/lib/retailer-links";
import { getSampleLinks, getSamplizeProductLink, topSampleSid, getSamplizeShopLink, SAMPLIZE_OFFER, affiliatizeRetailer, AFFILIATE_ENABLED } from "@/lib/affiliate";
import { TrackPage } from "@/components/track-page";
import { TrackedLink } from "@/components/tracked-link";
import { PairingSelector } from "@/components/pairing-selector";
import { CoordinatingColors } from "@/components/coordinating-colors";
import { coordinatingFaq, coordinatingPreview, getCoordinatingSet } from "@/lib/coordinating-colors";
import { prefersDarkText, swatchTextColor } from "@/lib/readable-text";
import { POPULAR_COLOR_SLUGS, MAJOR_MATCH_BRANDS } from "@/lib/popular-colors";
import { matchPairsForColor } from "@/lib/match-pairs";
import { COTY_BY_COLOR } from "@/lib/color-of-the-year";
import { formerNameFor } from "@/lib/former-names";
import { closenessLabel, closenessTier } from "@/lib/closeness";
import { availabilityStatus, RETIRED_MATCH_TOOLTIP } from "@/lib/availability";
import { findHueBand } from "@/lib/hue-bands";
import { HEAD_COLOR_PUSH } from "@/lib/head-colors";
import { urbanist } from "@/lib/redesign-font";
import "@/app/redesign.css";

export const revalidate = 2592000; // 30d — static color/match/brand data; redeploys pick up data changes

// Pre-render popular colors at build time; all others are generated on
// demand and cached via ISR (revalidate=3600) on first visit. Without
// generateStaticParams Next.js 16 falls back to fully dynamic SSR for
// dynamic route segments — `revalidate` alone does not opt in.
// https://nextjs.org/docs/app/api-reference/functions/generate-static-params#dynamic-segments-without-generatestaticparams
//
// POPULAR_COLOR_SLUGS lives in src/lib/popular-colors.ts so it can be
// shared with the sitemap match-individual shard.

export async function generateStaticParams() {
  // Verify each slug exists in the database before claiming it as a static
  // param — protects the build from stale entries when a slug gets renamed.
  // A transient Supabase error on one slug skips that slug (it renders on
  // demand instead) rather than failing the whole build.
  const verified = await Promise.all(
    POPULAR_COLOR_SLUGS.map(async (params) => {
      try {
        const color = await getColorBySlug(params.brandSlug, params.colorSlug);
        return color ? params : null;
      } catch {
        return null;
      }
    }),
  );
  return verified.filter((p): p is { brandSlug: string; colorSlug: string } => p !== null);
}

function hexToHsl(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return [h * 360, s * 100, l * 100];
}

function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s = s / 100;
  l = l / 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function isLightColor(hex: string): boolean {
  const [, , l] = hexToHsl(hex);
  return l > 55;
}

// Descriptions use a colon, not an em dash.
function resolveHarmonies(color: Awaited<ReturnType<typeof getColorBySlug>> & {}) {
  const sep = ": ";
  const hex = color.hex;
  const [h, s, l] = hexToHsl(hex);
  const rawHarmonies = [
    { name: "Complementary", description: `Opposite on the color wheel${sep}creates vibrant contrast`, colors: [{ hex, label: "Base" }, { hex: hslToHex(h + 180, s, l), label: "Complement" }] },
    { name: "Analogous", description: `Adjacent colors${sep}creates a harmonious, cohesive feel`, colors: [{ hex: hslToHex(h - 30, s, l), label: "Adjacent" }, { hex, label: "Base" }, { hex: hslToHex(h + 30, s, l), label: "Adjacent" }] },
    { name: "Triadic", description: `Evenly spaced${sep}balanced and colorful`, colors: [{ hex, label: "Base" }, { hex: hslToHex(h + 120, s, l), label: "Triad" }, { hex: hslToHex(h + 240, s, l), label: "Triad" }] },
    { name: "Split Complementary", description: `Softer alternative to complementary${sep}less tension, still dynamic`, colors: [{ hex, label: "Base" }, { hex: hslToHex(h + 150, s, l), label: "Split" }, { hex: hslToHex(h + 210, s, l), label: "Split" }] },
  ];
  return rawHarmonies.map((harmony) => {
    const partners = harmony.colors.filter((c) => c.label !== "Base");
    const matches = closestPaints(partners.map((c) => c.hex), { avoid: [hex] });
    return {
      name: harmony.name, description: harmony.description,
      colors: harmony.colors.map((c) => {
        const match = c.label === "Base" ? color : matches[partners.indexOf(c)];
        return { label: c.label, paletteHex: c.hex, matchHex: match?.hex ?? c.hex, matchName: match?.name ?? null, matchBrandSlug: match?.brand.slug ?? null, matchColorSlug: match?.slug ?? null };
      }),
    };
  });
}

interface PageProps { params: Promise<{ brandSlug: string; colorSlug: string }>; }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { brandSlug, colorSlug } = await params;
  const rawColor = await getColorBySlug(brandSlug, colorSlug);
  if (!rawColor) {
    // Slug-renamed redirect: Google still has old slugs like /benjamin-moore/blue-736
    // indexed at decent positions. Resolve via color number -> canonical slug
    // (src/lib/color-number.ts). Doing this in generateMetadata (not just the page
    // body) makes Next.js short-circuit with a real 308 instead of streaming the
    // not-found UI alongside a meta refresh, which Googlebot indexes as a soft-404.
    // This replaced the middleware lookup, which ran ahead of the CDN cache on
    // every request. The target is the canonical URL, no query string, one hop.
    await redirectRenamedSlug(brandSlug, colorSlug);
    // notFound() here, not only in the page body: once the page starts
    // streaming the status is locked at 200, which Google records as a
    // soft 404. Metadata resolves first, so this returns a real 404.
    notFound();
  }
  const url = `https://www.paintcolorhq.com/colors/${brandSlug}/${colorSlug}`;
  const isHeadColor = HEAD_COLOR_PUSH.includes(`${brandSlug}/${colorSlug}`);
  const color = isHeadColor ? rawColor : withManufacturerFamily(rawColor, brandSlug, colorSlug);
  const colorNum = codeForCopy(color, isHeadColor);
  const variant = extractVariantSuffix(colorSlug, color.color_number);
  const shouldIndex = isColorIndexable(color);
  // Title and description (src/lib/color-page-copy.ts). Every unreviewed,
  // non-head page uses the title-test winner (src/lib/title-test.ts, rolled out
  // 2026-11-03), at 60 characters or fewer; REVIEWED_COLOR_PAGES keep their
  // hand-set titles and head colors keep their pre-rollout strings. The match
  // list is the same cached fetch the page body uses.
  const { title, description } = colorMetadataText({ color, brandSlug, colorSlug, matches: await getCrossBrandMatches(color.id), isHead: isHeadColor });
  return {
    title,
    description,
    alternates: { canonical: url },
    ...(!shouldIndex && { robots: { index: false, follow: true } }),
    openGraph: {
      title: `${color.name}${colorNum} by ${color.brand.name}${variant}`,
      description: `${color.name} (${color.hex.toUpperCase()}) by ${color.brand.name}${variant}. Find closest matches from other brands.`,
      url,
      images: [{ url: `/api/og?hex=${encodeURIComponent(color.hex)}&name=${encodeURIComponent(color.name)}&brand=${encodeURIComponent(color.brand.name)}`, width: 1200, height: 630, alt: `${color.name} paint color swatch` }],
    },
  };
}

async function redirectRenamedSlug(brandSlug: string, colorSlug: string): Promise<void> {
  const correctSlug = await getColorSlugByNumber(brandSlug, colorSlug);
  if (correctSlug && correctSlug !== colorSlug) permanentRedirect(`/colors/${brandSlug}/${correctSlug}`);
}

// JSON-LD helper — content is server-generated from trusted database values only
function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}

export default async function ColorPage({ params }: PageProps) {
  const { brandSlug, colorSlug } = await params;
  const rawColor = await getColorBySlug(brandSlug, colorSlug);

  if (!rawColor) {
    await redirectRenamedSlug(brandSlug, colorSlug);
    notFound();
  }

  // Head-color pages keep their body fixed during the 2026-10-11 push, so the
  // hue-band and match-hub links below skip them, and the lede, FAQ, visualizer
  // link, sample CTA rel, Room Palettes swatch, undertone and em dashes keep
  // their pre-push output. Everything else shows the manufacturer's family
  // where it differs from ours (src/lib/manufacturer-family.ts).
  const isHeadColor = HEAD_COLOR_PUSH.includes(`${brandSlug}/${colorSlug}`);
  const color = isHeadColor ? rawColor : withManufacturerFamily(rawColor, brandSlug, colorSlug);

  const [matches, { similar: similarColors, lighter, darker }, moreFromFamily] = await Promise.all([
    getCrossBrandMatches(color.id),
    getNearbyColorsFromSameBrand(color),
    getMoreFromFamily({ id: color.id, color_family: color.color_family, brand_id: color.brand_id }),
  ]);
  // Phones: compact match rows and a shorter hero. On mobile, color-page
  // landings scrolled a third of the 19-screen page on average and the match
  // grid alone was ~5 screens of 144px swatch cards (Plausible, 7 days to
  // 2026-10-27). Head-color page bodies stay frozen until 2026-11-27.
  const compactMobile = !isHeadColor;
  // Phone rhythm (below md only; md and up keep the desktop values): sections
  // sit 40px apart, the profile section 48px. Head colors keep every old class.
  const secPad = compactMobile ? "py-10 md:py-16" : "py-16";
  // Swatch grids become one-row scroll-snap rails on phones. Every card stays
  // in the DOM with the same link; md and up are the same 3 and 6 column grids.
  const railClass = compactMobile
    ? "mt-6 -mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:mt-8 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-6"
    : "mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6";
  // Bottom card stacks: tight tonal rows on phones, the old bordered cards at md and up.
  const exploreCardClass = compactMobile
    ? "group block rounded-xl bg-surface-container-low px-4 py-3 transition-all duration-500 md:bg-surface-container-lowest md:p-8 md:border md:border-outline-variant/10 md:text-center md:hover:shadow-lg"
    : "group bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/10 text-center hover:shadow-lg transition-all duration-500";
  const readCardClass = compactMobile
    ? "group block rounded-xl bg-surface-container-low px-4 py-3 transition-all duration-500 md:bg-surface-container-lowest md:p-8 md:border md:border-outline-variant/10 md:hover:shadow-lg"
    : "group bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/10 hover:shadow-lg transition-all duration-500";
  const descClass = compactMobile ? "mt-0.5 text-sm text-on-surface-variant md:mt-2" : "mt-2 text-sm text-on-surface-variant";
  const railItemClass = compactMobile ? "w-[42%] max-w-[11rem] shrink-0 snap-start md:contents" : "";
  const colorLede = generateColorLede(color, matches, { legacy: isHeadColor });
  const brandMatrix = nearestMatchesPerBrand(matches);
  // The strip under the hero leads with brands most stores carry, then fills
  // with the rest by closeness. A Kilz or Hirshfield's match first is less use
  // to someone standing in a Home Depot.
  const majorRank = (slug: string) => {
    const i = (MAJOR_MATCH_BRANDS as readonly string[]).indexOf(slug);
    return i === -1 ? 99 : i;
  };
  // Links to this color's sitemap match pages, which no color page linked
  // before 2026-11-08. Head colors are left out until their body freeze ends
  // (2026-11-27, see head-colors.ts).
  const matchPages = isHeadColor ? [] : matchPairsForColor(brandSlug, color.slug).map((p) => ({
    path: p.path,
    brandName: matches.find((m) => m.match_color.brand.slug === p.targetBrand)?.match_color.brand.name ?? p.targetBrand,
  }));
  const brandStrip = [...brandMatrix].sort((a, b) => majorRank(a.match_color.brand.slug) - majorRank(b.match_color.brand.slug)).slice(0, 6);
  const hueBand = isHeadColor ? undefined : findHueBand({ l: color.lab_l, a: color.lab_a, b: color.lab_b_val });
  const availabilityNote = availabilityStatus(color.brand.slug, color.brand.name, color.color_number, color.availability);
  // Curated, hand-written review for high-demand colors (null for the long tail).
  const curatedEditorial = getColorEditorial(brandSlug, colorSlug);
  const retailerLinks = getRetailerLinks(color.brand.slug, color.brand.name, color.name, color.color_number ?? undefined, color.color_family ?? undefined);
  const sampleLinks = getSampleLinks({ brandSlug: color.brand.slug, colorSlug: color.slug, brandName: color.brand.name, colorName: color.name, colorNumber: color.color_number, samplizeAvailable: color.samplize_available, samplizeHandle: color.samplize_handle });
  // Samplize is stocked + confirmed live for this color (getSampleLinks sets
  // primary only in that branch). Powers the two extra placements added for the
  // CTA-visibility pass — hero pill chip (sid=hero) and matrix-foot line
  // (sid=matrix) — each with its own SID so CJ Insights can rank placements.
  const samplizeStocked = sampleLinks.some((l) => l.primary);
  const matrixSampleLink = samplizeStocked ? getSamplizeProductLink(color.slug, color.samplize_handle, "matrix") : null;
  // For brands stocked at an affiliate big-box (Behr/PPG/Valspar/Kilz/Glidden),
  // the big-box is the SINGLE buy CTA and the brand's own $0 .com is demoted to a
  // small "View official color" reference link below the buttons — not a competing
  // buy button (it leaks the click to a dead end). Brands with no marketplace
  // (SW/BM/Dunn-Edwards/Dutch Boy/specialty) keep every link as a buy button —
  // their own .com IS the buy CTA; Amazon is the monetizable fallback.
  //
  // Farrow & Ball has no marketplace, but when Samplize stocks the color the
  // Samplize link is the buy CTA and F&B's own page is the reference link too.
  const hasAffiliateRetailer = retailerLinks.some((l) => isAffiliateRetailer(l.retailerName));
  const brandLinkIsReference = hasAffiliateRetailer || (samplizeStocked && brandSlug === "farrow-ball");
  const buyRetailerLinks = hasAffiliateRetailer ? retailerLinks.filter((l) => isAffiliateRetailer(l.retailerName)) : brandLinkIsReference ? [] : retailerLinks;
  const officialColorLinks = hasAffiliateRetailer ? retailerLinks.filter((l) => !isAffiliateRetailer(l.retailerName)) : brandLinkIsReference ? retailerLinks : [];
  // Shopping CTAs in monetization-priority order: Samplize hero → buy retailer
  // (Home Depot/Lowe's, affiliate once live) → Amazon last. The first one is the
  // filled darker-teal "buy" hero (so every page has a focal point); the rest
  // are teal-outlined.
  const shoppingCtas = [
    // rel="sponsored" only when the Samplize link is actually affiliate-wrapped.
    ...sampleLinks.filter((l) => l.primary).map((l) => ({ key: l.label, href: l.url, label: `${l.label} of ${color.name}`, shortLabel: l.label, sponsored: l.affiliate })),
    ...buyRetailerLinks.map((l) => {
      const a = affiliatizeRetailer(l.url);
      return { key: l.retailerName, href: a.url, label: `Buy at ${l.retailerName}`, shortLabel: `Buy at ${l.retailerName}`, sponsored: a.affiliate };
    }),
    ...sampleLinks.filter((l) => !l.primary).map((l) => ({ key: l.label, href: l.url, label: l.label, shortLabel: l.label, sponsored: true })),
  ];
  // Whether any shopping link besides Amazon is affiliate-wrapped right now
  // (Samplize or a store prefix set in Vercel). The disclosure says so only
  // when it is true, so it never claims those links are plain once one isn't.
  // Brands Samplize does not sell: offer a sample of the closest Samplize-brand
  // match (under 5, live product, at most two), labeled as a different paint.
  const altCandidates = wantsAltSamplize(color.brand.slug)
    ? altSamplizeCandidates(matches.map((m) => ({ deltaE: Number(m.delta_e_score), color: m.match_color })))
    : [];
  const altSamples = altCandidates.length
    ? altSamplizeLinks(altCandidates, await getSamplizeFlags(altCandidates.map((c) => c.color.id)), color.slug)
    : [];
  const otherAffiliateLinks =
    altSamples.some((l) => l.affiliate) ||
    sampleLinks.some((l) => l.primary && l.affiliate) ||
    buyRetailerLinks.some((l) => affiliatizeRetailer(l.url).affiliate);
  // Sample action at the top of the page: the same first CTA that leads
  // "Get this color". A Samplize primary gets its own SID per placement and color so CJ
  // Insights can tell them apart; retailer links have no SID.
  const topCta = (placement: "phone-top" | "desktop-top") => {
    const first = shoppingCtas[0];
    if (!first) return null;
    const isSamplize = sampleLinks[0]?.primary && first.key === sampleLinks[0].label;
    if (isSamplize) return { ...first, href: getSamplizeProductLink(color.slug, color.samplize_handle, topSampleSid(placement, color.slug)).url };
    // Never lead with a store link right under a "discontinued" notice.
    return color.availability === "discontinued" ? null : first;
  };
  const phoneCta = topCta("phone-top");
  const heroCta = topCta("desktop-top");
  // Phones only: the page's first shopping CTA, one tap from the match strip.
  // On a phone the first buy link used to sit four screens down (eight on the
  // head colors, where this goes above the step nav). The full disclosure
  // stays in "Get this color".
  const phoneTop = phoneCta && (
    <div className={`px-6 pb-6 md:hidden${isHeadColor ? " pt-6" : ""}`}>
      <a
        href={phoneCta.href}
        target="_blank"
        rel={`${phoneCta.sponsored ? "sponsored " : ""}nofollow noopener noreferrer`}
        className="block w-full rounded-xl bg-secondary px-6 py-3 text-center font-headline text-sm font-bold text-on-secondary shadow-lg shadow-secondary/20"
      >
        {phoneCta.label}
      </a>
      <p className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-on-surface-variant">
        <a href="#sample-options" className="py-2 text-sm font-semibold text-primary underline underline-offset-4">More ways to buy</a>
        {phoneCta.sponsored && <span>Affiliate link. We may earn a commission at no cost to you.</span>}
      </p>
    </div>
  );
  const harmonies = resolveHarmonies(color);
  const light = compactMobile ? prefersDarkText(color.hex) : isLightColor(color.hex);
  const textClass = light ? "text-on-surface" : "text-on-primary";
  // Ordinary pages drop the muted tint and opacity: both failed 4.5:1 on mid-tones.
  const textMutedClass = compactMobile ? textClass : light ? "text-on-surface-variant" : "text-on-primary/80";
  const heroFocus = compactMobile ? " focus-ring-swatch" : "";

  // FAQ items and the Pinterest description (src/lib/color-page-copy.ts), which
  // also feed the FAQPage JSON-LD. The undertone label goes through
  // displayUndertone() on every surface, head colors included.
  const lrv = color.lrv != null ? Number(color.lrv) : null;
  const undertone = pageUndertone(color, isHeadColor);
  const codeText = codeForCopy(color, isHeadColor);
  // Pilot pages (src/lib/coordinating-colors.ts) show our own named set in place
  // of the generated Room Palettes. If a partner color ever stops resolving, or
  // is retired, the page goes back to the generated palettes.
  const coordinatingSet = getCoordinatingSet(brandSlug, colorSlug);
  const partnerRows = coordinatingSet
    ? await Promise.all(coordinatingSet.partners.map((p) => getColorBySlug(...(p.key.split("/") as [string, string]))))
    : [];
  const partners = partnerRows.filter((p): p is NonNullable<typeof p> => p !== null && p.availability !== "retired");
  const previewPaint = (c: typeof color) => ({ name: c.name, hex: c.hex, code: c.color_number ? displayColorNumber(c.brand.slug, c.color_number) : null });
  const coordinating = coordinatingSet && partners.length === coordinatingSet.partners.length
    ? { set: coordinatingSet, partners, partnerMatches: await Promise.all(partners.map((p) => getCrossBrandMatches(p.id))) }
    : null;
  const pairings = roomPairings({ hex: color.hex, brandId: color.brand_id });
  const faqItems = [
    ...(coordinating ? [coordinatingFaq(color.name, coordinating.set, coordinating.partners)] : []),
    ...buildColorFaq(color, matches, isHeadColor),
  ];

  // Pinterest pin metadata — the browser extension and Save button look for
  // data-pin-media + data-pin-description on a hidden element to find a
  // higher-quality vertical (2:3) image for the saved pin.
  const pinParams = new URLSearchParams({
    hex: color.hex,
    name: color.name,
    brand: color.brand.name,
  });
  if (color.color_number) pinParams.set("code", color.color_number);
  if (color.lrv != null) pinParams.set("lrv", String(Math.round(Number(color.lrv))));
  if (color.color_family) pinParams.set("family", color.color_family);
  const pinImageUrl = `https://www.paintcolorhq.com/api/pin?${pinParams.toString()}`;
  const pinDescription = buildPinDescription(color, isHeadColor);

  return (
    <div className="min-h-screen bg-surface">
      <TrackPage eventName="page_view_enriched" params={{ page_type: "color", color_brand: color.brand.slug, color_family: color.color_family ?? undefined }} />
      {/* Pinterest pin trigger — hidden from users, picked up by the Save extension */}
      <img
        src={pinImageUrl}
        data-pin-media={pinImageUrl}
        data-pin-description={pinDescription}
        alt={`${color.name} by ${color.brand.name} paint color`}
        width={1000}
        height={1500}
        loading="lazy"
        style={{ position: "absolute", left: "-99999px", width: 1, height: 1, opacity: 0 }}
      />
      <Header />
      <main id="main-content">

      <div className={`pch-color ${urbanist.variable}`}>
      {/* Immersive Color Hero */}
      <section id="color-preview" className={`scroll-mt-24 relative w-full ${isHeadColor ? "min-h-[500px]" : "min-h-[400px]"} md:min-h-[600px] flex flex-col items-center justify-center overflow-x-clip pt-20`} style={{ backgroundColor: color.hex }}>
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-transparent pointer-events-none" />
        <div className={`relative z-10 w-full max-w-5xl text-center px-6 ${isHeadColor ? "pt-16" : "pt-6 md:pt-16"} pb-8`}>
          <p className={`font-headline uppercase text-xs mb-4 ${compactMobile ? "tracking-[0.06em] md:tracking-[0.4em]" : "tracking-[0.4em] opacity-80"} ${textMutedClass}`}>
            {color.brand.name} · {color.hex.toUpperCase()}{color.color_number ? ` \u00B7 ${color.color_number}` : ""}
          </p>
          <h1 className={`font-headline text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tighter mb-8 drop-shadow-2xl ${textClass}`}>
            {color.name}
          </h1>
          {availabilityNote && (
            <p className={`-mt-4 mb-8 mx-auto max-w-xl text-sm ${textMutedClass}`}>
              {availabilityNote}{" "}
              <Link href="/discontinued" className={`underline underline-offset-4${heroFocus}`}>About retired and discontinued colors</Link>
            </p>
          )}
          {formerNameFor(brandSlug, colorSlug, color.name) && (
            <p className={`-mt-4 mb-8 text-sm ${textMutedClass}`}>
              Previously listed as {formerNameFor(brandSlug, colorSlug, color.name)}
            </p>
          )}
          {COTY_BY_COLOR[`${brandSlug}/${colorSlug}`] && (
            <Link
              href="/color-of-the-year"
              className={`mb-8 -mt-4 inline-block rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest ring-1 hover:underline${heroFocus} ${light ? "ring-on-surface/30" : "ring-on-primary/40"} ${textClass}`}
            >
              {COTY_BY_COLOR[`${brandSlug}/${colorSlug}`].brandName} {COTY_BY_COLOR[`${brandSlug}/${colorSlug}`].year} Color of the Year · See every brand&apos;s pick
            </Link>
          )}
          <div className="flex justify-center items-center gap-8 md:gap-12">
            {lrv != null && (
              <>
                <div className={textClass}>
                  <span className="block font-headline text-2xl md:text-3xl font-bold">{lrv.toFixed(0)}%</span>
                  <span className={`${compactMobile ? "text-xs" : "text-[10px] opacity-60"} uppercase tracking-widest ${textMutedClass}`}>Estimated LRV</span>
                </div>
                <div className={`w-px h-12 ${light ? "bg-on-surface/20" : "bg-on-primary/20"}`} />
              </>
            )}
            {undertone && (
              <div className={textClass}>
                <span className="block font-headline text-2xl md:text-3xl font-bold uppercase">{undertone}</span>
                <span className={`${compactMobile ? "text-xs" : "text-[10px] opacity-60"} uppercase tracking-widest ${textMutedClass}`}>Undertone</span>
              </div>
            )}
          </div>
        </div>
        <div className={`relative z-10 mb-8 mx-4 w-[calc(100%_-_2rem)] max-w-3xl flex flex-wrap justify-center items-center gap-3 ${light ? "bg-on-surface/10" : "bg-white/10"} backdrop-blur-xl px-4 py-3 rounded-2xl border ${light ? "border-on-surface/10" : "border-white/10"}`}>
          <Link href="#color-matches" className={`bg-white text-slate-900 rounded-xl px-5 py-3 text-sm font-bold${heroFocus}`}>Compare alternatives</Link>
          {/* Tablet and up: the order button itself. Desktop's first buy link used
              to sit two and a half screens down, and store clicks from phones
              doubled once theirs moved up (2026-11-17). Phones keep the jump
              link here and get the button in phoneTop. */}
          <Link href="#sample-options" className={`px-3 py-3 text-sm font-bold underline underline-offset-4${heroCta ? " md:hidden" : ""}${heroFocus} ${textClass}`}>Test a sample</Link>
          {heroCta && (
            <a
              href={heroCta.href}
              target="_blank"
              rel={`${heroCta.sponsored ? "sponsored " : ""}nofollow noopener noreferrer`}
              aria-label={heroCta.label}
              className={`hidden md:inline-block rounded-xl bg-secondary px-5 py-3 text-sm font-bold text-on-secondary ring-1 ring-white/70${heroFocus}`}
            >
              {heroCta.shortLabel}
            </a>
          )}
          <SaveToProject colorId={color.id} currentPath={`/colors/${brandSlug}/${colorSlug}`} buttonClassName={heroFocus.trim()} />
        </div>
        {/* Outside the tinted panel, whose tint would drop this small print under
            4.5:1 on mid-tones. swatchTextColor clears it on the paint itself, so
            the flat background also keeps the hero gradient out from behind it. */}
        {heroCta && (
          <p className="relative z-10 hidden md:block -mt-4 mb-8 px-3 text-center text-xs" style={{ color: swatchTextColor(color.hex), backgroundColor: color.hex }}>
            <a href="#sample-options" className={`font-semibold underline underline-offset-4${heroFocus}`}>More ways to buy</a>
            {heroCta.sponsored && <span> · Affiliate link. We may earn a commission at no cost to you.</span>}
          </p>
        )}
      </section>

      {isHeadColor && phoneTop}

      {/* Nearest color in each other brand, directly under the hero. 81% of
          visits that land on a color page leave after it (Plausible,
          2026-10-20 to 23), and the full match grid sits a screen and a half
          down. Head-color pages keep the step nav during their push. */}
      {!isHeadColor && brandMatrix.length > 0 ? (
        <nav aria-label={`${color.name} in other brands`} className="max-w-7xl mx-auto px-6 md:px-12 py-6">
          <div className="flex items-baseline justify-between gap-4 mb-3">
            <h2 className="font-headline text-sm font-bold uppercase tracking-widest text-on-surface-variant">{color.name} in other brands</h2>
            <Link href="#color-matches" className="text-sm font-semibold text-primary hover:underline whitespace-nowrap">All alternatives</Link>
          </div>
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {brandStrip.map((m) => (
              <li key={m.id}>
                <TrackedLink
                  href={`/colors/${m.match_color.brand.slug}/${m.match_color.slug}`}
                  className="flex items-center gap-3 rounded-xl border border-outline-variant/30 p-2 hover:shadow-md transition-all"
                  eventName="cta_click"
                  eventParams={{ cta_label: "brand_strip", color_name: color.name, color_brand: color.brand.slug, target_brand: m.match_color.brand.slug }}
                >
                  <span className="h-10 w-10 shrink-0 rounded-lg border border-black/10" style={{ backgroundColor: m.match_color.hex }} />
                  <span className="min-w-0 text-xs leading-tight">
                    <span className="block font-bold text-on-surface truncate">{m.match_color.brand.name}</span>
                    <span className="block text-on-surface-variant truncate">{m.match_color.name}</span>
                    <span className="block text-on-surface-variant">{closenessLabel(Number(m.delta_e_score))}</span>
                  </span>
                </TrackedLink>
              </li>
            ))}
          </ul>
        </nav>
      ) : (
      <nav aria-label="Choose your paint" className="max-w-5xl mx-auto px-6 py-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
        <Link href="#color-preview" className="rounded-xl border border-outline-variant/30 p-4"><strong>1. See the color</strong><span className="block mt-1 text-on-surface-variant">A digital starting point</span></Link>
        <Link href="#color-matches" className="rounded-xl border border-outline-variant/30 p-4"><strong>2. Compare alternatives</strong><span className="block mt-1 text-on-surface-variant">Find options across brands</span></Link>
        <Link href="#sample-options" className="rounded-xl border border-outline-variant/30 p-4"><strong>3. Test a sample</strong><span className="block mt-1 text-on-surface-variant">Check it in your own room</span></Link>
      </nav>
      )}

      {!isHeadColor && phoneTop}

      {/* Data-derived lede — rendered immediately after the hero. Composed from
          the color's own values (hex/LRV/undertone/family) plus its single
          nearest cross-brand match, so it's genuinely unique per color instead
          of the templated family-verdict prose it replaced (two same-family
          colors used to share ~70% of that). The structured sections below
          carry the substance; this just leads. */}
      <section className="bg-surface-container-low border-b border-outline-variant/10">
        <article className="max-w-4xl mx-auto px-6 md:px-12 py-10">
          <p className="text-lg text-on-surface leading-relaxed">{colorLede}</p>
        </article>
      </section>

      {/* First ad: under the answer (the brand strip and the lede), above the
          technical profile, so it shows within a short scroll. */}
      <AdUnit slot="colorAfterAnswer" />

      <ColorDecisionGuide color={color} matches={matches} />

      {/* Curated review — only on high-demand colors (null for the long tail). */}
      {curatedEditorial && (
        <section className="bg-surface border-b border-outline-variant/10">
          <article className="max-w-4xl mx-auto px-6 md:px-12 py-12 space-y-4 text-on-surface-variant leading-relaxed">
            <h2 className="font-headline text-2xl font-bold text-on-surface tracking-tight">More about {color.name}</h2>
            {curatedEditorial}
          </article>
        </section>
      )}

      {/* Technical Profile + Matches */}
      <section className={`max-w-7xl mx-auto px-6 md:px-12 ${compactMobile ? "py-10 md:py-24" : "py-24"}`}>
        <div className={`grid grid-cols-1 lg:grid-cols-12 ${compactMobile ? "gap-8 md:gap-16" : "gap-16"} lg:gap-20`}>
          <div className={`lg:col-span-5 ${compactMobile ? "space-y-8 md:space-y-12" : "space-y-12"} order-2 lg:order-1`}>
            <div>
              <nav className="mb-8 text-sm text-on-surface-variant">
                <Link href="/" className="hover:text-primary transition-colors">Home</Link>
                <span className="mx-2 text-outline">/</span>
                <Link href={`/brands/${color.brand.slug}`} className="hover:text-primary transition-colors">{color.brand.name}</Link>
                <span className="mx-2 text-outline">/</span>
                <span className="text-on-surface">{color.name}</span>
              </nav>
              <div className="bg-surface-container-high h-1 w-12 mb-6" />
              <article>
                <h2 className="font-headline text-3xl font-bold tracking-tight text-on-surface mb-6">{color.name} Technical Profile</h2>
              </article>
            </div>
            <div className="space-y-0">
              {[
                { label: "HEX Code", value: color.hex.toUpperCase() },
                { label: "RGB", value: `${color.rgb_r}, ${color.rgb_g}, ${color.rgb_b}` },
                ...(lrv != null ? [{ label: "Estimated LRV", value: lrv.toFixed(1) }] : []),
                ...(undertone ? [{ label: "Undertone", value: undertone, dot: getUndertoneDotClass(undertone) }] : []),
              ].map((spec) => (
                <div key={spec.label} className="flex justify-between items-center py-4 border-b border-outline-variant/15">
                  <span className="text-xs uppercase tracking-widest font-semibold text-outline">{spec.label}</span>
                  <span className="font-headline font-bold text-on-surface flex items-center gap-2">
                    {"dot" in spec && spec.dot && <span className={`inline-block h-3 w-3 rounded-full ${spec.dot}`} />}
                    {spec.value}
                  </span>
                </div>
              ))}
              <p className="py-4 text-sm text-on-surface-variant">Digital swatches and calculated matches are approximations. Catalog LRV values may be calculated estimates, not manufacturer measurements. <Link href="/methodology" className="text-primary underline">Data and matching method</Link>. Check the brand reference and physical samples before purchase.</p>
              {color.color_family && (
                <div className="flex justify-between items-center py-4 border-b border-outline-variant/15">
                  <span className="text-xs uppercase tracking-widest font-semibold text-outline">Color Family</span>
                  <Link href={`/colors/family/${color.color_family}`} className="font-headline font-bold text-primary capitalize hover:underline">{color.color_family}</Link>
                </div>
              )}
              {hueBand && (
                <p className="py-4 border-b border-outline-variant/15 text-sm text-on-surface-variant">
                  <Link href={`/colors/hue/${hueBand.slug}`} className="inline-flex items-center gap-2 font-bold text-primary hover:underline">
                    <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: hueBand.swatch }} />
                    Part of the {hueBand.phrase} range
                  </Link>
                </p>
              )}
              <div className="flex justify-between items-center py-4 border-b border-outline-variant/15">
                <span className="text-xs uppercase tracking-widest font-semibold text-outline">Brand</span>
                <Link href={`/brands/${color.brand.slug}`} className="font-headline font-bold text-primary hover:underline">{color.brand.name}</Link>
              </div>
            </div>
            {/* Two labeled groups so the color language reads cleanly:
                blue = explore (site tools), teal = the primary buy action,
                outlined-neutral = secondary buy options. One filled hero per
                group. */}
            <div id="sample-options" className="space-y-5 scroll-mt-24">
              <h2 className="font-headline text-2xl font-bold">Test it in your room</h2>
              <p className="text-sm text-on-surface-variant">Place physical samples beside your flooring and trim. Check them in daylight and with your evening lights before buying paint.</p>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-3">Use this color</p>
                <div className="flex flex-wrap gap-3">
                  <TrackedLink href={`/tools/palette-generator?hex=${encodeURIComponent(color.hex)}`} className="text-primary underline underline-offset-4 px-2 py-3 font-bold text-sm" eventName="cta_click" eventParams={{ cta_label: "generate_palette", color_name: color.name, color_brand: color.brand.slug }}>
                    Build a palette
                  </TrackedLink>
                  <TrackedLink href={`/compare?color1=${color.id}`} className="bg-surface-container-highest text-primary px-6 py-3 rounded-xl font-headline font-bold text-sm border border-primary/20 hover:shadow-md transition-all" eventName="cta_click" eventParams={{ cta_label: "compare", color_name: color.name, color_brand: color.brand.slug }}>
                    Compare
                  </TrackedLink>
                </div>
              </div>

              {(sampleLinks.length > 0 || retailerLinks.length > 0) && (
                <div className="pt-5 border-t border-outline-variant/15">
                  <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-3">Get this color</p>
                  {altSamples.length > 0 && (
                    <div className="mb-4 rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-4">
                      <p className="text-sm text-on-surface">
                        Samplize doesn&apos;t sell {color.brand.name} samples.{" "}
                        {altSamples.length === 1
                          ? <>Its closest {altSamples[0].brandName} match, {altSamples[0].name}, is {altSamples[0].closeness.toLowerCase()}:</>
                          : <>Its closest matches in brands it sells:</>}
                      </p>
                      <ul className="mt-3 space-y-2">
                        {altSamples.map((l) => (
                          <li key={l.id} className="flex flex-wrap items-center gap-3">
                            <span className="h-10 w-10 shrink-0 rounded-md border border-outline-variant/30" style={{ backgroundColor: l.hex }} aria-hidden="true" />
                            <span className="min-w-[8rem] flex-1">
                              <span className="block font-headline text-sm font-bold text-on-surface">{l.name}</span>
                              <span className="block text-xs text-on-surface-variant">{l.brandName} &middot; {l.closeness}</span>
                            </span>
                            <a href={l.url} target="_blank" rel={`${l.affiliate ? "sponsored " : ""}nofollow noopener noreferrer`} data-color-name={l.name}
                              className="w-full rounded-xl bg-secondary px-4 py-2 text-center font-headline text-sm font-bold text-on-secondary shadow-lg shadow-secondary/20 transition-shadow hover:shadow-xl sm:w-auto">
                              Order a peel-and-stick sample
                            </a>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-3 text-xs text-on-surface-variant">Digital match, confirm with a physical sample before you paint.</p>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-3">
                    {/* First CTA = filled darker-teal "buy" hero; rest teal-outlined.
                        rel="sponsored nofollow" per FTC/SEO. */}
                    {shoppingCtas.map((cta, i) => (
                      <a
                        key={cta.key}
                        href={cta.href}
                        target="_blank"
                        rel={`${cta.sponsored ? "sponsored " : ""}nofollow noopener noreferrer`}
                        className={
                          i === 0
                            ? "bg-secondary text-on-secondary px-6 py-3 rounded-xl font-headline font-bold text-sm shadow-lg shadow-secondary/20 hover:shadow-xl transition-all"
                            : "bg-surface-container-highest text-secondary px-6 py-3 rounded-xl font-headline font-bold text-sm border border-secondary/25 hover:shadow-md transition-all"
                        }
                      >
                        {cta.label}
                      </a>
                    ))}
                  </div>
                  {/* Brand's own color page — demoted to a plain reference link (not a
                      buy button) so the affiliate retailer stays the single buy CTA.
                      Plain <a> keeps GA4 linkDomain outbound tracking; not sponsored. */}
                  {officialColorLinks.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                      {officialColorLinks.map((l) => (
                        <a
                          key={l.retailerName}
                          href={l.url}
                          target="_blank"
                          rel="nofollow noopener noreferrer"
                          className="text-sm text-on-surface-variant underline underline-offset-2 hover:text-on-surface transition-colors"
                        >
                          View official color on {l.retailerName} →
                        </a>
                      ))}
                    </div>
                  )}
                  {AFFILIATE_ENABLED && (
                    <p className="mt-4 text-xs text-on-surface-variant">
                      {otherAffiliateLinks
                        ? "Amazon links and some sample and store links on this page are affiliate links, and Paint Color HQ earns a commission on qualifying purchases at no extra cost to you. As an Amazon Associate, Paint Color HQ earns from qualifying purchases."
                        : "Amazon links are affiliate links. As an Amazon Associate, Paint Color HQ earns from qualifying purchases, at no extra cost to you. Other sample and store links are not affiliate links."}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div id="color-matches" className="lg:col-span-7 scroll-mt-24 order-1 lg:order-2">
            {brandMatrix.length > 0 && (
              <div className={`bg-surface-container-low rounded-xl ${compactMobile ? "p-5" : "p-8"} md:p-10`}>
                <h2 className="font-headline text-2xl font-bold tracking-tight text-on-surface mb-2">Compare alternatives to {color.name}</h2>
                <p className="text-sm text-on-surface-variant mb-8">Digital candidates from other paint brands, ranked by color similarity. Always verify with a physical sample. <Link href="/methodology" className="text-primary underline-offset-4 hover:underline whitespace-nowrap">How we calculate match accuracy →</Link>{!isHeadColor && <> Matching a different color? Start a new <Link href="/match" className="text-primary underline-offset-4 hover:underline">paint color match</Link>.</>}</p>
                {/* Side-by-side hero — the single nearest equivalent shown large,
                    so "does this actually match?" is answered visually before
                    the full per-brand matrix below. Whole block links to it. */}
                <div className={`grid grid-cols-1 md:grid-cols-2 ${compactMobile ? "gap-3" : "gap-6"} md:gap-6`}>
                  {brandMatrix.map((match) => (
                    <Link key={match.id} href={`/colors/${match.match_color.brand.slug}/${match.match_color.slug}`} className={`bg-surface-container-lowest rounded-xl group hover:shadow-md transition-all border border-outline-variant/20 ${compactMobile ? "flex items-center gap-4 p-3 md:block md:p-4" : "p-4"}`}>
                      <div className={compactMobile ? "flex min-w-0 flex-1 items-center gap-4 md:block md:space-y-4 md:mb-4" : "space-y-4 mb-4"}>
                        <div className={`rounded-lg border border-black/10 ${compactMobile ? "h-14 w-14 shrink-0 md:h-36 md:w-full" : "w-full h-36"}`} style={{ backgroundColor: match.match_color.hex }} />
                        <div className="min-w-0">
                          <h3 className="font-headline font-bold text-on-surface break-words">
                            {match.match_color.name}
                            {match.match_color.availability === "retired" && (
                              <span title={RETIRED_MATCH_TOOLTIP} className={`ml-2 align-middle rounded-full bg-surface-container px-2 py-0.5 ${compactMobile ? "text-[11px] text-on-surface-variant" : "text-[10px] text-outline"} font-bold uppercase tracking-widest`}>Retired</span>
                            )}
                          </h3>
                          <p className="text-xs text-on-surface-variant mt-1">{match.match_color.brand.name}</p>
                          <p className={`text-xs text-on-surface-variant mt-1 ${compactMobile ? "hidden md:block" : ""}`}>{match.match_color.hex.toUpperCase()}</p>
                          {compactMobile && <p className="text-xs text-on-surface-variant mt-1 md:hidden">{closenessLabel(Number(match.delta_e_score))}</p>}
                        </div>
                      </div>
                      <div className={`flex justify-between items-center text-xs ${compactMobile ? "shrink-0 md:flex" : ""}`}>
                        <span className={`text-on-surface-variant ${compactMobile ? "hidden md:inline" : ""}`}>{closenessLabel(Number(match.delta_e_score))}</span>
                        <svg className="h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" /></svg>
                      </div>
                    </Link>
                  ))}
                </div>
                {matchPages.length > 0 && (
                  <p className="mt-6 text-sm text-on-surface-variant">
                    {color.name} side by side with its closest match in{" "}
                    {matchPages.map((p, i) => (
                      <span key={p.path}>
                        {i > 0 && (i < matchPages.length - 1 ? ", " : matchPages.length > 2 ? ", and " : " and ")}
                        <Link href={p.path} prefetch={false} className="text-primary font-semibold underline-offset-4 hover:underline">{p.brandName}</Link>
                      </span>
                    ))}
                    .
                  </p>
                )}
                <div className="mt-8 pt-6 border-t border-outline-variant/15">
                  {/* When this color is Samplize-stocked, lead with the direct
                      per-color sample link at the moment of highest attention
                      (users just studied the matches); the bundle shop link
                      covers sampling the matches alongside it. Falls back to
                      the generic bundle line otherwise. */}
                  {matrixSampleLink ? (
                    <p className="text-sm text-on-surface-variant">
                      Seeing a close call?{" "}
                      <a
                        href={matrixSampleLink.url}
                        target="_blank"
                        rel={`${matrixSampleLink.affiliate ? "sponsored " : ""}nofollow noopener noreferrer`}
                        className="text-secondary font-semibold underline underline-offset-2 hover:no-underline"
                      >
                        Order a peel-and-stick sample of {color.name}
                      </a>
                      , or{" "}
                      <a
                        href={getSamplizeShopLink("matrix-bundle").url}
                        target="_blank"
                        rel={`${getSamplizeShopLink("matrix-bundle").affiliate ? "sponsored " : ""}nofollow noopener noreferrer`}
                        className="text-secondary font-semibold underline underline-offset-2 hover:no-underline"
                      >
                        sample it next to its top matches
                      </a>
                      . Samplize {SAMPLIZE_OFFER.short}.
                    </p>
                  ) : (
                    <SamplizeOffer sid="color-match" intro="Comparing these brands?" compact />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-12 pb-8 flex flex-wrap items-center gap-4">
          <ShareButton title={`${color.name} by ${color.brand.name}`} url={`/colors/${brandSlug}/${colorSlug}`} />
          <PinterestSaveButton
            pageUrl={`/colors/${brandSlug}/${colorSlug}`}
            mediaUrl={pinImageUrl}
            description={pinDescription}
          />
      </div>

      <AdUnit slot="colorAfterMatches" />

      {coordinating && (
        <div className={`max-w-7xl mx-auto px-6 md:px-12 ${secPad}`}>
          <CoordinatingColors color={color} matches={matches} set={coordinating.set} partners={coordinating.partners} partnerMatches={coordinating.partnerMatches} currentPath={`/colors/${brandSlug}/${colorSlug}`} />
        </div>
      )}

      {/* Recommended Pairings — Room Preview */}
      {(coordinating || pairings.length > 0) && (
        <PairingSelector colorHex={color.hex} colorName={color.name} brandName={color.brand.name} pairings={pairings} compact={compactMobile} heading={coordinating ? `Try ${color.name} in a Room` : undefined} named={coordinating ? coordinatingPreview(coordinating.set, previewPaint(color), coordinating.partners.map(previewPaint)) : undefined} />
      )}

      {/* Complementary Colors */}
      <section className={`max-w-7xl mx-auto px-6 md:px-12 ${secPad}`}>
        <ComplementaryColors hex={color.hex} harmonies={harmonies} colorName={color.name} />
      </section>

      {/* Curated Palettes: replaced by the named set on pilot pages */}
      {!coordinating && (
        <section className={`bg-tertiary-fixed ${secPad} px-6 md:px-12`}>
          <div className="max-w-7xl mx-auto">
            <CuratedPalettes hex={color.hex} brandId={color.brand_id} currentPath={`/colors/${brandSlug}/${colorSlug}`} colorName={color.name} viewedColor={color} compact={compactMobile} />
          </div>
        </section>
      )}

      {/* One step lighter or darker, same brand */}
      {(lighter || darker) && (
        <section className={`max-w-7xl mx-auto px-6 md:px-12 ${secPad}`}>
          <LighterDarker color={color} brandSlug={brandSlug} brandName={color.brand.name} lighter={lighter} darker={darker} />
        </section>
      )}

      {/* Similar Colors */}
      {similarColors.length > 0 && (
        <section className={`max-w-7xl mx-auto px-6 md:px-12 ${secPad}`}>
          <h2 className="font-headline text-2xl font-bold text-on-surface tracking-tight">Similar {color.brand.name} Colors</h2>
          <p className="mt-2 text-sm text-on-surface-variant">Other {color.brand.name} colors close to {color.name}.</p>
          <div className={railClass}>
            {similarColors.map((s) => <div key={s.id} className={railItemClass}><ColorCard name={s.name} hex={s.hex} brandName={color.brand.name} brandSlug={brandSlug} colorSlug={s.slug} colorNumber={s.color_number} availability={s.availability} /></div>)}
          </div>
        </section>
      )}

      {/* More from family — cross-brand colors in the same family. Spreads
          internal link equity into the long tail (H2 from the SEO audit). */}
      {moreFromFamily.length > 0 && color.color_family && (
        <section className={`max-w-7xl mx-auto px-6 md:px-12 ${secPad}`}>
          <h2 className="font-headline text-2xl font-bold text-on-surface tracking-tight">More {color.color_family} colors from other brands</h2>
          <p className="mt-2 text-sm text-on-surface-variant">Cross-brand colors in the {color.color_family} family: useful when you want a similar look from a different brand.</p>
          <div className={railClass}>
            {moreFromFamily.map((c) => <div key={c.id} className={railItemClass}><ColorCard name={c.name} hex={c.hex} brandName={c.brand.name} brandSlug={c.brand.slug} colorSlug={c.slug} colorNumber={c.color_number} /></div>)}
          </div>
        </section>
      )}

      {/* Only when a Similar or family rail renders above it. The unit that
          sat before Similar was removed 2026-12-19 (17% viewability). */}
      {(similarColors.length > 0 || (moreFromFamily.length > 0 && color.color_family)) && faqItems.length > 0 && <AdUnit slot="colorBeforeFaq" />}

      {/* FAQ */}
      {faqItems.length > 0 && (
        <section className={`bg-surface-container-low ${secPad} px-6 md:px-12`}>
          <div className="max-w-4xl mx-auto">
            <h2 className="font-headline text-2xl font-bold text-on-surface tracking-tight mb-8">{color.name}: Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqItems.map((item, i) => (
                <details key={i} className="group bg-surface-container-lowest rounded-xl border border-outline-variant/10">
                  <summary className="flex cursor-pointer items-center justify-between px-6 py-5 font-headline font-bold text-on-surface hover:text-primary transition-colors">
                    {item.question}
                    <svg className="h-5 w-5 shrink-0 text-outline transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" /></svg>
                  </summary>
                  <div className="px-6 pb-5 text-sm leading-relaxed text-on-surface-variant">{item.answer}</div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Keep Exploring */}
      <section className={`max-w-7xl mx-auto px-6 md:px-12 ${secPad}`}>
        <h2 className={`font-headline text-2xl font-bold text-on-surface tracking-tight ${compactMobile ? "mb-4 md:mb-8" : "mb-8"}`}>Explore More with {color.name}</h2>
        <div className={`grid grid-cols-1 sm:grid-cols-3 ${compactMobile ? "gap-1 md:gap-6" : "gap-6"}`}>
          {/* The visualizer reads ?walls=; head-color pages keep the ?hex= link,
              which the visualizer now also accepts. */}
          <TrackedLink href={isHeadColor ? `/tools/room-visualizer?hex=${encodeURIComponent(color.hex)}` : `/tools/room-visualizer?walls=${color.hex.replace(/^#/, "")}`} className={exploreCardClass} eventName="cta_click" eventParams={{ cta_label: "room_visualizer", color_name: color.name }}>
            <p className="font-headline font-bold text-on-surface group-hover:text-primary transition-colors">See It on a Wall</p>
            <p className={descClass}>Preview this color in a real room</p>
          </TrackedLink>
          <Link href="/tools/paint-calculator" className={exploreCardClass}>
            <p className="font-headline font-bold text-on-surface group-hover:text-primary transition-colors">How Much Paint?</p>
            <p className={descClass}>Calculate gallons for your project</p>
          </Link>
          {color.color_family && (
            <Link href={`/colors/family/${color.color_family}`} className={exploreCardClass}>
              <p className="font-headline font-bold text-on-surface group-hover:text-primary transition-colors">Browse {color.color_family} Colors</p>
              <p className={descClass}>Explore more shades in this family</p>
            </Link>
          )}
        </div>
      </section>

      {/* Related Reading — closes the color -> blog cluster gap the audit
          flagged. Universal links to high-relevance editorial guides. */}
      <section className={`max-w-7xl mx-auto px-6 md:px-12 ${compactMobile ? "pb-10 md:pb-16" : "pb-16"}`}>
        <h2 className={`font-headline text-2xl font-bold text-on-surface tracking-tight ${compactMobile ? "mb-4 md:mb-8" : "mb-8"}`}>Related Reading</h2>
        <div className={`grid grid-cols-1 sm:grid-cols-2 ${compactMobile ? "gap-1 md:gap-6" : "gap-6"}`}>
          <Link href="/blog/how-to-find-perfect-color-match-across-brands" className={readCardClass}>
            <p className="font-headline font-bold text-on-surface group-hover:text-primary transition-colors">How to Match Paint Colors Across Brands</p>
            <p className={descClass + " leading-relaxed"}>The science behind Delta E and CIEDE2000: find a Behr equivalent of any Sherwin-Williams shade, or a Benjamin Moore alternative when your store is out of stock.</p>
          </Link>
          {undertone ? (
            <Link href="/blog/understanding-paint-color-undertones" className={readCardClass}>
              <p className="font-headline font-bold text-on-surface group-hover:text-primary transition-colors">Understanding Paint Color Undertones</p>
              <p className={descClass + " leading-relaxed"}>{isHeadColor ? <>Why {color.name}&apos;s {undertone.toLowerCase()} undertone matters more than its surface color, and how to read undertones in any paint chip.</> : "How to read undertones in any paint chip, and why they matter more than the surface color."}</p>
            </Link>
          ) : (
            <Link href="/blog/paint-sheen-guide" className={readCardClass}>
              <p className="font-headline font-bold text-on-surface group-hover:text-primary transition-colors">Paint Sheen Guide</p>
              <p className={descClass + " leading-relaxed"}>Flat, eggshell, satin, or semi-gloss: the right finish for {color.name} depends on the room. Here&apos;s how to choose.</p>
            </Link>
          )}
        </div>
      </section>

      {/* JSON-LD — WebPage + DefinedTerm (NOT Product). A paint color is a
          reference/glossary entity, not a product for sale: PaintColorHQ doesn't
          sell paint. The old Product type mis-signaled commerce and pulled pages
          toward Google's Merchant surfaces (#129 stripped the priceless `offers`;
          this drops the Product type itself). WebPage/DefinedTerm is the type-fit
          entity and aids AI/Bing entity comprehension — hygiene, not a rich-results
          play (structured data doesn't lift rankings). Per-color facts stay
          machine-readable via additionalProperty; cross-brand matches stay as
          related DefinedTerms. BreadcrumbList + FAQPage are unchanged below. */}
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: `${color.name}${codeText} Paint Color by ${color.brand.name}`,
        url: `https://www.paintcolorhq.com/colors/${brandSlug}/${colorSlug}`,
        // Skipped on head colors until their read (their schema is frozen).
        ...(isHeadColor ? {} : { dateModified: colorLastmod({ brandSlug, colorSlug, createdAt: color.created_at, contentUpdatedAt: color.content_updated_at }) }),
        description: colorLede,
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `https://www.paintcolorhq.com/api/og?hex=${encodeURIComponent(color.hex)}&name=${encodeURIComponent(color.name)}&brand=${encodeURIComponent(color.brand.name)}`,
          caption: `Color swatch of ${color.brand.name} ${color.name}`,
          representativeOfPage: true,
        },
        mainEntity: {
          "@type": "DefinedTerm",
          name: `${color.name}${codeText}`,
          ...(color.color_number ? { termCode: color.color_number } : {}),
          description: colorLede,
          url: `https://www.paintcolorhq.com/colors/${brandSlug}/${colorSlug}`,
          image: `https://www.paintcolorhq.com/api/og?hex=${encodeURIComponent(color.hex)}&name=${encodeURIComponent(color.name)}&brand=${encodeURIComponent(color.brand.name)}`,
          inDefinedTermSet: {
            "@type": "DefinedTermSet",
            name: `${color.brand.name} Paint Colors`,
            url: `https://www.paintcolorhq.com/brands/${brandSlug}`,
          },
          // Per-color facts — kept machine-readable for AI/entity comprehension.
          additionalProperty: [
            { "@type": "PropertyValue", name: "Hex", value: color.hex.toUpperCase() },
            { "@type": "PropertyValue", name: "RGB", value: `${color.rgb_r}, ${color.rgb_g}, ${color.rgb_b}` },
            ...(lrv != null ? [lrvSchemaProperty(lrv)] : []),
            ...(undertone ? [{ "@type": "PropertyValue", name: "Undertone", value: undertone }] : []),
            ...(color.color_family ? [{ "@type": "PropertyValue", name: "Color Family", value: color.color_family }] : []),
          ],
        },
        // Nearly identical cross-brand equivalents (closeness tier 1) — the moat data, kept as
        // related DefinedTerms so the cross-brand graph stays machine-readable.
        ...(matches.length > 0 && {
          mentions: matches
            .filter((m) => closenessTier(Number(m.delta_e_score)) === "nearly-identical")
            .slice(0, 5)
            .map((m) => ({
              "@type": "DefinedTerm",
              name: `${m.match_color.name}${isHeadColor ? (m.match_color.color_number ? ` ${m.match_color.color_number}` : "") : codeSuffix(m.match_color.name, m.match_color.color_number ? displayColorNumber(m.match_color.brand.slug, m.match_color.color_number) : null)}`,
              ...(m.match_color.color_number ? { termCode: m.match_color.color_number } : {}),
              url: `https://www.paintcolorhq.com/colors/${m.match_color.brand.slug}/${m.match_color.slug}`,
              inDefinedTermSet: {
                "@type": "DefinedTermSet",
                name: `${m.match_color.brand.name} Paint Colors`,
                url: `https://www.paintcolorhq.com/brands/${m.match_color.brand.slug}`,
              },
            })),
        }),
      }} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://www.paintcolorhq.com" },
          { "@type": "ListItem", position: 2, name: color.brand.name, item: `https://www.paintcolorhq.com/brands/${brandSlug}` },
          { "@type": "ListItem", position: 3, name: color.name, item: `https://www.paintcolorhq.com/colors/${brandSlug}/${colorSlug}` },
        ],
      }} />
      {faqItems.length > 0 && <JsonLd data={{
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: faqItems.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
      }} />}

      </div>
      </main>
      <Footer />
    </div>
  );
}
