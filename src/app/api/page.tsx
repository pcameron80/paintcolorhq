import { jsonLd } from "@/lib/json-ld";
import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ORG_REF } from "@/lib/entity-schema";
import { ogDefaults } from "@/lib/og";
import { BRAND_COUNT } from "@/lib/site-facts";
import { EXAMPLE_CURL, EXAMPLE_JS, EXAMPLE_OUTPUT, EXAMPLE_PYTHON } from "@/lib/api-examples";
import { urbanist } from "@/lib/redesign-font";
import "@/app/redesign.css";

// Public RapidAPI listing for the cross-brand color-match API.
const RAPIDAPI_URL = "https://rapidapi.com/support-weGRmXmTU/api/paint-color-match-api1";

const API_URL = "https://www.paintcolorhq.com/api";
const API_DESCRIPTION = `Free, CORS-open REST API returning the closest cross-brand paint color equivalents for any hex, scored with CIEDE2000 across 26,000+ colors and ${BRAND_COUNT} brands.`;

export const metadata: Metadata = {
  // The layout template adds " | Paint Color HQ"; the title must not repeat it.
  title: "Paint Color Match API: Cross-Brand Equivalents by Hex",
  description: API_DESCRIPTION,
  alternates: { canonical: API_URL },
  openGraph: {
    ...ogDefaults,
    title: "Cross-Brand Paint Color Match API",
    description:
      `Closest paint color equivalents for any hex, across ${BRAND_COUNT} brands, via CIEDE2000. Free tier + RapidAPI paid tier.`,
    url: API_URL,
  },
};

const Code = ({ children }: { children: React.ReactNode }) => (
  <pre className="mt-4 overflow-x-auto rounded-xl bg-surface-container-highest p-4 text-xs leading-relaxed text-on-surface">
    <code className="font-mono">{children}</code>
  </pre>
);

// JSON-LD helper - server-generated from trusted static values.
function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}

