import { jsonLd } from "@/lib/json-ld";
import { AdUnit } from "@/components/ad-unit";
import { extractVariantSuffix, isMatchIndexable } from "@/lib/indexing";
import { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { TrackPage } from "@/components/track-page";
import { getColorBySlug, getColorSlugByNumber, getCrossBrandMatches, getCrossBrandMatchesToBrand, getBrandBySlug } from "@/lib/queries";
import sitemapSnapshot from "@/generated/sitemap.json";
import colorRedirects from "@/data/color-redirects.json";
import { closenessLabel } from "@/lib/closeness";
import { affiliatizeRetailer, getSampleLinks, getSamplizeProductLink } from "@/lib/affiliate";
import { sampleBothLinks } from "@/lib/sample-both";
import { getRetailerLinks, isAffiliateRetailer } from "@/lib/retailer-links";
import { formatLrv, lrvGapSentence, lrvLightnessGap, usableLrv } from "@/lib/lrv-gap";
import { isMatchTitleTestPair, matchTestDescription, matchTestTitle } from "@/lib/match-title-test";
import { urbanist } from "@/lib/redesign-font";
import "@/app/redesign.css";

export const revalidate = 2592000; // 30d — static color/match/brand data; redeploys pick up data changes

// Without generateStaticParams Next.js 16 falls back to fully dynamic SSR for
// dynamic route segments — `revalidate` alone doesn't opt the route into ISR.
// Pre-render the curated POPULAR × MAJOR combinations (same set the sitemap's
// match-individual shard emits). All other match URLs render on demand and
// then cache via ISR.
// https://nextjs.org/docs/app/api-reference/functions/generate-static-params#dynamic-segments-without-generatestaticparams
export async function generateStaticParams() {
  return sitemapSnapshot.matches.map((url) => {
    const [, , sourceBrandSlug, matchSlug] = url.split("/");
    return { sourceBrandSlug, matchSlug };
  });
}

interface PageProps { params: Promise<{ sourceBrandSlug: string; matchSlug: string }>; }

function parseParams(raw: string): { colorSlug: string; targetBrandSlug: string } | null {
  const match = raw.match(/^(.+)-to-(.+)$/);
  if (!match) return null;
  return { colorSlug: match[1], targetBrandSlug: match[2] };
}

// Renamed or merged source color -> the match page for its canonical slug, the
// way the color route redirects old slugs. next.config redirects only cover
// /colors/ paths, so the merged-slug map (key "brand/slug", the target may sit
// under a different brand) and the color-number lookup are both applied here.
// The redirect fires only when the destination renders: the canonical color
// must exist and have a match in the target brand. That also rules out a
// self-match (a merged color that now belongs to the target brand has no match
// in its own brand) and a hop into a 404. One hop, canonical URL, no query string.
async function redirectRenamedSource(sourceBrandSlug: string, colorSlug: string, targetBrandSlug: string): Promise<void> {
  const merged = (colorRedirects as Record<string, string>)[`${sourceBrandSlug}/${colorSlug}`];
  let brandSlug = sourceBrandSlug;
  let newSlug: string | null;
  if (merged) {
    [brandSlug, newSlug] = merged.split("/");
  } else {
    newSlug = await getColorSlugByNumber(sourceBrandSlug, colorSlug);
  }
  if (!newSlug || (brandSlug === sourceBrandSlug && newSlug === colorSlug)) return;
  const canonical = await getColorBySlug(brandSlug, newSlug);
  if (!canonical) return;
  const target = await getBrandBySlug(targetBrandSlug);
  if (!target) return;
  const matches = await getCrossBrandMatchesToBrand(canonical.id, target);
  if (matches.length === 0) return;
  permanentRedirect(`/match/${brandSlug}/${newSlug}-to-${targetBrandSlug}`);
}

// Sentence built from the shared closeness label, e.g. "Nearly identical in our digital data".
function deltaELabel(score: number): string {
  return `${closenessLabel(score)} in our digital data`;
}

function isLight(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { sourceBrandSlug, matchSlug } = await params;
  const parsed = parseParams(matchSlug);
  if (!parsed) return { title: "Match Not Found" };
  const [sourceColor, targetBrand] = await Promise.all([getColorBySlug(sourceBrandSlug, parsed.colorSlug), getBrandBySlug(parsed.targetBrandSlug)]);
  // Resolved here, not only in the page body, so Next.js answers with a real
  // 308 instead of streaming the not-found UI (same reasoning as the color route).
  if (!sourceColor && targetBrand) await redirectRenamedSource(sourceBrandSlug, parsed.colorSlug, parsed.targetBrandSlug);
  if (!sourceColor || !targetBrand) return { title: "Match Not Found" };
  const allMatches = await getCrossBrandMatches(sourceColor.id);
  const brandMatches = await getCrossBrandMatchesToBrand(sourceColor.id, targetBrand, allMatches);
  const best = brandMatches[0];
  const note = best ? deltaELabel(Number(best.delta_e_score)) : "Digital match";
  const url = `https://www.paintcolorhq.com/match/${sourceBrandSlug}/${parsed.colorSlug}-to-${parsed.targetBrandSlug}`;
  const variant = extractVariantSuffix(parsed.colorSlug, sourceColor.color_number);
  const colorNum = sourceColor.color_number ? ` ${sourceColor.color_number}` : "";
  // Title pivots to the exact phrasing of the dominant PAA query
  // ("What is the Behr equivalent of Agreeable Gray?") to lift CTR and
  // align with the way Google surfaces "[Brand] equivalent of [color]" results.
  const shortTitle = `${targetBrand.name} Equivalent of ${sourceColor.brand.name} ${sourceColor.name}${colorNum}${variant}`;
  // Index only matches close enough to be useful answers. At Delta E >= 3 the
  // "match" carries a visible difference and the page reads as a low-quality
  // doorway at scale (~150k crawlable pairs total). Also noindex when the
  // source slug is a variant (e.g. agreeable-gray-7029-2-to-behr) — the base
  // match page already covers the query.
  const deltaScore = best ? Number(best.delta_e_score) : null;
  const shouldIndex = isMatchIndexable(sourceColor, deltaScore);
  // Click-through test arm (src/lib/match-title-test.ts): fixed pair list,
  // every other pair keeps the control title and description.
  const testDescription = best && isMatchTitleTestPair(sourceBrandSlug, matchSlug)
    ? matchTestDescription(
        sourceColor.brand.name, sourceColor.name, sourceColor.color_number, targetBrand.name,
        brandMatches
          .map((m) => ({ name: m.match_color.name, colorNumber: m.match_color.color_number, deltaE: Number(m.delta_e_score) })),
      )
    : null;
  const finalTitle = testDescription ? matchTestTitle(sourceColor.name, sourceColor.color_number, targetBrand.name) : shortTitle;
  return {
    title: { absolute: finalTitle },
    description: testDescription ?? `Find the closest ${targetBrand.name} match for ${sourceColor.brand.name} ${sourceColor.name}${colorNum}${variant} (${sourceColor.hex.toUpperCase()}). ${note}. Compare hex, LRV, and undertone side by side.`,
    alternates: { canonical: url },
    robots: shouldIndex ? undefined : { index: false, follow: true },
    openGraph: { title: finalTitle, description: `Find the closest ${targetBrand.name} equivalent.`, url,
      images: [{ url: `/api/og?hex=${encodeURIComponent(sourceColor.hex)}&name=${encodeURIComponent(sourceColor.name)}&brand=${encodeURIComponent(`${sourceColor.brand.name} \u2192 ${targetBrand.name}`)}`, width: 1200, height: 630 }],
    },
  };
}

// JSON-LD helper — content is server-generated from trusted database values only
function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}

