// White-reference correction for the photo color identifier.
//
// A visitor can click something in the photo that is white in real life (trim,
// a ceiling, a sheet of paper). Whatever tint that spot has in the photo is
// the color cast added by the camera's white balance and the room's bulbs, so
// removing it from every later sample gets the sample closer to the paint.
//
// The correction is a per-channel gain in linear RGB (a von Kries style
// adjustment). Each channel is scaled so the reference becomes a neutral gray
// at its own luminance. It removes the cast only: it does not brighten or
// darken the photo, because a white in a photo is rarely pure white and
// scaling it up to #FFFFFF would wash out every sample.
//
// When the visitor can say WHICH white it is (printer paper, or a white paint
// we have on file), knownWhiteGain goes further: scaling the spot to that
// white's real color fixes brightness as well as tint, so a dim photo stops
// matching a darker paint. Phones also bend contrast, so both are
// approximations, and the UI says so.

export type Gain = readonly [number, number, number];

// A reference this dark carries too little signal to estimate a cast from,
// and the gains it produces amplify noise.
const MIN_REFERENCE_LUMINANCE = 0.05;
// Gains above this mean the "white" spot was strongly colored (a red wall,
// not trim). Refuse it rather than swing every sample. 4 still accepts white
// trim under a warm incandescent bulb (#FFC080 needs a blue gain of about 2.8).
const MAX_GAIN = 4;

