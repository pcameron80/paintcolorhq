// Guide lane — every indexable blog post as a programmatic Pinterest pin
// (board: Paint Color Guides). Uses /api/pin/blog for the pin image, or the
// post's custom pinImage when present.
import { getAllPosts } from "../../../src/lib/blog-posts.tsx";
import type { PinSpec } from "../batch-may26.ts";

const SITE = "https://www.paintcolorhq.com";
const UTM = "?utm_source=Pinterest&utm_medium=organic&utm_campaign=guide-drip";

// Posts whose slug changed keep their original pin key, so the publication
// log still marks them as pinned and the drip does not pin them again.
const LEGACY_PIN_KEYS: Record<string, string> = {
  "best-kitchen-paint-colors": "guide-best-kitchen-paint-colors-2025", // renamed 2026-12-23
};

export function guidePins(): PinSpec[] {
  return getAllPosts()
    .filter((p) => !p.noindex)
    .map((p) => {
      const imageUrl = p.pinImage
        ? `${SITE}${p.pinImage}`
        : `${SITE}/api/pin/blog?title=${encodeURIComponent(p.title)}&cover=${encodeURIComponent(
            p.coverImage ? SITE + p.coverImage : "",
          )}&color=${encodeURIComponent(p.coverColor)}`;
      const title = p.title.length > 100 ? p.title.slice(0, 97) + "..." : p.title;
      return {
        id: 0,
        key: LEGACY_PIN_KEYS[p.slug] ?? `guide-${p.slug}`,
        type: "guide",
        board: "Paint Color Guides",
        theme: p.tags?.[0] ?? "guide",
        format: "guide",
        name: p.title,
        image: "",
        imageUrl,
        prompt: "",
        title,
        description: p.excerpt,
        link: `${SITE}/blog/${p.slug}${UTM}`,
      } as PinSpec;
    });
}
