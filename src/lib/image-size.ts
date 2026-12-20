import { readFileSync } from "node:fs";
import { join } from "node:path";
import IMAGE_SIZES from "./image-sizes.json";

/** Width and height from a WebP file's header, or null if it is not a WebP. */
export function webpSize(buf: Uint8Array): { width: number; height: number } | null {
  if (buf.length < 30) return null;
  const ascii = (a: number, b: number) => String.fromCharCode(...buf.subarray(a, b));
  if (ascii(0, 4) !== "RIFF" || ascii(8, 12) !== "WEBP") return null;
  const u24 = (i: number) => buf[i] | (buf[i + 1] << 8) | (buf[i + 2] << 16);
  const chunk = ascii(12, 16);
  if (chunk === "VP8X") return { width: u24(24) + 1, height: u24(27) + 1 };
  if (chunk === "VP8 ") return { width: (buf[26] | (buf[27] << 8)) & 0x3fff, height: (buf[28] | (buf[29] << 8)) & 0x3fff };
  if (chunk === "VP8L") {
    const v = (buf[21] | (buf[22] << 8) | (buf[23] << 16) | (buf[24] << 24)) >>> 0;
    return { width: (v & 0x3fff) + 1, height: ((v >>> 14) & 0x3fff) + 1 };
  }
  return null;
}

/** Size of a WebP under public/, read at build time. Null if missing or unreadable. */
export function publicImageSize(publicPath: string): { width: number; height: number } | null {
  try {
    return webpSize(readFileSync(join(process.cwd(), "public", publicPath)));
  } catch {
    return null;
  }
}

/**
 * Size of a site image from the build-time table (scripts/build-image-sizes.ts).
 * Safe in any runtime: it does not touch the filesystem.
 */
export function knownImageSize(publicPath: string): { width: number; height: number } | null {
  return (IMAGE_SIZES as Record<string, { width: number; height: number }>)[publicPath] ?? null;
}
