// The closest paint to any hex: the rules behind palettes, harmonies and the
// inspiration pages. Ranked by CIEDE2000, the measure every match on the site
// uses, over every current paint. Pure, so it can be tested without the
// generated catalog (src/lib/paint-catalog.ts loads that).

import { deltaE2000, hexToRgb, rgbToLab } from "./color-utils";

/** id, name, slug, hex, color number, index into brands, L*, a*, b* */
export type PaintRow = [string, string, string, string, string | null, number, number, number, number];

export interface PaintCatalogFile {
  brands: { id: string; name: string; slug: string }[];
  paints: PaintRow[];
}

export interface ClosestPaint {
  id: string;
  name: string;
  slug: string;
  hex: string;
  color_number: string | null;
  brand: { id: string; name: string; slug: string };
}

interface Entry {
  paint: ClosestPaint;
  L: number;
  a: number;
  b: number;
}

export interface PaintIndex {
  all: Entry[];
  byBrand: Map<string, Entry[]>;
  /** Brand slug to id. */
  brandIds: Map<string, string>;
}

/** Sorted by lightness, so a search can start at the target and stop early. */
export function buildPaintIndex(file: PaintCatalogFile): PaintIndex {
  const all = file.paints
    .map(([id, name, slug, hex, color_number, brand, L, a, b]) => ({ paint: { id, name, slug, hex, color_number, brand: file.brands[brand] }, L, a, b }))
    .sort((x, y) => x.L - y.L || (x.paint.id < y.paint.id ? -1 : 1));
  const byBrand = new Map<string, Entry[]>();
  for (const entry of all) {
    const list = byBrand.get(entry.paint.brand.id);
    if (list) list.push(entry);
    else byBrand.set(entry.paint.brand.id, [entry]);
  }
  return { all, byBrand, brandIds: new Map(file.brands.map((b) => [b.slug, b.id])) };
}

/** CIEDE2000 divides a lightness step by at most this, so a bigger step alone rules a paint out. */
const MAX_LIGHTNESS_WEIGHT = 1.75;

function search(entries: readonly Entry[], hex: string, skipHexes: ReadonlySet<string>): { paint: ClosestPaint; distance: number } | null {
  const { r, g, b } = hexToRgb(hex);
  const target = rgbToLab(r, g, b);
  let start = 0;
  let end = entries.length;
  while (start < end) {
    const mid = (start + end) >> 1;
    if (entries[mid].L < target.L) start = mid + 1;
    else end = mid;
  }

  let best: { paint: ClosestPaint; distance: number } | null = null;
  const reach = () => (best ? best.distance * MAX_LIGHTNESS_WEIGHT : Infinity);
  const consider = (entry: Entry) => {
    if (skipHexes.has(entry.paint.hex.toLowerCase())) return;
    const distance = deltaE2000(target, entry);
    // The id breaks ties, so a page shows the same paint on every render.
    if (!best || distance < best.distance || (distance === best.distance && entry.paint.id < best.paint.id)) best = { paint: entry.paint, distance };
  };
  let down = start - 1;
  let up = start;
  while (true) {
    const downGap = down >= 0 ? target.L - entries[down].L : Infinity;
    const upGap = up < entries.length ? entries[up].L - target.L : Infinity;
    const gap = Math.min(downGap, upGap);
    if (gap === Infinity || gap > reach()) return best;
    if (downGap <= upGap) consider(entries[down--]);
    else consider(entries[up++]);
  }
}

/** The single closest paint to a hex and its CIEDE2000 distance. */
export function nearestPaint(
  index: PaintIndex,
  hex: string,
  { brandId, avoid = [] }: { brandId?: string; avoid?: readonly string[] } = {},
): { paint: ClosestPaint; distance: number } | null {
  return search(brandId ? (index.byBrand.get(brandId) ?? []) : index.all, hex, new Set(avoid.map((h) => h.toLowerCase())));
}

/**
 * The closest paint for each hex, never the same color twice. When two hexes
 * want the same paint, the closer one keeps it and the other takes its next
 * closest. `avoid` lists hexes already on show, such as the page's own color.
 */
export function pickPalette(
  index: PaintIndex,
  hexes: readonly string[],
  { brandId, avoid = [] }: { brandId?: string; avoid?: readonly string[] } = {},
): (ClosestPaint | null)[] {
  const entries = brandId ? (index.byBrand.get(brandId) ?? []) : index.all;
  const used = new Set(avoid.map((h) => h.toLowerCase()));
  const first = hexes.map((hex) => search(entries, hex, used));
  const result: (ClosestPaint | null)[] = hexes.map(() => null);
  const order = hexes.map((_, i) => i).sort((x, y) => (first[x]?.distance ?? Infinity) - (first[y]?.distance ?? Infinity) || x - y);
  const take = (i: number, paint: ClosestPaint | undefined) => {
    if (!paint) return;
    result[i] = paint;
    used.add(paint.hex.toLowerCase());
  };
  // Every uncontested first choice is settled before anyone falls back, so a
  // fallback cannot take a paint that was another hex's closest.
  const losers = order.filter((i) => {
    const paint = first[i]?.paint;
    if (paint && used.has(paint.hex.toLowerCase())) return true;
    take(i, paint);
    return false;
  });
  for (const i of losers) take(i, search(entries, hexes[i], used)?.paint);
  return result;
}