export function srgbToLinear(channel255: number): number {
  const c = channel255 / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function linearToSrgb(linear: number): number {
  const c = Math.min(1, Math.max(0, linear));
  const s = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
  return Math.round(s * 255);
}

// A channel this close to 255 was probably cut off by the camera, so how
// bright (or how tinted) the white really was is lost.
export const CLIPPED_CHANNEL = 250;

export interface KnownWhite {
  id: string;
  label: string;
  /** The surface's real color, or null when we do not know it. */
  hex: string | null;
}

/**
 * Whites a visitor can name. Paint hexes are the ones in our colors table.
 * Paper is taken as neutral at L* 94, about the top of the range for uncoated
 * paper; its blue brightener barely shows under indoor light.
 */
export const KNOWN_WHITES: readonly KnownWhite[] = [
  { id: "paper", label: "White printer paper", hex: "#eeeeee" },
  { id: "sw-extra-white", label: "Sherwin-Williams Extra White 7006", hex: "#eeefea" },
  { id: "sw-pure-white", label: "Sherwin-Williams Pure White 7005", hex: "#edece6" },
  { id: "bm-chantilly-lace", label: "Benjamin Moore Chantilly Lace 2121-70", hex: "#f4f6f1" },
  { id: "bm-white-dove", label: "Benjamin Moore White Dove OC-17", hex: "#efeee5" },
  { id: "behr-ultra-pure-white", label: "Behr Ultra Pure White", hex: "#f8f9f3" },
];

/** Trim, a ceiling or anything else white we cannot name: tint only. */
export const UNKNOWN_WHITE: KnownWhite = { id: "other", label: "Not sure", hex: null };

// Brightening more than this stretches a near-black photo into noise. A white
// needing it reads about #6b6b6b in the photo.
const MAX_BRIGHTENING = 6;

function parseHex(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export type WhiteGainResult =
  | { ok: true; gain: Gain }
  | { ok: false; reason: "invalid" | "too-dark" | "too-colorful" | "too-bright" | "uneven" };

/** Per-channel gains that turn `referenceHex` into a neutral gray at the same luminance. */
export function whiteGainFromReference(referenceHex: string): WhiteGainResult {
  const rgb = parseHex(referenceHex);
  if (!rgb) return { ok: false, reason: "invalid" };
  const lin = rgb.map(srgbToLinear) as [number, number, number];
  const luminance = 0.2126729 * lin[0] + 0.7151522 * lin[1] + 0.072175 * lin[2];
  if (luminance < MIN_REFERENCE_LUMINANCE || lin.some((c) => c <= 0)) {
    return { ok: false, reason: "too-dark" };
  }
  const gain = lin.map((c) => luminance / c) as [number, number, number];
  if (gain.some((g) => g > MAX_GAIN || g < 1 / MAX_GAIN)) {
    return { ok: false, reason: "too-colorful" };
  }
  return { ok: true, gain };
}

/**
 * Per-channel gains that turn `referenceHex` (the white as photographed) into
 * `knownHex` (the same white in real life), so brightness is corrected too.
 */
export function knownWhiteGain(referenceHex: string, knownHex: string): WhiteGainResult {
  const rgb = parseHex(referenceHex);
  const known = parseHex(knownHex);
  if (!rgb || !known) return { ok: false, reason: "invalid" };
  if (rgb.some((c) => c >= CLIPPED_CHANNEL)) return { ok: false, reason: "too-bright" };
  // Same "is this plausibly white, and bright enough to read" test as tint-only.
  const cast = whiteGainFromReference(referenceHex);
  if (!cast.ok) return cast;
  if (luma(...known) / luma(...rgb) > MAX_BRIGHTENING) return { ok: false, reason: "too-dark" };
  const gain = rgb.map((c, i) => srgbToLinear(known[i]) / srgbToLinear(c)) as [number, number, number];
  return { ok: true, gain };
}

/**
 * The gain for a tapped white: tint and brightness when we know the white,
 * else tint only. `patch` is the RGBA pixels around the tap; a known white is
 * refused when part of the patch is cut off or it straddles an edge.
 */
export function gainForWhite(referenceHex: string, white: KnownWhite, patch: ArrayLike<number>): WhiteGainResult {
  if (!white.hex) return whiteGainFromReference(referenceHex);
  if (clippedShare(patch) > 0.25) return { ok: false, reason: "too-bright" };
  if (isUneven(patch, REFERENCE_SHARE)) return { ok: false, reason: "uneven" };
  return knownWhiteGain(referenceHex, white.hex);
}

/**
 * True when correcting this sample pushes a channel past full brightness: the
 * paint would be brighter than white, so the white was in dimmer light.
 */
export function overshootsWhite(hex: string, gain: Gain): boolean {
  const rgb = parseHex(hex);
  return !!rgb && rgb.some((c, i) => srgbToLinear(c) * gain[i] > 1.02);
}

export type PhotoWarning = "washed-out" | "uneven" | "dim";

// How far a patch may run from light to dark, as a share of its light end. A
// share, not a fixed step, because the same edge or shadow spans fewer steps
// in a dim photo. Set from a phone photo of a textured wall and an envelope
// (2026-12-24): clean paper ran about 7%, the wall about 25%.
const UNEVEN_SHARE = 0.2;
const REFERENCE_SHARE = 0.11;
// Below this many steps it is camera noise, even on a dark paint.
const NOISE_STEPS = 12;
/** If even the photo's brightest areas sit below this linear luminance, the shot is dim. */
const DIM_HIGHLIGHT = 0.3;

function luma(r: number, g: number, b: number): number {
  return 0.2126729 * srgbToLinear(r) + 0.7151522 * srgbToLinear(g) + 0.072175 * srgbToLinear(b);
}

function percentile(values: number[], p: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
}

/** True when the tapped "white" and the paint are the same color in the photo, so one of them is probably a mis-tap. */
export function sameInPhoto(a: string, b: string): boolean {
  const x = parseHex(a);
  const y = parseHex(b);
  return !!x && !!y && x.every((c, i) => Math.abs(c - y[i]) <= 5);
}

/** Largest share of the patch's pixels, over the three channels, that is cut off. */
function clippedShare(patch: ArrayLike<number>): number {
  const n = Math.floor(patch.length / 4);
  if (n === 0) return 0;
  const count = [0, 0, 0];
  for (let i = 0; i < n * 4; i += 4) {
    for (let c = 0; c < 3; c++) if (patch[i + c] >= CLIPPED_CHANNEL) count[c]++;
  }
  return Math.max(...count) / n;
}

/** True when any channel runs from light to dark by more than `share`, so an edge between two colors of equal green still counts. */
function isUneven(patch: ArrayLike<number>, share: number): boolean {
  return [0, 1, 2].some((c) => {
    const values: number[] = [];
    for (let i = c; i < patch.length; i += 4) values.push(patch[i]);
    if (values.length === 0) return false;
    const light = percentile(values, 0.9);
    return light - percentile(values, 0.1) > Math.max(NOISE_STEPS, light * share);
  });
}

/** Luminance of the photo's highlights (95th percentile), from RGBA pixels, reading every `step`th. */
export function highlightLuminance(rgba: ArrayLike<number>, step = 1): number {
  const values: number[] = [];
  for (let i = 0; i + 2 < rgba.length; i += 4 * step) values.push(luma(rgba[i], rgba[i + 1], rgba[i + 2]));
  return values.length === 0 ? 1 : percentile(values, 0.95);
}

/** The one thing most likely to spoil this sample, or null. `patch` is RGBA pixels. */
export function photoWarning(patch: ArrayLike<number>, highlight: number): PhotoWarning | null {
  if (patch.length < 4) return null;
  let clipped = 0;
  for (let i = 0; i + 2 < patch.length; i += 4) {
    if (Math.min(patch[i], patch[i + 1], patch[i + 2]) >= CLIPPED_CHANNEL) clipped++;
  }
  if (clipped > patch.length / 8) return "washed-out";
  if (isUneven(patch, UNEVEN_SHARE)) return "uneven";
  return highlight < DIM_HIGHLIGHT ? "dim" : null;
}

/** Apply a white-reference gain to a sampled hex. Returns lowercase #rrggbb. */
export function applyWhiteGain(hex: string, gain: Gain): string {
  const rgb = parseHex(hex);
  if (!rgb) return hex;
  const toHex = (n: number) => n.toString(16).padStart(2, "0");
  const out = rgb.map((c, i) => linearToSrgb(srgbToLinear(c) * gain[i]));
  return `#${out.map(toHex).join("")}`;
}
