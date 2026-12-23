// The generated palettes in the color page's room preview, and the real paints
// they resolve to. Pure, so it runs in tests without the generated catalog.

import { NEARLY_IDENTICAL_MAX, VERY_SIMILAR_MAX } from "./closeness";
import { nearestPaint, type ClosestPaint, type PaintIndex } from "./closest-paint";

function hexToHsl(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l * 100];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return [h * 360, s * 100, l * 100];
}

function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s = s / 100;
  l = l / 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

// Fixed targets, picked so Sherwin-Williams, Benjamin Moore and Behr all have a
// nearly identical paint (grid search over the catalog, 2026-12-23).
const EARTHY = { onLight: "#8d7f6d", onMid: "#624f47", onDark: "#c6b6a9" };
const BLUE_GRAY = { onLight: "#5e717d", onMid: "#405064", onDark: "#b8c5cc" };
const GRAY_GREEN = { onLight: "#6f8073", onMid: "#43564e", onDark: "#b1beb4" };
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
  const [h, s, l] = hexToHsl(hex);
  const isDark = l < 40;
  // A true gray has no hue of its own (0 would read as red), so it goes to slate.
  const isNeutral = s < 4;
  // A darkened yellow turns olive, so yellows and yellow creams get slate as well.
  const isYellow = !isDark && s > 35 && h >= 38 && h <= 75;
  const depth = isDark ? "onDark" : l < 65 ? "onMid" : "onLight";
  const tonal = [28, 25, 31, 22, 34].map((step) =>
    // Darkened as is, a yellow goes olive; leaning it to orange gives ochre.
    isYellow && depth === "onLight"
      ? hslToHex(h - 9, Math.min(s, 44), l - step)
      : hslToHex(h, Math.min(s, 30), depth === "onLight" ? l - step : depth === "onMid" ? Math.min(l + step - 6, 86) : l + step + 4),
  );
  const deep = [24, 26, 22, 28].flatMap((step) => [24, 16].map((cap) => hslToHex(h, Math.min(s, cap), isDark ? 108 - step : step)));
  const isBlue = s >= 8 && h >= 185 && h <= 260;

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
      trim: { hex: hslToHex(35, 20, 90), desc: "A warm off-white that softens the edges." },
      accent: {
        hexes: [EARTHY[depth]],
        desc: "An earthy brown that warms the room.",
      },
    },
    {
      name: "Cool Modern",
      description: `Pale gray trim with a muted ${isBlue ? "gray-green" : "blue-gray"} accent`,
      trim: { hex: hslToHex(210, 8, 85), desc: "A pale gray with a little blue in it." },
      accent: {
        hexes: [(isBlue ? GRAY_GREEN : BLUE_GRAY)[depth]],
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
 * `hexes` are shades that would all do, best first.
 * The page's own brand comes first, so the whole palette can come from one store.
 * Another brand is used when it has a nearly identical paint and the page's
 * brand does not (Philip, 2026-12-23). When no brand has one, the page's brand
 * keeps the place unless its best is a visible difference.
 */
export function pickPaint(index: PaintIndex, hexes: readonly string[], brandId: string, avoid: readonly string[]): ClosestPaint | null {
  for (const hex of hexes) {
    const near = nearestPaint(index, hex, { brandId, avoid });
    if (near && near.distance < NEARLY_IDENTICAL_MAX) return near.paint;
  }
  const hex = hexes[0];
  const own = nearestPaint(index, hex, { brandId, avoid });
  const any = nearestPaint(index, hex, { avoid });
  if (any && any.distance < NEARLY_IDENTICAL_MAX) {
    const major = MAJOR_BRANDS.flatMap((slug) => {
      const id = index.brandIds.get(slug);
      const hit = id && id !== brandId ? nearestPaint(index, hex, { brandId: id, avoid }) : null;
      return hit && hit.distance < NEARLY_IDENTICAL_MAX ? [hit] : [];
    }).sort((a, b) => a.distance - b.distance)[0];
    return (major ?? any).paint;
  }
  return (own && own.distance < VERY_SIMILAR_MAX ? own : (any ?? own))?.paint ?? null;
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
  return generatePairings(color.hex).flatMap((p) => {
    const trim = pickPaint(index, [p.trim.hex], color.brandId, [color.hex]);
    const accent = trim && pickPaint(index, p.accent.hexes, color.brandId, [color.hex, trim.hex]);
    if (!trim || !accent) return [];
    return [{ name: p.name, description: p.description, trim: place(trim, p.trim.desc), accent: place(accent, p.accent.desc) }];
  });
}
