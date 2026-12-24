import { NextRequest, NextResponse, after } from "next/server";
import { findColorMatches, findColorMatchesWithBestPerBrand, findMatchesForBrands } from "@/lib/color-match";
import { parseBrandsParam, parsePerBrand } from "@/lib/brands-param";
import { logUsageEvent, usageMetaFromRequest, isOnSiteReferer } from "@/lib/usage-log";
import { logRequestReferrer } from "@/lib/referrer-log";
import { ATTRIBUTION } from "@/lib/attribution";
import { LRV_NOTE } from "@/lib/lrv-note";

// Public read-only cross-brand match API. CORS-open so it can be called from any
// origin — the embeddable widget, the on-site tools, third-party integrations,
// and the RapidAPI listing (the cross-brand equivalence API).
//
// FREE tier (no/invalid proxy secret): top-10 matches with numeric Delta E. This
// is the response the free widget + on-site tools depend on — do NOT change its
// shape. The data is already public on the color pages, so it's open + CDN-cached.
// Free use requires visible credit; the free body carries an `attribution` field
// (added alongside `matches`, nothing renamed) stating the required link.
// Retired or discontinued colors carry an additive `availability` field. With
// `perBrand=1` (unfiltered only) the body also has `bestPerBrand`: the closest
// color in each brand, always including Sherwin-Williams, Benjamin Moore, Behr.
//
// With `brands=` (comma-separated slugs, or `all`) either tier answers a different
// body: `byBrand`, the closest `perBrand` colors (1 to 5, default 3) in each brand
// listed, so an app needs one request per color instead of one per brand.
//
// PAID tier (valid X-RapidAPI-Proxy-Secret, set via RAPIDAPI_PROXY_SECRET): the
// enhanced response — up to 50 matches, optional batch (comma-separated hex), and
// extra color-science fields (LAB, RGB, undertone, LRV, family), plus a top-level
// `lrvNote` saying the LRV is an estimate (additive). Gated so the paid
// response only flows through RapidAPI (where calls are metered/billed). Not
// CDN-cached, and free responses Vary on the secret header so the two never mix.
//
// The matching itself lives in src/lib/color-match.ts so the MCP agent tool can
// call it directly (no self-HTTP proxy).
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-RapidAPI-Proxy-Secret",
  Vary: "X-RapidAPI-Proxy-Secret",
};

const HEX_RE = /^#?[0-9a-fA-F]{6}$/;
const MAX_BATCH = 10;

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const hexParam = params.get("hex");
  const brand = params.get("brand");

  const secret = process.env.RAPIDAPI_PROXY_SECRET;
  const paid = Boolean(secret) && request.headers.get("x-rapidapi-proxy-secret") === secret;

  // Result count: free is fixed at 10; paid may request 1–50.
  const requested = parseInt(params.get("limit") ?? "", 10);
  const limit = paid ? Math.min(Math.max(Number.isFinite(requested) ? requested : 10, 1), 50) : 10;

  if (!hexParam) {
    return NextResponse.json(
      { error: "Missing hex parameter. Use format: AABBCC or #AABBCC" },
      { status: 400, headers: CORS_HEADERS },
    );
  }

  // Batch (paid only): comma-separated hex values → one result set per input.
  const isBatch = paid && hexParam.includes(",");
  const hexes = isBatch
    ? hexParam.split(",").map((h) => h.trim()).filter(Boolean).slice(0, MAX_BATCH)
    : [hexParam];

  const invalid = hexes.find((h) => !HEX_RE.test(h));
  if (invalid) {
    return NextResponse.json(
      { error: `Invalid hex value: ${invalid}. Use format: AABBCC or #AABBCC` },
      { status: 400, headers: CORS_HEADERS },
    );
  }

  const brandsRaw = params.get("brands");
  const brandsParam = brandsRaw === null ? null : parseBrandsParam(brandsRaw);
  const brandsError = brandsParam && !brandsParam.ok
    ? brandsParam.error
    : brandsParam && (isBatch || brand)
      ? "Use brands with a single hex and without the brand parameter."
      : null;
  if (brandsError) {
    return NextResponse.json({ error: brandsError }, { status: 400, headers: CORS_HEADERS });
  }

  // Adoption telemetry (docs/api-adoption-plan-2026-06-27.md §1) — runs after the
  // response flushes, swallows its own errors, and only fires on a cache MISS
  // (the free body is edge-cached, so repeat lookups aren't re-logged). `tier`
  // separates RapidAPI/paid usage (Stream C) from free distribution (Stream A).
  // The MCP tool calls the matcher directly, not this route, so no self-traffic.
  // Skip on-site/widget picker traffic (same-origin) — that's engagement, not API
  // adoption, and at picker-drag rates it would swamp the log. See isOnSiteReferer.
  if (!isOnSiteReferer(request.headers.get("referer"))) {
    after(() =>
      logUsageEvent({
        source: "color-match",
        tier: paid ? "paid" : "free",
        hex: hexes[0] ?? null,
        ...usageMetaFromRequest(request),
      }),
    );
  }

  // Attribution tracking: record the external page using the free API so
  // scripts/check-attribution.ts can confirm it credits us. Same cache-MISS-only
  // caveat as above. Paid (RapidAPI) callers owe no credit, so they are skipped.
  if (!paid) after(() => logRequestReferrer("api", request));

  // Paid responses must not be shared-cached (would leak paid fields to free, or
  // serve a stale free body to a paid caller). Free stays CDN-cached for 24h.
  const cacheHeader = paid
    ? "private, no-store"
    : "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800";
  const headers = { ...CORS_HEADERS, "Cache-Control": cacheHeader };

  if (isBatch) {
    const results = await Promise.all(
      hexes.map(async (h) => ({ hex: h, matches: await findColorMatches(h, brand, limit, paid) })),
    );
    // Paid batches carry LRV per match; free ones do not, so their shape is unchanged.
    return NextResponse.json(paid ? { results, lrvNote: LRV_NOTE } : { results }, { headers });
  }

  if (brandsParam?.ok) {
    const byBrand = await findMatchesForBrands(hexes[0], brandsParam.brands, parsePerBrand(params.get("perBrand")), paid);
    return NextResponse.json(
      paid ? { byBrand, lrvNote: LRV_NOTE } : { byBrand, attribution: ATTRIBUTION },
      { headers },
    );
  }

  // Free, unfiltered, perBrand=1 (the on-site tools and the widget): the same
  // `matches`, plus the closest color in each brand. Its own query string is its
  // own CDN cache key, so the plain free body is untouched. Paid ignores it.
  if (!paid && !brand && params.get("perBrand") === "1") {
    const { matches, bestPerBrand } = await findColorMatchesWithBestPerBrand(hexes[0], limit);
    return NextResponse.json({ matches, bestPerBrand, attribution: ATTRIBUTION }, { headers });
  }

  const matches = await findColorMatches(hexes[0], brand, limit, paid);
  if (paid) return NextResponse.json({ matches, lrvNote: LRV_NOTE }, { headers });
  return NextResponse.json({ matches, attribution: ATTRIBUTION }, { headers });
}
