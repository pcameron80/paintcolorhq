import { NextRequest, NextResponse, after } from "next/server";
import { lookupColors } from "@/lib/queries";
import { HEX_QUERY_ERROR, parseColorSearchParams, parseLookupQuery } from "@/lib/color-search-params";
import { correctedQuery, isWeakResult, type WordCounts } from "@/lib/search-spelling";
import { ATTRIBUTION } from "@/lib/attribution";
import { logUsageEvent, usageMetaFromRequest, isOnSiteReferer } from "@/lib/usage-log";
import { logRequestReferrer } from "@/lib/referrer-log";
import searchWords from "@/generated/search-words.json";

// Public name or number lookup, the way in for a developer who has "Agreeable
// Gray" or "SW 7029" but no hex to send to /api/color-match. CORS-open, no key,
// CDN-cached for 24h, same free terms.
//
//   GET /api/color-search?q=agreeable+gray
//   GET /api/color-search?q=hale+navy&brand=benjamin-moore&limit=5
//
// The site's own search (/api/search) is a separate route with looser rules and
// its own response shape; see lookupColors for what is stricter here.
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const SITE = "https://www.paintcolorhq.com";
const WORDS = searchWords as WordCounts;

function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(request: NextRequest) {
  const parsed = parseColorSearchParams(request.nextUrl.searchParams);
  if (!parsed.ok) return errorResponse(parsed.error, 400);
  const { query, search, brand, limit } = parsed;

  // api_usage_events only accepts the sources in migration 009, so a search is
  // logged as color-match with no hex; a match call always has one. The query
  // text is never stored, so the referring page is logged without its own query
  // string. Cache misses only, like the other free routes.
  if (!isOnSiteReferer(request.headers.get("referer"))) {
    const meta = usageMetaFromRequest(request);
    const referer = meta.referer?.split(/[?#]/)[0] ?? null;
    after(() => logUsageEvent({ source: "color-match", tier: "free", hex: null, ...meta, referer }));
  }
  after(() => logRequestReferrer("api", request));

  let colors;
  let corrected: string | null = null;
  try {
    colors = await lookupColors(search, brand, limit);
    // Nothing, or only mid-word hits: try the spelling-corrected query once.
    if (search.name && isWeakResult(search.name, colors.map((c) => c.name))) {
      const fixed = correctedQuery(query, WORDS);
      const better = fixed ? await lookupColors(parseLookupQuery(fixed), brand, limit) : [];
      if (better.length > 0) {
        colors = better;
        corrected = fixed;
      }
    }
  } catch (err) {
    console.error("[api/color-search] failed", err);
    return errorResponse("The color search is temporarily unavailable. Please try again.", 500);
  }

  // "7f9b8e" could have been a color code. It was not, so it was meant as a hex.
  if (colors.length === 0 && search.hex) return errorResponse(HEX_QUERY_ERROR, 400);

  const results = colors.map((c) => ({
    name: c.name,
    hex: c.hex,
    brandName: c.brand.name,
    brandSlug: c.brand.slug,
    colorSlug: c.slug,
    colorNumber: c.color_number,
    availability: c.availability ?? "current",
    url: `${SITE}/colors/${c.brand.slug}/${c.slug}`,
  }));

  return NextResponse.json(
    { query, correctedQuery: corrected, results, attribution: ATTRIBUTION },
    {
      headers: {
        ...CORS_HEADERS,
        "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
      },
    },
  );
}
