import { NextResponse } from "next/server";
import { OPENAPI_DOCUMENT } from "@/lib/openapi";

// Built once per deploy. CORS-open so browser-based tools (Swagger Editor,
// Postman web) can load it by URL. noindex: people should land on /api.
export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(OPENAPI_DOCUMENT, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "X-Robots-Tag": "noindex",
    },
  });
}
