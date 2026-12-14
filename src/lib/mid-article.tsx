import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";

/** A guide needs at least this many h2 sections before it gets a mid-article ad. */
export const MID_ARTICLE_MIN_SECTIONS = 4;

/**
 * Puts `insert` before the h2 nearest the middle of a blog post's body, so a
 * long guide carries one unit between sections instead of only at the end.
 * Post bodies are a fragment of top-level elements (src/lib/blog-posts.tsx),
 * so only top-level h2s count. Short posts, and bodies of any other shape,
 * come back unchanged.
 */
export function withMidArticle(content: ReactNode, insert: ReactNode): ReactNode {
  if (!isValidElement(content) || content.type !== Fragment) return content;
  const kids = Children.toArray((content as ReactElement<{ children?: ReactNode }>).props.children);
  const h2s = kids.flatMap((k, i) => (isValidElement(k) && k.type === "h2" ? [i] : []));
  if (h2s.length < MID_ARTICLE_MIN_SECTIONS) return content;
  const at = h2s[Math.floor(h2s.length / 2)];
  return [...kids.slice(0, at), <Fragment key="mid-article-ad">{insert}</Fragment>, ...kids.slice(at)];
}
