/**
 * Serialize structured data for an inline <script type="application/ld+json">.
 * JSON.stringify leaves "<" alone, so a value containing "</script>" would end
 * the tag early. "\u003c" is the same character to any JSON parser.
 */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
