// Writes src/lib/image-sizes.json: the real pixel size of every blog cover and
// the default share card. Pages read it instead of the filesystem because ISR
// revalidation runs where public/ is not on disk. Rerun after adding or
// replacing a cover; src/lib/image-size.test.ts fails while it is stale.
import { writeFileSync } from "node:fs";
import { getAllPosts } from "../src/lib/blog-posts";
import { publicImageSize } from "../src/lib/image-size-fs";

const paths = ["/og-image.webp", "/logo.webp", ...getAllPosts().flatMap((p) => (p.coverImage ? [p.coverImage] : []))];
const out: Record<string, { width: number; height: number }> = {};
for (const p of [...new Set(paths)].sort()) {
  const size = publicImageSize(p);
  if (!size) throw new Error(`Cannot read size of ${p}`);
  out[p] = size;
}
writeFileSync("src/lib/image-sizes.json", JSON.stringify(out, null, 2) + "\n");
console.log(`Wrote ${Object.keys(out).length} image sizes`);
