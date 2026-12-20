# Monetization & Analytics

## Google Analytics

Google Analytics 4 is installed via gtag.js in the root layout (`src/app/layout.tsx`).

- **Measurement ID**: `G-056NR93JLK`
- **Script**: Loaded via `<script>` tag in `<head>`
- **Scope**: All pages (site-wide)

## Display Ads

### Status (October 2026)

- **Google AdSense is live (approved 2026-12-05).** Publisher `ca-pub-6269963973031881`. `AdSenseScript` (`src/components/adsense-script.tsx`) renders once from the root layout and loads the AdSense script on every public page of www.paintcolorhq.com, after the load event and an idle moment, when consent allows ads (`adsAllowed` in `src/lib/consent.ts`). It never loads on previews, `/embed/match` or `/admin` (`adSensePageAllowed` in `src/lib/adsense.ts`). In-page units are manual: `<AdUnit>` (`src/components/ad-unit.tsx`), slot ids in `AD_SLOTS` (`src/lib/adsense.ts`). **Auto ads stay OFF in the AdSense dashboard.** On 2026-12-05 they were on by default and served an anchor, a vignette and an auto-placed unit within minutes of the loader going live.

  **Placement rules (loosened 2026-12-05, replacing the March plan's "no ads above the fold, 3 at most, no sticky units"):**
  1. One unit may sit right under a page's main answer or result, so it shows within a short scroll. Never inside a tool.
  2. Long pages (color, brand, guides) may carry 3 to 4 in-page units, spaced between sections. Never two units back to back: a placement that could end up next to another, because the section between them is conditional, renders only when that section does.
  3. Every unit keeps a fixed-height box (280 px display, 150 px fluid). High units (`RESERVED_SLOTS`) reserve the box from the server render, so content under them never moves when the ad loads. **No in-page ad may grow past its box.** Every display unit renders at an exact size, using AdSense's "exact size per screen width" method (support.google.com/adsense/answer/9183363): width and height set inline on the `<ins>`, with `data-ad-format` and `data-full-width-responsive` removed. Phones (viewport 767 px or narrower) get 300x250, or 250x250 under 348 px. Tablets and desktops get the 336x280 large rectangle, the same height as the 280 px box, so box and ad match exactly. The two blog in-article slots are display units (blog unit 5675916669) at those sizes; the fluid "blog in-article" unit (4609412856) is retired because fluid ads cannot take an exact size. In-feed rows stay fluid: they measured 120 px on desktop and 135 to 150 px on a phone, inside their 150 px box. Why: in the 2026-12-05 checks, responsive display units served 375 px tall and up to 812 px (a full screen) on a 375 px phone and 280 or 305 px on a 1366 px desktop, and in-article units served 280 to 812 px. On the Agreeable Gray desktop page a unit grew 280 to 305 px while in view and pushed the FAQ down 25 px (CLS 0.013). Trade-off: a single exact size gives Google fewer ad sizes to compete for than a responsive unit, so revenue per ad may be somewhat lower; check it at the revenue read. All in `adPresentation` (`src/lib/adsense.ts`).
  4. One bottom anchor on phones and tablets (viewport 999 px or narrower), on content pages only: `/colors/` (color, family and hue pages), `/match/` pairs and listings, brand pages including their A to Z lists, blog posts and inspiration pages (`anchorAllowed`). The `/colors` and `/match` index pages get no anchor. The loader sets `data-overlays="collapsed-bottom"`, which turns on the regular anchor bar with Auto ads off and turns on nothing else. Plain `"bottom"` also allows Google's collapsible anchor, which opened at 338 px tall on an 812 px phone screen in the 2026-12-05 production check; the regular bar measured 87 px. Tools, compare, the homepage and utility pages get no anchor. The choice is made on the page the loader first runs on, so a visitor who lands on a color page and moves to a tool keeps the bar for that session.
  5. No vignettes, side rails, pop-ups or other interstitials. Turning Auto ads on would bring them, which is why it stays off.
  6. No ads on the homepage, the other index pages (`/brands`, `/blog`, `/inspiration`, `/tools`), `/discontinued` or utility pages. Three hub pages carry one low unit each (added 2026-12-05): the brand A to Z lists, the `/colors` index and the `/match` index. The 30-day read that led to it (Plausible, 2026-11-05 to 12-04): A to Z 680 pageviews, `/colors` 615, `/match` 580, homepage 794 of which 202 were the HostRoyale bot.
  7. In-page units lazy-load (since 2026-12-19): the `<ins>` mounts and `adsbygoogle` is pushed only when the reserved box comes within about one viewport of the screen (`AD_LAZY_ROOT_MARGIN`, IntersectionObserver in `AdUnit`). The box keeps its full height while it waits, so nothing shifts. The mobile anchor is unchanged. Why: the 2026-12-05..18 read had 30.5% Active View viewability site-wide and 12-20% on the deep units, and the two weakest deep placements (match table infeed 12%, color before Similar 17%) were removed the same day.

  8. Per-placement units (since 2026-12-20): the three highest-value placements report under their own AdSense units so each can be read separately. `colorAfterAnswer` is "paintcolorhq color after answer" (7970127266), `brandBeforeFaq` is "paintcolorhq brand before faq" (6657045593), `blogMidArticle` is "paintcolorhq blog mid article" (3751167308). Every other placement still shares its page-type unit in `AD_SLOTS`, so a per-unit read covers those three directly and the rest by page type. Earnings before 2026-12-20 for these three sit under the shared units (color after matches, brand after grid, blog).

  **Placements (2026-12-05, second pass):** color 3 (under the brand strip and lede, after alternatives, before FAQ; the before-Similar unit was removed 2026-12-19); brand 4 (after the alternatives table, the in-feed row in the grid, after the grid, before the FAQ); family 1 (grid row); blog 3 (before the middle h2 on guides with 4+ sections via `withMidArticle`, after the body, before Explore Our Tools; all display units since 2026-12-05); match pair 1 (right under the two swatches; moved up from after "How this match is calculated"); brand-to-brand 1 (after the FAQ; the in-feed table row was removed 2026-12-19); search 1; tools 2 (after the intro, before the FAQ); compare 1; inspiration 1; brand A to Z 1 (before the letter group that starts past half the names on lists of 150+ names in 4+ letters, after the list otherwise; `adBeforeGroup`); `/colors` index 1 (after the family grid); `/match` index 1 (after the brand-pair list, below the match picker); plus the mobile anchor on content pages. The three hub units reserve their box from the server render (`RESERVED_SLOTS`), because A to Z visitors often land on or jump to a letter. New placements reuse existing unit ids, so AdSense's per-unit report mixes them; dedicated units ("color top", "brand top", "brand before FAQ", "match top") would separate them. **Judge revenue after about two weeks of data, around 2026-12-19** (RPM, viewability and CTR per unit, plus GA4 engagement and Core Web Vitals on color and match pages against the week before). The rejected-account history: rejected 2026-06-14, loader removed 2026-10-24.
- **The Pinterest tag is removed** from `src/components/cookie-consent.tsx`. Pinterest sent 0 GA4 sessions in October 2026. The Pinterest save button and pin images are unaffected; they need no script.
- **Journey by Mediavine is still the target ad path.** Its entry bar is 1,000 sessions/month. Journey must be the only ad provider on the page, so AdSense comes off the day Journey installs.
- `public/ads.txt` still carries the AdSense line. Journey supplies its own ads.txt on install day.

### Content Security Policy

The page CSP in `next.config.ts` restricts by scheme (`https:`, `data:`, `blob:`) instead of by host. Journey's wrapper, Grow, GPT, Prebid, its bidders, video and a blob worker load from hosts that change, and the old host allowlist blocked 9 of 9 of them in a live probe. Listing only the wrapper host would let the page render while bids drop silently.

Do not reintroduce a host allowlist on pages that show ads. The `/embed` routes keep the strict allowlist (`strictContentSecurityPolicy`) because the widget runs on other sites and shows no ads.

### Ad Placement

Journey's script wrapper places the ad units, configured in the Mediavine dashboard, so there are no per-slot ad components in this repo. The wrapper script, ads.txt, the Mediavine privacy section and the consent prompt land in the Journey install-day change.

### Revenue Projections

Home improvement display ad RPMs are typically $15-25+. Based on competitor data:

| Monthly Pageviews | Est. Monthly Revenue |
|-------------------|---------------------|
| 10,000 | $150-250 |
| 50,000 | $750-1,250 |
| 100,000 | $1,500-2,500 |
| 500,000 | $7,500-12,500 |

## Retailer Links

Color detail pages show "Buy at" links that take users to retailer search pages for the paint color. Currently these are standard links (not affiliate links); affiliate tracking parameters can be added later.

### Brand-to-Retailer Mapping

| Retailer | Brands |
|----------|--------|
| Home Depot | Behr, PPG, Glidden |
| Lowe's | Sherwin-Williams, Valspar |
| Brand website | Benjamin Moore, Farrow & Ball, Dunn-Edwards |

Implementation: `src/lib/retailer-links.ts`

- Home Depot URLs: `homedepot.com/s/{brand} {color} paint`
- Lowe's URLs: `lowes.com/search?searchTerm={brand} {color} paint`
- Brand sites link to their official website

### Adding Affiliate Tracking

When affiliate programs are set up (e.g., Home Depot via Impact), update the URL templates in `src/lib/retailer-links.ts` to include tracking parameters. It's a single-file change.

**Note**: Lowe's affiliate program is currently creator/social-media focused and not a good fit for a website-only model.

### Future Monetization

1. **Raptive** (formerly AdThrive): Apply at 25K pageviews/month for higher RPMs
2. **Affiliate links**: Home Depot affiliate program via Impact is the best fit
3. **Premium features**: If traffic warrants (color palette builder, room visualizer)
