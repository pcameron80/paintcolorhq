import { ATTRIBUTION, ATTRIBUTION_URL } from "./attribution";
import { DEFAULT_PER_BRAND, MAX_PER_BRAND } from "./brands-param";
import { DEFAULT_SEARCH_LIMIT, MAX_QUERY_LENGTH, MAX_SEARCH_LIMIT, MIN_QUERY_LENGTH } from "./color-search-params";
import { LRV_NOTE } from "./lrv-note";
import { NAV_BRANDS } from "./site-nav";

// The OpenAPI description of the free API, served at /openapi.json. Built from
// the constants the routes use, so brand slugs and limits cannot drift. Free
// tier only: the paid tier is described by its RapidAPI listing. 3.0.3 rather
// than 3.1 because more import tools read it.

const BRAND_SLUGS = NAV_BRANDS.map((b) => b.slug);
const HEX_EXAMPLE = "d1cbc1";

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema: object) => ({ "application/json": { schema } });
const ok = (description: string, name: string) => ({ description, content: json(ref(name)) });
const error = (description: string) => ({ description, content: json(ref("Error")) });
const list = (name: string, description: string) => ({ type: "array", description, items: ref(name) });

const brandName = { type: "string", example: "Sherwin-Williams" };
const brandSlug = { type: "string", enum: BRAND_SLUGS, example: "sherwin-williams" };
const colorNumber = { type: "string", nullable: true, example: "7029" };
const hex = { type: "string", pattern: "^#[0-9a-fA-F]{6}$", example: `#${HEX_EXAMPLE}` };
const id = { type: "string", format: "uuid" };
const colorSlug = { type: "string", example: "agreeable-gray-7029" };
const name = { type: "string", example: "Agreeable Gray" };
const url = { type: "string", format: "uri", description: "The color's page on PaintColorHQ." };
const deltaE = {
  type: "number",
  minimum: 0,
  description:
    "CIEDE2000 color difference; lower is closer. Under 2 is Nearly identical, 2 to under 5 Very similar, 5 and above Visible difference.",
  example: 0.8,
};