export default async function MatchPage({ params }: PageProps) {
  const { sourceBrandSlug, matchSlug } = await params;
  const parsed = parseParams(matchSlug);
  if (!parsed) notFound();
  const [sourceColor, targetBrand] = await Promise.all([getColorBySlug(sourceBrandSlug, parsed.colorSlug), getBrandBySlug(parsed.targetBrandSlug)]);
  if (!sourceColor && targetBrand) await redirectRenamedSource(sourceBrandSlug, parsed.colorSlug, parsed.targetBrandSlug);
  if (!sourceColor || !targetBrand) notFound();

  const allMatches = await getCrossBrandMatches(sourceColor.id);
  const targetMatches = await getCrossBrandMatchesToBrand(sourceColor.id, targetBrand, allMatches);
  const bestMatch = targetMatches[0];

  if (!bestMatch) notFound();

  // The match-data rows carry no LRV or Lab; the best match's full row does.
  const bestMatchColor = await getColorBySlug(bestMatch.match_color.brand.slug, bestMatch.match_color.slug);
  const sourceLrv = usableLrv(sourceColor.lrv);
  const bestMatchLrv = usableLrv(bestMatchColor?.lrv);
  const lrvGap =
    bestMatchColor && sourceColor.lab_a != null && sourceColor.lab_b_val != null && bestMatchColor.lab_a != null && bestMatchColor.lab_b_val != null
      ? lrvLightnessGap(
          { lab: { L: Number(sourceColor.lab_l), a: Number(sourceColor.lab_a), b: Number(sourceColor.lab_b_val) }, lrv: sourceColor.lrv },
          { lab: { L: Number(bestMatchColor.lab_l), a: Number(bestMatchColor.lab_a), b: Number(bestMatchColor.lab_b_val) }, lrv: bestMatchColor.lrv },
          Number(bestMatch.delta_e_score),
        )
      : null;
  const lrvNote = lrvGap
    ? lrvGapSentence({ name: sourceColor.name, brandName: sourceColor.brand.name }, { name: bestMatch.match_color.name, brandName: targetBrand.name }, lrvGap)
    : null;

  // Next step for the MATCHED color, built with the same helpers and ordering as
  // the color page's shoppingCtas: Samplize sample first (only when a live product
  // page is confirmed), then the brand's affiliate big-box if it has one, else its
  // own color page. Each placement gets its own Samplize sid so CJ Insights can
  // tell these clicks from color-page ones. Amazon links are not used here.
  const matched = bestMatch.match_color;
  const sampleLinks = getSampleLinks({
    brandSlug: matched.brand.slug, colorSlug: matched.slug, brandName: targetBrand.name, colorName: matched.name,
    colorNumber: bestMatchColor?.color_number, samplizeAvailable: bestMatchColor?.samplize_available, samplizeHandle: bestMatchColor?.samplize_handle,
  });
  const samplizeStocked = sampleLinks.some((l) => l.primary);
  const sampleAction = samplizeStocked ? getSamplizeProductLink(matched.slug, bestMatchColor?.samplize_handle, "match-action") : null;
  const sampleInline = samplizeStocked ? getSamplizeProductLink(matched.slug, bestMatchColor?.samplize_handle, "match-text") : null;
  // When Samplize stocks BOTH colors, the action area links to a sample of each
  // (sid "match-<sourceSlug>"), in place of the single matched-color button.
  const sampleBoth = samplizeStocked
    ? sampleBothLinks(
        { name: sourceColor.name, slug: sourceColor.slug, hex: sourceColor.hex, brandName: sourceColor.brand.name, brandSlug: sourceColor.brand.slug,
          samplizeAvailable: sourceColor.samplize_available, samplizeHandle: sourceColor.samplize_handle },
        { name: matched.name, slug: matched.slug, hex: matched.hex, brandName: targetBrand.name, brandSlug: matched.brand.slug,
          samplizeAvailable: bestMatchColor?.samplize_available, samplizeHandle: bestMatchColor?.samplize_handle },
      )
    : null;
  const retailerLinks = getRetailerLinks(matched.brand.slug, targetBrand.name, matched.name, bestMatchColor?.color_number ?? undefined, bestMatchColor?.color_family ?? undefined);
  const buyRetailer = retailerLinks.find((l) => isAffiliateRetailer(l.retailerName));
  const storeRetailer = buyRetailer ?? retailerLinks[0];
  const storeAffiliate = buyRetailer ? affiliatizeRetailer(buyRetailer.url) : null;
  const storeLink = storeRetailer
    ? {
        href: storeAffiliate ? storeAffiliate.url : storeRetailer.url,
        sponsored: Boolean(storeAffiliate?.affiliate),
        name: storeRetailer.retailerName,
        quietLabel: buyRetailer ? `Buy at ${storeRetailer.retailerName}` : `View official color on ${storeRetailer.retailerName}`,
        primaryLabel: `Find ${matched.name} at ${storeRetailer.retailerName}`,
      }
    : null;
  // The disclosure names only the affiliate programs whose links are on screen.
  const affiliateNames = [
    (sampleBoth ? sampleBoth.some((l) => l.affiliate) : sampleAction?.affiliate) ? "Samplize" : null,
    storeLink?.sponsored ? storeLink.name : null,
  ].filter((n): n is string => Boolean(n));
  // Two Samplize links on screen read as "links", even with no store link.
  const pluralDisclosure = affiliateNames.length > 1 || Boolean(sampleBoth?.some((l) => l.affiliate));
  const relFor = (sponsored: boolean) => `${sponsored ? "sponsored " : ""}nofollow noopener noreferrer`;

  // allMatches is already ordered best-first, so the first row per brand is that
  // brand's closest color. No extra query needed.
  const otherBrandMatches = new Map<string, { brandName: string; brandSlug: string; color: (typeof allMatches)[number]["match_color"]; deltaE: number }>();
  for (const m of allMatches) {
    const slug = m.match_color.brand.slug;
    if (slug !== parsed.targetBrandSlug && slug !== sourceBrandSlug && !otherBrandMatches.has(slug))
      otherBrandMatches.set(slug, { brandName: m.match_color.brand.name, brandSlug: slug, color: m.match_color, deltaE: Number(m.delta_e_score) });
  }
  const otherBrands = Array.from(otherBrandMatches.values()).slice(0, 6);

  return (
    <div className="min-h-screen bg-surface">
      <Header />
      <div className={`pch-color ${urbanist.variable}`}>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.paintcolorhq.com" },
        { "@type": "ListItem", position: 2, name: sourceColor.name, item: `https://www.paintcolorhq.com/colors/${sourceColor.brand.slug}/${sourceColor.slug}` },
        { "@type": "ListItem", position: 3, name: `${targetBrand.name} Equivalent`, item: `https://www.paintcolorhq.com/match/${sourceBrandSlug}/${parsed.colorSlug}-to-${parsed.targetBrandSlug}` },
      ]}} />
      {bestMatch && <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [
        { "@type": "Question", name: `What is the ${targetBrand.name} equivalent of ${sourceColor.brand.name} ${sourceColor.name}?`,
          acceptedAnswer: { "@type": "Answer", text: `The closest ${targetBrand.name} equivalent to ${sourceColor.brand.name} ${sourceColor.name} is ${bestMatch.match_color.name} (${bestMatch.match_color.hex.toUpperCase()}): ${deltaELabel(Number(bestMatch.delta_e_score))}. The match is computed with the CIEDE2000 color-difference formula, which measures how close two colors look to the human eye rather than comparing their hex codes.${targetMatches.length > 1 ? ` If you want a backup, ${targetMatches[1].match_color.name} is the next-closest ${targetBrand.name} option.` : ""} Order a sample before painting, sheen and lighting shift the result.` } },
        { "@type": "Question", name: `Will ${bestMatch.match_color.name} look exactly like ${sourceColor.name}?`,
          acceptedAnswer: { "@type": "Answer", text: `${bestMatch.match_color.name} is the closest stored digital candidate from ${targetBrand.name}. This is not a physical match or touch-up guarantee.${lrvNote ? ` ${lrvNote}` : ""} Compare samples in your room and intended finish before substituting paint.` } },
      ]}} />}

      {/* Hero — side by side */}
      {bestMatch ? (
        <section className="pt-[65px]">
          <div className="grid grid-cols-2 h-48 md:h-64">
            <div className="flex items-end p-6 md:p-10" style={{ backgroundColor: sourceColor.hex }}>
              <div>
                <p className={`font-headline font-extrabold text-xl md:text-2xl ${isLight(sourceColor.hex) ? "text-on-surface" : "text-on-primary"}`}>{sourceColor.name}</p>
                <p className={`text-[10px] uppercase tracking-widest mt-1 ${isLight(sourceColor.hex) ? "text-on-surface-variant" : "text-on-primary/70"}`}>{sourceColor.brand.name}</p>
              </div>
            </div>
            <div className="flex items-end p-6 md:p-10" style={{ backgroundColor: bestMatch.match_color.hex }}>
              <div>
                <p className={`font-headline font-extrabold text-xl md:text-2xl ${isLight(bestMatch.match_color.hex) ? "text-on-surface" : "text-on-primary"}`}>{bestMatch.match_color.name}</p>
                <p className={`text-[10px] uppercase tracking-widest mt-1 ${isLight(bestMatch.match_color.hex) ? "text-on-surface-variant" : "text-on-primary/70"}`}>{targetBrand.name}</p>
              </div>
            </div>
          </div>
        </section>
      ) : <div className="pt-[65px] h-32 bg-surface-container-low" />}

      <main id="main-content" className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <nav className="mb-8 text-sm text-on-surface-variant">
          <Link href="/" className="hover:text-primary transition-colors">Home</Link>
          <span className="mx-2 text-outline">/</span>
          <Link href={`/colors/${sourceColor.brand.slug}/${sourceColor.slug}`} className="hover:text-primary transition-colors">{sourceColor.name}</Link>
          <span className="mx-2 text-outline">/</span>
          <span className="text-on-surface">Match in {targetBrand.name}</span>
        </nav>

        <h1 className="font-headline text-3xl md:text-4xl font-extrabold tracking-tight text-on-surface mb-4">
          {targetBrand.name} Equivalent of {sourceColor.name}{sourceColor.color_number ? ` ${sourceColor.color_number}` : ""}
        </h1>
        <p className="text-sm text-on-surface-variant mb-4">
          Cross-brand match from {sourceColor.brand.name} {sourceColor.name} to {targetBrand.name}.
        </p>

        {bestMatch ? (
          <>
            <p className="text-on-surface-variant leading-relaxed max-w-3xl mb-10">
              The closest {targetBrand.name} equivalent to {sourceColor.brand.name} {sourceColor.name} ({sourceColor.hex.toUpperCase()}) is {bestMatch.match_color.name} ({bestMatch.match_color.hex.toUpperCase()}): {deltaELabel(Number(bestMatch.delta_e_score))}. Always verify with physical paint samples.
            </p>

            <div className={`bg-surface-container-low rounded-xl p-6 text-center ${sampleAction || storeLink ? "mb-6" : "mb-12"}`}>
              <p className="font-headline font-bold text-on-surface">{closenessLabel(Number(bestMatch.delta_e_score))}</p>
              <p className="text-sm text-on-surface-variant mt-1">Based on <Link href="/methodology" className="text-primary underline-offset-4 hover:underline">CIEDE2000 color difference analysis</Link></p>
              {lrvNote && <p className="text-sm text-on-surface mt-3 max-w-2xl mx-auto">{lrvNote}</p>}
            </div>

            {(sampleAction || storeLink) && (
              <div className="mb-12 text-center">
                {sampleBoth && (
                  <div className="mx-auto mb-4 max-w-2xl rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-4 md:p-5">
                    <p className="font-headline font-bold text-on-surface">Order peel-and-stick samples of both</p>
                    <p className="mt-1 text-sm text-on-surface-variant">Put the two side by side on your wall to compare them in your own light.</p>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {sampleBoth.map((l) => (
                        <a key={l.url} href={l.url} target="_blank" rel={relFor(l.affiliate)} data-color-name={l.name}
                          className="flex min-h-14 items-center gap-3 rounded-xl bg-secondary px-4 py-3 text-left text-on-secondary shadow-lg shadow-secondary/20 transition-shadow hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary">
                          <span className="h-9 w-9 shrink-0 rounded-md border border-white/40" style={{ backgroundColor: l.hex }} aria-hidden="true" />
                          <span className="min-w-0">
                            <span className="block font-headline text-sm font-bold">Sample {l.name}</span>
                            <span className="block text-xs opacity-80">{l.brandName}</span>
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center sm:gap-6">
                  {sampleBoth ? null : sampleAction ? (
                    <a href={sampleAction.url} target="_blank" rel={relFor(sampleAction.affiliate)}
                      className="inline-flex min-h-12 items-center justify-center rounded-xl bg-secondary px-6 py-3 font-headline text-sm font-bold text-on-secondary shadow-lg shadow-secondary/20 transition-shadow hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary">
                      Order a peel-and-stick sample of {matched.name}
                    </a>
                  ) : storeLink && (
                    <a href={storeLink.href} target="_blank" rel={relFor(storeLink.sponsored)}
                      className="inline-flex min-h-12 items-center justify-center rounded-xl bg-secondary px-6 py-3 font-headline text-sm font-bold text-on-secondary shadow-lg shadow-secondary/20 transition-shadow hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary">
                      {storeLink.primaryLabel}
                    </a>
                  )}
                  {sampleAction && storeLink && (
                    <a href={storeLink.href} target="_blank" rel={relFor(storeLink.sponsored)}
                      className="inline-flex min-h-12 items-center justify-center text-sm text-on-surface-variant underline underline-offset-4 transition-colors hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                      {storeLink.quietLabel}
                    </a>
                  )}
                </div>
                <p className="mx-auto mt-3 max-w-xl text-sm text-on-surface-variant">
                  Digital match, confirm with a physical sample before you paint.
                </p>
                {affiliateNames.length > 0 && (
                  <p className="mx-auto mt-1 max-w-xl text-xs text-on-surface-variant">
                    {affiliateNames.join(" and ")} {pluralDisclosure ? "links are" : "link is an"} affiliate {pluralDisclosure ? "links" : "link"}. Paint Color HQ may earn a commission on a purchase, at no extra cost to you.
                  </p>
                )}
              </div>
            )}

            <div className="mb-12 grid grid-cols-2">
              <Link href={`/colors/${sourceColor.brand.slug}/${sourceColor.slug}`} className="group relative min-w-0 overflow-hidden rounded-l-xl border border-r-0 border-outline-variant/10 bg-surface-container-lowest transition-all hover:z-10 hover:shadow-lg">
                <div className="h-40" style={{ backgroundColor: sourceColor.hex }} />
                <div className="p-4 md:p-6">
                  <p className="text-[10px] uppercase tracking-widest text-outline font-bold mb-1">{sourceColor.brand.name}</p>
                  <h2 className="break-words font-headline text-lg font-bold text-on-surface transition-colors group-hover:text-primary md:text-xl">{sourceColor.name}</h2>
                  <div className="h-4" />
                  <p className="font-mono text-[10px] text-outline">{sourceColor.hex.toUpperCase()}{sourceLrv != null && <> &middot; LRV {formatLrv(sourceLrv)}</>}</p>
                </div>
              </Link>
              <Link href={`/colors/${bestMatch.match_color.brand.slug}/${bestMatch.match_color.slug}`} className="group relative min-w-0 overflow-hidden rounded-r-xl border border-l-0 border-outline-variant/10 bg-surface-container-lowest transition-all hover:z-10 hover:shadow-lg">
                <div className="h-40" style={{ backgroundColor: bestMatch.match_color.hex }} />
                <div className="border-l border-outline-variant/10 p-4 md:p-6">
                  <p className="text-[10px] uppercase tracking-widest text-outline font-bold mb-1">{targetBrand.name}</p>
                  <h2 className="break-words font-headline text-lg font-bold text-on-surface transition-colors group-hover:text-primary md:text-xl">{bestMatch.match_color.name}</h2>
                  <div className="h-4" />
                  <p className="font-mono text-[10px] text-outline">{bestMatch.match_color.hex.toUpperCase()}{bestMatchLrv != null && <> &middot; LRV {formatLrv(bestMatchLrv)}</>}</p>
                </div>
              </Link>
            </div>

            {/* The page's one ad: right under the result (the two swatches), so it
                shows without much scrolling. */}
            <AdUnit slot="matchAfterResult" inline className="mb-12" />

            {/* Methodology — gives match pages real, extractable prose (they were
                ~70 words to content/AI extractors) grounded in the actual pair. */}
            <article id="match-methodology" className="max-w-3xl mb-12 text-on-surface-variant leading-relaxed">
              <h2 className="font-headline text-2xl font-bold text-on-surface tracking-tight mb-4">How this match is calculated</h2>
              <p className="mb-4">
                Every {sourceColor.brand.name} and {targetBrand.name} color in our database is converted to CIELAB coordinates, then scored with the CIEDE2000 formula, the current ISO standard for how different two colors look to the human eye. It corrects for the fact that the eye notices small shifts in some hue ranges far more than others, so it compares digital colors in perceptual space instead of treating RGB channel differences equally.
              </p>
              <p>
                {bestMatch.match_color.name} ranks as the closest {targetBrand.name} equivalent to {sourceColor.name} because it sits nearest in that perceptual space.{" "}
                This ranking compares stored digital values, not measured paint samples. It is not a physical match or touch-up guarantee.{" "}
                Sheen, lighting, and the existing wall color all shift perceived color, so {sampleInline ? (
                  <a href={sampleInline.url} target="_blank" rel={relFor(sampleInline.affiliate)} className="text-primary underline underline-offset-4 hover:text-primary-container">order a sample</a>
                ) : "order a sample"} of {bestMatch.match_color.name} and check it in your actual room before committing.
              </p>
            </article>

            {targetMatches.length > 1 && (
              <section className="mb-12">
                <h2 className="font-headline text-2xl font-bold text-on-surface tracking-tight mb-6">Other Close Matches in {targetBrand.name}</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {targetMatches.slice(1, 5).map((match) => (
                    <Link key={match.id} href={`/colors/${match.match_color.brand.slug}/${match.match_color.slug}`}
                      className="flex items-center gap-4 bg-surface-container-lowest rounded-xl border border-outline-variant/10 p-5 hover:shadow-md transition-all group">
                      <div className="w-12 h-12 rounded-lg shrink-0" style={{ backgroundColor: match.match_color.hex }} />
                      <div className="min-w-0 flex-1">
                        <p className="font-headline font-bold text-on-surface group-hover:text-primary transition-colors">{match.match_color.name}</p>
                        <p className="text-xs text-on-surface-variant">{deltaELabel(Number(match.delta_e_score))}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section className="bg-surface-container-low rounded-2xl p-8 md:p-12">
              <h2 className="font-headline text-2xl font-bold text-on-surface tracking-tight mb-6">Keep Exploring {sourceColor.name}</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Link href={`/compare?color1=${sourceColor.id}&color2=${bestMatch.match_color.id}`}
                  className="group bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/10 hover:shadow-lg transition-all">
                  <p className="font-headline font-bold text-on-surface group-hover:text-primary transition-colors">Compare Side by Side</p>
                  <p className="mt-1 text-sm text-on-surface-variant">See both colors next to each other</p>
                </Link>
                <Link href={`/colors/${sourceColor.brand.slug}/${sourceColor.slug}`}
                  className="group bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/10 hover:shadow-lg transition-all flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg shrink-0" style={{ backgroundColor: sourceColor.hex }} />
                  <div><p className="font-headline font-bold text-on-surface group-hover:text-primary transition-colors">View {sourceColor.name}</p><p className="text-xs text-on-surface-variant">Full color details</p></div>
                </Link>
                <Link href={`/colors/${bestMatch.match_color.brand.slug}/${bestMatch.match_color.slug}`}
                  className="group bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/10 hover:shadow-lg transition-all flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg shrink-0" style={{ backgroundColor: bestMatch.match_color.hex }} />
                  <div><p className="font-headline font-bold text-on-surface group-hover:text-primary transition-colors">View {bestMatch.match_color.name}</p><p className="text-xs text-on-surface-variant">Full color details</p></div>
                </Link>
              </div>
              {otherBrands.length > 0 && (
                <div className="mt-8">
                  <h3 className="font-headline font-bold text-on-surface mb-4">Match {sourceColor.name} in other brands</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {otherBrands.map((b) => (
                      <Link key={b.brandSlug} href={`/match/${sourceBrandSlug}/${sourceColor.slug}-to-${b.brandSlug}`}
                        className="flex items-center gap-3 bg-surface-container-lowest rounded-xl border border-outline-variant/10 p-3 hover:shadow-md transition-all group">
                        <div className="w-10 h-10 rounded-lg shrink-0 border border-black/10" style={{ backgroundColor: b.color.hex }} />
                        <div className="min-w-0 flex-1">
                          <p className="font-headline font-bold text-sm text-on-surface group-hover:text-primary transition-colors truncate">{b.color.name}</p>
                          <p className="text-xs text-on-surface-variant truncate">{b.brandName} &middot; {closenessLabel(b.deltaE)}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </>
        ) : (
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/10 p-12 text-center">
            <p className="text-on-surface-variant">No matches found in {targetBrand.name}.</p>
          </div>
        )}
      </main>

      <TrackPage eventName="page_view_enriched" params={{ page_type: "match", source_brand: sourceColor.brand.name, target_brand: targetBrand.name }} />
      </div>
      <Footer />
    </div>
  );
}
