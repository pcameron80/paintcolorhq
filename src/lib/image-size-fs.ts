// Build-time and test-only: reads image files from public/. Never import this
// from a page or route (see image-size.ts).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { webpSize } from "./image-size";

/** Size of a WebP under public/, read at build time. Null if missing or unreadable. */
export function publicImageSize(publicPath: string): { width: number; height: number } | null {
  try {
    return webpSize(readFileSync(join(process.cwd(), "public", publicPath)));
  } catch {
    return null;
  }
}
