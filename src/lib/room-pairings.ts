// The generated palettes in the color page's room preview, and the real paints
// they resolve to. Pure, so it runs in tests without the generated catalog.

import { deltaE2000, hexToRgb, labToHex, rgbToLab } from "./color-utils";
import { NEARLY_IDENTICAL_MAX, VERY_SIMILAR_MAX } from "./closeness";
import { nearestPaint, type ClosestPaint, type PaintIndex } from "./closest-paint";

// Fixed targets, picked so Sherwin-Williams, Benjamin Moore and Behr all have a
// nearly identical paint (grid search over the catalog, 2026-12-23).
const EARTHY = { onLight: "#8d7f6d", onMid: "#624f47", onDark: "#bfad9b" };
const BLUE_GRAY = { onLight: "#5e717d", onMid: "#405064", onDark: "#9cafba" };
const GRAY_GREEN = { onLight: "#6f8073", onMid: "#43564e", onDark: "#95a79d" };
const SLATE = { onLight: "#3f454a", onDark: "#d8dcde" };

/** A palette recipe for the color page's room preview: target colors, not paints. */
export interface Pairing {
  name: string;
  description: string;
  trim: { hex: string; desc: string };
  /** Close shades that would all do, best first. */
  accent: { hexes: string[]; desc: string };
}

export function generatePairings(hex: string): Pairing[] {
  const { r, g, b: blue } = hexToRgb(hex);
  const wall = rgbToLab(r, g, blue);
  const chroma = Math.hypot(wall.a, wall.b);
  const hue = (Math.atan2(wall.b, wall.a) * 180) / Math.PI;
  /**
   * The wall's hue at another lightness, no more colorful than `maxChroma`.
   * Darker steps of a pale wall gain color, as they do on a paint strip.
   */
  const shade = (L: number, maxChroma: number, turn = 0) => {
    const c = Math.min(chroma * (L < wall.L && chroma >= 2.5 ? 2 : 1), maxChroma);
    const angle = ((hue + turn) * Math.PI) / 180;
    return labToHex({ L, a: c * Math.cos(angle), b: c * Math.sin(angle) });
  };

  const depth = wall.L < 42 ? "onDark" : wall.L < 60 ? "onMid" : "onLight";
  const isDark = depth === "onDark";
  // A true gray has no hue of its own, so its deep accent is slate.
  const isNeutral = chroma < 2.5;
  // A darkened yellow turns olive: lean it to ochre, and use slate for the deep accent.
  const isYellow = depth === "onLight" && chroma > 18 && hue > 80 && hue < 112;
  const isBlue = chroma > 6 && hue < -60 && hue > -145;

  const tonal = [0, -3, 3, -6, 6].map((nudge) =>
    depth === "onLight" ? shade(wall.L - 26 + nudge, isYellow ? 40 : 24, isYellow ? -16 : 0) : shade(wall.L + (isDark ? 28 : 19) + nudge / 2, 24),
  );
  const deep = [0, 2, -2, 4].flatMap((nudge) => (isDark ? [6, 3] : [14, 9]).map((cap) => shade((isDark ? 81 : 26) + nudge, cap)));
  // A fixed accent too near the wall steps darker on a light wall, paler otherwise.
  const fixed = (set: { onLight: string; onMid: string; onDark: string }) => {
    const target = hexToRgb(set[depth]);
    return deltaE2000(rgbToLab(target.r, target.g, target.b), wall) < 14 ? (depth === "onLight" ? set.onMid : set.onDark) : set[depth];
  };

  // Accents stay in the wall's hue or in one quiet warm or cool family. Turning
  // the hue wheel from the wall gave lime beside yellow and purple beside navy.
  return [
    {
      name: "Classic",
      description: "Clean white trim with a tonal accent wall",
      trim: { hex: "#F1F2EC", desc: "A clean white for a traditional look." },
      accent: {
        hexes: tonal,
        desc: `A few steps ${depth === "onLight" ? "darker" : "lighter"} than the walls, in a similar hue.`,
      },
    },
    {
      name: "Bold Contrast",
      description: `Light trim with one ${isDark ? "pale" : "deep"} accent`,
      trim: { hex: "#EEEDE4", desc: "A light frame, so the accent does the work." },
      accent: {
        hexes: isNeutral || isYellow ? [isDark ? SLATE.onDark : SLATE.onLight] : deep,
        desc: isYellow
          ? "A cool dark beside a wall that leans yellow."
          : `Much ${isDark ? "lighter" : "darker"} than the walls.`,
      },
    },
    {
      name: "Warm Neutral",
      description: "Warm off-white trim with an earthy accent",
      trim: { hex: "#ebe6e0", desc: "A warm off-white that softens the edges." },
      accent: {
        hexes: [fixed(EARTHY)],
        desc: "An earthy brown that warms the room.",
      },
    },
    {
      name: "Cool Modern",
      description: `Pale gray trim with a muted ${isBlue ? "gray-green" : "blue-gray"} accent`,
      trim: { hex: "#d6d9dc", desc: "A pale gray with a little blue in it." },
      accent: {
        hexes: [fixed(isBlue ? GRAY_GREEN : BLUE_GRAY)],
        desc: isBlue ? "A gray-green that sits quietly beside blue." : "A blue-gray that cools the room down.",
      },
    },
  ];
}

