import { jsonLd } from "@/lib/json-ld";
import { AdUnit } from "@/components/ad-unit";
import { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ColorIdentifier } from "./identifier";
import { AddToHomeScreenHint } from "@/components/add-to-home-screen-hint";
import { urbanist } from "@/lib/redesign-font";
import "@/app/redesign.css";
import { ToolCrossSell } from "@/components/tool-cross-sell";
import { SamplizeOffer } from "@/components/samplize-offer";
import { ogDefaults } from "@/lib/og";
import { moreBrands } from "@/lib/site-facts";
import { ToolFaq, type Faq } from "@/components/tool-faq";

const TITLE = "Paint Color Identifier: Match Paint From a Photo";
const DESCRIPTION =
  `Upload a photo and click a spot, or enter a hex code, to find the closest paint colors from Sherwin-Williams, Benjamin Moore, Behr and ${moreBrands(3)} more brands. Free.`;
const URL = "https://www.paintcolorhq.com/tools/color-identifier";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { ...ogDefaults, title: TITLE, description: DESCRIPTION, url: URL },
};

// Shown in the guide below and kept in the FAQPage JSON-LD (ToolFaq skips
// printing it a second time).
const WHAT_COLOR_QUESTION = "What paint color is this?";
const WHAT_COLOR_ANSWER =
  "Upload a photo of the painted surface and tap it, or type the hex code if you already have one. " +
  "The tool shows the closest current color in Sherwin-Williams, Benjamin Moore and Behr, then the closest across all 13 brands, " +
  "each with a plain-language label for how close it is. A photo narrows the answer to a shortlist; it cannot name the exact paint. " +
  "For that, check the label or lid of a leftover can, or take a chip of the paint to a store to have it scanned, " +
  "and confirm any match with a physical sample on the wall.";

const FAQS: Faq[] = [
  { q: WHAT_COLOR_QUESTION, a: WHAT_COLOR_ANSWER },
  { q: "Can you match paint from a picture?", a: "You can get close, not certain. Upload the picture above, tap the paint, and you get a shortlist of real paint colors by name and number. It is a shortlist because the light and the camera change the color in every photo. If you need the same color as a wall you already have, take a piece of the paint to the store instead of the picture. Paint counters match by scanning a physical sample, and Sherwin-Williams asks for one at least the size of a dime. Either way, test a sample on the wall before you buy gallons." },
  { q: "Is the paint color identifier free?", a: "Yes. It is free with no sign-up and nothing to install. It runs in your browser on a phone or computer, and your photo is read on your own device rather than uploaded to a server." },
  { q: "How does photo color identification work?", a: "Upload a photo, then tap or click any spot on the image. The tool samples a small patch of pixels around that spot, converts that color to CIELAB color space, and compares it against 26,000+ paint colors from 13 brands using the CIEDE2000 Delta E formula. The list across all brands is ranked by digital closeness, with the closest first." },
  { q: "What is Delta E in paint matching?", a: "Delta E is a measure of perceptual color difference. We group every result into three plain labels: Nearly identical (the difference is hard to spot even side by side), Very similar (close, but you may notice it side by side), and Visible difference (clearly different shades). These are digital matches, so confirm with a physical sample. Paint Color HQ uses the CIEDE2000 formula, the international standard used in paint manufacturing quality control." },
  { q: "What photo formats are supported?", a: "The Paint Color Identifier supports JPEG, PNG, WebP, and any standard image format your browser can display. iPhone HEIC photos open in Safari but not in most other browsers; if yours does not open, take a screenshot of the photo and upload that. On a phone, tap Take a photo to use your camera, or choose a photo you already have. For the most accurate results, photograph the surface in natural daylight without flash." },
  { q: "How accurate is paint matching from a photo?", a: "The color math follows the same CIEDE2000 standard paint manufacturers use for quality control. The variable is your photo: lighting, camera white balance, and shadows shift the pixel colors the tool reads. Shoot in indirect daylight without flash, sample several spots, and treat the top matches as a shortlist to confirm with a physical sample, not a final answer." },
  { q: "Why does the matched paint look different on my wall?", a: "The spot you picked reflects the lighting in the photo, not the paint under your lighting. Bulb temperature, north- vs south-facing windows, sheen, and the colors around a wall all change how the same paint reads. That's why the last step is always a physical sample on your actual wall, checked in morning and evening light." },
];

// JSON-LD helper - all content is server-generated from trusted static values
function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}

