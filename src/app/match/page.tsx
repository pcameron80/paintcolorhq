import { jsonLd } from "@/lib/json-ld";
import { AdUnit } from "@/components/ad-unit";
import { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { TrackPage } from "@/components/track-page";
import { MatchAnySearch } from "@/components/match-any-search";
import { ToolCrossSell } from "@/components/tool-cross-sell";
import { getAllBrands } from "@/lib/queries";
import { CROSS_BRAND_MOST_SEARCHED } from "@/lib/blog-posts";
import { closenessLabel } from "@/lib/closeness";
import { MAJOR_MATCH_BRANDS } from "@/lib/popular-colors";
import { ogDefaults } from "@/lib/og";
import { urbanist } from "@/lib/redesign-font";
import "@/app/redesign.css";

export const revalidate = 2592000;

const TITLE = "Paint Color Match: Find Any Color in Another Brand";
const DESCRIPTION =
  "Type any paint color name, number or hex code and see its closest match in 13 brands, including Sherwin-Williams, Benjamin Moore and Behr. 26,000+ colors, free.";
const URL = "https://www.paintcolorhq.com/match";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { ...ogDefaults, title: TITLE, description: DESCRIPTION, url: URL },
};

// Most-searched pairs first (both directions), then the remaining pairs in brand order.
const PRIORITY_PAIRS: [string, string][] = [
  ["sherwin-williams", "benjamin-moore"],
  ["sherwin-williams", "behr"],
  ["benjamin-moore", "behr"],
  ["sherwin-williams", "valspar"],
  ["benjamin-moore", "valspar"],
  ["behr", "valspar"],
  ["sherwin-williams", "ppg"],
  ["behr", "ppg"],
];

function orderedPairs(): [string, string][] {
  const seen = new Set<string>();
  const out: [string, string][] = [];
  const add = (a: string, b: string) => {
    const key = `${a}|${b}`;
    if (a === b || seen.has(key)) return;
    seen.add(key);
    out.push([a, b]);
  };
  for (const [a, b] of PRIORITY_PAIRS) {
    add(a, b);
    add(b, a);
  }
  for (const a of MAJOR_MATCH_BRANDS) for (const b of MAJOR_MATCH_BRANDS) add(a, b);
  return out;
}

// The first 12 rows of the site's cross-brand search ranking (Google Ads, US,
// 12-month average). Search interest, not sales, so the copy must say searched.
const MOST_SEARCHED = CROSS_BRAND_MOST_SEARCHED.slice(0, 12);

const FAQS = [
  {
    q: "How do I match a paint color to another brand?",
    a: "Type the color's name, its number or a hex code in the search box and pick your color from the list. Paint Color HQ shows the closest current color in every other brand we carry, with a plain label for how similar the two look.",
  },
  {
    q: "Can I match Sherwin-Williams paint to Benjamin Moore or Behr?",
    a: "Yes. Every pair among Sherwin-Williams, Benjamin Moore, Behr, PPG, Valspar, Dunn-Edwards and Farrow & Ball has its own match listing, in both directions. Benjamin Moore to Sherwin-Williams is the most visited, followed by Sherwin-Williams to Benjamin Moore.",
  },
  {
    q: "How close is a digital paint match?",
    a: "Each match is labeled in plain language: Nearly identical, Very similar, or Visible difference. The label comes from a CIEDE2000 (Delta E 2000) color difference calculated on the digital color values of both paints. It tells you which color is closest on screen, not how the dried paint will look on your wall.",
  },
  {
    q: "Do I still need a physical sample?",
    a: "Yes. Screens, lighting, sheen and the base used to mix a color all change how paint looks. Use the match as a shortlist, then put a physical sample of the new brand's color next to your existing wall before you buy a gallon.",
  },
  {
    q: "Can I match a paint color from a photo?",
    a: "Yes. The Photo Color Identifier reads the color at any point you click in an uploaded photo and returns the closest paint colors across all 13 brands we carry.",
  },
];

// JSON-LD helper - all content is server-generated from trusted static values
function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}

