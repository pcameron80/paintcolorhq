import type { ClosenessTier } from "./closeness";

// Brand pairs whose match listing opens with a yes/no answer and counts.
// Farrow & Ball to Sherwin-Williams first (2026-12-20). To roll it out, add
// "source>target" keys here, but not the converter title test pairs or their
// controls (see CONVERTER_TITLE_TEST) before that test is read on 2027-01-17.
const DIRECT_ANSWER_PAIRS: ReadonlySet<string> = new Set(["farrow-ball>sherwin-williams"]);

export function hasDirectAnswer(sourceSlug: string, targetSlug: string): boolean {
  return DIRECT_ANSWER_PAIRS.has(`${sourceSlug}>${targetSlug}`);
}

function joinList(parts: string[]): string {
  if (parts.length < 2) return parts.join("");
  if (parts.length === 2) return parts.join(" and ");
  return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`;
}

/** "Can I match A colors in B?", answered from the counts in getBrandPairChart. */
export function pairDirectAnswer(
  sourceName: string,
  targetName: string,
  sourceCount: number,
  tiers: Record<ClosenessTier, number>,
): string {
  const n = (count: number) => count.toLocaleString("en-US");
  const has = (count: number) => (count === 1 ? "has" : "have");
  const near = tiers["nearly-identical"];
  const similar = tiers["very-similar"];
  const visible = tiers["visible-difference"];
  const unmatched = sourceCount - near - similar - visible;
  const usable = near + similar;

  const verdict =
    usable === 0
      ? `Not closely: no ${sourceName} color in the current palette has a nearly identical or very similar ${targetName} match.`
      : `Yes, you can match ${usable * 2 > sourceCount ? "most" : "some"} ${sourceName} colors in ${targetName}.`;
  const parts: string[] = [];
  if (near > 0) parts.push(`${n(near)} ${has(near)} a nearly identical match`);
  if (similar > 0) parts.push(`${n(similar)} ${has(similar)} a very similar match`);
  if (visible > 0) parts.push(`${n(visible)} ${has(visible)} only a visible difference match`);
  if (unmatched > 0) parts.push(`${n(unmatched)} ${has(unmatched)} no current match in our data`);
  const counts = parts.length > 0 ? `Of the ${n(sourceCount)} ${sourceName} colors in the current palette, ${joinList(parts)}.` : "";
  const caveat = "These are digital matches, so confirm with a physical sample before you buy.";
  return [verdict, counts, caveat].filter(Boolean).join(" ");
}