export default function ColorIdentifierPage() {
  return (
    <div className={`min-h-screen bg-surface ${urbanist.variable}`}>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "WebApplication",
        name: "Paint Color Identifier",
        description: "Upload any photo and click a spot, or enter a hex code, to match it against 26,000+ paint colors from 13 brands (Sherwin-Williams, Benjamin Moore, Behr, Valspar, PPG, Dunn-Edwards, Farrow & Ball) using the CIEDE2000 Delta E 2000 color difference formula.",
        url: "https://www.paintcolorhq.com/tools/color-identifier",
        applicationCategory: "DesignApplication", operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      }} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://www.paintcolorhq.com" },
          { "@type": "ListItem", position: 2, name: "Tools", item: "https://www.paintcolorhq.com/tools" },
          { "@type": "ListItem", position: 3, name: "Photo Color Identifier", item: "https://www.paintcolorhq.com/tools/color-identifier" },
        ],
      }} />

      <Header />
      <main id="main-content" className="pch-page pch-tool">

      <section className="pch-toolhead">
        <div className="wrap pch-wrap">
          <span className="pch-eyebrow">Tool</span>
          <h1>
            Paint Color Identifier: <span className="text-primary">Match Paint From a Photo</span>
          </h1>
        </div>
      </section>

      <section className="pch-toolbody">
        <div className="wrap pch-wrap">
          <ColorIdentifier />
          <AddToHomeScreenHint />
          <SamplizeOffer
            sid="color-identifier"
            intro="Found your match?"
            className="mt-10 max-w-2xl"
          />
        </div>
      </section>

      <section className="pch-toolintro">
        <div className="wrap pch-wrap">
          <p>
            Upload any photo and tap a spot, or type a hex code, to find the
            closest paint colors from <strong className="text-on-surface">26,000+ colors across 13 brands</strong>,
            including Sherwin-Williams, Benjamin Moore, Behr, Valspar, PPG,
            Dunn-Edwards, and Farrow &amp; Ball. You get the closest current color in
            Sherwin-Williams, Benjamin Moore and Behr, plus the closest across
            every brand, ranked by how close each one looks to the human eye.
            Free, with no sign-up or download.
          </p>
        </div>
      </section>

      <AdUnit slot="toolAfterIntro" />

      {/* How it works — the guide behind the tool */}
      <section className="py-16 px-6 md:px-12 bg-surface-container-low/40">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-headline text-3xl font-bold text-on-surface tracking-tight mb-8">
            How Photo Paint Matching Works, and How to Get an Accurate Match
          </h2>
          <div className="space-y-10 text-on-surface-variant leading-relaxed">
            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface mb-3">
                {WHAT_COLOR_QUESTION}
              </h3>
              <p>{WHAT_COLOR_ANSWER}</p>
            </div>

            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface mb-3">
                What happens when you tap a spot
              </h3>
              <p>
                When you tap or click a spot on your photo, the tool takes the middle color of a small patch of pixels
                around that spot, so a single noisy pixel can&apos;t throw off the
                match, and reads the result as red, green, and blue values. That number alone
                isn&apos;t enough to
                find a paint match, because RGB describes what a screen displays, not what a
                human eye perceives. So the tool converts that color to{" "}
                <strong className="text-on-surface">CIELAB color space</strong>, a model built
                to mirror how people see color differences, and then compares it
                against all 26,000+ paint colors in our database using the{" "}
                <strong className="text-on-surface">CIEDE2000 (Delta E) formula</strong>: the
                same standard paint manufacturers use on the factory line to decide whether a
                batch matches the master formula.
              </p>
              <p className="mt-3">
                Every result you see is ranked by that perceptual distance. &ldquo;Nearly identical&rdquo;
                means the difference would be hard to spot even with the two colors side by
                side; &ldquo;very similar&rdquo; means close, though you may notice the difference side by
                side; &ldquo;visible difference&rdquo; means you&apos;d notice. The full pipeline (
                conversion math, thresholds, and its limits) is documented on our{" "}
                <Link href="/methodology" className="text-primary underline hover:text-primary/80">
                  methodology page
                </Link>.
              </p>
            </div>

            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface mb-3">
                Why photos lie about color, and how to outsmart yours
              </h3>
              <p>
                The math is exact. The photo usually isn&apos;t. Your camera makes judgment calls
                before you ever see the image: auto white balance shifts the whole photo warmer
                or cooler, indoor bulbs tint everything yellow or blue, shadows read darker and
                cooler than the surface itself, and glossy paint bounces highlights that
                sample as a lighter color than the wall. Two photos of the same wall, taken an
                hour apart, can produce noticeably different pixels.
              </p>
              <p className="mt-3">A few habits fix most of it:</p>
              <ul className="mt-3 list-disc list-inside space-y-2 pl-2">
                <li>
                  <strong className="text-on-surface">Shoot in indirect daylight</strong>:
                  midday light from a window, not direct sun and not evening bulbs. Skip the
                  flash; it flattens color and adds a blue cast.
                </li>
                <li>
                  <strong className="text-on-surface">Face the surface square-on</strong> and
                  avoid shiny hot spots: sample a spot with even, diffuse light.
                </li>
                <li>
                  <strong className="text-on-surface">Stay out of shadow edges.</strong> A
                  spot half in shadow reads as a darker, cooler color than the paint.
                </li>
                <li>
                  <strong className="text-on-surface">Set a white reference</strong> if the
                  photo looks yellow or blue. Tap something white in the same light, such as
                  trim, a ceiling or a sheet of paper, and the tool removes that cast from later
                  samples. It is an approximation: it corrects the tint, not a photo that is too
                  dark or too bright.
                </li>
                <li>
                  <strong className="text-on-surface">Try several spots</strong>: use
                  &ldquo;Pick another spot&rdquo; and sample three or four places on the same surface. If
                  the same paint colors keep coming up top, trust the shortlist. If every spot
                  returns something different, the lighting is uneven; reshoot.
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface mb-3">
                Reading your results
              </h3>
              <p>
                Treat the results as a ranked shortlist, not a verdict. Closeness measures the
                overall color distance. It can&apos;t tell you about{" "}
                <strong className="text-on-surface">undertones</strong>, which is how two grays
                that measure nearly identical can still pull in different directions on your wall:
                one leans pink next to oak floors, the other leans green next to cool light.
                Open a match&apos;s color page to check its undertone tag and LRV (how much light it
                reflects), and see its closest equivalents in other brands. Our guide to{" "}
                <Link href="/blog/understanding-paint-color-undertones" className="text-primary underline hover:text-primary/80">
                  understanding paint undertones
                </Link>{" "}
                covers how to test for this in your own lighting.
              </p>
            </div>

            <div>
              <h3 className="font-headline text-xl font-bold text-on-surface mb-3">
                From screen to wall: always sample before you buy
              </h3>
              <p>
                No screen (phone, laptop, or the paint brand&apos;s own website) shows you what a
                gallon of paint will look like in your room. Paint changes with bulb temperature,
                window direction, sheen, and the colors around it; a match that&apos;s perfect in the
                photo can read differently at 7&nbsp;a.m. than at 7&nbsp;p.m. on the same wall.
              </p>
              <p className="mt-3">
                The reliable last step is physical: get samples of your top two or three matches
                on the actual wall and look at them across a full day. Peel-and-stick samples
                (made with real paint) skip the mess of sample pots, or a quart and a brush works
                the same way. Then use the{" "}
                <Link href="/compare" className="text-primary underline hover:text-primary/80">
                  compare tool
                </Link>{" "}
                to double-check how close your finalists are to each other before you
                commit to gallons.
              </p>
            </div>
          </div>
        </div>
      </section>

      <AdUnit slot="toolBeforeFaq" />
      <ToolFaq title="Paint color identifier FAQ" faqs={FAQS} hidden={[WHAT_COLOR_QUESTION]} />

      {/* What to Do After */}
      <section className="py-20 px-6 md:px-12">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-headline text-3xl font-bold text-on-surface tracking-tight mb-10">
            What to Do After You Find Your Color
          </h2>
          <div className="space-y-4 text-on-surface-variant leading-relaxed">
            <p>
              After identifying a color, use these free Paint Color HQ tools to
              confirm your choice before buying:
            </p>
            <ol className="list-inside list-decimal space-y-3 pl-2">
              <li>
                <strong className="text-on-surface">Preview it on walls</strong>: open the{" "}
                <Link href="/tools/room-visualizer" className="text-primary underline hover:text-primary/80">
                  Room Visualizer
                </Link>{" "}
                to see your matched Sherwin-Williams, Benjamin Moore, or Behr
                color on walls, trim, and accents in a realistic room scene.
              </li>
              <li>
                <strong className="text-on-surface">Compare cross-brand matches</strong>: the{" "}
                <Link href="/compare" className="text-primary underline hover:text-primary/80">
                  Color Comparison tool
                </Link>{" "}
                displays colors side by side with hex codes, LRV values, and
                a plain-language verdict on how close they are, so you can see
                how far apart two colors are before you order samples.
              </li>
              <li>
                <strong className="text-on-surface">Check every brand</strong>: paste the sampled hex code into{" "}
                <Link href="/tools/hex-to-paint-color" className="text-primary underline hover:text-primary/80">
                  Hex to Paint Color
                </Link>{" "}
                to see the closest current color from each of the 13 brands side by side, with its LRV.
              </li>
              <li>
                <strong className="text-on-surface">Calculate how much paint to buy</strong>: enter your
                room dimensions in the{" "}
                <Link href="/tools/paint-calculator" className="text-primary underline hover:text-primary/80">
                  Paint Calculator
                </Link>{" "}
                to estimate how many gallons to buy, based on the industry-standard 350
                sq ft/gallon coverage rate.
              </li>
              <li>
                <strong className="text-on-surface">Understand undertones</strong>: two grays that rate
                very similar can still lean in different directions (warm pink
                vs. cool blue). Our guide on{" "}
                <Link href="/blog/understanding-paint-color-undertones" className="text-primary underline hover:text-primary/80">
                  understanding paint color undertones
                </Link>{" "}
                explains how undertones shift under north-facing vs.
                south-facing light and how to test with physical swatches.
              </li>
              <li>
                <strong className="text-on-surface">Build a full palette</strong>: use the{" "}
                <Link href="/tools/palette-generator" className="text-primary underline hover:text-primary/80">
                  Palette Generator
                </Link>{" "}
                to create coordinating schemes from your identified color
                across all 13 supported brands.
              </li>
            </ol>
          </div>

          <div className="mt-12">
            <ToolCrossSell exclude="color-identifier" />
          </div>
        </div>
      </section>

      </main>
      <Footer />
    </div>
  );
}