export interface PairingPaint {
  name: string;
  hex: string;
  number: string | null;
  brandName: string;
  brandSlug: string;
  slug: string;
  desc: string;
}

/** A recipe with a real paint in each place. */
export interface PaintPairing {
  name: string;
  description: string;
  trim: PairingPaint;
  accent: PairingPaint;
}

/** Tried first when the page's brand has nothing nearly identical: they are the easiest to buy. */
const MAJOR_BRANDS = ["sherwin-williams", "benjamin-moore", "behr"];

/**
 * A paint for a place in the palette. `hexes` are shades that would all do,
 * best first. The page's own brand comes first, so the palette can come from
 * one store. Another brand is used when it has a nearly identical paint and the
 * page's brand does not (Philip, 2026-12-23). When no brand has one, the page's
 * brand keeps the place unless its best is a visible difference.
 */
export function pickPaint(index: PaintIndex, hexes: readonly string[], brandId: string, avoid: readonly string[]): ClosestPaint | null {
  const near = (brand?: string) => {
    for (const hex of hexes) {
      const hit = nearestPaint(index, hex, { brandId: brand, avoid });
      if (hit && hit.distance < NEARLY_IDENTICAL_MAX) return hit;
    }
    return null;
  };
  const own = near(brandId);
  if (own) return own.paint;
  const major = MAJOR_BRANDS.flatMap((slug) => {
    const id = index.brandIds.get(slug);
    return (id && id !== brandId && near(id)) || [];
  }).sort((a, b) => a.distance - b.distance)[0];
  const other = major ?? near();
  if (other) return other.paint;
  const closest = (brand?: string) =>
    hexes.flatMap((hex) => nearestPaint(index, hex, { brandId: brand, avoid }) ?? []).sort((x, y) => x.distance - y.distance)[0];
  const ownBest = closest(brandId);
  if (ownBest && ownBest.distance < VERY_SIMILAR_MAX) return ownBest.paint;
  return closest()?.paint ?? null;
}

/** The generated palettes as real paints. A palette missing a paint is left out. */
export function paintPairings(index: PaintIndex, color: { hex: string; brandId: string }): PaintPairing[] {
  const place = (paint: ClosestPaint, desc: string): PairingPaint => ({
    name: paint.name,
    hex: paint.hex,
    number: paint.color_number,
    brandName: paint.brand.name,
    brandSlug: paint.brand.slug,
    slug: paint.slug,
    desc,
  });
  const accents: string[] = [];
  return generatePairings(color.hex).flatMap((p) => {
    const trim = pickPaint(index, [p.trim.hex], color.brandId, [color.hex]);
    const accent = trim && pickPaint(index, p.accent.hexes, color.brandId, [color.hex, trim.hex, ...accents]);
    if (!trim || !accent) return [];
    accents.push(accent.hex);
    return [{ name: p.name, description: p.description, trim: place(trim, p.trim.desc), accent: place(accent, p.accent.desc) }];
  });
}
