import { seaSaltFacts } from "./color-facts";
import type { ReactNode } from "react";
import Link from "next/link";

/**
 * Curated, hand-written editorial for high-demand colors — genuine review depth
 * (how the color behaves in real rooms, the comparisons people actually weigh,
 * pairings, and when NOT to use it) that the generated description can't provide.
 *
 * Keyed by "brandSlug/colorSlug". Only the top colors by demand are populated;
 * the long tail keeps the clean generated content (deliberately — bulk-padding
 * 23K programmatic pages is what caused the March 2026 HCU demotion). This is the
 * opposite: unique, curated, opinion-grade copy on the pages that actually rank.
 *
 * All factual claims (LRV, undertone, cross-brand matches) are DB-verified.
 */
export const COLOR_EDITORIAL: Record<string, ReactNode> = {
  "sherwin-williams/agreeable-gray-7029": (
    <>
      <p>
        Agreeable Gray (SW 7029) is hex #D1CBC1 with an estimated LRV of 60.1,
        and it sits in our gray family. Two colors share its exact hex: Dutch Boy Doves Wings (443-1DB)
        and Valspar Heritage Gray (7007-24). Behr Toasty Gray (N320-2), PPG Whiskers (1025-3), Benjamin
        Moore Wish (AF-680) and Farrow &amp; Ball Cornforth White (228) are nearly identical digital
        matches. Its most-compared Sherwin-Williams neighbors are Repose Gray (SW 7015, LRV 58.4), a
        slightly darker gray, and Accessible Beige (SW 7036, LRV 57.9), which falls in the beige family
        instead. Mindful Gray (SW 7016, LRV 47.6) is the deeper step on the same base, and Alabaster (SW
        7008, LRV 82.2) is the trim white our guides pair with it. Digital matches are not paint
        samples, so test in your room before switching brands.
      </p>
      <p>
        Agreeable Gray is the color that made &ldquo;greige&rdquo; a household word, a gray with
        just enough warm beige in it to avoid the cold, steely look that dated the all-gray era. At
        LRV 60 it sits right in the middle of the light scale, which is the practical reason it works
        almost everywhere: bright enough to keep a north-facing room from going gloomy, soft enough
        that a sunny south room doesn&apos;t blow it out to near-white.
      </p>
      <p>
        The honest caveat: that same middle-of-the-road quality means Agreeable Gray reads slightly
        different in every house. In strong warm light it leans taupe; under cool LED or heavy north
        light its faint green-violet base can surface. Pair it with a crisp white trim like Pure White
        rather than a creamy one: a too-warm trim makes the walls look dingy by comparison. If you
        want the same look without a Sherwin-Williams store, Behr Toasty Gray and Benjamin Moore
        Wish are nearly identical, and Valspar Heritage Gray is a nearly identical match at Lowe&apos;s.
      </p>
      <p>Side by side: <Link href="/blog/agreeable-gray-vs-repose-gray" className="text-primary underline">Agreeable Gray vs Repose Gray</Link> and <Link href="/blog/agreeable-gray-vs-accessible-beige" className="text-primary underline">Agreeable Gray vs Accessible Beige</Link>.</p>
    </>
  ),
  "sherwin-williams/repose-gray-7015": (
    <>
      <p>
        Repose Gray is the color people land on when Agreeable Gray feels a touch too warm. It&apos;s a
        true light gray (LRV 58) with only a whisper of greige, so it keeps a cooler, cleaner feel
        without tipping into the blue-gray that dominated 2015. The two are the most-compared neutrals
        in the country, and the rule of thumb holds: choose Repose for a calmer, slightly cooler room,
        Agreeable for a warmer, cozier one.
      </p>
      <p>
        Watch the purple. In low or north light, Repose Gray&apos;s violet undertone can show,
        especially next to colors with a green base, so sample it on the actual wall before
        committing a whole floor. It pairs cleanly with both cool and warm whites, which is part of
        why it&apos;s such a safe whole-house pick. Behr Gratifying Gray, Benjamin Moore Apparition
        and PPG Swirling Smoke are all nearly identical digital matches.
      </p>
      <p>Side by side: <Link href="/blog/agreeable-gray-vs-repose-gray" className="text-primary underline">Agreeable Gray vs Repose Gray</Link>.</p>
    </>
  ),
  "sherwin-williams/accessible-beige-7036": (
    <>
      <p>
        Accessible Beige (SW 7036) is hex #D1C7B8 with an estimated LRV of 57.9,
        and it sits in our beige family. Its nearly identical digital matches include PPG Synchronicity
        (1021-2), Behr Shoreline Haze (MQ6-31), Dutch Boy Sandstone Tint (441-2DB) and two Benjamin
        Moore colors that share one hex, Smokey Taupe (983) and Inukshuk (CC-460). Benjamin Moore
        Edgecomb Gray (HC-173) is often suggested as a swap, but at LRV 63.1 it is noticeably lighter, a
        cousin rather than a match. Agreeable Gray (SW 7029) is 2.2 points lighter and sits in the gray
        family. For a deeper step, Balanced Beige (SW 7037, LRV 45.7) is the next color down the same
        Sherwin-Williams strip, and Alabaster (SW 7008, LRV 82.2) gives about 24 points of LRV contrast
        as trim. Confirm any match with a physical sample.
      </p>
      <p>
        Accessible Beige is the greige for people who actually want to see the beige. At LRV 58 it&apos;s
        the same brightness as Agreeable Gray, but with noticeably more warmth and a faint gray that
        keeps it from going yellow or &ldquo;builder beige.&rdquo; It&apos;s the right call for rooms that run
        cool (north-facing spaces, rooms with a lot of cool-toned stone or tile), where a true gray
        would feel clinical.
      </p>
      <p>
        In very warm afternoon light it can push toward tan, so if you want it to stay neutral, keep
        the trim a clean white and avoid pairing it with strongly yellow woods. It anchors a warm,
        earthy palette beautifully, terracotta, olive, aged brass. Behr Shoreline Haze and PPG
        Synchronicity are both nearly identical digital matches.
      </p>
      <p>Side by side: <Link href="/blog/agreeable-gray-vs-accessible-beige" className="text-primary underline">Agreeable Gray vs Accessible Beige</Link>.</p>
    </>
  ),
  "sherwin-williams/alabaster-7008": (
    <>
      <p>
        Alabaster (SW 7008) is hex #EDEAE0 with an estimated LRV of 82.2, and it
        sits in our white family. Dutch Boy Swan White (024W) shares its exact hex. Benjamin Moore
        Glacier White (OC-37), Behr Arcade White (GR-W08) and PPG Winter Mood (14-16) are nearly
        identical digital matches, and so is Benjamin Moore Swiss Coffee (OC-45). Inside
        Sherwin-Williams, Greek Villa (SW 7551) is nearly identical and slightly lighter at LRV 84.0.
        Benjamin Moore White Dove (OC-17) is often called its equivalent, and on Benjamin Moore&apos;s
        published values it rates nearly identical: White Dove is slightly lighter (LRV 83.2) and a
        touch less yellow (LAB b* 4.5 against 5.2). Our guides use Alabaster as the trim white for Agreeable Gray
        (LRV 60.1) and Accessible Beige (LRV 57.9). These are digital matches, so compare physical
        samples before substituting.
      </p>
      <p>
        Alabaster is the warm white that quietly took over from the cooler grays. At LRV 82 it&apos;s soft
        and creamy without reading yellow, which is the hard balance most warm whites miss. It works
        three ways at once (walls, trim, and cabinets), which is why whole-house painters reach for
        it: using one white everywhere removes the trim-vs-wall guessing game.
      </p>
      <p>
        Because it&apos;s warm, Alabaster can look slightly creamy next to a stark, cool white (don&apos;t put
        it beside bright-white ceilings or it&apos;ll look dirty by contrast). In north light it reads its
        softest; in warm light it glows. If your walls are a greige like Agreeable Gray, Alabaster is
        the trim white that pairs with it most naturally. Benjamin Moore Dune White is its nearly identical
        cross-brand match.
      </p>
      <p>Side by side: <Link href="/blog/shoji-white-vs-alabaster" className="text-primary underline">Shoji White vs Alabaster</Link>.</p>
    </>
  ),
  "sherwin-williams/sea-salt-6204": (
    <>
      <p>
        In our data, Sea Salt (SW 6204) is hex #CDD2CA with an estimated LRV of 63.3 and a neutral
        undertone. Dutch Boy White Rapids (425-1DB) shares its exact hex. Benjamin Moore Gray Cashmere
        (2138-60), Behr Silver Setting (PWL-89), PPG Bay of Fundy (10-07) and Valspar Three Wishes
        (8004-32B) are nearly identical digital matches, while Farrow &amp; Ball Skylight (205) is very
        similar but not a direct swap. Benjamin Moore Palladian Blue (HC-144, LRV 60.4) is often named
        as the equivalent, but it is not Sea Salt&apos;s closest Benjamin Moore match, and its own
        nearest Sherwin-Williams color is Waterscape (SW 6470). Within Sherwin-Williams, Rainwashed (SW
        6211, LRV 59.2) and Comfort Gray (SW 6205, LRV 53.6) are the deeper relatives people compare it
        with.
      </p>
      <p>{seaSaltFacts.overview}</p>
      <p>{seaSaltFacts.lighting}</p>
      <p>{seaSaltFacts.pairing}</p>
      <p>Use the calculated cross-brand shortlist below for current matches, then compare physical samples before substituting brands.</p>
      <p><a href={seaSaltFacts.source} className="text-primary underline">Manufacturer color reference</a> · Reviewed {seaSaltFacts.reviewed}</p>
    </>
  ),
  "benjamin-moore/hale-navy-hc-154": (
    <>
      <p>
        Hale Navy is the navy that launched a thousand kitchen islands. What sets it apart from a true
        royal navy is a slight gray-green softness. At LRV 8 it&apos;s deep and dramatic, but it never
        reads as a primary-crayon blue, which is exactly why it works on cabinetry, front doors, and
        moody accent walls without feeling juvenile.
      </p>
      <p>
        It needs light to look its best: in a dark north room it can collapse to near-black, so it&apos;s
        strongest where there&apos;s good daylight or where you lean into the drama deliberately. It pairs
        with warm brass, white oak, and creamy whites, high-contrast crisp white can make it look
        harsh. The closest cross-brand equivalent is Sherwin-Williams Sea Mariner, with Behr Starless Night
        also nearly identical, so the look is easy to get on either side of the BM/SW divide.
      </p>
    </>
  ),
  "sherwin-williams/pure-white-7005": (
    <>
      <p>
        Pure White is the trim-and-ceiling default for a reason: at LRV 84 it&apos;s bright and clean
        without the blue-white glare of a stark white, and without enough warmth to clash with either
        cool or warm wall colors. That neutrality is the whole point: it&apos;s the white you reach for
        when you don&apos;t want the trim to make a statement, just frame the room.
      </p>
      <p>
        It also works as a wall color in well-lit rooms, where it reads as a soft, livable white rather
        than a gallery white. In low light it can flatten slightly, so it&apos;s happiest with good
        daylight. It pairs cleanly with almost any greige or gray, which is why it&apos;s the standard trim
        partner for Agreeable Gray. PPG Commercial White is a nearly identical cross-brand match, and Dunn-Edwards
        Frostbite is nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/naval-6244": (
    <>
      <p>
        Naval is the deep, classic navy behind a huge share of the internet&apos;s moody dining rooms,
        front doors, and kitchen islands. At LRV 5 it&apos;s genuinely dark, but it&apos;s a true navy, not a
        black-blue and not a bright royal, which is what keeps it timeless rather than trendy.
      </p>
      <p>
        Like any very dark color it eats light, so it&apos;s best where there&apos;s daylight to
        give it depth, or used deliberately for drama on cabinetry and built-ins. It looks expensive
        with brass, natural wood, and warm whites; against a stark white it can feel a bit harsh.
        The closest Benjamin Moore match is North Sea, nearly identical, so the look crosses the
        BM/SW line easily.
      </p>
    </>
  ),
  "sherwin-williams/tricorn-black-6258": (
    <>
      <p>
        Tricorn Black is a true, neutral black (no blue, no brown, no green cast), which is why
        it suits trim, doors, window sashes, and cabinetry. At LRV 3 it&apos;s about as dark as
        architectural paint gets, and its neutrality means it won&apos;t fight whatever undertone your walls
        carry.
      </p>
      <p>
        Used on trim against a light wall it reads crisp and graphic; on a whole wall or exterior it
        reads as a soft, deep black rather than a flat void. If you want a black with a little more
        warmth and softness, Iron Ore is the charcoal alternative. Valspar Tomcat is Tricorn&apos;s
        nearly identical cross-brand match.
      </p>
    </>
  ),
  "sherwin-williams/iron-ore-7069": (
    <>
      <p>
        Iron Ore (SW 7069) is hex #434341 with an estimated LRV of 5.6, and it
        sits in our gray family. Its nearly identical digital matches are Behr Broadway (PPU18-20),
        Hirshfield&apos;s Subway (0536), Dutch Boy Cauldron (437-7DB) and PPG Onyx (1011-7). The nearest
        Benjamin Moore color, Notre Dame (CSP-570), is also nearly identical but the loosest of that
        group, while Farrow &amp; Ball Off-Black (57) and Valspar Caviar (8006-4G) are very similar
        rather than direct swaps. Inside Sherwin-Williams, Tricorn Black (SW 6258, LRV 3) is the true
        black; our black-paint guide describes Iron Ore as the softer option that reads black indoors
        and deep gray in bright light. Our guides use it on cabinets, accent walls and exteriors.
        Digital values cannot show sheen, so sample it first.
      </p>
      <p>
        Iron Ore is the warm charcoal that reads almost-black indoors and softer outside, the
        in-between people choose when true black feels too severe. At LRV 6 it has real depth, but its
        warm gray base keeps it from the hard edge of a pure black, which is why it&apos;s a favorite for
        exterior bodies, front doors, and moody cabinetry.
      </p>
      <p>
        In bright light its brown-gray warmth shows; in shadow it deepens toward black. It pairs
        naturally with warm whites, wood tones, and black hardware. Behr Broadway and PPG Onyx are
        both nearly identical cross-brand matches.
      </p>
    </>
  ),
  "sherwin-williams/worldly-gray-7043": (
    <>
      <p>
        Worldly Gray splits the difference between Sherwin-Williams&apos; two famous greiges: a touch warmer
        and softer than Agreeable Gray, a touch grayer than Accessible Beige. At LRV 57 it&apos;s a
        mid-light neutral that leans gentle and earthy rather than crisp.
      </p>
      <p>
        It&apos;s a strong choice for open-plan spaces where you want warmth without committing to beige,
        and it&apos;s forgiving across mixed lighting. Like its greige siblings it can show a faint green or
        violet base in cool north light, so sample before a whole-house commit. Behr Wheat Bread is a
        nearly identical cross-brand match.
      </p>
    </>
  ),
  "sherwin-williams/mindful-gray-7016": (
    <>
      <p>
        Mindful Gray is the deeper sibling of Repose Gray, dropped into mid-tone territory
        at LRV 48. That extra depth is the appeal: it gives a room real contrast and definition where a
        lighter gray would wash out, without going to a heavy charcoal.
      </p>
      <p>
        It works well on accent walls, lower cabinetry, and rooms with strong natural light that can
        carry a mid-tone. In dim rooms it can read darker and cooler than expected, so check it in your
        own light. PPG Ghost Writer and Benjamin Moore Thunder are both nearly identical.
      </p>
    </>
  ),
  "benjamin-moore/white-dove-oc-17": (
    <>
      <p>
        White Dove (OC-17) is hex #EFEEE5 with an LRV of 83.2 (Benjamin Moore publishes 83.16), and it
        sits in our white family. Its nearest Sherwin-Williams color is Cold Foam (SW 9504), a nearly
        identical digital match. Behr Harmonious White (DC-013), PPG Gypsum (1006-1), Valspar Paramount
        White (7006-22) and Dunn-Edwards Almond Milk (DEHW01) are nearly identical as well.
        Sherwin-Williams Alabaster (SW 7008) is the swap people ask about most, and it also rates nearly
        identical: White Dove is slightly lighter (LRV 83.2 against 82.2) and a touch less yellow (LAB b*
        4.5 against 5.2). Sample both side by side before treating one as a replacement for the other.
        Every match here compares digital values, not wet paint.
      </p>
      <p>
        White Dove is a soft Benjamin Moore white at LRV 83 that works for trim, cabinets, and whole
        rooms. What makes it the safe pick is
        restraint: Benjamin Moore calls it a softly shaded white, and it leans only slightly warm, so it
        feels inviting without reading yellow and flatters both warm and cool palettes.
      </p>
      <p>
        It&apos;s especially loved on kitchen cabinets, where a brighter white can look cold and a creamier
        one can look dated. The one thing to watch: against a pure bright white it will look noticeably
        soft, so commit to the warm-white direction throughout rather than mixing. In north light it
        reads its cleanest; in warm light it gently glows.
      </p>
      <p>Side by side: <Link href="/blog/white-dove-vs-swiss-coffee" className="text-primary underline">White Dove vs Swiss Coffee</Link>.</p>
    </>
  ),
  "benjamin-moore/revere-pewter-hc-172": (
    <>
      <p>
        Revere Pewter is the greige that launched the entire category, the color most people picture
        when they say &ldquo;warm gray.&rdquo; At LRV 55 it&apos;s a mid-light greige with a gentle green-gray
        base that makes it read grounded and organic rather than cold.
      </p>
      <p>
        It&apos;s a touch deeper than the Sherwin-Williams greiges, so it gives a room a bit more presence,
        excellent in open-plan main floors and rooms with good light. In dim or very warm light its
        green undertone can surface, which is the main thing to sample for. Its closest Behr match is
        Coliseum Marble and its Sherwin-Williams match is Simple Stone, both
        nearly identical.
      </p>
    </>
  ),
  "benjamin-moore/chantilly-lace-2121-70": (
    <>
      <p>
        Chantilly Lace (2121-70) is hex #F4F6F1 with an LRV of 90 (Benjamin Moore publishes 90.04),
        and it sits in our white family. Benjamin Moore also sells it under the code OC-65; our
        catalog stores it as 2121-70. Behr Blanca Peak (HDC-NT-04G) is its closest Behr match and
        rates nearly identical. The nearest Sherwin-Williams color in our data is UltraWhite (SW
        9500), nearly identical and sharing a hex with Dutch Boy Super White (001W). Valspar Cuddle
        Down (8007-6F), Kilz Ultra Bright White (TB-01) and PPG Delicate White (1001-1) round out
        the nearly identical group. Our north-facing-room guide lists Chantilly Lace among the pure
        whites that can feel stark in cool north light, so test a sample in the room before
        committing. All of these matches compare digital values, not wet paint.
      </p>
      <p>
        Chantilly Lace is the modern bright white. At LRV 90 it&apos;s about as clean and crisp as paint
        gets, with no obvious warm or cool cast. It&apos;s the white behind the contemporary, gallery-clean
        look: white walls, white trim, lots of light.
      </p>
      <p>
        That brightness is its strength and its caution: in a low-light room it can read slightly
        cool or clinical, and it makes any warmer white nearby look dingy, so don&apos;t mix it with
        creamier whites. It&apos;s stunning in bright, airy rooms and as a crisp trim against deep
        colors like Hale Navy. Behr Blanca Peak is a nearly identical cross-brand match.
      </p>
    </>
  ),
  "benjamin-moore/simply-white-2143-70": (
    <>
      <p>
        Simply White is the warm counterpart to Chantilly Lace, nearly as bright (LRV 90) but with a
        soft warm tint that keeps it from feeling stark. Benjamin Moore named it a Color of the Year. It
        reads clean in most rooms without the chill of a true cool white.
      </p>
      <p>
        In strong warm light it can edge slightly yellow, so it&apos;s happiest in rooms with
        balanced or cooler daylight. It&apos;s a versatile all-rounder for walls and trim together.
        Its closest Behr match is Polar Bear, which rates nearly identical.
      </p>
    </>
  ),
  "benjamin-moore/edgecomb-gray-hc-173": (
    <>
      <p>
        Edgecomb Gray is the easygoing greige, lighter and softer than Revere Pewter (LRV 55), with
        enough warmth to feel cozy but enough gray to stay current. It&apos;s the &ldquo;can&apos;t go wrong&rdquo;
        neutral for people who find Revere Pewter a touch dark or Agreeable Gray a touch flat.
      </p>
      <p>
        Its lightness makes it forgiving in rooms that don&apos;t get much sun, where deeper greiges can go
        muddy. It pairs with both warm and cool whites and most wood tones. Behr Stonewashed is a
        nearly identical match, and Sherwin-Williams Dumpling is
        nearly identical too.
      </p>
    </>
  ),
  "benjamin-moore/pale-oak-oc-20": (
    <>
      <p>
        Pale Oak (OC-20) is hex #DDD9CE with an estimated LRV of 68.6. Our
        database files it in the beige family. Behr Campfire Ash (N320-1) is a nearly identical
        digital match, followed by Valspar Glass Pebble (8004-26A), Dunn-Edwards Shady (DEC774) and
        PPG Silent Smoke (1025-2). The nearest Sherwin-Williams color is Oat Milk (SW 9501), also
        nearly identical.
        At LRV 68.6 it is 14.6 points darker than White Dove (OC-17, LRV 83.2), and our white-paint
        guide describes it as carrying more color than White Dove while still reading as a white. Our
        beige guide groups it with the light neutrals. Compare physical samples before switching brands,
        since these matches are calculated from digital values.
      </p>
      <p>
        Pale Oak is one of the lightest and softest Benjamin Moore greiges, a light
        oatmeal-taupe at LRV 69 that reads almost white in bright light and gently warm in shadow.
        It&apos;s the choice when you want warmth without obvious yellow.
      </p>
      <p>
        That subtle warmth is also the catch: next to a cool gray or a stark white it can look slightly
        pink, so keep its companions warm. It&apos;s lovely in bedrooms and living rooms that get soft
        light, and it makes a gentle whole-house neutral.
      </p>
    </>
  ),
  "benjamin-moore/palladian-blue-hc-144": (
    <>
      <p>
        Palladian Blue is the soft, restful blue-green that became a designer staple for bathrooms,
        bedrooms, and powder rooms. At LRV 60 it&apos;s light and calm, and like the best blue-greens it
        shifts with the room, more blue in cool light, more sea-glass green in warm light.
      </p>
      <p>
        It reads almost like a tinted neutral, which is why it works on whole rooms rather than just
        accents. Because it moves with the light, sample it where it&apos;s going: a north bath and
        a sunny bedroom will look like two different colors. It pairs beautifully with crisp whites
        and warm wood. Its closest Behr match is Nature&apos;s Reflection, nearly
        identical, with Sherwin-Williams Waterscape close behind.
      </p>
    </>
  ),
  "benjamin-moore/gray-owl-2137-60": (
    <>
      <p>
        Gray Owl is the cool, airy gray for people who want an actual gray, not a greige. At LRV 65
        it&apos;s light and open, with a faint green-blue base that keeps it fresh rather than steely. It&apos;s
        a favorite for modern, calm rooms and for making small spaces feel larger.
      </p>
      <p>
        The cool base is the thing to respect: in north light it can lean slightly blue or green, so
        it&apos;s strongest in rooms with warm or balanced light, or where you want that crisp, cool
        quality on purpose. It pairs with cool whites and stays out of the way of bold furnishings.
        Sherwin-Williams Silverpointe is a nearly identical match, and Behr Mortar is nearly identical too.
      </p>
    </>
  ),
  "sherwin-williams/snowbound-7004": (
    <>
      <p>
        Snowbound is the off-white for people who find Pure White a touch too plain and Alabaster a
        touch too creamy. At LRV 83 it&apos;s bright, but a faint greige in the base gives it a soft,
        slightly sophisticated edge: it reads as a &ldquo;designed&rdquo; white rather than a builder white.
      </p>
      <p>
        That subtle gray is the thing to watch: against a stark white it can look faintly dirty, and in
        cool north light the greige can surface more than you expect, so pair it with warmer companions.
        It&apos;s a strong whole-house white and a clean trim partner for greige walls. PPG Silver Feather
        is its nearly identical cross-brand match.
      </p>
    </>
  ),
  "sherwin-williams/greek-villa-7551": (
    <>
      <p>
        Greek Villa (SW 7551) is hex #F0ECE2 with an estimated LRV of 84.0, and it sits in our white
        family. Hirshfield&apos;s Queen Anne&apos;s Lace (0558) shares its exact hex. Behr Salt
        Crystal (QE-25), PPG Winter Mood (14-16), Valspar Dove White (7002-7) and Dutch Boy Pristine
        Pearl (021W) are nearly identical digital matches, and Benjamin Moore Dune White (968), the
        nearest Benjamin Moore color, is nearly identical too. Inside
        Sherwin-Williams, compare it with Alabaster (SW 7008): our famous-whites comparison found the two nearly
        identical, with Greek Villa slightly lighter at LRV 84.0 against 82.2. If you are stuck
        between those two, the gap is small. Our white-paint guide pairs Greek Villa with Urbane
        Bronze (SW 7048) for high contrast. Confirm any match with a physical sample.
      </p>
      <p>
        Greek Villa is one of the warmer Sherwin-Williams whites, a soft, creamy white at LRV 84
        that&apos;s a half-step warmer than Alabaster without tipping into yellow. It&apos;s the right call when
        you want a white that feels cozy and a little old-world rather than crisp and modern.
      </p>
      <p>
        Its warmth means it glows in lamplight but can look slightly creamy beside cooler whites, so
        commit to the warm direction throughout. It&apos;s a favorite for trim, millwork, and whole
        rooms in traditional homes. Dutch Boy Pristine Pearl and Behr Salt Crystal are both nearly
        identical matches.
      </p>
    </>
  ),
  "sherwin-williams/extra-white-7006": (
    <>
      <p>
        Extra White is Sherwin-Williams&apos; crisp, bright white with a slight cool edge. At LRV 86 it&apos;s
        about as clean as their whites get. It&apos;s the pick for contemporary spaces and for trim where you
        want a sharp, modern line rather than a soft, creamy one.
      </p>
      <p>
        Because it leans cool, it can read slightly blue-gray in north light and will make any warm white
        nearby look dingy, so don&apos;t mix it with creamier whites. It&apos;s excellent against warm wood and
        deep colors, where its crispness adds contrast. Benjamin Moore White Christmas is its
        nearly identical cross-brand match.
      </p>
    </>
  ),
  "benjamin-moore/cloud-white-oc-130": (
    <>
      <p>
        Cloud White is Benjamin Moore&apos;s soft, creamy white for trim, millwork, and cabinetry, warmer
        than Chantilly Lace, a classic that predates the current bright-white era. At LRV 85 it&apos;s bright
        but gentle, the kind of white that reads timeless on detailed trim and traditional cabinets.
      </p>
      <p>
        Its warmth is the point, but it means it can look creamy beside a stark white ceiling, so keep
        the whites consistent. It&apos;s a natural trim partner for warm greiges and creamy walls. Behr Swiss
        Coffee is its nearly identical match, which makes the look easy to get at Home Depot.
      </p>
    </>
  ),
  "benjamin-moore/classic-gray-1548": (
    <>
      <p>
        Classic Gray is barely a gray at all, a light, warm almost-white at LRV 74 that reads as the
        softest possible neutral. People reach for it when even a light greige like Edgecomb Gray feels
        too committal: it gives walls a faint warmth and depth without looking like a color at all.
      </p>
      <p>
        In bright rooms it can read nearly white; in softer light its gentle warmth shows. It&apos;s a
        beautiful whole-house choice for people who want &ldquo;not quite white&rdquo; and nothing more. Its
        Sherwin-Williams match Heron Plume is nearly identical.
      </p>
    </>
  ),
  "benjamin-moore/stonington-gray-hc-170": (
    <>
      <p>
        Stonington Gray is the classic mid-light gray with a cool blue base. At LRV 59 it&apos;s the
        even-keeled, slightly architectural gray that anchored the gray era and still works for clean,
        calm rooms. It&apos;s a true gray, not a greige, so it won&apos;t bring warmth to a room.
      </p>
      <p>
        That cool base is the consideration: in north light it leans bluer, so it&apos;s strongest
        in rooms with warm or ample light, or where you want a crisp, cool feel deliberately. It
        pairs cleanly with white trim and cool-toned finishes. Behr Paving Stones and
        Sherwin-Williams Sweater Weather are both nearly identical cross-brand matches.
      </p>
    </>
  ),
  "benjamin-moore/balboa-mist-oc-27": (
    <>
      <p>
        Balboa Mist is the cooler, grayer member of Benjamin Moore&apos;s greige family. At LRV 66 it&apos;s a
        light, soft greige that leans gray rather than beige, which makes it the pick when Revere Pewter
        feels too warm or too deep. It&apos;s a quiet, elegant neutral that reads almost like a warm gray.
      </p>
      <p>
        Its faint warmth keeps it from going cold, but in some light a subtle violet base can surface, so
        sample before a whole-house commit. It&apos;s lovely in bedrooms and living rooms with soft light.
        Behr Ginger Sugar is a nearly identical match, and Sherwin-Williams Winter Walk is
        nearly identical too.
      </p>
    </>
  ),
  "benjamin-moore/wrought-iron-2124-10": (
    <>
      <p>
        Wrought Iron is the soft near-black designers reach for instead of a true black, a deep charcoal
        at LRV 8 with a gentle warmth that keeps it from feeling stark. It&apos;s the choice for doors, trim,
        and cabinetry when you want depth and drama without the hard edge of a pure black.
      </p>
      <p>
        In bright light its soft charcoal character shows; in shadow it reads essentially black. It
        pairs beautifully with warm whites, brass, and natural wood. Behr Night Club is a nearly
        identical cross-brand match.
      </p>
    </>
  ),
  "behr/swiss-coffee-12": (
    <>
      <p>
        Swiss Coffee is Behr&apos;s warm, creamy white and one of the most-bought whites at Home Depot, a
        soft white at LRV 84 with a gentle cream cast that flatters trim, walls, and cabinets without
        reading yellow. It&apos;s the warm-white default for people who find bright whites cold.
      </p>
      <p>
        As with any creamy white, it can look slightly soft beside a stark bright white, so keep the
        whites consistent through a space. It pairs naturally with warm woods and greige walls. It&apos;s a
        nearly identical match for Benjamin Moore Cloud White, so it&apos;s the easy way to get that classic
        creamy white at Home Depot prices.
      </p>
    </>
  ),
  "behr/cracked-pepper-ppu18-01": (
    <>
      <p>
        Cracked Pepper is Behr&apos;s soft black and Behr&apos;s 2024 Color of the Year. It reads as a deep,
        slightly warm near-black at LRV 8 rather than a flat true black. It&apos;s the accessible choice for doors,
        accent walls, and cabinetry at Home Depot, with enough softness to feel modern rather than severe.
      </p>
      <p>
        Like any near-black it needs light to show its character and will read essentially black in
        shadow. It pairs well with warm whites, wood, and brass. Its closest Benjamin Moore match is
        Cheating Heart, nearly identical, with Sherwin-Williams Peppercorn very similar.
      </p>
    </>
  ),
  "behr/silver-drop-790c-2": (
    <>
      <p>
        Silver Drop is a Behr light neutral, a soft greige-white at LRV 70 that
        sits between a warm white and a light greige. It&apos;s bright enough to keep a room open but warm
        enough to feel soft, which makes it a low-risk whole-house pick for Home Depot shoppers.
      </p>
      <p>
        Its light, gentle character means it can read nearly white in bright rooms and show a faint
        greige in softer light. It&apos;s forgiving across most lighting and pairs with both warm
        and cool accents. Benjamin Moore Athena is a nearly identical cross-brand match.
      </p>
    </>
  ),
  "behr/ultra-pure-white-upw": (
    <>
      <p>
        Ultra Pure White is one of Behr&apos;s brightest, cleanest whites. Its published LRV of 94 ties for the
        highest Behr publishes, and it&apos;s a true, crisp white with no obvious undertone. It doubles as Behr&apos;s tint
        base, so it&apos;s everywhere at Home Depot. It&apos;s the pick for a sharp, modern, gallery-clean look on walls,
        trim, and ceilings.
      </p>
      <p>
        That brightness is its strength and its caution: in low light it can feel stark or slightly cool,
        and it makes any warmer white nearby look dingy. It&apos;s stunning in bright rooms and as crisp trim
        against deep colors. Its closest Benjamin Moore equivalent is Chantilly Lace (2121-70); Sherwin-Williams
        High Reflective White is its closest match overall.
      </p>
    </>
  ),
  "ppg/vining-ivy-1148-6": (
    <>
      <p>
        Vining Ivy is PPG&apos;s 2023 Color of the Year, a rich blue-green teal at LRV 15 that lands between
        deep teal and emerald depending on the light. It&apos;s a confident, saturated color, best used as a
        statement: an accent wall, a vanity, built-ins, or a powder room you want to feel jewel-box rich.
      </p>
      <p>
        As a saturated mid-dark color it amplifies lighting, warmer bulbs deepen it, cool daylight
        sharpens its green, so sample it where it&apos;s going. It pairs beautifully with brass, warm wood,
        and creamy whites. Benjamin Moore Fair Isle Blue and Behr River Rapids are its closest cross-brand matches.
      </p>
    </>
  ),
  "valspar/heritage-gray-7007-24": (
    <>
      <p>
        Heritage Gray is, for practical purposes, Agreeable Gray at Lowe&apos;s. It shares the same hex and
        the same LRV 60, and rates nearly identical against Sherwin-Williams&apos;
        Agreeable Gray. If you love Agreeable Gray but buy paint at Lowe&apos;s, this is
        the color to ask for by name.
      </p>
      <p>
        Everything true of Agreeable Gray applies: a warm greige that holds steady across mixed
        light, pairs with a crisp white trim, and can show a faint green-violet base in cool north
        light. The practical win is purely about where you shop: same look, Valspar can. Behr
        Tranquil Gray and Benjamin Moore Wish are the nearly identical matches at their stores.
      </p>
    </>
  ),
  "sherwin-williams/evergreen-fog-9130": (
    <>
      <p>
        Evergreen Fog is the color that signaled the shift away from gray, a soft, complex
        sage that sits between green, gray, and blue, which is exactly why Sherwin-Williams named it a
        Color of the Year. At LRV 30 it&apos;s a true mid-tone with real presence: enough depth to feel
        intentional on cabinetry, an accent wall, or a whole moody room, without going dark.
      </p>
      <p>
        Its complexity is the thing to respect: it reads greener in some light and grayer in others,
        so sample it where it&apos;s going. It pairs beautifully with warm whites, brass, and natural wood.
        Behr Hunters Hollow is a nearly identical cross-brand match, with Benjamin Moore Storm Cloud Gray
        close behind.
      </p>
    </>
  ),
  "benjamin-moore/october-mist-1495": (
    <>
      <p>
        October Mist is Benjamin Moore&apos;s gently grayed sage, a 2022 Color of the Year that reads as a
        calm, dusty green at LRV 47. It&apos;s soft enough to use across a whole room yet has enough body to
        feel like a real color rather than a tinted neutral, which suits
        bedrooms and quiet living spaces.
      </p>
      <p>
        It leans muted rather than vivid, so it plays well with creamy whites, warm wood, and other
        earthy tones. In cool light its gray side shows; in warm light the green warms up. Its
        nearly identical Sherwin-Williams match is Softened Green.
      </p>
    </>
  ),
  "benjamin-moore/saybrook-sage-hc-114": (
    <>
      <p>
        Saybrook Sage is the classic, slightly deeper sage, a mid-tone muted green at LRV 46 with a
        timeless, almost colonial quality. Where October Mist is misty and soft, Saybrook Sage is a
        touch richer and more grounded, which makes it a strong exterior color as well as an interior
        one.
      </p>
      <p>
        Its muted depth reads as a sophisticated neutral-green rather than a statement, and it pairs
        naturally with warm whites and stone. Behr Environmental is a nearly identical match,
        and Sherwin-Williams Cascade Green, its closest Sherwin-Williams color, is very similar.
      </p>
    </>
  ),
  "benjamin-moore/quiet-moments-1563": (
    <>
      <p>
        Quiet Moments is one of the great chameleons, a soft blue-green-gray at LRV 61 that reads more
        blue in some rooms, more green in others, and almost gray in low light. That shape-shifting
        quality is the whole appeal: it brings color to a space while staying calm and livable, which is
        why it&apos;s a perennial favorite for bathrooms and bedrooms.
      </p>
      <p>
        Because it moves so much with light, it&apos;s a color you genuinely cannot judge from the chip:
        sample it where it&apos;s going. It pairs with crisp whites and warm wood. Its nearly identical
        Sherwin-Williams match is Sea Spray, and Behr Shy Green is close.
      </p>
    </>
  ),
  "sherwin-williams/oyster-bay-6206": (
    <>
      <p>
        Oyster Bay is Sea Salt&apos;s deeper, more saturated sibling, a green-gray at LRV 44 with more body
        and a slightly bluer cast. It&apos;s the choice when Sea Salt feels too pale to register, giving a
        room a soft, sea-glass color that still behaves like a sophisticated neutral.
      </p>
      <p>
        Like all of this family it shifts between green and gray-blue with the light, so sample
        before committing. It&apos;s lovely in kitchens, bathrooms, and studies, and pairs with
        white trim and warm metals. Its closest Benjamin Moore match is Sea Haze, which rates nearly
        identical.
      </p>
    </>
  ),
  "ppg/olive-sprig-1125-4": (
    <>
      <p>
        Olive Sprig is PPG&apos;s soft sage Color of the Year, a gentle, grayed green at LRV 42 in the same
        family as Evergreen Fog and October Mist. It rode the sage-green wave for good reason: it&apos;s
        restful and organic, equally at home in a bedroom, a kitchen island, or a built-in.
      </p>
      <p>
        As a muted mid-tone it reads as a calm color rather than a bold one, and it pairs naturally with
        warm whites and wood. Benjamin Moore Estate Sale is a nearly identical match, with Sherwin-Williams
        Clary Sage close behind.
      </p>
    </>
  ),
  "sherwin-williams/gauntlet-gray-7019": (
    <>
      <p>
        Gauntlet Gray is the deep, confident gray people reach for when a light gray feels like nothing.
        At LRV 17 it&apos;s a true mid-dark, a warm-leaning charcoal-gray with enough depth for exteriors,
        cabinetry, and dramatic accent walls, but not so dark it reads black.
      </p>
      <p>
        It works as an exterior body color because it holds its character in full sun without
        washing out. Indoors it needs decent light to avoid going heavy. It pairs with crisp white trim
        and black hardware for a modern look. Behr Unpredictable Hue is a nearly identical cross-brand match.
      </p>
    </>
  ),
  "sherwin-williams/dorian-gray-7017": (
    <>
      <p>
        Dorian Gray is the mid-tone greige in Sherwin-Williams&apos; gray family. At LRV 39 it&apos;s
        noticeably deeper than Repose or Agreeable, with a warm griege base that keeps it from feeling
        cold. It&apos;s the choice for rooms that want real contrast and a grounded, slightly dramatic
        neutral rather than a pale wash.
      </p>
      <p>
        In bright rooms it reads as a rich greige; in dim light it can go quite dark, so check it in
        your own space. It anchors a room well against white trim and works on exteriors too. Behr
        Downtown Gray is a nearly identical match.
      </p>
    </>
  ),
  "sherwin-williams/drift-of-mist-9166": (
    <>
      <p>
        Drift of Mist is a light, soft greige at LRV 69, brighter and airier than Agreeable Gray, with
        a gentle warmth that keeps it from going cold. It&apos;s the pick for people who want a barely-there
        neutral that still has a little color to it, especially in rooms that need to feel open.
      </p>
      <p>
        Its lightness makes it forgiving across lighting, though a faint violet base can show in
        cool light. It pairs with both warm and cool whites. Its closest
        Behr match is Empire Porcelain, nearly identical, and Benjamin Moore Balboa Mist is nearly
        identical too.
      </p>
    </>
  ),
  "sherwin-williams/eider-white-7014": (
    <>
      <p>
        Eider White straddles the line between a light greige and an off-white. At LRV 73 it&apos;s soft
        and pale, reading nearly white in bright light and showing a gentle greige warmth in shadow.
        It&apos;s the choice when a true white feels too clinical but a greige feels too committal.
      </p>
      <p>
        That in-between quality makes it a flexible whole-house color, though its subtle warmth means it
        can look slightly soft beside a stark white. It pairs with warm whites and natural materials.
        Benjamin Moore White Winged Dove is its nearly identical match.
      </p>
    </>
  ),
  "benjamin-moore/kendall-charcoal-hc-166": (
    <>
      <p>
        Kendall Charcoal is the rich, slightly warm charcoal that gives a room depth without the
        finality of black. At LRV 15 it&apos;s a true dark, but its warmth keeps it from feeling cold or
        severe, which is why it&apos;s a favorite for exteriors, cabinetry, libraries, and accent walls.
      </p>
      <p>
        In good light its warm charcoal character shows; in shadow it deepens toward near-black. It pairs
        with warm whites, brass, and wood. Its nearly identical Sherwin-Williams match is Storm Warning,
        with Behr Mined Coal close behind.
      </p>
    </>
  ),
  "benjamin-moore/coventry-gray-hc-169": (
    <>
      <p>
        Coventry Gray is a classic mid-tone gray with a soft blue base. At LRV 48 it&apos;s a clean,
        even-handed gray that gives a room definition without the warmth of a greige. It&apos;s the choice
        for a crisp, traditional gray that still feels current.
      </p>
      <p>
        Its cool blue base reads more strongly in north light, so it&apos;s happiest with warm or
        ample light, or where you want that crisp quality on purpose. It pairs cleanly with white
        trim and cool-toned finishes. Sherwin-Williams Argos is a nearly identical cross-brand
        match.
      </p>
    </>
  ),
  "benjamin-moore/collingwood-859": (
    <>
      <p>
        Collingwood is a soft Benjamin Moore greige, a light, gentle gray-beige
        at LRV 62 with a barely-there violet warmth that keeps it soft and livable. It&apos;s the easygoing,
        can&apos;t-go-wrong neutral for people who find Revere Pewter too deep or too green.
      </p>
      <p>
        Its lightness makes it forgiving in most rooms, though the faint violet base can surface in cool
        light. It pairs with warm and cool whites alike. It&apos;s a nearly identical match for Sherwin-Williams
        Gossamer Veil, and nearly identical to Behr Toasty Gray.
      </p>
    </>
  ),
  "behr/toasty-gray-n320-2": (
    <>
      <p>
        Toasty Gray is Behr&apos;s warm greige, and the color most people land on when they want
        Sherwin-Williams Agreeable Gray at Home Depot. At LRV 61 it&apos;s a nearly identical
        stand-in for Agreeable Gray in digital values, which makes it the practical pick if Behr is
        the brand your store carries.
      </p>
      <p>
        Everything true of a warm greige applies: it holds steady across mixed light, pairs with a
        crisp white trim, and can show a faint cool undertone in heavy north light. Within Behr
        it&apos;s a flexible whole-house neutral; its closest Benjamin Moore match is Sea Salt
        (CSP-95), nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/shoji-white-7042": (
    <>
      <p>
        Shoji White (SW 7042) is hex #E6DFD3 with an estimated LRV of 74.3, and
        our database files it in the off-white family rather than with the whites. That placement fits
        how our guides use it: a color that splits the difference between a white and a beige, for walls
        that should stay bright without reading as stark white. Behr Crisp Linen (MQ3-13) and PPG Water
        Chestnut (1078-2) are nearly identical digital matches, as are Valspar Totten&apos;s Inlet
        (7006-9) and Farrow &amp; Ball School House White (291). The nearest Benjamin Moore color is
        Etiquette (AF-50), also nearly identical but the furthest of this group. Our warm-versus-cool
        guide pairs Shoji White in a living room with Accessible Beige (SW 7036, LRV 57.9) in the dining
        room. Sample before you switch brands.
      </p>
      <p>
        Shoji White is a warm Sherwin-Williams off-white. At LRV 74 it&apos;s the
        in-between people reach for when a true white feels too cold and a greige feels too gray. It has
        a soft, warm linen quality that flatters cabinetry, trim, and whole rooms, and it&apos;s a natural
        partner for the warm-greige walls that replaced the gray era.
      </p>
      <p>
        Because it&apos;s warm, it can read slightly creamy beside a stark white, so keep the whites in a
        room consistent. It&apos;s most forgiving in soft, natural light. Behr Crisp Linen is a
        nearly identical cross-brand match, with Benjamin Moore Etiquette close behind.
      </p>
      <p>Side by side: <Link href="/blog/shoji-white-vs-alabaster" className="text-primary underline">Shoji White vs Alabaster</Link>.</p>
    </>
  ),
  "sherwin-williams/modern-gray-7632": (
    <>
      <p>
        Modern Gray is a light, warm greige at LRV 62 with a subtle taupe-mauve base, one of the warmer
        Sherwin-Williams light neutrals. It&apos;s the choice when Agreeable Gray feels too cool
        or too gray; it brings genuine warmth to a room without going full beige.
      </p>
      <p>
        That faint violet-taupe undertone is the thing to sample for: in some light it can lean
        slightly pink, so keep its companions warm. It&apos;s lovely in bedrooms and living rooms with soft
        light. Behr Granite Dust is a nearly identical match, with Benjamin Moore Rocking Chair close behind.
      </p>
    </>
  ),
  "sherwin-williams/useful-gray-7050": (
    <>
      <p>
        Useful Gray lives up to its name, a flexible warm greige at LRV 59 that sits comfortably between
        gray and beige. It&apos;s a close cousin of Benjamin Moore Revere Pewter (a nearly identical match),
        which makes it the SW pick for that same grounded, organic greige look.
      </p>
      <p>
        Its balance is the appeal: enough warmth to feel inviting, enough gray to stay current, and
        a light-mid LRV that works in most rooms. Like its greige siblings it can show a faint green
        base in cool light. Behr Coliseum Marble is also a nearly identical cross-brand match.
      </p>
    </>
  ),
  "sherwin-williams/anew-gray-7030": (
    <>
      <p>
        Anew Gray is a mid-tone greige at LRV 47, deeper and warmer than Agreeable Gray, with enough
        body to give a room real definition. It&apos;s the choice when you want a greige that reads as an
        actual color rather than a pale backdrop, especially in well-lit rooms.
      </p>
      <p>
        At this depth it can go noticeably darker in low light, so check it in your own space before
        a whole-house commit. It pairs well with white trim and warm wood. Its closest Behr match is
        Grey Mist and its closest Benjamin Moore match is Silver Fox, both nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/amazing-gray-7044": (
    <>
      <p>
        Amazing Gray is a mid-tone greige at LRV 47 in the same depth range as Anew Gray, with a warm,
        slightly earthy base. It&apos;s a strong choice for open-plan spaces that want a grounded neutral
        with presence, deep enough to anchor a room, warm enough to stay welcoming.
      </p>
      <p>
        As with any mid-tone greige, it darkens in low light and shows its warmth in bright light,
        so sample in place. It pairs with crisp white trim and natural materials. Its closest Behr
        match is Grey Mist and its closest Benjamin Moore match is Silver Fox, both nearly
        identical.
      </p>
    </>
  ),
  "benjamin-moore/natural-linen-966": (
    <>
      <p>
        Natural Linen is a warm, soft greige-tan at LRV 60, the kind of light earth-tone that reads
        cozy and organic without going yellow. It&apos;s a versatile whole-house neutral for people who
        lean warm, sitting a touch more beige than the gray-leaning greiges.
      </p>
      <p>
        Its warmth makes it forgiving in north-facing rooms where cooler neutrals can feel flat, but it
        can look creamy beside a stark white. It pairs naturally with wood and warm whites. Its
        nearly identical Sherwin-Williams match is Wool Skein.
      </p>
    </>
  ),
  "sherwin-williams/white-heron-7627": (
    <>
      <p>
        White Heron is a soft, clean white at LRV 76 with just a whisper of warmth, crisp enough to feel
        fresh, soft enough to avoid the chill of a true cool white. It&apos;s a flexible choice for trim,
        walls, and cabinets, especially in rooms that get good light.
      </p>
      <p>
        Its gentle warmth keeps it livable, but like any soft white it can look faintly creamy beside a
        bright white, so keep the whites consistent. Behr Shoelace is a nearly identical match, with
        Benjamin Moore Etiquette close behind.
      </p>
    </>
  ),
  "sherwin-williams/sleepy-blue-6225": (
    <>
      <p>
        Sleepy Blue is the soft, calming powder blue-gray its name promises. At LRV 58 it&apos;s light and
        restful, the kind of gentle blue that works beautifully in bedrooms, nurseries, and bathrooms
        without feeling juvenile. It&apos;s a muted, grayed blue rather than a bright one.
      </p>
      <p>
        Because it&apos;s soft and grayed, it reads as a serene near-neutral, though it can lean
        cooler in north light. It pairs with crisp whites and natural wood. Its closest Behr match
        is Cloudy Day and its closest Benjamin Moore match is Smoke, both nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/rainwashed-6211": (
    <>
      <p>
        Rainwashed is Sherwin-Williams&apos; soft spa blue-green, a cousin of Sea Salt, a touch bluer and
        at a similar LRV 59. It has the same chameleon quality, shifting between pale aqua, soft green,
        and gray depending on the light, which is why it&apos;s a perennial favorite for bathrooms and
        coastal-feeling rooms.
      </p>
      <p>
        That shape-shifting means you can&apos;t judge it from the chip: sample it where it&apos;s
        going. It pairs with crisp whites and warm wood and fights cool grays. Its closest Benjamin
        Moore match is Silver Marlin and its closest Behr match is Mountain Falls, both nearly
        identical.
      </p>
    </>
  ),
  "benjamin-moore/van-deusen-blue-hc-156": (
    <>
      <p>
        Van Deusen Blue is a deep, historic navy with a slate-gray softness. At LRV 12 it&apos;s dark and
        dramatic, but its grayed base keeps it from reading as a bright or primary blue. It&apos;s a
        sophisticated choice for cabinetry, libraries, and statement walls in traditional homes.
      </p>
      <p>
        Like any deep blue it needs light to keep from collapsing toward black, and it looks richest
        with warm whites, brass, and wood. It sits in the same deep-blue family as Hale Navy but
        reads a touch grayer. Its closest Behr match is Infinite Deep Sea, which rates nearly
        identical.
      </p>
    </>
  ),
  "benjamin-moore/newburyport-blue-hc-155": (
    <>
      <p>
        Newburyport Blue is the navy that sits right beside Hale Navy in Benjamin Moore&apos;s Historical
        Collection. At LRV 10 it&apos;s a rich, classic navy with a slightly cooler, bluer character than
        Hale Navy&apos;s gray-green softness. It&apos;s the pick when you want a navy that reads a little more
        true-blue.
      </p>
      <p>
        As a deep color it&apos;s best with good light or used deliberately for drama on doors,
        islands, and built-ins. It pairs with crisp and warm whites alike. Its closest Behr match is
        Night Tide, which rates very similar.
      </p>
    </>
  ),
  "sherwin-williams/distance-6243": (
    <>
      <p>
        Distance is a deep, moody blue-gray slate at LRV 15, darker and grayer than a true navy, which
        gives it a sophisticated, almost stormy quality. It&apos;s a strong choice for an accent wall,
        cabinetry, or a study you want to feel enveloping and a little dramatic.
      </p>
      <p>
        At this depth it shifts noticeably with light (bluer in daylight, grayer and darker in
        shadow), so sample it in place. It pairs with warm metals and crisp whites. Behr Windsor
        Haze is a nearly identical cross-brand match, with Benjamin Moore Thousand Oceans very
        similar.
      </p>
    </>
  ),
  "sherwin-williams/sea-serpent-7615": (
    <>
      <p>
        Sea Serpent is a deep, complex teal that lives between blue and green. At LRV 7 it&apos;s rich and
        saturated, the kind of jewel tone that turns a powder room, a built-in, or an accent wall into a
        focal point. It reads more blue in some light, more green in others.
      </p>
      <p>
        As a deep, saturated color it amplifies lighting and needs some daylight to show its depth
        rather than going near-black. It looks striking with brass, warm wood, and creamy whites.
        Its closest Behr match is New Navy Blue and its closest Benjamin Moore match is Blue Note,
        both nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/rosemary-6187": (
    <>
      <p>
        Rosemary is a deep, earthy green at LRV 14, a grayed, herbal green with real depth that brings
        a grounded, natural drama to a room. It&apos;s the choice for a moody green on cabinetry, a library,
        or an accent wall, in the family of the deep-sage trend but darker and more saturated.
      </p>
      <p>
        At this depth it needs light to read as green rather than near-black, and it pairs
        beautifully with warm whites, brass, and natural wood. Its closest Benjamin Moore match is
        Rainy Afternoon and its closest Behr match is Pinecone Hill, both nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/urbane-bronze-7048": (
    <>
      <p>
        Urbane Bronze (SW 7048) is hex #54504A with an estimated LRV of 8.1, and our database
        classifies its undertone as warm (golden). It sits in our gray family. Its closest
        Benjamin Moore match is Dragon&apos;s Breath (1547), nearly identical, followed by Valspar Semi-Sweet (4003-2C), Dunn-Edwards Renwick Brown (DET630) and Behr Black
        Bean (790D-7), all nearly identical. PPG Deepest Earth Green (30YY 07/041) and Dutch Boy
        Charred (440-7DB) are very similar rather than direct swaps. Against Iron Ore (SW 7069, LRV
        5.6), Urbane Bronze is 2.5 points lighter and reads warm. Our white-paint guide pairs it
        with Greek Villa (SW 7551, LRV 84.0) for high contrast. These are digital matches, so check
        a physical sample of any substitute before buying.
      </p>
      <p>
        A 2021 Color of the Year, Urbane Bronze is the warm, earthy near-black that anchored the move
        toward cozy-dark interiors. At LRV 8 it&apos;s deep, but it&apos;s a bronze-charcoal, a gray with real
        brown warmth, rather than a flat black, which is why it feels enveloping instead of severe on
        accent walls, fireplaces, cabinetry, and front doors.
      </p>
      <p>
        It comes alive against warm whites, wood, and brass, and reads richest where there&apos;s some light
        to bring out the bronze; in shadow it goes nearly black. Its nearly identical cross-brand match is
        Benjamin Moore Dragon&apos;s Breath, with Valspar Semi-Sweet close behind.
      </p>
    </>
  ),
  "sherwin-williams/redend-point-9081": (
    <>
      <p>
        Redend Point, a 2023 Color of the Year, captured the shift toward warm, earthy color. At LRV 30
        it&apos;s a soft clay-rose: a blush-beige with terracotta warmth that reads sophisticated rather than
        pink, and brings a grounded, organic glow to a room without the weight of a true terracotta.
      </p>
      <p>
        It&apos;s lovely on bedroom and living-room walls and in spaces that get warm afternoon
        light, where its rosy warmth deepens. Pair it with creamy whites, natural wood, and
        unlacquered brass. Its closest Behr match is Tribal Pottery and its closest Benjamin Moore
        match is Gaucho Brown, both very similar.
      </p>
    </>
  ),
  "benjamin-moore/aegean-teal-2136-40": (
    <>
      <p>
        Benjamin Moore&apos;s 2021 Color of the Year, Aegean Teal is a mid-tone blue-green with a grayed,
        earthy quality. At LRV 25 it has enough depth to feel immersive without going dark. It&apos;s the
        teal that works as a whole-room color rather than just an accent, which is what set it apart from
        brighter teals.
      </p>
      <p>
        It leans more green or more blue depending on the light, so sample it in place. It pairs
        beautifully with warm whites, wood, and brass for a layered, natural look. Its closest Behr
        match is Dragonfly, which rates very similar.
      </p>
    </>
  ),
  "benjamin-moore/metropolitan-af-690": (
    <>
      <p>
        Metropolitan, Benjamin Moore&apos;s 2019 Color of the Year, is a calm, balanced mid gray at LRV 50,
        a true gray with a soft, slightly warm steadiness that never reads cold or stark. It&apos;s the
        &ldquo;perfect neutral gray&rdquo; the gray era was always chasing: enough presence to feel intentional,
        enough restraint to disappear behind your furnishings.
      </p>
      <p>
        It holds its character well across lighting, so it works for whole
        rooms and even exteriors. It pairs cleanly with white trim and both warm and cool accents. Behr
        Keystone Gray is a nearly identical cross-brand match.
      </p>
    </>
  ),
  "sherwin-williams/watery-6478": (
    <>
      <p>
        Watery is exactly what the name suggests, a soft, airy blue with a green whisper, like sea glass
        at LRV 57. It&apos;s light enough to feel calm and spacious, which made it a staple for bathrooms,
        bedrooms, and laundry rooms where you want a touch of color without commitment.
      </p>
      <p>
        Like all soft blue-greens it shifts with the light, reading more blue in cool daylight and
        softer under warm bulbs, so sample where it&apos;s going. It pairs with crisp whites and
        natural wood. Its closest Behr match is Malaysian Mist and its closest Benjamin Moore match
        is Heavenly Blue, both nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/tradewind-6218": (
    <>
      <p>
        Tradewind is a serene, light blue-gray at LRV 61, barely-there blue with enough gray to behave
        like a soft neutral. It&apos;s the choice for a tranquil, coastal-leaning room that still feels
        grown-up, and suits bedrooms and bathrooms.
      </p>
      <p>
        Its gentle, grayed quality keeps it from reading juvenile, though it can lean cooler in north
        light. It pairs with crisp whites and pale wood. Behr Urban Raincoat is a nearly identical match,
        with Benjamin Moore Brittany Blue close behind.
      </p>
    </>
  ),
  "benjamin-moore/wythe-blue-hc-143": (
    <>
      <p>
        Wythe Blue is a historic mid-tone blue-green at LRV 48, a muted, slightly dusty aqua with a
        vintage character that reads more sophisticated than a bright aqua. It has enough body to make a
        statement on cabinetry, a kitchen, or a whole room without going dark.
      </p>
      <p>
        It swings between blue and green with the light, so it&apos;s worth sampling in place. It
        pairs beautifully with warm whites, brass, and natural wood for a classic, collected look.
        Behr Quiet Teal and Sherwin-Williams Hazel are both nearly identical cross-brand matches.
      </p>
    </>
  ),
  "sherwin-williams/passive-7064": (
    <>
      <p>
        Passive is the cool counterpart to the warm greiges, a light, true gray at LRV 60 with a clean
        blue base and none of the beige that defines Agreeable or Repose. It&apos;s the pick for a crisp,
        modern, cool-gray room, especially where you want gray to read as gray rather than greige.
      </p>
      <p>
        That cool base is the consideration: in north light it can lean slightly blue, so it&apos;s strongest
        with warm or ample light, or where you want that crisp quality on purpose. Behr Mexican Silver is
        a nearly identical match, with Benjamin Moore Perspective nearly identical too.
      </p>
    </>
  ),
  "sherwin-williams/network-gray-7073": (
    <>
      <p>
        Network Gray is a mid-tone gray with a warm, slightly green-brown base at LRV 37, deep enough to
        give a room contrast and definition, warm enough to avoid feeling cold. It works as an exterior
        body color and as an interior choice for accent walls and rooms with good light.
      </p>
      <p>
        At this depth it reads darker in low light, so check it in your own space. It pairs with
        white trim and black accents for a grounded, modern look. Behr Iron Wood is its closest
        cross-brand match, with Benjamin Moore Delray Gray also nearly identical.
      </p>
    </>
  ),
  "benjamin-moore/abalone-2108-60": (
    <>
      <p>
        Abalone is a soft, warm greige-taupe at LRV 62 with a faint violet-gray shimmer that gives it a
        quiet elegance. It&apos;s a light, livable neutral for people who want something a little more
        nuanced than a plain greige, gentle enough for bedrooms, refined enough for a whole house.
      </p>
      <p>
        Its subtle violet base can surface in cool light, so it&apos;s worth sampling against your
        trim. It pairs with both warm and cool whites. Its nearly identical Sherwin-Williams match
        is Grey Heron, with Behr Bowstring also nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/aesthetic-white-7035": (
    <>
      <p>
        Aesthetic White is a soft, warm off-white at LRV 73, gentler than a true white, with a subtle
        greige warmth that keeps it from feeling stark. It&apos;s a flexible whole-house choice for people
        who want a barely-there warm neutral on walls and a soft white on trim.
      </p>
      <p>
        Its warmth means it can look slightly soft beside a bright white, so keep the whites consistent.
        It&apos;s most flattering in soft, natural light. Behr Cotton Knit is a nearly identical match, with
        Benjamin Moore Etiquette close behind.
      </p>
    </>
  ),
  "benjamin-moore/wickham-gray-hc-171": (
    <>
      <p>
        Wickham Gray is a light, cool gray with a faint green base at LRV 68, airy and fresh, the kind
        of pale gray that keeps a room feeling open and crisp. It&apos;s a favorite for modern spaces and for
        making small or low-light rooms feel larger and cleaner.
      </p>
      <p>
        Its cool, slightly green base reads more strongly in north light, so it&apos;s happiest with warm or
        balanced light. It pairs with cool whites and stays quietly in the background. Behr Pensive Sky is
        a nearly identical match, with Sherwin-Williams Opaline close.
      </p>
    </>
  ),
  "sherwin-williams/cyberspace-7076": (
    <>
      <p>
        Cyberspace is a deep blue-black at LRV 6, a near-black with a distinct cool, slate-blue
        character that separates it from a true neutral black. It&apos;s the dramatic choice for cabinetry,
        accent walls, and exteriors when you want depth with a hint of blue rather than warm or pure
        black.
      </p>
      <p>
        Like any near-black it reads essentially black in low light and shows its blue depth where
        there&apos;s daylight. It pairs crisply with cool whites and chrome, or warms up with brass. Its
        nearly identical cross-brand match is Benjamin Moore Black Horizon.
      </p>
    </>
  ),
  "benjamin-moore/chelsea-gray-hc-168": (
    <>
      <p>
        Chelsea Gray is a deep, confident mid-dark gray at LRV 23, a true gray with enough depth to read
        almost charcoal, which made it a defining color of the modern gray-cabinet and gray-exterior
        look. It gives a kitchen island or a built-in real weight without going to black.
      </p>
      <p>
        It needs good light to avoid reading flat-dark, and it looks sharp against crisp white trim and
        marble. In softer light its depth deepens. Behr Pier is a nearly identical cross-brand match, with
        Sherwin-Williams Classic French Gray close behind.
      </p>
    </>
  ),
  "sherwin-williams/cavern-clay-7701": (
    <>
      <p>
        Sherwin-Williams&apos; 2019 Color of the Year, Cavern Clay is the warm terracotta that helped bring
        earthy, sun-baked color back into style. At LRV 20 it&apos;s a rich, grounded clay (orange-brown
        with a weathered, Southwestern warmth) that feels organic rather than loud, especially on an
        accent wall, a powder room, or built-ins.
      </p>
      <p>
        As a deep warm tone it glows under warm light and deepens in shadow. It pairs naturally with
        creamy whites, rattan, leather, and greenery. Benjamin Moore Audubon Russet is its
        nearly identical cross-brand match, with Behr Orange Flambe very similar.
      </p>
    </>
  ),
  "benjamin-moore/caliente-af-290": (
    <>
      <p>
        Caliente, Benjamin Moore&apos;s 2018 Color of the Year, is a bold, vibrant red with real depth, at
        LRV 8.8 it&apos;s saturated and dramatic without tipping orange or pink. It&apos;s a statement color: a
        front door, a dining room, an accent wall, or cabinetry where you want energy and confidence.
      </p>
      <p>
        Reds intensify under warm light and can read slightly different across the day, so sample
        before committing a whole room. It pairs strikingly with crisp whites, warm wood, and black.
        Its closest Behr color is Red Red Red, a visible difference.
      </p>
    </>
  ),
  "benjamin-moore/hawthorne-yellow-hc-4": (
    <>
      <p>
        Hawthorne Yellow is the soft, golden yellow people reach for when they want warmth and cheer
        without a high-energy primary. At LRV 71 it&apos;s light and buttery, sunny in a north-facing room
        but never acidic, which is why it&apos;s a long-running favorite for kitchens, entries, and
        traditional spaces.
      </p>
      <p>
        Yellows read more golden under warm bulbs and truer in daylight; the higher LRV keeps it gentle
        rather than vivid. It pairs with crisp whites and warm wood. Its nearly identical Sherwin-Williams
        match is Optimistic Yellow, with Behr Lily Bulb close behind.
      </p>
    </>
  ),
  "benjamin-moore/shadow-2117-30": (
    <>
      <p>
        Shadow, Benjamin Moore&apos;s 2017 Color of the Year, is a deep, smoky amethyst, a purple with so
        much gray and depth (LRV 9) that it reads as a sophisticated near-neutral rather than a bold
        violet. It brings drama and a velvety quality to bedrooms, dining rooms, and accent walls.
      </p>
      <p>
        Purple is the most lighting-sensitive family in paint: Shadow can pull more mauve under warm
        bulbs and more blue-violet in daylight, so sampling at several times of day is essential. It
        pairs with brass, deep wood, and soft whites. Its closest Behr match is Deep Merlot and its
        closest Sherwin-Williams match is Quixotic Plum, both very similar.
      </p>
    </>
  ),
  "benjamin-moore/first-light-2102-70": (
    <>
      <p>
        First Light, Benjamin Moore&apos;s 2020 Color of the Year, is a soft, barely-there blush, a pink so
        gentle (LRV 76) that it reads almost as a warm neutral. It signaled the move toward warmer,
        softer palettes and works as a whole-room color in bedrooms and nurseries without reading sweet
        or childish.
      </p>
      <p>
        Its faint pink warmth can surface more against cool whites, so keep companions warm.
        It&apos;s most flattering in soft natural light. Its closest Behr match is
        Pink Prism, nearly identical, with Sherwin-Williams Intimate White very similar.
      </p>
    </>
  ),
  "sherwin-williams/pier-7545": (
    <>
      <p>
        Pier is a deep, sophisticated brown at LRV 9, a rich, slightly cool-leaning chocolate that
        reads modern rather than dated, which is the trick most dark browns miss. It&apos;s a confident
        choice for cabinetry, an accent wall, or an exterior body where you want warmth and depth without
        going to black.
      </p>
      <p>
        As a deep tone it needs some light to show its brown character and reads nearly black in
        shadow. It pairs beautifully with warm whites, brass, and natural materials. Its closest
        Behr match is Hickory Grove, nearly identical, with Benjamin Moore Char Brown very similar.
      </p>
    </>
  ),
  "benjamin-moore/manchester-tan-hc-81": (
    <>
      <p>
        Manchester Tan is the classic warm tan, a soft, light beige at LRV 63 with a gentle greige
        balance that keeps it from going yellow. It&apos;s the timeless &ldquo;warm neutral&rdquo; for traditional
        homes, the tan equivalent of a safe, can&apos;t-go-wrong greige.
      </p>
      <p>
        Its warmth makes it forgiving in cooler rooms, though in strong warm light it can edge toward
        gold. It pairs with both warm and cool whites and most wood tones. Its nearly identical
        Sherwin-Williams match is Warm Oats, with Behr Natural Almond close behind.
      </p>
    </>
  ),
  "sherwin-williams/pewter-green-6208": (
    <>
      <p>
        Pewter Green is a deep, muted green used for moody kitchen cabinets and
        built-ins. At LRV 12 it&apos;s a rich gray-green with real depth, saturated enough to feel like a
        statement, grayed enough to behave like a sophisticated neutral rather than a bold green.
      </p>
      <p>
        It reads greener in good light and nearly charcoal in shadow, so it&apos;s strongest where
        there&apos;s daylight or where you want the drama. It pairs beautifully with brass, warm
        wood, and creamy whites. Its closest Behr match is Painted Turtle, which rates nearly
        identical.
      </p>
    </>
  ),
  "sherwin-williams/clary-sage-6178": (
    <>
      <p>
        Clary Sage is a muted, mid-tone sage green at LRV 41, a soft, grayed herbal green that sits in
        the same color family as other sages but with a touch more gray, which keeps it calm and
        livable. It works as a whole-room color in bedrooms, kitchens, and studies.
      </p>
      <p>
        Its grayed quality means it reads as a gentle, earthy neutral-green rather than a vivid one,
        and it pairs naturally with warm whites and wood. It shifts a little greener or grayer with
        the light. Its closest Behr match is Bay Water, nearly identical, and its closest Benjamin
        Moore match is Weekend Getaway, very similar.
      </p>
    </>
  ),
  "sherwin-williams/dried-thyme-6186": (
    <>
      <p>
        Dried Thyme is a deep, earthy herb-green at LRV 21, richer and darker than the soft sages, with
        a grounded, slightly olive character. It&apos;s the choice for a moody but natural green on
        cabinetry, an accent wall, or an exterior, in the deep-green family with Pewter Green but warmer
        and more olive.
      </p>
      <p>
        At this depth it needs light to read clearly as green rather than near-brown, and it pairs
        beautifully with creamy whites, brass, and wood. Its closest Behr match is Cactus Garden,
        which rates very similar.
      </p>
    </>
  ),
  "sherwin-williams/light-french-gray-55": (
    <>
      <p>
        Light French Gray is a cool, sophisticated mid-light gray at LRV 53, a true gray with a soft
        blue base and none of the greige warmth, which gives it a crisp, slightly European elegance. It&apos;s
        the choice for a clean, cool gray that still has enough depth to register on a wall.
      </p>
      <p>
        That cool blue base reads more strongly in north light, so it&apos;s happiest with warm or balanced
        light, or where you want the crispness on purpose. It pairs with cool whites and stone. It&apos;s a
        nearly identical match for Benjamin Moore Smoke Embers, and nearly identical to Behr Gull Gray.
      </p>
    </>
  ),
  "sherwin-williams/kilim-beige-6106": (
    <>
      <p>
        Kilim Beige is a warm, classic tan-beige at LRV 57, a soft earth tone with a gentle pink-tan
        warmth that defined the warm-neutral look before the greige era. It&apos;s making a comeback as warm
        tones return, working as a cozy whole-house color in traditional and transitional homes.
      </p>
      <p>
        Its warmth can edge slightly peachy in strong warm light, so keep companions warm and sample
        in place. It pairs with creamy whites and wood. Benjamin Moore Adobe Beige is its nearly
        identical cross-brand match, with Behr Lentil close behind.
      </p>
    </>
  ),
  "benjamin-moore/shaker-beige-hc-45": (
    <>
      <p>
        Shaker Beige is a warm, classic beige at LRV 54, a soft, slightly golden tan with a timeless,
        traditional quality. It&apos;s the kind of warm neutral that anchored countless living rooms before
        gray took over, and it&apos;s a reliable choice for homes that lean warm and classic.
      </p>
      <p>
        In strong warm light it can read more golden, so it&apos;s worth sampling against your trim and
        floors. It pairs with creamy whites and wood tones. Behr Brown Bread is a nearly identical
        cross-brand match, with Sherwin-Williams Sand Beach close behind.
      </p>
    </>
  ),
  "sherwin-williams/roycroft-copper-red-2839": (
    <>
      <p>
        Roycroft Copper Red is a deep, brick-toned red with an Arts &amp; Crafts heritage. At LRV 7 it&apos;s a
        rich, earthy red-brown rather than a bright red, which gives it a warm, grounded, almost leather
        quality. It&apos;s a sophisticated statement color for dining rooms, studies, and front doors.
      </p>
      <p>
        Its depth and brick undertone keep it from feeling loud, and it reads richest with some light. It
        pairs with warm whites, wood, and brass for a classic, collected look. Benjamin Moore Rustique is
        its closest cross-brand match.
      </p>
    </>
  ),
  "sherwin-williams/creamy-7012": (
    <>
      <p>
        Creamy is exactly what it sounds like, a soft, warm white at LRV 81 with a gentle cream tone
        that reads cozy and inviting rather than stark. It suits trim, cabinets, and whole rooms
        in homes that lean warm and traditional, the antidote to the cool, gallery-clean whites.
      </p>
      <p>
        Its warmth glows under lamplight but can look soft beside a bright white, so keep the whites
        consistent. It pairs naturally with wood, warm greiges, and brass. Benjamin Moore Collector&apos;s
        Item is a nearly identical cross-brand match, with Behr Ivory Palace close behind.
      </p>
    </>
  ),
  "sherwin-williams/origami-white-7636": (
    <>
      <p>
        Origami White is a soft, light off-white at LRV 76 with a barely-there greige warmth, clean
        enough to feel fresh, soft enough to avoid the chill of a true white. It&apos;s a flexible whole-house
        choice that works on walls and trim alike, especially in rooms with good light.
      </p>
      <p>
        Its faint warmth keeps it livable but can show slightly beside a stark white. It&apos;s a
        nearly identical match for Benjamin Moore Classic Gray, which makes it a familiar soft neutral by
        another name; Behr Weathered White is also
        nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/nuance-7049": (
    <>
      <p>
        Nuance is a soft, warm light greige-white at LRV 74, the subtle in-between for people who find a
        true white too plain and a greige too gray. It reads as a gentle, barely-there warm neutral that
        keeps a room feeling soft and open.
      </p>
      <p>
        Like any light warm neutral it can look faintly creamy next to a stark white, so keep
        companions warm. It&apos;s forgiving across most lighting. Benjamin Moore Classic Gray is
        its nearly identical cross-brand match, with Behr Mission White also nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/perfect-greige-6073": (
    <>
      <p>
        Perfect Greige is a mid-tone greige at LRV 42 with a distinct taupe base, deeper and a touch
        more purple-brown than the lighter greiges, which gives a room real warmth and grounding. It&apos;s
        the choice when you want a greige with genuine presence rather than a pale wash.
      </p>
      <p>
        That taupe-violet base can surface in cool light, so sample it against your trim. It anchors a
        room well against white trim and pairs with warm wood. Benjamin Moore Evening Gown is its
        nearly identical match, with Behr Perfect Taupe close behind.
      </p>
    </>
  ),
  "sherwin-williams/colonnade-gray-7641": (
    <>
      <p>
        Colonnade Gray is a warm, mid-light greige at LRV 53, a balanced gray-beige with a soft, neutral
        warmth that makes it a reliable whole-house color. It sits comfortably between the lighter
        greiges and the deeper ones, giving a room gentle definition without going dark.
      </p>
      <p>
        It&apos;s forgiving across lighting, though it can show a faint green base in cool light. It pairs
        with white trim and most wood tones. Behr Pavestone is a nearly identical cross-brand match, with
        Benjamin Moore Cumulus Cloud close behind.
      </p>
    </>
  ),
  "sherwin-williams/big-chill-7648": (
    <>
      <p>
        Big Chill is a light, cool gray at LRV 62, a clean true gray with a soft blue base and none of
        the greige warmth, ideal for a crisp, contemporary room. It&apos;s the choice when you want gray to
        read as a fresh, airy gray rather than a warm greige.
      </p>
      <p>
        Its cool base reads stronger in north light, so it&apos;s happiest with warm or balanced light. It
        pairs with cool whites and modern finishes. Behr Mexican Silver is a nearly identical cross-brand
        match, with Benjamin Moore Barren Plain close behind.
      </p>
    </>
  ),
  "sherwin-williams/inkwell-6992": (
    <>
      <p>
        Inkwell is a soft, deep near-black at LRV 4 with a subtle blue-gray base that keeps it from
        reading as a flat true black. It&apos;s the dramatic choice for doors, trim, cabinetry, and accent
        walls when you want depth with a hint of cool character rather than a stark black.
      </p>
      <p>
        Like any near-black it reads essentially black in shadow and shows its blue depth in good light.
        It pairs crisply with cool whites or warms up with brass and wood. Benjamin Moore After Midnight is
        its closest cross-brand match and nearly identical; the closest Behr is Obsidian Stone, very similar.
      </p>
    </>
  ),
  "sherwin-williams/caviar-6990": (
    <>
      <p>
        Caviar is a true, deep black at LRV 3, a clean, neutral black without an obvious blue or brown
        cast, which makes it the choice for sharp, graphic trim, doors, and cabinetry. Where Inkwell
        leans cool, Caviar is about as dark and pure as Sherwin-Williams&apos; line goes.
      </p>
      <p>
        On trim against light walls it reads crisp; on a whole surface it&apos;s a soft, deep black rather
        than a void. It pairs with anything. Its nearly identical cross-brand match is Benjamin Moore Black.
      </p>
    </>
  ),
  "sherwin-williams/indigo-batik-7602": (
    <>
      <p>
        Indigo Batik is a deep, denim-toned blue at LRV 8, a rich indigo with a slightly grayed,
        washed-denim quality that feels more relaxed than a formal navy. It&apos;s a strong choice for
        cabinetry, islands, and accent walls where you want depth with a softer, lived-in character.
      </p>
      <p>
        As a deep blue it needs light to keep from going near-black, and it looks great with warm whites,
        wood, and brass. Benjamin Moore Hudson Bay is its nearly identical cross-brand match.
      </p>
    </>
  ),
  "sherwin-williams/retreat-6207": (
    <>
      <p>
        Retreat is a deep, muted green-gray at LRV 21, a grayed forest green with real depth that
        suits moody cabinetry, libraries, and accent walls. It&apos;s in the deep-green family
        with Pewter Green but reads a touch cooler and grayer.
      </p>
      <p>
        At this depth it needs light to read clearly as green rather than near-charcoal, and it pairs
        beautifully with brass, warm wood, and creamy whites. Behr Cedar Forest is its closest
        cross-brand match.
      </p>
    </>
  ),
  "sherwin-williams/softened-green-6177": (
    <>
      <p>
        Softened Green is a gentle, mid-tone sage at LRV 49, a calm, grayed green that reads as a restful
        near-neutral rather than a vivid color. It&apos;s a close cousin of Benjamin Moore October
        Mist, making it the SW pick for that soft, dusty-sage look.
      </p>
      <p>
        Its muted quality means it plays well with creamy whites and warm wood, shifting a little greener
        or grayer with the light. Benjamin Moore Tree Moss is its nearly identical cross-brand match.
      </p>
    </>
  ),
  "sherwin-williams/black-fox-7020": (
    <>
      <p>
        Black Fox is a warm, deep charcoal-brown at LRV 7, a near-black with a distinct brown warmth
        that sits between a true charcoal and Urbane Bronze. It&apos;s a sophisticated choice for exteriors,
        cabinetry, and accent walls where you want depth with an earthy, warm character.
      </p>
      <p>
        In good light its warm brown-charcoal shows; in shadow it deepens toward black. It pairs
        with warm whites, wood, and brass. Its closest Benjamin Moore match is Midsummer Night, with
        Behr Espresso Beans also nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/peppercorn-7674": (
    <>
      <p>
        Peppercorn is a deep, true charcoal-gray at LRV 10, a clean, slightly soft dark gray that reads
        as a sophisticated dark charcoal without a strong blue or brown cast. It&apos;s a versatile choice for
        trim, doors, cabinetry, and exterior accents when you want charcoal rather than full black.
      </p>
      <p>
        It holds its neutral character well across lighting, deepening toward black in shadow. It pairs
        with crisp whites for contrast or warm metals for softness. It&apos;s a nearly identical match for Benjamin
        Moore Gray, with Behr Maximum Gray also nearly identical.
      </p>
    </>
  ),
  "benjamin-moore/boothbay-gray-hc-165": (
    <>
      <p>
        Boothbay Gray is a mid-tone blue-gray at LRV 43, a soft, coastal gray with a clear blue cast
        that gives a room a calm, nautical character. It has enough depth to register as a color while
        still behaving like a serene neutral, and suits exteriors, shutters, and quiet interiors.
      </p>
      <p>
        Its blue base reads stronger in cool light, so it&apos;s strongest with warm or balanced
        light, or where you want the coastal feel deliberately. It pairs with crisp whites and
        natural materials. Its closest Sherwin-Williams match is Mineral Deposit, which rates nearly
        identical.
      </p>
    </>
  ),
  "sherwin-williams/smoky-blue-7604": (
    <>
      <p>
        Smoky Blue is a rich, smoldering slate-blue at LRV 15, deep and a little dusky, with enough gray
        to feel sophisticated rather than bright. It&apos;s a strong mid-dark blue for cabinetry, a front
        door, or an accent wall when you want moody color without going all the way to navy.
      </p>
      <p>
        As a deeper blue it reads its richest with good light and deepens toward charcoal-blue in
        shadow. It pairs beautifully with warm whites, brass, and natural wood. Its closest Behr
        match is NYPD and its closest Benjamin Moore match is Blue Spruce, both very similar.
      </p>
    </>
  ),
  "sherwin-williams/moody-blue-6221": (
    <>
      <p>
        Moody Blue lives up to the name, a deep, dusky mid-tone blue at LRV 27 with a slightly grayed,
        teal-leaning character. It&apos;s lighter than a navy but darker than a soft powder blue, which makes
        it a flexible statement color for a bedroom, a study, or cabinetry.
      </p>
      <p>
        It shifts a touch greener or grayer with the light, so sample in place. It pairs with crisp
        and warm whites, wood, and brass. Its closest Behr match is Dragonfly and its closest
        Benjamin Moore match is Aegean Teal, both very similar.
      </p>
    </>
  ),
  "sherwin-williams/stardew-9138": (
    <>
      <p>
        Stardew is a soft, light blue-gray at LRV 43, a gentle, grayed blue that behaves more like a
        cool neutral than a color. It brings a quiet, airy calm to bedrooms and bathrooms and reads as a
        sophisticated gray with just a whisper of blue.
      </p>
      <p>
        Its cool base reads slightly bluer in north light. It pairs with crisp whites and pale wood
        for a serene, modern feel. Its closest Behr match is Porch Ceiling and its closest Benjamin
        Moore match is Beneath the Clouds, both nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/underseas-6214": (
    <>
      <p>
        Underseas is a deep, complex blue-green at LRV 25, a grayed teal with real depth that reads
        between blue and green depending on the light. It&apos;s a sophisticated choice for cabinetry, a
        powder room, or an accent wall where you want immersive, watery color.
      </p>
      <p>
        At this depth it needs light to show its blue-green character rather than going
        near-charcoal. It pairs beautifully with brass, warm wood, and creamy whites. Its closest
        Benjamin Moore match is Garden Oasis, which rates very similar.
      </p>
    </>
  ),
  "sherwin-williams/acacia-haze-9132": (
    <>
      <p>
        Acacia Haze is a muted, mid-tone green-gray at LRV 32, a soft, dusty sage with enough gray to
        feel grounded and enough depth to register as a color. It&apos;s in the same restful sage family as
        Evergreen Fog but lighter and grayer, a calm choice for bedrooms, studies, and cabinetry.
      </p>
      <p>
        Its grayed quality keeps it earthy rather than vivid, shifting a little greener or grayer
        with the light. It pairs with creamy whites and warm wood. Its closest Benjamin Moore match
        is Heather Gray, which rates very similar.
      </p>
    </>
  ),
  "sherwin-williams/garden-gate-6167": (
    <>
      <p>
        Garden Gate is a deep, earthy forest green at LRV 10, a rich, slightly olive green with real
        depth that anchors a room with drama. It&apos;s the choice for moody cabinetry, a library, or an
        exterior, in the deep-green family with Pewter Green but warmer and more olive.
      </p>
      <p>
        At this depth it reads clearly as green only with light, deepening toward near-black in
        shadow. It pairs beautifully with brass, warm wood, and creamy whites. Its closest Benjamin
        Moore match is Aegean Olive, which rates nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/mega-greige-7031": (
    <>
      <p>
        Mega Greige is a deeper, mid-tone greige at LRV 37, a warm gray-beige with genuine presence,
        darker than the light greiges. It&apos;s the choice when you want a greige that grounds a
        room and gives it definition rather than a pale, recede-into-the-background neutral.
      </p>
      <p>
        At this depth it darkens noticeably in low light, so sample in place. It anchors a room
        against white trim and pairs with warm wood. Behr Smoked Tan and Benjamin Moore Quicksand
        are both nearly identical cross-brand matches.
      </p>
    </>
  ),
  "sherwin-williams/natural-tan-7567": (
    <>
      <p>
        Natural Tan is a soft, light tan-beige at LRV 65, a warm, easygoing neutral with a gentle
        earthiness that reads cozy without going yellow. It&apos;s a flexible whole-house color for homes
        that lean warm, sitting a touch more tan than the gray-greiges.
      </p>
      <p>
        Its warmth makes it forgiving in cooler rooms, though it can edge slightly gold in strong warm
        light. It pairs with creamy whites and wood. Benjamin Moore Cedar Key is its nearly identical match,
        with Behr Roman Plaster close behind.
      </p>
    </>
  ),
  "sherwin-williams/tony-taupe-7038": (
    <>
      <p>
        Tony Taupe is a warm, mid-tone taupe-greige at LRV 37, a deeper, browner neutral with a soft,
        sophisticated warmth. It&apos;s the choice when you want a greige with real depth and a taupe lean
        rather than a pale, cool one, grounding a room with cozy warmth.
      </p>
      <p>
        At this depth it can go quite dark in low light, so check it in your space. It pairs with creamy
        whites, wood, and warm metals. Behr Stepping Stones is a nearly identical match, with Benjamin Moore
        Cotswold close behind.
      </p>
    </>
  ),
  "sherwin-williams/north-star-6246": (
    <>
      <p>
        North Star is a light, cool blue-gray at LRV 62, a soft gray with a clear blue whisper that
        keeps a room feeling fresh and serene. It&apos;s a gentle, airy choice for bedrooms and bathrooms
        where you want a hint of blue without committing to a real blue.
      </p>
      <p>
        Its cool base reads slightly bluer in north light. It pairs with crisp whites and pale wood for a
        calm, modern feel. Benjamin Moore Early Frost is its nearly identical match, with Behr Absolute Zero
        close behind.
      </p>
    </>
  ),
  "sherwin-williams/latte-6108": (
    <>
      <p>
        Latte is a warm, mid-tone tan at LRV 38, a soft mocha-beige with genuine warmth and depth, like
        its namesake. It&apos;s the choice for a cozy, grounded neutral that brings real warmth to a room,
        deeper than the light tans and greiges.
      </p>
      <p>
        At this depth it reads richer in warm light and can go quite dark in low light, so sample in
        place. It pairs with creamy whites, wood, and brass. Behr Craft Brown is a nearly identical
        cross-brand match.
      </p>
    </>
  ),
  "benjamin-moore/healing-aloe-1562": (
    <>
      <p>
        Healing Aloe is a pale, soft green at LRV 68, a gentle, barely-there sage-gray that reads almost
        like a tinted neutral. Its restful, healing quality (the name fits) made it a favorite for
        bedrooms, bathrooms, and nurseries where you want the calm of green without much color.
      </p>
      <p>
        Its softness means it shifts subtly between green and gray with the light, reading nearly neutral
        in some rooms. It pairs with crisp whites and warm wood. Its nearly identical Sherwin-Williams match
        is Kingston.
      </p>
    </>
  ),
  "benjamin-moore/wedgewood-gray-hc-146": (
    <>
      <p>
        Wedgewood Gray is a soft, historic blue-gray at LRV 50, a gentle mid-tone with a clear blue cast
        that has a timeless, slightly coastal character. It has enough color to feel intentional while
        still behaving like a calm, livable neutral, and suits bedrooms, bathrooms, and trim accents.
      </p>
      <p>
        Its blue base reads stronger in cool light, so it&apos;s strongest with warm or balanced
        light. It pairs with crisp whites and natural materials. Behr Greenwich Village is a nearly
        identical match, with Sherwin-Williams Rain close behind.
      </p>
    </>
  ),
  "sherwin-williams/incredible-white-7028": (
    <>
      <p>
        Incredible White is a soft, warm white-greige at LRV 74, light enough to read as a white in
        bright rooms, warm enough to show a gentle greige in softer light. It&apos;s a flexible whole-house
        color for people who want a barely-there warm neutral on walls and a soft white on trim.
      </p>
      <p>
        Its faint greige warmth keeps it from feeling stark but can look soft beside a true white. It&apos;s
        most flattering in natural light. Behr Poetic Light is its nearly identical cross-brand match, with
        Benjamin Moore White Winged Dove close behind.
      </p>
    </>
  ),
  "sherwin-williams/spare-white-6203": (
    <>
      <p>
        Spare White is a soft, light off-white at LRV 77 with a subtle warmth, clean and gentle, the
        kind of white that frames a room without drawing attention. It works on walls and trim alike and
        suits homes that want a soft, livable white over a crisp, cool one.
      </p>
      <p>
        Its gentle warmth keeps it easy to live with, though it can read faintly soft next to a bright
        white. Benjamin Moore Silver Satin is its nearly identical cross-brand match, with Behr Maritime White
        also nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/functional-gray-7024": (
    <>
      <p>
        Functional Gray is a mid-tone greige at LRV 37 with a soft violet-taupe base, a deeper, moodier
        neutral than the light greiges, with real warmth and presence. It&apos;s the choice when you want a
        greige that grounds a room and reads as an intentional color rather than a pale backdrop.
      </p>
      <p>
        That violet-taupe base can surface in cool light, so sample against your trim. At this depth
        it darkens in low light. It pairs with white trim and warm wood. Its closest Behr match is
        Quail Ridge, which rates nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/versatile-gray-6072": (
    <>
      <p>
        Versatile Gray is a warm, mid-tone greige-taupe at LRV 48, a balanced gray-brown that lives up to
        its name, working across a wide range of rooms and lighting. It has enough warmth to feel cozy
        and enough depth to give a room definition.
      </p>
      <p>
        Like most warm greiges it can show a faint green or taupe base in cool light, so sample in place.
        It pairs with white trim and most wood tones. Behr Smokestack is a nearly identical match, with
        Benjamin Moore Hazelwood close behind.
      </p>
    </>
  ),
  "sherwin-williams/argos-7065": (
    <>
      <p>
        Argos is a clean, cool mid-gray at LRV 51, a true gray with a soft, balanced character that
        avoids both the warmth of a greige and the chill of a steely blue-gray. It&apos;s the choice for a
        no-nonsense, modern gray that gives a room gentle definition.
      </p>
      <p>
        It holds its neutral character fairly well across lighting, leaning slightly cool in north light.
        It pairs with white trim and both warm and cool accents. Behr Gull Gray is a nearly identical
        cross-brand match, with Benjamin Moore Coventry Gray close behind.
      </p>
    </>
  ),
  "sherwin-williams/web-gray-7075": (
    <>
      <p>
        Web Gray is a deep, cool charcoal-gray at LRV 13 with a subtle blue-green base, a mid-dark gray
        with real depth that reads sophisticated rather than flat. It&apos;s a strong choice for exteriors,
        cabinetry, and accent walls when you want charcoal with a hint of cool character.
      </p>
      <p>
        At this depth it darkens toward near-black in low light and shows its cool base in good light. It
        pairs with crisp whites and black hardware. Benjamin Moore Stormy Sky is its closest cross-brand
        match.
      </p>
    </>
  ),
  "sherwin-williams/krypton-6247": (
    <>
      <p>
        Krypton is a light, cool blue-gray at LRV 52, a soft gray with a clear blue base that gives a
        room a calm, slightly architectural feel. It&apos;s the choice for a cool gray with a touch of blue,
        a step toward color without committing to a real blue.
      </p>
      <p>
        Its blue base reads stronger in north light, so it&apos;s happiest with warm or balanced light. It
        pairs with cool whites and modern finishes. Behr Distant Star is its nearly identical cross-brand
        match.
      </p>
    </>
  ),
  "sherwin-williams/jasper-6216": (
    <>
      <p>
        Jasper is a very deep, earthy forest green at LRV 4, a near-black green with rich, dramatic depth
        that anchors a room. It&apos;s the choice for the moodiest green cabinetry, a library, or an
        exterior, deeper and darker than Pewter Green or Garden Gate.
      </p>
      <p>
        At this depth it reads as green only with good light, going essentially black in shadow. It pairs
        strikingly with brass, warm wood, and creamy whites. Dutch Boy Rugged Green is its closest
        cross-brand match, with Benjamin Moore Waller Green very similar.
      </p>
    </>
  ),
  "sherwin-williams/honest-blue-6520": (
    <>
      <p>
        Honest Blue is a soft, mid-tone blue at LRV 55, a gentle, slightly grayed blue that&apos;s clearly a
        blue without being bright or saturated. It brings a calm, classic color to bedrooms, bathrooms,
        and studies while staying easy to live with.
      </p>
      <p>
        It reads a touch cooler in north light and softer under warm bulbs. It pairs with crisp whites and
        natural wood. Behr English Hollyhock is its nearly identical cross-brand match, with Benjamin Moore
        Sea View close behind.
      </p>
    </>
  ),
  "benjamin-moore/mascarpone-af-20": (
    <>
      <p>
        Mascarpone is a soft, creamy white at LRV 89, bright and clean, but with a gentle warmth that
        keeps it from the chill of a stark white. It&apos;s a bright white you can live with, working on walls,
        trim, and cabinets without reading cold or clinical.
      </p>
      <p>
        Its subtle warmth means it can look faintly creamy beside a true cool white, so keep the
        whites consistent. It&apos;s a versatile all-rounder for bright rooms. Behr Mirage White is
        its nearly identical cross-brand match.
      </p>
    </>
  ),
  "benjamin-moore/grant-beige-hc-83": (
    <>
      <p>
        Grant Beige is a warm, classic greige-beige at LRV 56, a soft, balanced neutral that helped
        bridge the beige and greige eras. It has enough gray to feel current and enough warmth to feel
        inviting, a reliable whole-house color for warm and transitional homes.
      </p>
      <p>
        It can show a faint green or pink base depending on the light, so sample in place. It pairs with
        warm and cool whites alike and most wood tones. Behr Yuma Sand is a nearly identical match, and
        Sherwin-Williams Cargo Pants is
        nearly identical too.
      </p>
    </>
  ),
  "benjamin-moore/nimbus-1465": (
    <>
      <p>
        Nimbus is a soft, light gray at LRV 59, a gentle, balanced gray with a faint warm-green
        steadiness that keeps it from reading cold. It&apos;s an easygoing, livable gray for whole rooms, the
        kind that stays quietly in the background.
      </p>
      <p>
        It holds its neutral character well across lighting, leaning only slightly cool. It pairs with
        white trim and both warm and cool accents. Its nearly identical Sherwin-Williams match is On the
        Rocks, with Behr Dolphin Fin close behind.
      </p>
    </>
  ),
  "benjamin-moore/cushing-green-hc-125": (
    <>
      <p>
        Cushing Green is a deep, historic green at LRV 18, a rich, slightly grayed forest green with a
        timeless, colonial character. It has real depth for moody cabinetry, a study, or an exterior,
        reading as a sophisticated dark green rather than a bright or olive one.
      </p>
      <p>
        At this depth it needs light to show its green character clearly, deepening toward near-black in
        shadow. It pairs beautifully with creamy whites, brass, and wood. Dutch Boy Homegrown Sage and PPG
        English Ivy are its closest cross-brand matches, both nearly identical.
      </p>
    </>
  ),
  "benjamin-moore/buxton-blue-hc-149": (
    <>
      <p>
        Buxton Blue is a soft, historic blue with a green whisper at LRV 45, a gentle, slightly grayed
        blue-green with a vintage, coastal character. It has enough color to feel intentional while
        staying calm and livable, and suits bedrooms, bathrooms, and exteriors.
      </p>
      <p>
        It swings a touch between blue and green with the light, so sample in place. It pairs with crisp
        whites and natural materials for a classic, collected look. Behr Harmonious is its nearly identical
        cross-brand match.
      </p>
    </>
  ),
  "sherwin-williams/dovetail-7018": (
    <>
      <p>
        Dovetail is a deep, sophisticated greige-gray at LRV 26, a warm-leaning mid-dark neutral that
        became a favorite for exteriors, islands, and accent walls. It&apos;s in the same color family as the light
        greiges but with real depth, giving a room contrast and a grounded, modern weight.
      </p>
      <p>
        At this depth it reads darker in low light, so sample in place. It pairs beautifully with crisp
        white trim and black hardware, and works as an exterior body color. Benjamin Moore Castle Gate is
        its nearly identical cross-brand match.
      </p>
    </>
  ),
  "sherwin-williams/gray-matters-7066": (
    <>
      <p>
        Gray Matters is a balanced mid-tone gray at LRV 39, a true gray with a soft, even character that
        avoids leaning too warm or too cool. It gives a room real definition and a modern, grounded feel
        without the warmth of a greige or the chill of a blue-gray.
      </p>
      <p>
        At this depth it darkens in low light, so check it in your own space. It pairs with white trim and
        both warm and cool accents. Benjamin Moore Platinum Gray is its nearly identical cross-brand match.
      </p>
    </>
  ),
  "sherwin-williams/online-7072": (
    <>
      <p>
        Online is a clean, true mid-gray at LRV 46, a balanced, no-nonsense gray with a soft warm-green
        steadiness that keeps it from reading cold. It&apos;s a versatile choice for a modern gray that gives
        a room gentle definition and pairs easily with most finishes.
      </p>
      <p>
        It holds its neutral character fairly well across lighting. It pairs with white trim and
        warm or cool accents. Benjamin Moore Marina Gray is its nearly identical cross-brand match,
        with Behr Meteor Shower also nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/sands-of-time-6101": (
    <>
      <p>
        Sands of Time is a warm, mid-tone tan-greige at LRV 39, a soft, earthy neutral with a gentle
        depth that reads cozy and grounded. It&apos;s the choice for a warm whole-house color with a touch
        more presence than a pale tan, suited to homes that lean warm and traditional.
      </p>
      <p>
        At this depth it can go a touch deeper in low light and warmer in warm light, so sample in
        place. It pairs with creamy whites and wood. Behr Merino and Benjamin Moore Broken Arrow are
        its closest cross-brand matches.
      </p>
    </>
  ),
  "sherwin-williams/macadamia-6142": (
    <>
      <p>
        Macadamia is a soft, warm mid-tan at LRV 49, a creamy, nutty beige with a gentle warmth that
        reads inviting without going yellow. It&apos;s a comfortable whole-house neutral for warm and
        transitional homes, a tan with enough depth to feel like a color.
      </p>
      <p>
        Its warmth can edge slightly gold in strong warm light, so keep companions warm. It pairs
        with creamy whites and wood. Benjamin Moore Warm Sand is its nearly identical match, with
        Behr Elemental Tan close behind.
      </p>
    </>
  ),
  "sherwin-williams/sealskin-7675": (
    <>
      <p>
        Sealskin is a deep, rich brown-black at LRV 6, a dark, sophisticated chocolate-charcoal with a
        warm undertone that reads expensive rather than heavy. It&apos;s a dramatic choice for cabinetry, an
        accent wall, or an exterior where you want depth with an earthy, warm character.
      </p>
      <p>
        At this depth it reads nearly black in shadow and shows its warm brown in good light. It
        pairs beautifully with warm whites, brass, and natural wood. Its closest Behr match is
        Espresso Beans, which rates nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/anonymous-7046": (
    <>
      <p>
        Anonymous is a deep, warm greige-brown at LRV 20, a grounded, mid-dark neutral with a soft taupe
        depth. It&apos;s the choice when you want a greige with real weight and warmth for an accent wall,
        cabinetry, or an exterior, rather than a light, recede-into-the-wall neutral.
      </p>
      <p>
        At this depth it darkens in low light and shows its taupe warmth in good light. It pairs
        with creamy whites, wood, and warm metals. Its closest Benjamin Moore match is River Silt,
        which rates nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/magnetic-gray-7058": (
    <>
      <p>
        Magnetic Gray is a mid-tone gray at LRV 46 with a soft warm-green base, a balanced gray that
        gives a room definition while staying easy to live with. It&apos;s a versatile choice for a gray with
        a hint of warmth, for both interiors and exteriors.
      </p>
      <p>
        It holds a fairly steady character across lighting, leaning a touch warm or green in some
        light. It pairs with white trim and warm or cool accents. Its closest Behr match is Heirloom
        Silver and its closest Benjamin Moore match is Sea Haze, both nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/rest-assured-9061": (
    <>
      <p>
        Rest Assured is a soft, mid-tone blue-gray at LRV 48, a gentle, grayed blue that brings a calm,
        restful color to a room without going bold. It&apos;s a flexible choice for bedrooms and bathrooms
        where you want a soothing blue that still reads as a sophisticated near-neutral.
      </p>
      <p>
        Its blue base reads a touch stronger in cool light. It pairs with crisp whites and natural
        wood for a serene feel. Its closest Behr match is Sydney Harbour and its closest Benjamin
        Moore match is Marlboro Blue, both nearly identical.
      </p>
    </>
  ),
  "sherwin-williams/slow-green-6456": (
    <>
      <p>
        Slow Green is a soft, light blue-green at LRV 64, a gentle aqua-sage that reads cool and calm,
        shifting between green and blue with the light. It&apos;s a restful choice for bathrooms, bedrooms,
        and kitchens where you want a watery, spa-like color that stays light and airy.
      </p>
      <p>
        Like all soft blue-greens it&apos;s hard to predict from the chip, so sample where it&apos;s going. It
        pairs with crisp whites and natural wood. Benjamin Moore Turquoise Mist is its nearly identical
        cross-brand match, with Behr Frosted Jade close behind.
      </p>
    </>
  ),
  "benjamin-moore/pashmina-af-100": (
    <>
      <p>
        Pashmina is a warm, mid-tone taupe-greige at LRV 44, a soft, sophisticated neutral with a gentle
        gray-brown depth that reads cozy and refined. It&apos;s the choice for a greige with real warmth and
        body, grounding a room without going dark or cold.
      </p>
      <p>
        At this depth it can show its taupe warmth in good light and deepen in low light, so sample in
        place. It pairs with creamy whites and wood. Its nearly identical Sherwin-Williams match is
        Outrigger.
      </p>
    </>
  ),
  "benjamin-moore/bennington-gray-hc-82": (
    <>
      <p>
        Bennington Gray is a warm, mid-tone tan-greige at LRV 47, a soft, historic neutral with a gentle
        golden-beige warmth that bridges the beige and greige looks. It&apos;s a classic whole-house color for
        traditional and transitional homes, warm and easy to live with.
      </p>
      <p>
        It can edge a touch gold in strong warm light, so sample against your trim and floors. It pairs
        with creamy whites and wood. Its closest Sherwin-Williams match is Woolen Mittens, with Behr
        Windsor Tan close.
      </p>
    </>
  ),
  "benjamin-moore/beach-glass-1564": (
    <>
      <p>
        Beach Glass is a soft, light sea-glass color at LRV 50, a gentle blue-green-gray that reads more
        green, blue, or gray depending on the light, exactly like its namesake. It&apos;s a perennial favorite
        for bathrooms and bedrooms for that calm, coastal quality.
      </p>
      <p>
        Its chameleon nature means a sample is essential: it can look quite different across rooms
        and bulbs. It pairs with crisp whites and natural wood. Behr Rocky Mountain Sky is its
        nearly identical cross-brand match.
      </p>
    </>
  ),
  "benjamin-moore/yarmouth-blue-hc-150": (
    <>
      <p>
        Yarmouth Blue is a soft, historic powder blue at LRV 56, a gentle, slightly grayed light blue
        with a timeless, coastal charm. It&apos;s clearly a blue but soft enough to behave like a serene
        near-neutral, and suits bedrooms, bathrooms, and traditional exteriors.
      </p>
      <p>
        Its soft blue reads a touch cooler in north light and gentler under warm bulbs. It pairs with
        crisp whites and natural materials. Behr Dayflower is its nearly identical cross-brand match, with
        Sherwin-Williams Sleepy Blue very similar.
      </p>
    </>
  ),
  "sherwin-williams/comfort-gray-6205": (
    <>
      <p>
        Comfort Gray (since renamed Quietude) is a soft, spa-like green-gray at LRV 54, a gentle, grayed
        sage-blue that reads more green or more gray depending on the light. It&apos;s a close relative of Sea
        Salt, a touch grayer and more muted, and suits calm bedrooms and bathrooms.
      </p>
      <p>
        Like all of this family it shifts with the light, so a sample is essential. It pairs with crisp
        whites and natural wood and fights cool grays. Behr Rhino is its nearly identical cross-brand match,
        with Benjamin Moore Picnic Basket close behind.
      </p>
    </>
  ),
  "sherwin-williams/earl-grey-7660": (
    <>
      <p>
        Earl Grey is a deeper, cool mid-gray at LRV 32 with a soft blue base, a mid-tone gray with real
        depth and a slightly moody, sophisticated character. It&apos;s the choice for a cool gray with genuine
        presence on an accent wall, cabinetry, or an exterior.
      </p>
      <p>
        At this depth it reads darker and bluer in low light, so sample in place. It pairs with
        crisp white trim and cool-toned finishes. Its closest Benjamin Moore match is Rainstorm,
        nearly identical, and its closest Behr match is Shark Fin, very similar.
      </p>
    </>
  ),
  "sherwin-williams/gray-screen-7071": (
    <>
      <p>
        Gray Screen is a light, cool gray at LRV 59, a soft true gray with a gentle blue base that keeps
        a room feeling fresh and modern. It&apos;s a clean, low-commitment gray for people who want gray to
        read as gray, not greige, without going dark.
      </p>
      <p>
        Its cool base reads slightly bluer in north light, so it&apos;s happiest with warm or
        balanced light. It pairs with cool whites and modern finishes. Behr Zero Gravity and
        Benjamin Moore Pelican Gray are both nearly identical cross-brand matches.
      </p>
    </>
  ),
  "sherwin-williams/rookwood-dark-green-2816": (
    <>
      <p>
        Rookwood Dark Green is a deep, classic forest green at LRV 10, a rich, slightly grayed green with
        an Arts &amp; Crafts heritage and real historic depth. It&apos;s a sophisticated choice for moody
        cabinetry, a library, or a traditional exterior, reading as a deep, timeless green.
      </p>
      <p>
        At this depth it needs light to read clearly as green rather than near-black. It pairs
        beautifully with creamy whites, brass, and warm wood. Behr Windsor Moss is its closest
        cross-brand match, with Benjamin Moore Vintage Vogue close behind.
      </p>
    </>
  ),
  "sherwin-williams/toque-white-7003": (
    <>
      <p>
        Toque White is a soft, warm off-white at LRV 76 with a faint greige cast, light enough to read
        as a white in bright rooms, soft enough to avoid the chill of a true white. It&apos;s a flexible
        whole-house color that suits walls and trim alike in warm-leaning homes.
      </p>
      <p>
        Its gentle warmth keeps it livable but can look soft beside a stark white. It&apos;s a nearly identical
        match for Behr Weathered White, and close to Benjamin Moore Classic Gray, making it a familiar
        soft neutral by another name.
      </p>
    </>
  ),
  "benjamin-moore/cotton-balls-2145-70": (
    <>
      <p>
        Cotton Balls is a soft, clean white at LRV 89, bright and fresh, with just enough warmth to keep
        it from feeling stark or icy. It&apos;s a versatile bright white for walls, trim, and ceilings,
        reading crisp without the cool edge of a true blue-white.
      </p>
      <p>
        Its subtle warmth means it can look faintly soft beside a stark cool white, so keep the whites
        consistent. It&apos;s lovely in bright, airy rooms. Behr Moon Rise is its nearly identical cross-brand
        match.
      </p>
    </>
  ),
  "benjamin-moore/steam-af-15": (
    <>
      <p>
        Steam is a soft, airy white at LRV 84 with the faintest warm-gray whisper, a gentle, misty white
        that reads clean and calm rather than stark. It&apos;s a flexible choice for walls and trim in rooms
        that want a soft, restful white over a crisp, bright one.
      </p>
      <p>
        Its softness keeps it easy to live with, though it can look gentle beside a true bright
        white. It pairs with warm and cool neutrals alike. Behr Snowy Egret is its nearly identical
        cross-brand match, with Sherwin-Williams Cold Foam close behind.
      </p>
    </>
  ),
  "benjamin-moore/stratton-blue-hc-142": (
    <>
      <p>
        Stratton Blue is a mid-tone historic blue-green at LRV 38, a soft, slightly grayed teal with a
        vintage, refined character. It has enough depth to make a statement on cabinetry or a whole room
        while staying calm and collected rather than bold.
      </p>
      <p>
        It swings between blue and green with the light, so sample in place. It pairs beautifully
        with warm whites, brass, and natural wood for a classic look. Its closest Sherwin-Williams
        match is Marine and its closest Behr match is Green Meets Blue, both nearly identical.
      </p>
    </>
  ),
  "benjamin-moore/swiss-coffee-oc-45": (
    <>
      <p>
        Swiss Coffee (OC-45) is hex #EEECE1 with an estimated LRV of 81.9, and
        it sits in our white family. Its nearest Sherwin-Williams color is Cotton (SW 9581), a nearly
        identical digital match, and Sherwin-Williams Alabaster (SW 7008) is nearly identical too, which
        makes Swiss Coffee the Benjamin Moore route for Alabaster loyalists. PPG Bubble Mint (83YY
        85/056), Valspar Polar White (7003-16) and Behr Silver Leaf (W-F-720) are also nearly identical.
        Six of the 13 brands we track sell a color named Swiss Coffee, and they are not the same paint:
        Behr Swiss Coffee (12) is close to this one but lighter at LRV 84.0, and Dunn-Edwards Swiss
        Coffee (DEW341) sits far higher at LRV 91.1. Order by code (OC-45), not by name. Compare
        physical samples before substituting any match.
      </p>
      <p>Side by side: <Link href="/blog/white-dove-vs-swiss-coffee" className="text-primary underline">White Dove vs Swiss Coffee</Link>.</p>
    </>
  ),
  "sherwin-williams/natural-linen-9109": (
    <>
      <p>
        Natural Linen (SW 9109) is hex #DFD3C3 with an estimated LRV of 66.2.
        Our database files it in the orange family because of its hue, and our beige guide groups it
        with the neutral-undertone beiges that avoid swinging yellow or pink. Behr Parisian Taupe
        (PWN-42) and PPG Wheat Sheaf (14-21) share one hex value and are nearly identical digital
        matches. Benjamin Moore Dusty Road (1017), Valspar Gentle Shadows (8005-5A), Dunn-Edwards
        Sandcastle (DEC740) and Farrow &amp; Ball Stirabout (300) are nearly identical as well. Benjamin
        Moore sells a different color with the same name, Natural Linen (966, hex #D8CEB8, LRV 59.8), so
        check the code when you order. At LRV 66.2 this Sherwin-Williams shade is 8.3 points lighter
        than Accessible Beige (SW 7036). Compare physical samples before substituting.
      </p>
    </>
  ),
};

export function getColorEditorial(brandSlug: string, colorSlug: string): ReactNode | null {
  return COLOR_EDITORIAL[`${brandSlug}/${colorSlug}`] ?? null;
}