export const OPENAPI_DOCUMENT = {
  openapi: "3.0.3",
  info: {
    title: "PaintColorHQ API",
    version: "1.0.0",
    description:
      `Look up paint colors by name or number and find the closest colors across ${NAV_BRANDS.length} brands, scored with CIEDE2000. ` +
      `Free, no key. ${ATTRIBUTION.required} Results are digital matches; confirm any color with a physical sample.`,
    termsOfService: `${ATTRIBUTION_URL}/terms`,
    contact: { name: "PaintColorHQ", url: `${ATTRIBUTION_URL}/api`, email: "support@paintcolorhq.com" },
  },
  externalDocs: { description: "Documentation, examples and the paid tier", url: `${ATTRIBUTION_URL}/api` },
  servers: [{ url: ATTRIBUTION_URL }],
  security: [],
  tags: [{ name: "Colors" }],
  paths: {
    "/api/color-search": {
      get: {
        tags: ["Colors"],
        operationId: "searchColors",
        summary: "Look up a paint color by name or number",
        description:
          "Exact names and numbers come first, then partial ones. No match returns an empty results list.",
        parameters: [
          {
            name: "q",
            in: "query",
            required: true,
            description: "A color name, a color number, or both, optionally with a brand name. Not a hex or RGB value.",
            schema: { type: "string", minLength: MIN_QUERY_LENGTH, maxLength: MAX_QUERY_LENGTH },
            example: "agreeable gray",
          },
          {
            name: "brand",
            in: "query",
            description: "Search one brand only. Overrides a brand named in q.",
            schema: { type: "string", enum: BRAND_SLUGS },
          },
          {
            name: "limit",
            in: "query",
            description: "Number of results.",
            schema: { type: "integer", minimum: 1, maximum: MAX_SEARCH_LIMIT, default: DEFAULT_SEARCH_LIMIT },
          },
        ],
        responses: {
          200: ok("The colors found, best first.", "ColorSearchResponse"),
          400: error("q is missing, too short or too long, names only a brand, or is a hex or RGB value; or the brand slug is unknown."),
          500: error("The search is temporarily unavailable. Try again."),
        },
      },
    },
    "/api/color-match": {
      get: {
        tags: ["Colors"],
        operationId: "matchColor",
        summary: "Find the closest paint colors to a hex value",
        description:
          "Returns matches: the 10 closest colors overall, or in one brand with the brand parameter. " +
          "With brands, returns byBrand instead: the closest few colors in each brand listed.",
        parameters: [
          {
            name: "hex",
            in: "query",
            required: true,
            description: "A 6-digit hex value. Leave off the #, or encode it as %23.",
            schema: { type: "string", pattern: "^#?[0-9a-fA-F]{6}$" },
            example: HEX_EXAMPLE,
          },
          {
            name: "brand",
            in: "query",
            description: "Match within one brand. Cannot be combined with brands.",
            schema: { type: "string", enum: BRAND_SLUGS },
          },
          {
            name: "brands",
            in: "query",
            description: `Several brands in one request: comma-separated brand slugs, or all. Slugs: ${BRAND_SLUGS.join(", ")}.`,
            schema: { type: "string" },
          },
          {
            name: "perBrand",
            in: "query",
            description:
              `With brands: matches per brand, ${DEFAULT_PER_BRAND} when not sent. ` +
              "Without brand or brands, only the value 1 has an effect: it adds bestPerBrand, the closest color in each brand found nearby. To get every brand, send brands=all.",
            schema: { type: "integer", minimum: 1, maximum: MAX_PER_BRAND },
          },
        ],
        responses: {
          200: ok("The closest colors, sorted by deltaE.", "ColorMatchResponse"),
          400: error("hex is missing or invalid, a slug in brands is unknown, or brands was combined with brand."),
        },
      },
    },
    "/api/hex-nearest": {
      get: {
        tags: ["Colors"],
        operationId: "nearestInEveryBrand",
        summary: "Find the closest current color in every brand",
        description: "One result per brand, with a plain-language closeness label and an estimated LRV.",
        parameters: [
          {
            name: "hex",
            in: "query",
            required: true,
            description: "A hex value (d1cbc1, or a 3-digit abc) or an RGB triplet (209,203,193).",
            schema: { type: "string" },
            example: HEX_EXAMPLE,
          },
        ],
        responses: {
          200: ok("The closest color in each brand.", "HexNearestResponse"),
          400: error("hex is missing or invalid."),
        },
      },
    },
  },
  components: {
    schemas: {
      ColorSearchResponse: {
        type: "object",
        required: ["query", "correctedQuery", "results", "attribution"],
        properties: {
          query: { type: "string", example: "agreeable gray" },
          correctedQuery: {
            type: "string",
            nullable: true,
            description: "The spelling that was searched when q looked misspelled, otherwise null.",
          },
          results: list("ColorSearchResult", "Colors found, best first."),
          attribution: ref("Attribution"),
        },
      },
      ColorSearchResult: {
        type: "object",
        required: ["name", "hex", "brandName", "brandSlug", "colorSlug", "colorNumber", "availability", "url"],
        properties: {
          name,
          hex,
          brandName,
          brandSlug,
          colorSlug,
          colorNumber,
          availability: { type: "string", enum: ["current", "retired", "discontinued"] },
          url,
        },
      },
      ColorMatchResponse: {
        type: "object",
        description: "Has matches, or byBrand when brands was sent.",
        required: ["attribution"],
        properties: {
          matches: list("ColorMatch", "The closest colors. Not present when brands was sent."),
          bestPerBrand: list("ColorMatch", "The closest color in each brand found nearby; a brand with nothing close can be missing. Only with perBrand=1 and no brand or brands."),
          byBrand: list("BrandMatches", "One entry per brand, in the order asked for. Only when brands was sent."),
          attribution: ref("Attribution"),
        },
      },
      BrandMatches: {
        type: "object",
        required: ["brandName", "brandSlug", "matches"],
        properties: { brandName, brandSlug, matches: list("ColorMatch", "The closest colors in this brand.") },
      },
      ColorMatch: {
        type: "object",
        required: ["id", "name", "hex", "brandName", "brandSlug", "colorSlug", "colorNumber", "deltaE"],
        properties: {
          id,
          name,
          hex,
          brandName,
          brandSlug,
          colorSlug,
          colorNumber,
          deltaE,
          availability: {
            type: "string",
            enum: ["retired", "discontinued"],
            description: "Present only when the brand has retired or discontinued the color. Missing means current.",
          },
        },
      },
      HexNearestResponse: {
        type: "object",
        required: ["hex", "results", "lrvNote", "attribution"],
        properties: {
          hex,
          results: list("BrandNearest", "One entry per brand."),
          lrvNote: { type: "string", example: LRV_NOTE },
          attribution: ref("Attribution"),
        },
      },
      BrandNearest: {
        type: "object",
        required: ["brandName", "brandSlug", "match"],
        properties: {
          brandName,
          brandSlug,
          match: {
            type: "object",
            nullable: true,
            required: ["id", "name", "colorNumber", "hex", "colorSlug", "url", "deltaE", "closeness", "lrv"],
            properties: {
              id,
              name,
              colorNumber,
              hex,
              colorSlug,
              url,
              deltaE,
              closeness: { type: "string", enum: ["Nearly identical", "Very similar", "Visible difference"] },
              lrv: { type: "number", nullable: true, description: LRV_NOTE, example: 60.1 },
            },
          },
        },
      },
      Attribution: {
        type: "object",
        description: ATTRIBUTION.required,
        required: Object.keys(ATTRIBUTION),
        properties: Object.fromEntries(
          Object.entries(ATTRIBUTION).map(([key, example]) => [key, { type: "string", example }]),
        ),
      },
      Error: {
        type: "object",
        required: ["error"],
        properties: { error: { type: "string", description: "What to fix, in words." } },
      },
    },
  },
};