export default async function MatchHubPage() {
  const all = await getAllBrands();
  const brands = MAJOR_MATCH_BRANDS.map((slug) => all.find((b) => b.slug === slug))
    .filter((b): b is NonNullable<typeof b> => Boolean(b))
    .map((b) => ({ slug: b.slug, name: b.name }));
  const otherBrands = all.filter((b) => !MAJOR_MATCH_BRANDS.includes(b.slug));
  const nameOf = (slug: string) => brands.find((b) => b.slug === slug)?.name ?? slug;
  const pairs = orderedPairs().filter(([a, b]) => brands.some((x) => x.slug === a) && brands.some((x) => x.slug === b));

  return (
    <div className="min-h-screen bg-surface">
      <TrackPage eventName="page_view_enriched" params={{ page_type: "match_hub" }} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "WebPage",
        name: TITLE, description: DESCRIPTION, url: URL,
        isPartOf: { "@type": "WebSite", name: "Paint Color HQ", url: "https://www.paintcolorhq.com" },
      }} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://www.paintcolorhq.com" },
          { "@type": "ListItem", position: 2, name: "Paint Color Match", item: URL },
        ],
      }} />

      <Header />
      <div className={`pch-color ${urbanist.variable}`}>
      <main id="main-content">

      <section className="relative pt-24 px-6 md:px-12 py-16">
        <div className="max-w-7xl mx-auto">
          <nav className="mb-8 text-sm text-on-surface-variant">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <span className="mx-2 text-outline">/</span>
            <span className="text-on-surface">Paint Color Match</span>
          </nav>
          <h1 className="font-headline text-4xl md:text-6xl font-extrabold tracking-tighter text-on-surface mb-4">
            Paint Color Match
          </h1>
          <p className="text-on-surface-variant max-w-2xl leading-relaxed mb-8">
            Get a paint color match in another brand. Type any color name, number or hex code to see its closest match in
            every brand we carry: {all.length} brands and 26,000+ colors.
          </p>
          <MatchAnySearch brandCount={all.length} />
          <Link
            href="/tools/color-identifier"
            className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-xl border border-primary/20 bg-surface-container-lowest px-5 py-3 font-bold text-primary transition-colors hover:bg-surface-container"
          >
            <svg aria-hidden="true" className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.8 6.2A2.3 2.3 0 0 1 5.2 7.2l-1.1.2A2.3 2.3 0 0 0 2.2 9.6V18a2.3 2.3 0 0 0 2.3 2.3h15a2.3 2.3 0 0 0 2.3-2.3V9.6a2.3 2.3 0 0 0-1.9-2.2l-1.1-.2a2.3 2.3 0 0 1-1.6-1l-.8-1.4a2.2 2.2 0 0 0-1.8-1h-5.2a2.2 2.2 0 0 0-1.8 1l-.8 1.4Z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            Match a color from a photo
          </Link>
        </div>
      </section>

      <section className="px-6 md:px-12 py-14">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-headline text-2xl md:text-3xl font-bold text-on-surface mb-2">Matches for the most searched colors</h2>
          <p className="text-on-surface-variant max-w-2xl mb-8">
            Twelve of the most searched paint colors in the US, with the closest color to each in two other brands.
          </p>
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {MOST_SEARCHED.map((c) => (
              <li key={`${c.brandSlug}/${c.slug}`} className="rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-5">
                <Link href={`/colors/${c.brandSlug}/${c.slug}`} className="group flex items-center gap-3">
                  <span className="h-14 w-14 shrink-0 rounded-md border border-outline-variant/30" style={{ backgroundColor: c.hex }} />
                  <span className="min-w-0">
                    <span className="block font-headline text-lg font-bold text-on-surface group-hover:text-primary">{c.name}</span>
                    <span className="block text-sm text-on-surface-variant">{c.brandName} {c.code}</span>
                  </span>
                </Link>
                <ul className="mt-4 space-y-3 border-t border-outline-variant/20 pt-4">
                  {[c.otherBigBrand, { ...c.behr, brandSlug: "behr", brandName: "Behr" }].map((m) => (
                    <li key={m.brandSlug}>
                      <Link href={`/match/${c.brandSlug}/${c.slug}-to-${m.brandSlug}`} prefetch={false} className="group flex items-center gap-3">
                        <span className="h-10 w-10 shrink-0 rounded-md border border-outline-variant/30" style={{ backgroundColor: m.hex }} />
                        <span className="min-w-0 text-sm">
                          <span className="block font-medium text-on-surface group-hover:text-primary">{m.brandName} {m.name} {m.code}</span>
                          <span className="block text-on-surface-variant">{closenessLabel(m.deltaE)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-2xl text-sm text-on-surface-variant">
            Ranked by average monthly US Google searches, December 2025 to November 2026. That is search interest, not sales. The
            matches are digital, so confirm with a physical sample.{" "}
            <Link href="/blog/most-popular-paint-colors" className="text-primary underline-offset-4 hover:underline">See the full ranking</Link>.
          </p>
        </div>
      </section>

      <section className="px-6 md:px-12 py-14 bg-surface-container-low">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-headline text-2xl md:text-3xl font-bold text-on-surface mb-2">Match by brand pair</h2>
          <p className="text-on-surface-variant max-w-2xl mb-8">
            Every pair has its own listing of the closest matches. The most used pairs come first.
          </p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pairs.map(([a, b]) => (
              <li key={`${a}-${b}`}>
                <Link
                  href={`/match/${a}/to/${b}`}
                  className="block rounded-xl bg-surface-container-lowest border border-outline-variant/10 px-5 py-4 font-headline font-bold text-on-surface hover:text-primary hover:border-primary/30 transition-colors"
                >
                  {nameOf(a)} to {nameOf(b)}
                </Link>
              </li>
            ))}
          </ul>
          {otherBrands.length > 0 && (
            <p className="mt-6 max-w-2xl text-sm text-on-surface-variant">
              The search box also covers{" "}
              {otherBrands.map((b, i) => (
                <span key={b.slug}>
                  {i > 0 && (i < otherBrands.length - 1 ? ", " : " and ")}
                  <Link href={`/brands/${b.slug}`} className="text-primary underline-offset-4 hover:underline">{b.name}</Link>
                </span>
              ))}
              .
            </p>
          )}
        </div>
      </section>

      {/* The page's one ad: after the brand-pair list, well below the match
          search box (never inside the tool). */}
      <AdUnit slot="matchIndexAfterPairs" />

      <section className="px-6 md:px-12 py-14">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <h2 className="font-headline text-2xl md:text-3xl font-bold text-on-surface mb-4">How paint color matching works</h2>
            <p className="text-on-surface-variant leading-relaxed mb-4">
              Every color in our database has a digital value. To match two colors, we convert both to CIELAB space and calculate
              the CIEDE2000 color difference (Delta E 2000), the standard formula for how far apart two colors look to the human eye.
              Each match page lists the closest colors in the other brand, nearest first.
            </p>
            <p className="text-on-surface-variant leading-relaxed mb-4">
              Instead of showing the raw number, each match gets a plain label: <strong>Nearly identical</strong>,{" "}
              <strong>Very similar</strong>, or <strong>Visible difference</strong>. A nearly identical digital match
              between two brands is common, but an identical paint is not guaranteed, because each brand mixes from its own bases and colorants.
            </p>
            <p className="text-on-surface-variant leading-relaxed">
              A digital match is a shortlist, not a final answer. Screen calibration, room lighting and sheen all change the result, so
              confirm any match with a physical sample on your wall before buying paint. Details are on the{" "}
              <Link href="/methodology" className="text-primary hover:underline underline-offset-4">methodology page</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="px-6 md:px-12 py-14 bg-surface-container-low">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <h2 className="font-headline text-2xl md:text-3xl font-bold text-on-surface mb-6">Paint color match questions</h2>
            <dl className="space-y-6">
              {FAQS.map((f) => (
                <div key={f.q}>
                  <dt className="font-headline font-bold text-on-surface mb-1">{f.q}</dt>
                  <dd className="text-on-surface-variant leading-relaxed">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="px-6 md:px-12 pb-16">
        <div className="max-w-7xl mx-auto">
          <ToolCrossSell exclude="" />
        </div>
      </section>

      </main>
      </div>
      <Footer />
    </div>
  );
}
