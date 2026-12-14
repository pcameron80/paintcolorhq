/**
 * Render a blog hero from a room visualizer scene, with the same paint math the
 * visualizer uses (renderScene in src/lib/room-render.ts). Free and exact: the
 * walls show the real paint hex under the photo's own light, unlike generated
 * images, which drift off the color.
 *
 * Writes public/blog/<slug>.webp and public/blog/<slug>.jpg at 1200x630.
 *
 * Usage:
 *   npx tsx scripts/blog/render-room-hero.ts --slug=<slug> --room=living-1 \
 *     --walls=#d6d7cf [--accent=#...] [--trim=#...] [--cabinets=#...] [--out-dir=public/blog]
 * The accent wall takes the walls color unless --accent is given.
 *
 * main() mirrors prepareScene in src/lib/room-render.ts (coverage, 3x3 median
 * luminance, per-surface shade scale). Keep the two in step: a change to
 * prepareScene must be copied here, or heroes will stop matching the visualizer.
 */
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";
import scenes from "../../src/lib/room-scenes.json";
import { renderScene, SURFACES, type PreparedScene } from "../../src/lib/room-render";
import type { Surface } from "../../src/lib/rooms";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);

const slug = arg("slug");
const roomId = arg("room");
const walls = arg("walls");
if (!slug || !roomId || !walls) {
  console.error("Usage: --slug=<slug> --room=<room-id> --walls=#hex [--accent=#hex] [--trim=#hex] [--cabinets=#hex]");
  process.exit(1);
}
const room = (scenes as Array<{ id: string; width: number; height: number; image: string; masks: Partial<Record<Surface, string>> }>).find((r) => r.id === roomId);
if (!room) throw new Error(`unknown room ${roomId}`);
const outDir = path.resolve(root, arg("out-dir") ?? "public/blog");

const srgbToLinear = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

async function rgba(file: string, w: number, h: number): Promise<Uint8ClampedArray> {
  const buf = await sharp(path.join(root, "public", file)).resize(w, h).ensureAlpha().raw().toBuffer();
  return new Uint8ClampedArray(buf.buffer, buf.byteOffset, buf.length);
}

async function main() {
  const w = room!.width;
  const h = room!.height;
  const n = w * h;
  const surfaces = SURFACES.filter((s) => room!.masks[s]);
  const base = await rgba(room!.image, w, h);
  const masks = await Promise.all(surfaces.map((s) => rgba(room!.masks[s]!, w, h)));

  const covered: number[] = [];
  for (let p = 0; p < n; p++) if (masks.some((m) => m[p * 4] > 0)) covered.push(p);
  const pixels = Uint32Array.from(covered);

  const fullLum = new Float32Array(n);
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    fullLum[p] = 0.2126 * srgbToLinear(base[i]) + 0.7152 * srgbToLinear(base[i + 1]) + 0.0722 * srgbToLinear(base[i + 2]);
  }
  // 3x3 median at covered pixels, as prepareScene does.
  const lum = new Float32Array(pixels.length);
  const win: number[] = new Array(9);
  pixels.forEach((p, k) => {
    const x = p % w;
    const y = (p - x) / w;
    let m = 0;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++)
        win[m++] = fullLum[Math.min(h - 1, Math.max(0, y + dy)) * w + Math.min(w - 1, Math.max(0, x + dx))];
    lum[k] = [...win].sort((a, b) => a - b)[4];
  });

  const cover: PreparedScene["cover"] = {};
  const shadeScale: PreparedScene["shadeScale"] = {};
  const area: PreparedScene["area"] = {};
  surfaces.forEach((s, si) => {
    const arr = new Uint8Array(pixels.length);
    const hist = new Uint32Array(1024);
    let inside = 0;
    pixels.forEach((p, k) => {
      const a = masks[si][p * 4];
      arr[k] = a;
      if (a > 127) {
        hist[Math.min(1023, Math.floor(lum[k] * 1024))]++;
        inside++;
      }
    });
    cover[s] = arr;
    area[s] = inside;
    let acc = 0;
    let bin = 0;
    while (bin < 1023 && acc + hist[bin] < inside * 0.6) acc += hist[bin++];
    shadeScale[s] = 1 / Math.max((bin + 0.5) / 1024, 1e-3);
  });

  const scene: PreparedScene = { width: w, height: h, base, pixels, lum, cover, shadeScale, area };
  const colors: Partial<Record<Surface, string>> = { main: walls!, accent: arg("accent") ?? walls! };
  if (arg("trim")) colors.trim = arg("trim");
  if (arg("cabinets")) colors.cabinets = arg("cabinets");
  const out = { data: new Uint8ClampedArray(n * 4) } as ImageData;
  renderScene(scene, colors, out);

  fs.mkdirSync(outDir, { recursive: true });
  const img = sharp(Buffer.from(out.data.buffer), { raw: { width: w, height: h, channels: 4 } }).resize(1200, 630, { fit: "cover" });
  await img.clone().webp({ quality: 85 }).toFile(path.join(outDir, `${slug}.webp`));
  await img.clone().flatten().jpeg({ quality: 85 }).toFile(path.join(outDir, `${slug}.jpg`));
  console.log(`wrote ${slug}.webp and .jpg (${roomId}, walls ${walls})`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