export default function ApiDocsPage() {
  return (
    <div className={`bg-surface min-h-screen ${urbanist.variable}`}>
      <Header />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebAPI",
        name: "Paint Color Match API",
        description: API_DESCRIPTION,
        url: API_URL,
        documentation: API_URL,
        termsOfService: "https://www.paintcolorhq.com/terms",
        provider: ORG_REF,
        offers: [
          {
            "@type": "Offer",
            name: "Free tier",
            description: "Up to 10 matches per hex, or up to 5 in each brand, no key required. Requires a visible link to https://www.paintcolorhq.com.",
            price: "0",
            priceCurrency: "USD",
            url: API_URL,
          },
          {
            "@type": "Offer",
            name: "Paid tier (RapidAPI)",
            description: "Up to 50 matches per hex, batch lookups and no attribution requirement. Billed through RapidAPI.",
            url: RAPIDAPI_URL,
          },
        ],
      }} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://www.paintcolorhq.com" },
          { "@type": "ListItem", position: 2, name: "Paint Color Match API", item: API_URL },
        ],
      }} />
      <main id="main-content" className="pch-page pch-tool pch-doc pch-apidoc">
        <p className="text-xs font-semibold uppercase tracking-widest text-secondary">Developer API</p>
        <h1 className="mt-2 font-headline text-4xl md:text-5xl font-bold tracking-tight text-on-surface">
          Cross-Brand Paint Color Match API
        </h1>
        <p className="mt-4 text-lg text-on-surface-variant leading-relaxed">
          Send any hex value and get the closest paint color equivalents across 13 brands, scored with the
          industry-standard CIEDE2000 (Delta E) formula over 26,000+ colors. The same engine behind Paint Color HQ&apos;s
          cross-brand matching, as a simple REST endpoint.
        </p>

        <section className="mt-12">
          <h2 className="font-headline text-2xl font-bold text-on-surface">Endpoint</h2>
          <Code>GET https://www.paintcolorhq.com/api/color-match?hex=7F9B8E</Code>
          <p className="mt-3 text-sm text-on-surface-variant">
            CORS-open, no key required for the free tier. Responses are cached at the edge for 24 hours.
          </p>
          <p className="mt-3 text-sm text-on-surface">
            <strong>Attribution:</strong> free use requires a visible link to{" "}
            <a href="https://www.paintcolorhq.com" className="text-secondary underline underline-offset-2 hover:no-underline">https://www.paintcolorhq.com</a>{" "}
            on the page that shows the results, for example &ldquo;Cross-brand paint matching by PaintColorHQ&rdquo;. Every
            free response includes an <code className="font-mono">attribution</code> field with the text and URL. The paid
            tier has no attribution requirement.
          </p>
          <p className="mt-3 text-sm text-on-surface">Copy-paste credit line (also returned as <code className="font-mono">attribution.html</code>). Leave the link followed, with no <code className="font-mono">rel=&quot;nofollow&quot;</code>:</p>
          <Code>{`<p>Paint color matches powered by <a href="https://www.paintcolorhq.com">PaintColorHQ</a></p>`}</Code>
          <p className="mt-3 text-sm text-on-surface-variant">
            Internal tools behind a login need no credit. Fair use is up to 1,000 API or MCP requests a month; email{" "}
            <a href="mailto:support@paintcolorhq.com" className="text-secondary underline underline-offset-2 hover:no-underline">support@paintcolorhq.com</a>{" "}
            first if you expect more. Full conditions are in the{" "}
            <Link href="/terms#api-terms" className="text-secondary underline underline-offset-2 hover:no-underline">free API terms</Link>.
          </p>
        </section>

        <section id="examples" className="mt-10">
          <h2 className="font-headline text-2xl font-bold text-on-surface">Copy-paste examples</h2>
          <p className="mt-2 text-sm text-on-surface-variant">
            Each one looks up Sherwin-Williams Agreeable Gray by name, then finds the closest Behr and Benjamin Moore colors.
            They run as written, with no key.
          </p>
          <h3 className="mt-6 font-headline text-lg font-bold text-on-surface">curl</h3>
          <Code>{EXAMPLE_CURL}</Code>
          <h3 className="mt-6 font-headline text-lg font-bold text-on-surface">JavaScript</h3>
          <p className="mt-2 text-sm text-on-surface-variant">Works in a browser module, or in Node 18 and later when saved as an <code className="font-mono">.mjs</code> file.</p>
          <Code>{EXAMPLE_JS}</Code>
          <h3 className="mt-6 font-headline text-lg font-bold text-on-surface">Python</h3>
          <p className="mt-2 text-sm text-on-surface-variant">Needs the <code className="font-mono">requests</code> package.</p>
          <Code>{EXAMPLE_PYTHON}</Code>
          <p className="mt-4 text-sm text-on-surface-variant">The JavaScript and Python versions print:</p>
          <Code>{EXAMPLE_OUTPUT}</Code>
        </section>

        <section id="openapi" className="mt-10">
          <h2 className="font-headline text-2xl font-bold text-on-surface">OpenAPI file</h2>
          <p className="mt-2 text-sm text-on-surface-variant">
            Import this address into Postman, Insomnia or a code generator to get every free endpoint, parameter and response
            field, in OpenAPI 3.0 format:
          </p>
          <Code>https://www.paintcolorhq.com/openapi.json</Code>
          <p className="mt-3 text-sm text-on-surface">
            <a href="/openapi.json" className="text-secondary underline underline-offset-2 hover:no-underline">Open the OpenAPI file</a>
          </p>
        </section>

        <section className="mt-10">
          <h2 className="font-headline text-2xl font-bold text-on-surface">Parameters</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-on-surface-variant border-b border-outline-variant/30">
                  <th className="py-2 pr-4 font-semibold">Param</th>
                  <th className="py-2 pr-4 font-semibold">Required</th>
                  <th className="py-2 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="text-on-surface">
                <tr className="border-b border-outline-variant/15">
                  <td className="py-2 pr-4 font-mono">hex</td>
                  <td className="py-2 pr-4">yes</td>
                  <td className="py-2">6-digit hex, with or without <code className="font-mono">#</code> (e.g. <code className="font-mono">7F9B8E</code>). Paid tier accepts a comma-separated list for batch lookups.</td>
                </tr>
                <tr className="border-b border-outline-variant/15">
                  <td className="py-2 pr-4 font-mono">brand</td>
                  <td className="py-2 pr-4">no</td>
                  <td className="py-2">Restrict matches to one brand slug (e.g. <code className="font-mono">sherwin-williams</code>, <code className="font-mono">benjamin-moore</code>).</td>
                </tr>
                <tr className="border-b border-outline-variant/15">
                  <td className="py-2 pr-4 font-mono">brands</td>
                  <td className="py-2 pr-4">no</td>
                  <td className="py-2">Several brands in one request: comma-separated brand slugs, or <code className="font-mono">all</code>. Returns <code className="font-mono">byBrand</code> instead of <code className="font-mono">matches</code>. Use it with a single hex and without <code className="font-mono">brand</code>.</td>
                </tr>
                <tr className="border-b border-outline-variant/15">
                  <td className="py-2 pr-4 font-mono">perBrand</td>
                  <td className="py-2 pr-4">no</td>
                  <td className="py-2">With <code className="font-mono">brands</code>: matches per brand, 1 to 5. The default is 3.</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-mono">limit</td>
                  <td className="py-2 pr-4">no</td>
                  <td className="py-2">Number of matches. Free tier returns 10; paid tier accepts 1–50. Not used with <code className="font-mono">brands</code>, where <code className="font-mono">perBrand</code> sets the count.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-headline text-2xl font-bold text-on-surface">Free response</h2>
          <p className="mt-2 text-sm text-on-surface-variant">Top 10 matches, sorted by Delta E (lower = closer; under 2 is labeled Nearly identical, under 5 Very similar, 5 and above Visible difference).</p>
          <Code>{`{
  "matches": [
    {
      "id": "b185c561-b87f-4ac5-9cd1-ea68078d667c",
      "name": "Mother Earth",
      "hex": "#849c8d",
      "brandName": "Dunn-Edwards",
      "brandSlug": "dunn-edwards",
      "colorSlug": "mother-earth-de5718",
      "colorNumber": "DE5718",
      "deltaE": 1.56
    }
  ],
  "attribution": {
    "text": "Cross-brand paint matching by PaintColorHQ",
    "url": "https://www.paintcolorhq.com",
    "html": "<p>Paint color matches powered by <a href=\\"https://www.paintcolorhq.com\\">PaintColorHQ</a></p>",
    "required": "Free use requires a visible link to https://www.paintcolorhq.com on the page that shows these results."
  }
}`}</Code>
        </section>

        <section className="mt-10">
          <h2 className="font-headline text-2xl font-bold text-on-surface">Several brands in one request</h2>
          <p className="mt-2 text-sm text-on-surface-variant">
            If your app shows the closest few colors in each brand, ask for them together instead of sending one request
            per brand. Brands come back in the order you list them, each with its own matches sorted by Delta E.
          </p>
          <Code>GET https://www.paintcolorhq.com/api/color-match?hex=7F9B8E&amp;brands=sherwin-williams,behr&amp;perBrand=3</Code>
          <Code>{`{
  "byBrand": [
    { "brandName": "Sherwin-Williams", "brandSlug": "sherwin-williams", "matches": [ ... ] },
    { "brandName": "Behr", "brandSlug": "behr", "matches": [ ... ] }
  ],
  "attribution": { ... }
}`}</Code>
          <p className="mt-3 text-sm text-on-surface-variant">
            It works on both tiers. Free matches have the same fields as the free response above. Paid matches add the
            color-science fields below, with <code className="font-mono">lrvNote</code> in place of <code className="font-mono">attribution</code>. An unknown brand slug returns a 400 error that lists the valid ones.
          </p>
        </section>

        <section id="color-search" className="mt-10">
          <h2 className="font-headline text-2xl font-bold text-on-surface">Search by color name or number</h2>
          <p className="mt-2 text-sm text-on-surface-variant">
            Only have a name like &ldquo;Agreeable Gray&rdquo; or a number like &ldquo;SW 7029&rdquo;? Look it up here, then pass its{" "}
            <code className="font-mono">hex</code> to <code className="font-mono">/api/color-match</code> to get the closest colors in other brands. Drop the <code className="font-mono">#</code> or send it as{" "}
            <code className="font-mono">%23</code>, because a plain <code className="font-mono">#</code> cuts a URL short.
          </p>
          <Code>GET https://www.paintcolorhq.com/api/color-search?q=agreeable+gray&amp;limit=1</Code>
          <Code>{`{
  "query": "agreeable gray",
  "correctedQuery": null,
  "results": [
    {
      "name": "Agreeable Gray",
      "hex": "#d1cbc1",
      "brandName": "Sherwin-Williams",
      "brandSlug": "sherwin-williams",
      "colorSlug": "agreeable-gray-7029",
      "colorNumber": "7029",
      "availability": "current",
      "url": "https://www.paintcolorhq.com/colors/sherwin-williams/agreeable-gray-7029"
    }
  ],
  "attribution": { ... }
}`}</Code>
          <ul className="mt-3 space-y-2 text-sm text-on-surface-variant list-disc pl-5">
            <li><code className="font-mono">q</code> (required): a name, a number, or both, 2 to 80 characters. Add a brand to narrow it, such as <code className="font-mono">hale navy benjamin moore</code>.</li>
            <li><code className="font-mono">brand</code>: one brand slug. It overrides a brand named in <code className="font-mono">q</code>.</li>
            <li><code className="font-mono">limit</code>: 1 to 25 results. The default is 10.</li>
            <li>Exact names and numbers come first, then partial ones. If a word looks misspelled, <code className="font-mono">correctedQuery</code> shows the spelling that was searched.</li>
            <li><code className="font-mono">availability</code> is <code className="font-mono">current</code>, <code className="font-mono">retired</code> or <code className="font-mono">discontinued</code>.</li>
            <li>No match returns an empty <code className="font-mono">results</code> list.</li>
            <li>A 400 error means the request needs fixing: <code className="font-mono">q</code> is missing, too short or too long, names only a brand, or is a hex or RGB value, or the brand slug is unknown. The <code className="font-mono">error</code> field says which. A 500 means the search is down for the moment, so try again.</li>
            <li>No key is needed, and the same free API terms apply.</li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-headline text-2xl font-bold text-on-surface">Paid tier (RapidAPI)</h2>
          <p className="mt-2 text-sm text-on-surface-variant">
            The paid tier adds up to 50 results, batch lookups (comma-separated <code className="font-mono">hex</code>), and per-match
            color-science fields (LAB, RGB, undertone, LRV, and color family) for design tools and palette engines.
            Authentication, rate limits, and billing are handled by RapidAPI.
          </p>
          <p className="mt-2 text-sm text-on-surface-variant">
            <code className="font-mono">undertone</code> is the stored classification.{" "}
            <code className="font-mono">undertoneDisplay</code> is what PaintColorHQ color pages print: the same label checked
            against the color&apos;s LAB values, temperature only (&ldquo;Warm&rdquo;) for muted greiges and yellow-green sages, and{" "}
            <code className="font-mono">null</code> for saturated colors or a label the LAB values contradict.
          </p>
          <p className="mt-2 text-sm text-on-surface-variant">
            <code className="font-mono">lrv</code> is an estimate: it may be calculated from the color&apos;s hex value rather
            than taken from the manufacturer&apos;s published LRV. The response&apos;s top-level{" "}
            <code className="font-mono">lrvNote</code> says so in words. Confirm with the brand&apos;s own chip.
          </p>
          <Code>{`{
  "matches": [
    {
      "id": "b185c561-b87f-4ac5-9cd1-ea68078d667c",
      "name": "Mother Earth", "hex": "#849c8d",
      "brandName": "Dunn-Edwards", "brandSlug": "dunn-edwards",
      "colorSlug": "mother-earth-de5718", "colorNumber": "DE5718",
      "deltaE": 1.56,
      "lab": { "L": 62.17, "a": -11.5, "b": 5.04 },
      "rgb": { "r": 132, "g": 156, "b": 141 },
      "undertone": "Cool (Green)", "undertoneDisplay": "Cool (Green)",
      "lrv": 29, "colorFamily": "gray"
    }
  ],
  "lrvNote": "Estimated light reflectance value. ..."
}`}</Code>
          <a
            href={RAPIDAPI_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block bg-secondary text-on-secondary px-6 py-3 rounded-xl font-headline font-bold text-sm shadow-lg shadow-secondary/20 hover:shadow-xl transition-all"
          >
            Get an API key on RapidAPI →
          </a>
        </section>

        <section className="mt-10">
          <h2 className="font-headline text-2xl font-bold text-on-surface">For AI agents (MCP server)</h2>
          <p className="mt-2 text-sm text-on-surface-variant">
            The same cross-brand matcher is exposed as a{" "}
            <a href="https://modelcontextprotocol.io" target="_blank" rel="noopener noreferrer" className="text-secondary underline underline-offset-2 hover:no-underline">Model Context Protocol</a>{" "}
            (MCP) tool, so AI assistants and agents can call it directly. Point any MCP client at the
            stateless Streamable HTTP endpoint, no key required:
          </p>
          <Code>https://www.paintcolorhq.com/api/mcp</Code>
          <p className="mt-3 text-sm text-on-surface-variant">
            Tool <code className="font-mono">match_paint_color</code>: pass a <code className="font-mono">hex</code> value and
            get the closest real, purchasable paint colors across 13 brands, scored with CIEDE2000. Optional
            <code className="font-mono"> brand</code> and <code className="font-mono">limit</code> arguments. Tool{" "}
            <code className="font-mono">find_paint_color</code> looks up a color by name or number, and{" "}
            <code className="font-mono">list_brands</code> returns the brand slugs.
          </p>
          <p className="mt-3 text-sm text-on-surface-variant">
            The same attribution rule applies: if an app or site shows these results on a web page, that page needs a
            visible link to https://www.paintcolorhq.com.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="font-headline text-2xl font-bold text-on-surface">Notes</h2>
          <ul className="mt-3 space-y-2 text-sm text-on-surface-variant list-disc pl-5">
            <li>Match accuracy uses CIEDE2000: see our <Link href="/methodology" className="text-secondary underline underline-offset-2 hover:no-underline">methodology</Link>. Always confirm a final choice with a physical sample.</li>
            <li>Color data spans 26,000+ colors across 13 brands and is updated as brand palettes change.</li>
            <li>Prefer no code? The same matcher is available as a free <Link href="/embed" className="text-secondary underline underline-offset-2 hover:no-underline">embeddable widget</Link>.</li>
            <li>Need the single closest current color in every brand instead of a ranked list? <code className="font-mono">GET /api/hex-nearest?hex=A8A29A</code> returns one result per brand with a plain-language closeness label and an estimated LRV (explained in <code className="font-mono">lrvNote</code>), under the same free terms. It powers the <Link href="/tools/hex-to-paint-color" className="text-secondary underline underline-offset-2 hover:no-underline">hex to paint color tool</Link>.</li>
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  );
}
