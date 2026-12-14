import { type ReactNode } from "react";
import Link from "next/link";
import { CURRENT_COTY } from "./color-of-the-year";

export interface BrandContent {
  subtitle?: string;
  intro: ReactNode;
  details: ReactNode;
}

const content: Record<string, BrandContent> = {
  "sherwin-williams": {
    subtitle: "Find Sherwin-Williams colors with instant matches to Benjamin Moore, Behr and other brands",
    intro: (
      <div className="mt-4 space-y-3 text-gray-700 leading-relaxed">
        <p>
          Sherwin-Williams was founded in 1866 in Cleveland, Ohio, and sells its paint through its own
          stores and, as HGTV Home by Sherwin-Williams, at Lowe&apos;s. Its color codes start with SW
          followed by four digits, such as{" "}
          <Link href="/colors/sherwin-williams/agreeable-gray-7029" className="text-brand-blue hover:underline">
            Agreeable Gray SW 7029
          </Link>{" "}
          (hex #D1CBC1, LRV 60), a light gray with a neutral undertone in our data.
        </p>
        <p>
          Other well-known Sherwin-Williams colors on this site include{" "}
          <Link href="/colors/sherwin-williams/pure-white-7005" className="text-brand-blue hover:underline">Pure White SW 7005</Link>,{" "}
          <Link href="/colors/sherwin-williams/alabaster-7008" className="text-brand-blue hover:underline">Alabaster SW 7008</Link>,{" "}
          <Link href="/colors/sherwin-williams/repose-gray-7015" className="text-brand-blue hover:underline">Repose Gray SW 7015</Link>, and{" "}
          <Link href="/colors/sherwin-williams/naval-6244" className="text-brand-blue hover:underline">Naval SW 6244</Link>.
          Pure White (LRV 84) and Alabaster (LRV 82) are the light whites of that group, Repose Gray
          (LRV 58) sits next to Agreeable Gray, and Naval (LRV 5) is the dark navy.
          Use Paint Color HQ&apos;s CIEDE2000-based matching to find the closest Benjamin Moore, Behr, or
          PPG equivalent for any of these colors, with plain-language closeness labels.
        </p>
        <p>
          Its interior product lines include <strong>Emerald</strong>, <strong>Duration</strong>,{" "}
          <strong>SuperPaint</strong> and <strong>Cashmere</strong>. Any color in the catalog can be
          mixed in any of them.
        </p>
      </div>
    ),
    details: (
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
        <h2 className="text-lg font-semibold text-gray-900">Sherwin-Williams Guides and Tools</h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          Explore Sherwin-Williams&apos; well-known{" "}
          <Link href="/colors/family/gray" className="text-brand-blue hover:underline">grays</Link>,{" "}
          <Link href="/colors/family/white" className="text-brand-blue hover:underline">whites</Link>, and{" "}
          <Link href="/colors/family/neutral" className="text-brand-blue hover:underline">neutrals</Link>.
          For kitchen-specific picks, see our{" "}
          <Link href="/blog/best-kitchen-paint-colors-2025" className="text-brand-blue hover:underline">
            kitchen colors guide
          </Link>. Looking for a specific Benjamin Moore shade in SW? Our cross-brand matching shows
          the closest{" "}
          <Link href="/blog/best-sherwin-williams-alternatives-to-benjamin-moore" className="text-brand-blue hover:underline">
            SW alternatives to Benjamin Moore colors
          </Link>. Preview any color with our{" "}
          <Link href="/tools/room-visualizer" className="text-brand-blue hover:underline">room visualizer</Link>,
          or click any color below to see matches from all 13 brands.
        </p>
      </div>
    ),
  },

  "benjamin-moore": {
    subtitle: "Explore Benjamin Moore colors, with closest matches from Sherwin-Williams, Behr, and more",
    intro: (
      <div className="mt-4 space-y-3 text-gray-700 leading-relaxed">
        <p>
          Benjamin Moore was founded in 1883 in Brooklyn, New York. Its paint is tinted with its own
          Gennex colorant system and is sold through independent paint and hardware stores rather than
          Home Depot or Lowe&apos;s. Many of its colors carry two codes, such as Chantilly Lace, listed
          as both OC-65 and 2121-70.
        </p>
        <p>
          Well-known Benjamin Moore colors on this site include{" "}
          <Link href="/colors/benjamin-moore/white-dove-oc-17" className="text-brand-blue hover:underline">White Dove OC-17</Link>,{" "}
          <Link href="/colors/benjamin-moore/edgecomb-gray-hc-173" className="text-brand-blue hover:underline">Edgecomb Gray HC-173</Link>,{" "}
          <Link href="/colors/benjamin-moore/revere-pewter-hc-172" className="text-brand-blue hover:underline">Revere Pewter HC-172</Link>,{" "}
          <Link href="/colors/benjamin-moore/chantilly-lace-2121-70" className="text-brand-blue hover:underline">Chantilly Lace OC-65</Link>,{" "}
          <Link href="/colors/benjamin-moore/hale-navy-hc-154" className="text-brand-blue hover:underline">Hale Navy HC-154</Link>, and{" "}
          <Link href="/colors/benjamin-moore/simply-white-2143-70" className="text-brand-blue hover:underline">Simply White OC-117</Link>.
          Chantilly Lace and Simply White (both LRV 90) and White Dove (LRV 83) are the whites of that
          group. Edgecomb Gray (LRV 63) and Revere Pewter (LRV 55) fall in our beige family, and Hale
          Navy (LRV 8) is the dark option.
        </p>
        <p>
          Product lines include <strong>Aura</strong>, <strong>Regal Select</strong>,{" "}
          <strong>Ben</strong> and <strong>Natura</strong>, which Benjamin Moore sells as zero-VOC.
          To find a dealer, use the store locator on Benjamin Moore&apos;s website.
        </p>
      </div>
    ),
    details: (
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
        <h2 className="text-lg font-semibold text-gray-900">Benjamin Moore Guides and Tools</h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          For warm neutrals, explore the{" "}
          <Link href="/colors/family/beige" className="text-brand-blue hover:underline">beige family</Link> and{" "}
          <Link href="/colors/family/gray" className="text-brand-blue hover:underline">gray family</Link>.
          See our{" "}
          <Link href="/blog/best-white-paint-colors-guide" className="text-brand-blue hover:underline">
            white paint guide
          </Link>{" "}
          for Benjamin Moore whites compared side by side. For a full brand showdown, read{" "}
          <Link href="/blog/behr-vs-sherwin-williams-vs-benjamin-moore" className="text-brand-blue hover:underline">
            Behr vs SW vs BM
          </Link>. Use our{" "}
          <Link href="/tools/room-visualizer" className="text-brand-blue hover:underline">room visualizer</Link>{" "}
          to preview any color in your space, or try the{" "}
          <Link href="/compare" className="text-brand-blue hover:underline">compare tool</Link> to see
          Delta E matches from all 13 brands.
        </p>
      </div>
    ),
  },

  behr: {
    subtitle: "Shop all Behr colors from Home Depot, with side-by-side matches to other brands",
    intro: (
      <div className="mt-4 space-y-3 text-gray-700 leading-relaxed">
        <p>
          Behr is sold at Home Depot stores and on homedepot.com, and nowhere else. It is owned by
          Masco, which also owns Kilz. Behr color codes come in several formats, such as 790C-2,
          MQ3-32 and HDC-MD-08, depending on the collection a color belongs to.
        </p>
        <p>
          Well-known Behr colors on this site include{" "}
          <Link href="/colors/behr/silver-drop-790c-2" className="text-brand-blue hover:underline">Silver Drop 790C-2</Link>,{" "}
          <Link href="/colors/behr/ultra-pure-white-upw" className="text-brand-blue hover:underline">Ultra Pure White UPW</Link>,{" "}
          <Link href="/colors/behr/cameo-white-mq3-32" className="text-brand-blue hover:underline">Cameo White MQ3-32</Link>,{" "}
          <Link href="/colors/behr/dolphin-fin-790c-3" className="text-brand-blue hover:underline">Dolphin Fin 790C-3</Link>, and{" "}
          <Link href="/colors/behr/whisper-white-hdc-md-08" className="text-brand-blue hover:underline">Whisper White HDC-MD-08</Link>.
          All five are light: Ultra Pure White (LRV 94) and Whisper White (LRV 89) are whites, and
          Dolphin Fin (LRV 59) and Silver Drop (LRV 70) have a warm, golden undertone in our data.
          Use Paint Color HQ&apos;s
          CIEDE2000-based matching to find the closest Sherwin-Williams or Benjamin Moore equivalent
          for any Behr color, with plain-language closeness labels.
        </p>
        <p>
          Interior product lines include <strong>Dynasty</strong>, <strong>Marquee</strong>,{" "}
          <strong>Ultra</strong> and <strong>Premium Plus</strong>. Any Behr color can be mixed in
          any of them at a Home Depot paint desk.
        </p>
      </div>
    ),
    details: (
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
        <h2 className="text-lg font-semibold text-gray-900">Behr Guides and Tools</h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          Browse the{" "}
          <Link href="/colors/family/gray" className="text-brand-blue hover:underline">gray</Link>,{" "}
          <Link href="/colors/family/white" className="text-brand-blue hover:underline">white</Link> and{" "}
          <Link href="/colors/family/beige" className="text-brand-blue hover:underline">beige</Link>{" "}
          families across every brand. For a full comparison of the big three brands, read our{" "}
          <Link href="/blog/behr-vs-sherwin-williams-vs-benjamin-moore" className="text-brand-blue hover:underline">
            Behr vs SW vs BM guide
          </Link>. Preview any Behr color in your room with our{" "}
          <Link href="/tools/room-visualizer" className="text-brand-blue hover:underline">room visualizer</Link>,
          or use the{" "}
          <Link href="/compare" className="text-brand-blue hover:underline">compare tool</Link> to find the
          closest match from Sherwin-Williams, Benjamin Moore, and 10 other brands.
        </p>
      </div>
    ),
  },

  ppg: {
    subtitle: "Browse PPG's full color palette, find matches from Sherwin-Williams, Benjamin Moore, and more",
    intro: (
      <div className="mt-4 space-y-3 text-gray-700 leading-relaxed">
        <p>
          PPG paints are sold at Home Depot (under the PPG Timeless and PPG Diamond labels), through
          Pittsburgh Paints Co. stores, and at independent dealers. PPG was founded in 1883 as Pittsburgh
          Plate Glass Company. Since December 2024, PPG&apos;s US and Canadian architectural paint business,
          including Glidden and Olympic, has been owned by The Pittsburgh Paints Company. PPG color
          names and codes are unchanged.
        </p>
        <p>
          Well-known PPG colors on this site include{" "}
          <Link href="/colors/ppg/delicate-white-1001-1" className="text-brand-blue hover:underline">Delicate White 1001-1</Link>,{" "}
          <Link href="/colors/ppg/gypsum-1006-1" className="text-brand-blue hover:underline">Gypsum 1006-1</Link>,{" "}
          <Link href="/colors/ppg/swirling-smoke-1007-2" className="text-brand-blue hover:underline">Swirling Smoke 1007-2</Link>,{" "}
          <Link href="/colors/ppg/stonehenge-greige-1024-5" className="text-brand-blue hover:underline">Stonehenge Greige 1024-5</Link>, and{" "}
          <Link href="/colors/ppg/olive-sprig-1125-4" className="text-brand-blue hover:underline">Olive Sprig 1125-4</Link>.
          Delicate White (LRV 88) and Gypsum (LRV 84) are whites, Swirling Smoke (LRV 59) and Stonehenge
          Greige (LRV 34) are a light and a mid-tone gray, and Olive Sprig (LRV 42) is a gray-green with
          a cool undertone in our data.
        </p>
        <p>
          Product lines include <strong>PPG Timeless</strong> and <strong>PPG Diamond</strong> at Home
          Depot, and the <strong>Pittsburgh Paints</strong> line sold through Pittsburgh Paints Co.
          stores. Preview any PPG color in your room with our{" "}
          <Link href="/tools/room-visualizer" className="text-brand-blue hover:underline">room visualizer</Link>,
          or use the{" "}
          <Link href="/compare" className="text-brand-blue hover:underline">compare tool</Link> to
          find the closest match from other brands.
        </p>
      </div>
    ),
    details: (
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
        <h2 className="text-lg font-semibold text-gray-900">PPG Guides and Tools</h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          Explore PPG&apos;s well-known{" "}
          <Link href="/colors/family/gray" className="text-brand-blue hover:underline">grays</Link>,{" "}
          <Link href="/colors/family/white" className="text-brand-blue hover:underline">whites</Link>, and{" "}
          <Link href="/colors/family/beige" className="text-brand-blue hover:underline">beiges</Link>.
          Click any PPG color below to see the closest matches from Sherwin-Williams, Benjamin
          Moore, and all other brands in our database, ranked by{" "}
          <Link href="/blog/how-to-find-perfect-color-match-across-brands" className="text-brand-blue hover:underline">
            Delta E accuracy
          </Link>. Use our{" "}
          <Link href="/compare" className="text-brand-blue hover:underline">compare tool</Link> to
          check the exact difference between any two colors, or preview shades with the{" "}
          <Link href="/tools/room-visualizer" className="text-brand-blue hover:underline">room visualizer</Link>.
        </p>
      </div>
    ),
  },

  valspar: {
    subtitle: "Browse Valspar colors from Lowe's, with cross-brand matches to Sherwin-Williams, Behr, and more",
    intro: (
      <div className="mt-4 space-y-3 text-gray-700 leading-relaxed">
        <p>
          Valspar paint is sold at Lowe&apos;s. Sherwin-Williams bought Valspar in 2017, and Valspar
          kept its own palette and color codes, such as 4005-1B and 8004-28F.
        </p>
        <p>
          Well-known Valspar colors on this site include{" "}
          <Link href="/colors/valspar/warm-eucalyptus-8004-28f" className="text-brand-blue hover:underline">Warm Eucalyptus 8004-28F</Link>{" "}
          (their 2026 Color of the Year),{" "}
          <Link href="/colors/valspar/safari-beige-6006-2b" className="text-brand-blue hover:underline">Safari Beige 6006-2B</Link>,{" "}
          <Link href="/colors/valspar/notre-dame-5006-1b" className="text-brand-blue hover:underline">Notre Dame 5006-1B</Link>,{" "}
          <Link href="/colors/valspar/gray-silt-6002-1c" className="text-brand-blue hover:underline">Gray Silt 6002-1C</Link>, and{" "}
          <Link href="/colors/valspar/gravity-4005-1b" className="text-brand-blue hover:underline">Gravity 4005-1B</Link>.
          Gravity and Notre Dame (both LRV 58) are light grays, Gray Silt (LRV 36) is a mid-tone, and
          Safari Beige (LRV 19) and Warm Eucalyptus (LRV 21) are the darkest of the five.
        </p>
        <p>
          Product lines include <strong>Valspar Signature</strong>, <strong>Valspar Reserve</strong>{" "}
          and <strong>Valspar Ultra</strong>. Preview any Valspar color with our{" "}
          <Link href="/tools/room-visualizer" className="text-brand-blue hover:underline">room visualizer</Link>,
          or use the{" "}
          <Link href="/compare" className="text-brand-blue hover:underline">compare tool</Link> to
          find equivalent shades from other brands.
        </p>
      </div>
    ),
    details: (
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
        <h2 className="text-lg font-semibold text-gray-900">Valspar Guides and Tools</h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          Browse the{" "}
          <Link href="/colors/family/green" className="text-brand-blue hover:underline">green</Link>,{" "}
          <Link href="/colors/family/gray" className="text-brand-blue hover:underline">gray</Link> and{" "}
          <Link href="/colors/family/beige" className="text-brand-blue hover:underline">beige</Link>{" "}
          families across every brand. Found a color from another brand you love? Click any Valspar
          color below to see the closest equivalents from all 13 brands, ranked by{" "}
          <Link href="/blog/how-to-find-perfect-color-match-across-brands" className="text-brand-blue hover:underline">
            Delta E accuracy
          </Link>. You can also search by hex code in our{" "}
          <Link href="/search" className="text-brand-blue hover:underline">color search</Link>, or
          preview colors in your space with the{" "}
          <Link href="/tools/room-visualizer" className="text-brand-blue hover:underline">room visualizer</Link>.
        </p>
      </div>
    ),
  },

  "dunn-edwards": {
    subtitle: "Explore Dunn-Edwards colors, with nationally available matches from other brands",
    intro: (
      <div className="mt-4 space-y-3 text-gray-700 leading-relaxed">
        <p>
          Dunn-Edwards is a premium West Coast paint brand founded in 1925 in Los Angeles, California.
          It sells through its own stores in California, Arizona, Nevada, New Mexico and Texas. Its
          interior lines are zero-VOC or low-VOC, and its <strong>SUPREMA</strong> line carries GreenWise
          certification.
        </p>
        <p>
          Well-known Dunn-Edwards colors on this site include{" "}
          <Link href="/colors/dunn-edwards/swiss-coffee-dew341" className="text-brand-blue hover:underline">Swiss Coffee DEW341</Link>,{" "}
          <Link href="/colors/dunn-edwards/bone-china-dew339" className="text-brand-blue hover:underline">Bone China DEW339</Link>,{" "}
          <Link href="/colors/dunn-edwards/cottage-white-dew318" className="text-brand-blue hover:underline">Cottage White DEW318</Link>,{" "}
          <Link href="/colors/dunn-edwards/foggy-day-de6226" className="text-brand-blue hover:underline">Foggy Day DE6226</Link>, and{" "}
          <Link href="/colors/dunn-edwards/cold-water-de6316" className="text-brand-blue hover:underline">Cold Water DE6316</Link>.
          Swiss Coffee (LRV 91), Cottage White (LRV 87) and Bone China (LRV 85) are whites, and Foggy
          Day (LRV 77) and Cold Water (LRV 73) are pale off-whites.
        </p>
        <p>
          Product lines include <strong>SUPREMA</strong> (interior), <strong>Evershield</strong>{" "}
          (exterior) and <strong>Aristoshield</strong> (interior and exterior). Dunn-Edwards is sold
          only in the Western US, so you can use our{" "}
          <Link href="/tools/room-visualizer" className="text-brand-blue hover:underline">room visualizer</Link>{" "}
          to preview any Dunn-Edwards color, or find a nationally available match using our{" "}
          <Link href="/compare" className="text-brand-blue hover:underline">compare tool</Link>.
        </p>
      </div>
    ),
    details: (
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
        <h2 className="text-lg font-semibold text-gray-900">Find Dunn-Edwards Matches Nationwide</h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          Love a Dunn-Edwards color but live outside the Western US? Click any color below to find
          the closest match from nationally available brands like{" "}
          <Link href="/brands/sherwin-williams" className="text-brand-blue hover:underline">Sherwin-Williams</Link>,{" "}
          <Link href="/brands/benjamin-moore" className="text-brand-blue hover:underline">Benjamin Moore</Link>, and{" "}
          <Link href="/brands/behr" className="text-brand-blue hover:underline">Behr</Link>. Explore
          Dunn-Edwards&apos;{" "}
          <Link href="/colors/family/white" className="text-brand-blue hover:underline">whites</Link>,{" "}
          <Link href="/colors/family/beige" className="text-brand-blue hover:underline">beiges</Link>, and{" "}
          <Link href="/colors/family/gray" className="text-brand-blue hover:underline">grays</Link>.
          Use our{" "}
          <Link href="/tools/room-visualizer" className="text-brand-blue hover:underline">room visualizer</Link>{" "}
          to preview any shade in your space.
        </p>
      </div>
    ),
  },

  "farrow-ball": {
    subtitle: "Browse Farrow & Ball's curated palette, find budget-friendly matches from other brands",
    intro: (
      <div className="mt-4 space-y-3 text-gray-700 leading-relaxed">
        <p>
          Farrow &amp; Ball is a British paint maker founded in 1946 in Dorset, England. It sells
          through its own showrooms, selected design retailers and online. Its colors carry a number
          as well as a name, such as Hague Blue No.30.
        </p>
        <p>
          Well-known Farrow &amp; Ball colors on this site include{" "}
          <Link href="/colors/farrow-ball/hague-blue-30" className="text-brand-blue hover:underline">Hague Blue No.30</Link>,{" "}
          <Link href="/colors/farrow-ball/elephants-breath-229" className="text-brand-blue hover:underline">Elephant&apos;s Breath No.229</Link>,{" "}
          <Link href="/colors/farrow-ball/cornforth-white-228" className="text-brand-blue hover:underline">Cornforth White No.228</Link>,{" "}
          <Link href="/colors/farrow-ball/ammonite-274" className="text-brand-blue hover:underline">Ammonite No.274</Link>, and{" "}
          <Link href="/colors/farrow-ball/stiffkey-blue-281" className="text-brand-blue hover:underline">Stiffkey Blue No.281</Link>.
          Hague Blue (LRV 7) and Stiffkey Blue (LRV 10) are deep blues, and Ammonite (LRV 69),
          Cornforth White (LRV 60) and Elephant&apos;s Breath (LRV 53) are light-to-mid neutrals.
        </p>
        <p>
          The palette is small: Paint Color HQ lists 167 Farrow &amp; Ball colors, against thousands for
          the large US brands. Its finishes have their own names: <strong>Modern Emulsion</strong> (a durable,
          wipeable matte for most rooms), <strong>Estate Emulsion</strong> (a chalky, ultra-matte finish
          for ceilings and low-traffic rooms), <strong>Full Gloss</strong> (for woodwork and trim), and{" "}
          <strong>Modern Eggshell</strong> (a mid-sheen for kitchens and bathrooms). Preview any Farrow &amp; Ball color with
          our{" "}
          <Link href="/tools/room-visualizer" className="text-brand-blue hover:underline">room visualizer</Link>,
          or use the{" "}
          <Link href="/compare" className="text-brand-blue hover:underline">compare tool</Link> to find a
          budget-friendly alternative from other brands.
        </p>
      </div>
    ),
    details: (
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
        <h2 className="text-lg font-semibold text-gray-900">Alternatives to Farrow &amp; Ball</h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          Love a Farrow &amp; Ball color but want one your local store stocks? Click any color below
          to see the closest shades from{" "}
          <Link href="/brands/benjamin-moore" className="text-brand-blue hover:underline">Benjamin Moore</Link>,{" "}
          <Link href="/brands/sherwin-williams" className="text-brand-blue hover:underline">Sherwin-Williams</Link>,
          and{" "}
          <Link href="/brands/behr" className="text-brand-blue hover:underline">Behr</Link>. Explore
          Farrow &amp; Ball&apos;s{" "}
          <Link href="/colors/family/blue" className="text-brand-blue hover:underline">blues</Link>,{" "}
          <Link href="/colors/family/gray" className="text-brand-blue hover:underline">grays</Link>, and{" "}
          <Link href="/colors/family/white" className="text-brand-blue hover:underline">whites</Link>, or
          use our{" "}
          <Link href="/compare" className="text-brand-blue hover:underline">compare tool</Link> to check
          any two colors side by side, with plain-language closeness labels.
        </p>
      </div>
    ),
  },

  kilz: {
    subtitle: "Browse Kilz paint colors, with cross-brand matches to Behr, Sherwin-Williams, and more",
    intro: (
      <div className="mt-4 space-y-3 text-gray-700 leading-relaxed">
        <p>
          Kilz is best known for its primers, and it also makes interior paints. Founded in 1954 and
          now a sister company to Behr under the Masco Corporation, Kilz brings decades of stain-blocking and adhesion expertise to their paint
          formulas. Kilz products are sold at Home Depot and Walmart.
        </p>
        <p>
          Its main paint line is <strong>Kilz Tribute</strong>, an interior paint and primer that Kilz
          rates at up to 400 sq ft per gallon, sold in Matte, Eggshell, Satin, and Semi-Gloss. Kilz also makes
          specialty paints including{" "}
          <strong>Porch & Patio</strong> floor paint and <strong>Cabinet & Trim</strong>.
        </p>
      </div>
    ),
    details: (
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
        <h2 className="text-lg font-semibold text-gray-900">Kilz Cross-Brand Matching</h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          Click any Kilz color below to find the closest matches from{" "}
          <Link href="/brands/behr" className="text-brand-blue hover:underline">Behr</Link>,{" "}
          <Link href="/brands/sherwin-williams" className="text-brand-blue hover:underline">Sherwin-Williams</Link>,{" "}
          <Link href="/brands/benjamin-moore" className="text-brand-blue hover:underline">Benjamin Moore</Link>,
          and all other brands in our database, ranked by{" "}
          <Link href="/blog/how-to-find-perfect-color-match-across-brands" className="text-brand-blue hover:underline">
            Delta E accuracy
          </Link>.
        </p>
      </div>
    ),
  },

  "vista-paint": {
    subtitle: "Browse Vista Paint colors, find nationally available matches from other brands",
    intro: (
      <div className="mt-4 space-y-3 text-gray-700 leading-relaxed">
        <p>
          Vista Paint is a family-owned paint manufacturer founded in 1956 in Southern California.
          It sells through its own stores in California and Southern Nevada, and says its factory runs
          on solar power.
        </p>
        <p>
          Product lines include <strong>V-PRO 5000</strong>, <strong>Scuff-Tec</strong> (a
          scuff-resistant interior line) and <strong>Carefree</strong> (interior and exterior).
        </p>
      </div>
    ),
    details: (
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
        <h2 className="text-lg font-semibold text-gray-900">Find Vista Paint Matches Nationwide</h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          Love a Vista Paint color but live outside California or Nevada? Click any color below to
          find the closest match from nationally available brands like{" "}
          <Link href="/brands/sherwin-williams" className="text-brand-blue hover:underline">Sherwin-Williams</Link>,{" "}
          <Link href="/brands/benjamin-moore" className="text-brand-blue hover:underline">Benjamin Moore</Link>, and{" "}
          <Link href="/brands/behr" className="text-brand-blue hover:underline">Behr</Link>.
        </p>
      </div>
    ),
  },

  hirshfields: {
    subtitle: "Browse Hirshfield's colors, with cross-brand matches to nationally available brands",
    intro: (
      <div className="mt-4 space-y-3 text-gray-700 leading-relaxed">
        <p>
          Hirshfield&apos;s is a fourth-generation, family-owned paint and decorating company based in
          Minneapolis, Minnesota. It makes its paint in Minneapolis and sells it through its own
          decorating centers in Minnesota, North Dakota, South Dakota, and Wisconsin.
        </p>
        <p>
          Interior lines include <strong>Platinum Ceramic</strong>, <strong>Reserve</strong> and{" "}
          <strong>Wash & Wear</strong>. For exteriors it makes <strong>Housecoat</strong> and{" "}
          <strong>House & Trim</strong>.
        </p>
      </div>
    ),
    details: (
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
        <h2 className="text-lg font-semibold text-gray-900">Hirshfield&apos;s Cross-Brand Matching</h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          Live outside the Upper Midwest? Click any Hirshfield&apos;s color below to find the closest
          equivalent from nationally available brands like{" "}
          <Link href="/brands/sherwin-williams" className="text-brand-blue hover:underline">Sherwin-Williams</Link>,{" "}
          <Link href="/brands/benjamin-moore" className="text-brand-blue hover:underline">Benjamin Moore</Link>, and{" "}
          <Link href="/brands/behr" className="text-brand-blue hover:underline">Behr</Link>. Use our{" "}
          <Link href="/compare" className="text-brand-blue hover:underline">compare tool</Link> to check
          any two colors side by side, with plain-language closeness labels.
        </p>
      </div>
    ),
  },

  colorhouse: {
    subtitle: "Explore the Colorhouse palette, with matches from other brands",
    intro: (
      <div className="mt-4 space-y-3 text-gray-700 leading-relaxed">
        <p>
          Colorhouse is a woman-owned, eco-friendly paint company founded in 2005 in Portland, Oregon.
          Their paints are zero-VOC, low-odor, and free of reproductive toxins and chemical solvents,
          which makes them a good fit for nurseries, bedrooms, and homes with children or pets.
          Colorhouse&apos;s website has been offline since at least October 2026, so we can&apos;t point
          you to a place to buy these colors. Each color page lists the closest current colors from
          other brands.
        </p>
        <p>
          Their artist-crafted palette is organized into unique thematic families like Air, Stone,
          Clay, Leaf, Water, and Petal. Available in Flat, Eggshell, and Semi-Gloss sheens.
        </p>
      </div>
    ),
    details: (
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
        <h2 className="text-lg font-semibold text-gray-900">Colorhouse Cross-Brand Matching</h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          Love a Colorhouse shade but want to compare options? Click any color below to see the
          closest matches from the other 12 brands in our database. For nursery-safe color ideas, see our{" "}
          <Link href="/blog/best-nursery-paint-colors" className="text-brand-blue hover:underline">
            nursery paint colors guide
          </Link>.
        </p>
      </div>
    ),
  },

  "dutch-boy": {
    subtitle: "Browse Dutch Boy colors from Menards, find matches from nationally available brands",
    intro: (
      <div className="mt-4 space-y-3 text-gray-700 leading-relaxed">
        <p>
          Dutch Boy is a heritage paint brand founded in 1907, now a subsidiary of Sherwin-Williams.
          Known for its Dutch boy mascot and the Twist & Pour paint can, Dutch Boy is sold mainly at
          Menards.
        </p>
        <p>
          Top product lines include <strong>Platinum Plus</strong> (premium, with water-based alkyd
          technology for cabinets and trim), <strong>Dura Clean</strong> (dirt-resistant formula with
          Kitchen & Bath variants), and <strong>Forever</strong> (interior/exterior with Arm & Hammer
          odor-eliminating technology).
        </p>
      </div>
    ),
    details: (
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
        <h2 className="text-lg font-semibold text-gray-900">Dutch Boy Cross-Brand Matching</h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          Don&apos;t have a Menards nearby? Click any Dutch Boy color below to find the closest match
          from nationally available brands like{" "}
          <Link href="/brands/sherwin-williams" className="text-brand-blue hover:underline">Sherwin-Williams</Link>,{" "}
          <Link href="/brands/behr" className="text-brand-blue hover:underline">Behr</Link>, and{" "}
          <Link href="/brands/benjamin-moore" className="text-brand-blue hover:underline">Benjamin Moore</Link>,
          ranked by{" "}
          <Link href="/blog/how-to-find-perfect-color-match-across-brands" className="text-brand-blue hover:underline">
            Delta E accuracy
          </Link>.
        </p>
      </div>
    ),
  },

  ral: {
    subtitle: "Match RAL standard colors to retail paint brands like Sherwin-Williams, Benjamin Moore, and Behr",
    intro: (
      <div className="mt-4 space-y-3 text-gray-700 leading-relaxed">
        <p>
          RAL is the European standard color matching system, originating in Germany in 1927. Unlike
          paint brands, RAL defines standardized color codes used across industries: architecture,
          automotive, industrial coatings, powder coating, and manufacturing. A RAL code means the
          same color whichever manufacturer mixes it.
        </p>
        <p>
          The <strong>RAL Classic</strong> collection contains 216 colors, each identified by a 4-digit
          code. The system also includes <strong>RAL Design System Plus</strong> (1,825 colors) and{" "}
          <strong>RAL Effect</strong> (490 colors including metallics). RAL codes are used to specify
          colors for windows, doors, facades and industrial equipment.
        </p>
        <p>
          23 RAL Classic colors are effect finishes a screen cannot show: 14 pearl colors such as RAL
          1036 Pearl gold, the two aluminium metallics RAL 9006 and 9007, and 7 fluorescent luminous
          colors such as RAL 1026 Luminous yellow. Their swatches here, and the closest flat paints we
          match them to, show only the base color. Judge these from a physical sample.
        </p>
      </div>
    ),
    details: (
      <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
        <h2 className="text-lg font-semibold text-gray-900">Match RAL Colors to Paint Brands</h2>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed">
          Need to match a RAL specification to a retail paint brand? Click any RAL color below to find
          the closest available paint from{" "}
          <Link href="/brands/sherwin-williams" className="text-brand-blue hover:underline">Sherwin-Williams</Link>,{" "}
          <Link href="/brands/benjamin-moore" className="text-brand-blue hover:underline">Benjamin Moore</Link>,{" "}
          <Link href="/brands/behr" className="text-brand-blue hover:underline">Behr</Link>, and 9 other
          brands, ranked by Delta E accuracy.
        </p>
      </div>
    ),
  },

};

export function getBrandContent(slug: string): BrandContent | undefined {
  return content[slug];
}

// REMOVE IN JANUARY 2027: one-line pointer from each brand page to that
// brand's 2027 Color of the Year and the /color-of-the-year hub. Driven by
// CURRENT_COTY so the name and code always match the hub. Once 2027 starts
// this reads as old news; delete the component and its call in
// src/app/brands/[brandSlug]/page.tsx.
const COTY_NOTE_BRANDS = new Set([
  "sherwin-williams", "benjamin-moore", "behr", "ppg", "dutch-boy", "valspar", "dunn-edwards",
]);

export function BrandCotyNote({ brandSlug }: { brandSlug: string }) {
  if (CURRENT_COTY.year !== 2027 || !COTY_NOTE_BRANDS.has(brandSlug)) return null;
  const pick = CURRENT_COTY.picks.find((p) => p.brandSlug === brandSlug);
  if (!pick) return null;
  const name = `${pick.name} (${pick.code})`;
  return (
    <p className="mt-4 max-w-4xl text-on-surface-variant leading-relaxed">
      The {pick.brandName} 2027 Color of the Year is{" "}
      {pick.colorSlug ? (
        <Link href={`/colors/${pick.brandSlug}/${pick.colorSlug}`} className="text-brand-blue hover:underline">{name}</Link>
      ) : name}
      . See every brand&apos;s 2027 pick on our{" "}
      <Link href="/color-of-the-year" className="text-brand-blue hover:underline">Color of the Year</Link> page.
    </p>
  );
}
