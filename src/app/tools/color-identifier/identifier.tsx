"use client";

import { useState, useRef, useCallback, useEffect, useLayoutEffect } from "react";
import Link from "next/link";
import { trackEvent, trackToolEngagement } from "@/lib/analytics";
import { closenessLabel, photoClosenessLabel } from "@/lib/closeness";
import { BIG_THREE_BRANDS, bigThreeRows, currentFirstRows, isPastColor } from "@/lib/best-per-brand";
import { availabilityLabel } from "@/lib/availability";
import { looksLikePhoto, isHeic, photoErrorMessage } from "@/lib/photo-file";
import {
  applyWhiteGain,
  gainForWhite,
  highlightLuminance,
  KNOWN_WHITES,
  overshootsWhite,
  photoWarning,
  sameInPhoto,
  UNKNOWN_WHITE,
  type Gain,
  type KnownWhite,
  type PhotoWarning,
  type WhiteGainResult,
} from "@/lib/white-reference";
import { RetiredChip } from "@/components/retired-chip";
import type { ColorAvailability } from "@/lib/types";

interface ColorMatch {
  // Missing only on a brand's current color served from an older cached response.
  id?: string;
  name: string;
  hex: string;
  brandName: string;
  brandSlug: string;
  colorSlug: string;
  colorNumber: string | null;
  deltaE: number;
  availability?: ColorAvailability;
}

// Plain-language closeness — site convention: never show the raw Delta E number
// in the UI (same thresholds as the compare tool and embed widget).
function closeness(deltaE: number, fromPhoto: boolean): string {
  return fromPhoto ? photoClosenessLabel(deltaE) : closenessLabel(deltaE);
}

interface BrandRow {
  lead: ColorMatch;
  retired: ColorMatch | null;
}

type Stage = "upload" | "pick" | "results";

const LOOKUP_TIMEOUT_MS = 15_000;
// The current-color lookup only improves rows we already have, so it gets less.
const CURRENT_TIMEOUT_MS = 4_000;

async function fetchJson(url: string, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/** The closest color each brand currently sells, or [] when the lookup fails. */
async function fetchCurrent(hex: string): Promise<ColorMatch[]> {
  try {
    const data = await fetchJson(`/api/hex-nearest?hex=${encodeURIComponent(hex)}`, CURRENT_TIMEOUT_MS);
    const results: { brandName: string; brandSlug: string; match: Omit<ColorMatch, "brandName" | "brandSlug"> | null }[] =
      data.results ?? [];
    return results.flatMap(({ brandName, brandSlug, match }) =>
      match ? [{ ...match, brandName, brandSlug }] : [],
    );
  } catch {
    return [];
  }
}

// Side of the square patch sampled around a click, in canvas pixels. One pixel
// on a phone photo is mostly sensor noise and JPEG artifacts, so neighboring
// clicks landed on different paints. The per-channel median of a 7x7 patch
// ignores stray pixels and returns the same paint for the same spot. A wider
// canvas shows the same photo larger, so the patch grows with it; otherwise a
// computer sampled a much smaller piece of wall than a phone, and on textured
// walls landed on one bump or one shadow.
const MIN_PATCH = 7;
const PATCH_SHARE = 0.027;

function patchSizeFor(canvasWidth: number): number {
  const size = Math.round(canvasWidth * PATCH_SHARE);
  return Math.max(MIN_PATCH, size % 2 === 0 ? size + 1 : size);
}

function medianOf(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

/** Per-channel median color, and the pixels, of a square centered on (x, y), clamped to the canvas. */
function samplePatch(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  x: number,
  y: number,
): { hex: string; patch: Uint8ClampedArray } {
  const size = patchSizeFor(canvasWidth);
  const w = Math.max(1, Math.min(size, canvasWidth));
  const h = Math.max(1, Math.min(size, canvasHeight));
  const half = Math.floor(size / 2);
  const left = Math.min(Math.max(0, x - half), Math.max(0, canvasWidth - w));
  const top = Math.min(Math.max(0, y - half), Math.max(0, canvasHeight - h));
  const data = ctx.getImageData(left, top, w, h).data;
  const r: number[] = [];
  const g: number[] = [];
  const b: number[] = [];
  for (let i = 0; i < data.length; i += 4) {
    r.push(data[i]);
    g.push(data[i + 1]);
    b.push(data[i + 2]);
  }
  const toHex = (n: number) => n.toString(16).padStart(2, "0");
  return { hex: `#${toHex(medianOf(r))}${toHex(medianOf(g))}${toHex(medianOf(b))}`, patch: data };
}

function deviceType(): string {
  if (typeof window === "undefined" || !window.matchMedia) return "unknown";
  return window.matchMedia("(pointer: coarse)").matches ? "mobile" : "desktop";
}

const NEXT_STEP =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-center text-sm font-medium text-gray-900 hover:bg-gray-50";

const WHITE_BUTTON =
  "inline-flex min-h-11 items-center rounded-md border border-gray-300 bg-white px-3 py-1 text-sm font-medium text-gray-900 hover:bg-gray-100";

function normalizeHex(input: string): string | null {
  const v = input.trim().replace(/^#/, "");
  return /^[0-9a-fA-F]{6}$/.test(v) ? `#${v.toLowerCase()}` : null;
}

const WHITE_REJECTED: Record<Extract<WhiteGainResult, { ok: false }>["reason"], string> = {
  invalid: "That spot could not be read. Tap another white spot.",
  "too-dark": "That spot is too dark to use as white. Tap a brighter white surface.",
  "too-colorful": "That spot has too much color to be white. Tap paper, trim or a ceiling.",
  "too-bright": "That white is washed out in the photo. Tap a less bright part of it, or retake the photo without flash or glare.",
  uneven: "That spot crosses an edge or a shadow. Tap the middle of the white area.",
};

const PAPER = KNOWN_WHITES[0];
const WHITE_PAINTS = KNOWN_WHITES.slice(1);

// Worded as "if", because a true black or white paint can look the same to us.
const WARNING_TEXT: Record<PhotoWarning | "brighter-than-white" | "same-as-white", string> = {
  "washed-out": "This spot is washed out in the photo. Unless the paint is a bright white, tap a spot with less glare.",
  uneven: "This spot has texture, shadows or an edge, so the color can be off. Tap a smoother, evenly lit spot, or try a few and compare.",
  dim: "This photo looks dim. Unless the paint really is this dark, correct it with something white.",
  "same-as-white": "The white you tapped and the paint look the same in this photo. Unless the paint is white too, tap the white again.",
  "brighter-than-white": "This spot is in brighter light than the white you tapped. For a better match, tap paint right beside it.",
};

/** The last spot tapped, as the camera saw it. Corrections always start from here, never from a corrected color. */
interface Sample {
  hex: string;
  warning: PhotoWarning | null;
}

export function ColorIdentifier() {
  const [stage, setStage] = useState<Stage>("upload");
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [pickedColor, setPickedColor] = useState<string | null>(null);
  // Null for a typed hex, which has no photo to correct.
  const [sample, setSample] = useState<Sample | null>(null);
  const [matches, setMatches] = useState<ColorMatch[]>([]);
  const [brandRows, setBrandRows] = useState<BrandRow[]>([]);
  // Ready-to-render Samplize sample links, keyed by color id — only for matches
  // with a crawl-confirmed live product page (never deep-link to a 404).
  const [sampleLinks, setSampleLinks] = useState<Record<string, { url: string; affiliate: boolean }>>({});
  const [loading, setLoading] = useState(false);
  const [lookupFailed, setLookupFailed] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  // Where the photo was last tapped, in percent, so the spinner shows there.
  const [tapped, setTapped] = useState({ left: 50, top: 50 });
  // False until the photo is drawn, so a tap can never sample an empty canvas.
  const [photoReady, setPhotoReady] = useState(false);
  const [hexText, setHexText] = useState("");
  const [hexError, setHexError] = useState(false);
  // Optional white reference: per-channel gain and which white gave it.
  const [whiteRef, setWhiteRef] = useState<{ gain: Gain; white: KnownWhite; hex: string } | null>(null);
  // The white the next tap will set, or null when the next tap picks the paint.
  const [pickingWhite, setPickingWhite] = useState<KnownWhite | null>(null);
  // Came from the results to correct them: once a white is set, the last spot is matched again.
  const [correcting, setCorrecting] = useState(false);
  const highlight = useRef(1);
  const [whiteMessage, setWhiteMessage] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const photoFile = useRef<{ name: string; type: string }>({ name: "", type: "" });
  // Ignore a file that finishes reading after a newer one was chosen.
  const fileSeq = useRef(0);
  // Ignore a slow response once a newer lookup has started.
  const lookupSeq = useRef(0);

  useEffect(() => {
    trackToolEngagement("color-identifier", "open");
  }, []);

  // Each stage replaces the last one in the same spot, and a tall photo can
  // leave the visitor scrolled past the top of what replaced it. Bring the new
  // stage into view when its top is off screen, and move focus to it because
  // the control that was just used is gone.
  const lastStage = useRef<Stage>("upload");
  useLayoutEffect(() => {
    if (lastStage.current === stage) return;
    lastStage.current = stage;
    const el = stageRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const top = el.getBoundingClientRect().top;
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    if (top < margin || top > window.innerHeight * 0.6) el.scrollIntoView({ block: "start" });
  }, [stage]);

  // The message sits under the photo, which can be taller than the screen.
  const errorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (lookupFailed) errorRef.current?.scrollIntoView({ block: "center" });
  }, [lookupFailed]);

  /**
   * Forget the lookup in progress, or the failed one waiting on Try again.
   * Call it whenever what was looked up changes: photo, hex or white reference.
   */
  const cancelLookup = useCallback(() => {
    lookupSeq.current++;
    setLoading(false);
    setLookupFailed(false);
  }, []);

  const clearWhiteReference = useCallback(() => {
    cancelLookup();
    setWhiteRef(null);
    setPickingWhite(null);
    setCorrecting(false);
    setWhiteMessage(null);
  }, [cancelLookup]);

  /** Back to the upload box with a message about the file that did not open. */
  const failPhoto = useCallback((file: { name: string; type: string }) => {
    fileSeq.current++;
    cancelLookup();
    trackEvent("identifier_photo_error", { device: deviceType(), photo_format: isHeic(file) ? "heic" : "other" });
    setPhotoError(photoErrorMessage(file));
    setPhotoReady(false);
    setImageSrc(null);
    setStage("upload");
  }, [cancelLookup]);

  const handleFile = useCallback((file: File) => {
    if (!looksLikePhoto(file)) {
      failPhoto(file);
      return;
    }
    const seq = ++fileSeq.current;
    // Drop any lookup still running, now rather than when the file is read, so
    // its results cannot appear in between.
    cancelLookup();
    photoFile.current = { name: file.name, type: file.type };
    setPhotoError(null);
    // GA4 only (not tool_use, not a Plausible goal): measures how many
    // visitors get a photo in, split by device, so the mobile drop-off between
    // upload and pick is visible.
    trackEvent("identifier_upload", { device: deviceType() });
    const reader = new FileReader();
    reader.onerror = () => {
      if (seq === fileSeq.current) failPhoto(file);
    };
    reader.onload = (e) => {
      if (seq !== fileSeq.current) return;
      setPhotoReady(false);
      setImageSrc(e.target?.result as string);
      setStage("pick");
      setPickedColor(null);
      setSample(null);
      setMatches([]);
      setBrandRows([]);
      // A white reference belongs to one photo's lighting.
      clearWhiteReference();
    };
    reader.readAsDataURL(file);
  }, [cancelLookup, clearWhiteReference, failPhoto]);

  const onFileChosen = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    // Allow choosing the same photo again after "Upload different photo".
    e.target.value = "";
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleImageLoad = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;
    if (img.naturalWidth === 0 || img.naturalHeight === 0) {
      failPhoto(photoFile.current);
      return;
    }

    // Scale canvas to fit while preserving aspect ratio
    const maxW = canvas.parentElement?.clientWidth ?? 800;
    const scale = Math.min(1, maxW / img.naturalWidth);
    canvas.width = img.naturalWidth * scale;
    canvas.height = img.naturalHeight * scale;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      failPhoto(photoFile.current);
      return;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    highlight.current = highlightLuminance(ctx.getImageData(0, 0, canvas.width, canvas.height).data, 16);
    setPhotoReady(true);
  }, [failPhoto]);

  /**
   * Fetch matches for a hex and move to the results stage. `again` is a retry
   * or a corrected version of the same spot, not a new identification.
   */
  const lookup = useCallback(async (hex: string, { again = false } = {}) => {
    const seq = ++lookupSeq.current;
    setPickedColor(hex);
    setLoading(true);
    setLookupFailed(false);
    if (!again) trackToolEngagement("color-identifier", "complete", hex);

    try {
      const data = await fetchJson(
        `/api/color-match?hex=${encodeURIComponent(hex)}&perBrand=1`,
        LOOKUP_TIMEOUT_MS,
      );
      if (seq !== lookupSeq.current) return;
      const found: ColorMatch[] = data.matches ?? [];
      const closest = bigThreeRows<ColorMatch>(data.bestPerBrand ?? []);
      // Behr alone has more than a thousand retired colors, so its closest is
      // often one it no longer shows. Wait for the current color rather than
      // swap a card under the visitor's finger.
      const current = closest.some(isPastColor) ? await fetchCurrent(hex) : [];
      if (seq !== lookupSeq.current) return;
      const rows = currentFirstRows(closest, current);
      setMatches(found);
      setBrandRows(rows);
      setLoading(false);
      setStage("results");
      // "complete" fires before the lookup; this one means matches were shown,
      // including after a retry.
      if (rows.length > 0 || found.length > 0) trackEvent("identifier_result", { device: deviceType() });

      // Best-effort: check which matches have a live Samplize sample page so
      // the results can offer the "order a sample" next step. Never blocks or
      // breaks results — no links is a fine outcome.
      setSampleLinks({});
      const ids = [
        ...new Set([...rows.map((row) => row.lead.id), ...found.map((m) => m.id)].filter((id) => id != null)),
      ];
      if (ids.length > 0) {
        try {
          const check = await fetch(
            `/api/samplize-check?ids=${ids.join(",")}&sid=color-identifier`,
          );
          const payload = await check.json();
          if (seq === lookupSeq.current) setSampleLinks(payload.links ?? {});
        } catch {
          // enhancement only
        }
      }
    } catch {
      // Stay on the photo (or the hex form) and say so. An empty result list
      // here would read as "no paint is close to this color".
      if (seq === lookupSeq.current) {
        setLookupFailed(true);
        trackEvent("identifier_lookup_error", { device: deviceType() });
      }
    } finally {
      if (seq === lookupSeq.current) setLoading(false);
    }
  }, []);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas || !photoReady) return;

      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0 || canvas.width === 0 || canvas.height === 0) return;
      const clamp = (n: number, max: number) => Math.min(Math.max(0, n), max - 1);
      const x = clamp(
        Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width),
        canvas.width,
      );
      const y = clamp(
        Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height),
        canvas.height,
      );

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { hex, patch } = samplePatch(ctx, canvas.width, canvas.height, x, y);

      if (pickingWhite) {
        // While correcting, the old results may still be loading sample links,
        // and Cancel goes back to them.
        if (!correcting) cancelLookup();
        const result = gainForWhite(hex, pickingWhite, patch);
        if (!result.ok) {
          // Keep picking, so the next tap can be a better white.
          setWhiteMessage(WHITE_REJECTED[result.reason]);
          return;
        }
        setWhiteRef({ gain: result.gain, white: pickingWhite, hex });
        setPickingWhite(null);
        setWhiteMessage(null);
        trackEvent("identifier_white_reference", { device: deviceType(), reference: pickingWhite.id });
        if (correcting && sample) {
          setCorrecting(false);
          // The gain itself, not state: state has not updated yet.
          void lookup(applyWhiteGain(sample.hex, result.gain), { again: true });
        }
        return;
      }

      setTapped({ left: ((x + 0.5) / canvas.width) * 100, top: ((y + 0.5) / canvas.height) * 100 });
      const warning = photoWarning(patch, highlight.current);
      if (warning) trackEvent("identifier_photo_warning", { device: deviceType(), warning });
      setSample({ hex, warning });
      void lookup(whiteRef ? applyWhiteGain(hex, whiteRef.gain) : hex);
    },
    [pickingWhite, whiteRef, correcting, sample, lookup, photoReady, cancelLookup],
  );

  const handleHexSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hex = normalizeHex(hexText);
    if (!hex) {
      setHexError(true);
      return;
    }
    setHexError(false);
    setPhotoError(null);
    // A photo still being read must not replace the hex result.
    fileSeq.current++;
    setImageSrc(null);
    setSample(null);
    clearWhiteReference();
    // GA4 only: how many visitors use the hex field instead of a photo.
    trackEvent("identifier_hex_lookup", { device: deviceType() });
    void lookup(hex);
  };

  const resetToUpload = () => {
    cancelLookup();
    fileSeq.current++;
    setPhotoError(null);
    setPhotoReady(false);
    setStage("upload");
    setImageSrc(null);
    setPickedColor(null);
    setSample(null);
    setMatches([]);
    setBrandRows([]);
    clearWhiteReference();
  };

  const resetToPick = () => {
    setStage("pick");
    setPickedColor(null);
    setSample(null);
    setMatches([]);
    setBrandRows([]);
    // The photo mounts again with this stage and redraws itself on load.
    setPhotoReady(false);
  };

  /** Back to the photo to tap a white, keeping the spot and its results. */
  const startCorrection = (white: KnownWhite) => {
    setCorrecting(true);
    setPickingWhite(white);
    setWhiteMessage(null);
    setPhotoReady(false);
    setStage("pick");
  };

  const cancelPickingWhite = () => {
    setPickingWhite(null);
    setWhiteMessage(null);
    if (correcting) {
      setCorrecting(false);
      setStage("results");
    }
  };

  const chooseWhite = (white: KnownWhite) => {
    if (!correcting) cancelLookup();
    setPickingWhite(white);
    setWhiteMessage(null);
  };

  // Named here because the result cards reuse `sample` for their order link.
  const fromPhoto = sample !== null;
  let warning: keyof typeof WARNING_TEXT | null = null;
  if (sample) {
    const known = !!whiteRef?.white.hex;
    if (whiteRef && sameInPhoto(sample.hex, whiteRef.hex)) warning = "same-as-white";
    else if (sample.warning && !(sample.warning === "dim" && known)) warning = sample.warning;
    else if (whiteRef && known && overshootsWhite(sample.hex, whiteRef.gain)) warning = "brighter-than-white";
  }
  // Offer a white until one has fixed brightness, and again if it looks wrong.
  const offerWhite = !whiteRef?.white.hex || warning === "same-as-white" || warning === "brighter-than-white";

  const lookupError = lookupFailed && pickedColor && (
    <div ref={errorRef} role="alert" className="mt-4 flex max-w-3xl flex-wrap items-center gap-3 rounded-lg border border-gray-300 bg-white p-3">
      <p className="min-w-0 flex-1 text-sm text-rose-700">
        We couldn&apos;t look up that color. Check your connection and try again.
      </p>
      <button
        type="button"
        onClick={() => void lookup(pickedColor, { again: true })}
        className="min-h-11 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50"
      >
        Try again
      </button>
    </div>
  );

  return (
    <div ref={stageRef} tabIndex={-1} className="mt-8 scroll-mt-24 outline-none">
      {/* Upload Stage */}
      {stage === "upload" && (
        <div>
          {photoError && (
            <p role="alert" className="mb-4 rounded-lg border border-gray-300 bg-white p-3 text-sm text-rose-700">
              {photoError}
            </p>
          )}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-8 transition-colors hover:border-blue-400 hover:bg-blue-50/30"
          >
            <svg
              className="mb-4 h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"
              />
            </svg>
            {/* Touch screens get the camera button; there is nothing to drag. */}
            <p className="mb-2 text-center text-sm font-medium text-gray-700 pointer-coarse:hidden">
              Drop an image here or choose a photo
            </p>
            <p className="mb-2 hidden text-center text-sm font-medium text-gray-700 pointer-coarse:block">
              Take a photo of the paint, or choose one you have
            </p>
            <p className="mb-4 text-center text-xs text-gray-500">
              JPG, PNG, or any image format
            </p>
            <div className="flex w-full max-w-xs flex-col items-stretch gap-3 pointer-fine:w-auto">
              <label className="hidden min-h-11 cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-600 pointer-coarse:inline-flex">
                Take a photo
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="sr-only"
                  onChange={(e) => {
                    // GA4 only. Counted beside identifier_upload, which fires too.
                    if (e.target.files?.[0]) trackEvent("identifier_camera_photo", { device: deviceType() });
                    onFileChosen(e);
                  }}
                />
              </label>
              {/* No capture attribute here: it forces the camera and hides the
                  photo library, where many room photos already are. */}
              <label className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-600 pointer-coarse:border pointer-coarse:border-gray-300 pointer-coarse:bg-white pointer-coarse:text-gray-900 pointer-coarse:hover:bg-gray-50">
                Choose a photo
                <input type="file" accept="image/*" className="sr-only" onChange={onFileChosen} />
              </label>
            </div>
          </div>

          {/* Hex input: for a color already known as a code (from a design
              file, a website or a color picker app), no photo needed. */}
          <form
            onSubmit={handleHexSubmit}
            className="mt-4 flex flex-wrap items-center gap-2"
            noValidate
          >
            <label htmlFor="identifier-hex" className="text-sm font-medium text-gray-700">
              Or enter a hex code
            </label>
            <div className="flex items-center rounded-lg border border-gray-300 bg-white px-2">
              <span className="text-sm text-gray-400">#</span>
              <input
                id="identifier-hex"
                type="text"
                value={hexText}
                onChange={(e) => {
                  setHexText(e.target.value);
                  setHexError(false);
                  cancelLookup();
                }}
                maxLength={7}
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                placeholder="D6D0C4"
                aria-invalid={hexError}
                aria-describedby={hexError ? "identifier-hex-error" : undefined}
                className="w-24 bg-transparent px-1 py-2 font-mono text-base uppercase text-gray-900 outline-none sm:text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              {loading ? "Finding matches..." : "Find matches"}
            </button>
            {hexError && (
              <p id="identifier-hex-error" className="w-full text-xs text-rose-600">
                Enter six hex digits, like D6D0C4.
              </p>
            )}
          </form>
          {lookupError}
        </div>
      )}

      {/* Pick Stage */}
      {stage === "pick" && imageSrc && (
        <div>
          <p className="mb-4 text-sm text-gray-600" aria-live="polite">
            {pickingWhite
              ? pickingWhite.id === PAPER.id
                ? "Now tap or click the white paper in your photo."
                : "Now tap or click the white trim, ceiling or door in your photo."
              : "Tap or click the paint in your photo to find its closest colors."}
          </p>
          {/* Hidden image element for loading */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imageRef}
            src={imageSrc}
            alt=""
            className="hidden"
            onLoad={handleImageLoad}
            onError={() => failPhoto(photoFile.current)}
          />
          <div className="relative w-full max-w-3xl">
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              className={`block w-full cursor-crosshair rounded-lg border ${
                pickingWhite ? "border-blue-500 ring-2 ring-blue-200" : "border-gray-200"
              }`}
            />
            {loading && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-md"
                style={{ left: `${tapped.left}%`, top: `${tapped.top}%` }}
              >
                <span className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
              </span>
            )}
          </div>

          {/* Optional white reference */}
          <div className="mt-3 max-w-3xl rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs text-gray-600">
            {pickingWhite ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                {pickingWhite.id === PAPER.id ? (
                  <p className="min-w-0 flex-1">
                    The paper should be plain white, flat against the wall and in
                    the same light as the paint.
                  </p>
                ) : (
                  <label className="min-w-0 flex-1">
                    Know which white it is? We can fix brightness too.
                    <select
                      value={pickingWhite.id}
                      onChange={(e) =>
                        chooseWhite(WHITE_PAINTS.find((w) => w.id === e.target.value) ?? UNKNOWN_WHITE)
                      }
                      className="mt-1 block min-h-11 w-full max-w-xs rounded-md border border-gray-300 bg-white px-2 text-base text-gray-900 sm:text-sm"
                    >
                      <option value={UNKNOWN_WHITE.id}>{UNKNOWN_WHITE.label}</option>
                      {WHITE_PAINTS.map((w) => (
                        <option key={w.id} value={w.id}>{w.label}</option>
                      ))}
                    </select>
                  </label>
                )}
                <button type="button" onClick={cancelPickingWhite} className={WHITE_BUTTON}>
                  Cancel
                </button>
              </div>
            ) : whiteRef ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <p className="min-w-0 flex-1">
                  {whiteRef.white.hex
                    ? "White set. Your samples are corrected for tint and brightness. This is an approximation, not a measurement."
                    : "White set. Your samples are corrected for tint. This does not fix a photo that is too dark or too bright."}
                </p>
                <button type="button" onClick={clearWhiteReference} className={WHITE_BUTTON}>
                  Clear white
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <p className="w-full">
                  Optional: is there something white in the photo? Tapping it first
                  corrects the match. Plain paper held beside the paint works best.
                </p>
                <button type="button" onClick={() => chooseWhite(PAPER)} className={WHITE_BUTTON}>
                  White paper
                </button>
                <button type="button" onClick={() => chooseWhite(UNKNOWN_WHITE)} className={WHITE_BUTTON}>
                  White trim or ceiling
                </button>
              </div>
            )}
            {whiteMessage && <p role="alert" className="mt-2 text-rose-700">{whiteMessage}</p>}
          </div>

          {loading && (
            <div role="status" className="mt-4 flex items-center gap-2 text-sm text-gray-600">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
              Finding matches...
            </div>
          )}
          {lookupError}
          <button
            onClick={resetToUpload}
            className="mt-4 text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            &larr; Upload different photo
          </button>
        </div>
      )}

      {/* Results Stage */}
      {stage === "results" && pickedColor && (
        <div>
          <div className="mb-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3">
              <div
                className="h-12 w-12 rounded-lg border border-gray-200"
                style={{ backgroundColor: pickedColor }}
              />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {imageSrc ? "Sampled Color" : "Your Color"}
                </p>
                <p className="font-mono text-sm text-gray-600">
                  {pickedColor.toUpperCase()}
                </p>
                {sample && whiteRef && (
                  <p className="text-xs text-gray-500">
                    Corrected from {sample.hex.toUpperCase()} using{" "}
                    {whiteRef.white.id === PAPER.id ? "white paper" : whiteRef.white.hex ? whiteRef.white.label : "your white"}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {imageSrc && (
                <button
                  onClick={resetToPick}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Pick another spot
                </button>
              )}
              <button
                onClick={resetToUpload}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                {imageSrc ? "Upload different photo" : "Try another color or a photo"}
              </button>
            </div>
          </div>

          {sample && (warning || offerWhite) && (
            <div className="mb-6 max-w-3xl rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700">
              {warning && <p role="status">{WARNING_TEXT[warning]}</p>}
              {offerWhite && (
                <div className={`flex flex-wrap items-center gap-2 ${warning ? "mt-3" : ""}`}>
                  {(!warning || warning === "washed-out" || warning === "uneven") && (
                    <p className="w-full">
                      Not the color you expected? Tap something white in the photo to correct it.
                    </p>
                  )}
                  <button type="button" onClick={() => startCorrection(PAPER)} className={WHITE_BUTTON}>
                    White paper
                  </button>
                  <button type="button" onClick={() => startCorrection(UNKNOWN_WHITE)} className={WHITE_BUTTON}>
                    White trim or ceiling
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Closest in each of the three biggest brands. The overall list
              below is often one or two catalogs deep, so a visitor shopping
              at Sherwin-Williams, Benjamin Moore or Behr may not see their
              brand in it. */}
          {brandRows.length > 0 && (
            <div className="mb-8">
              <h2 className="mb-3 text-sm font-semibold text-gray-900">
                Closest in Sherwin-Williams, Benjamin Moore and Behr
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {brandRows.map(({ lead: m, retired }) => {
                  const sample = m.id ? sampleLinks[m.id] : undefined;
                  return (
                    <div
                      key={m.brandSlug}
                      className="flex flex-col rounded-lg border border-gray-200 bg-white transition-shadow hover:shadow-md"
                    >
                      <Link
                        href={`/colors/${m.brandSlug}/${m.colorSlug}`}
                        className="flex flex-1 items-start gap-3 p-3"
                      >
                        <div
                          className="h-14 w-14 shrink-0 rounded-lg border border-gray-200"
                          style={{ backgroundColor: m.hex }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                            {BIG_THREE_BRANDS.find((b) => b.slug === m.brandSlug)?.name ?? m.brandName}
                          </p>
                          <p className="truncate font-medium text-gray-900">{m.name}</p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
                            <span>
                              {m.colorNumber ? `${m.colorNumber} · ` : ""}
                              {closeness(m.deltaE, fromPhoto)}
                            </span>
                            <RetiredChip
                              availability={m.availability}
                              className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gray-500"
                            />
                          </p>
                          <p className="mt-1 whitespace-nowrap text-sm font-semibold text-blue-700">View color →</p>
                        </div>
                      </Link>
                      {sample && (
                        <a
                          href={sample.url}
                          target="_blank"
                          rel={`${sample.affiliate ? "sponsored " : ""}nofollow noopener noreferrer`}
                          className="border-t border-gray-200 px-3 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50/50"
                        >
                          Order a peel-and-stick sample →
                        </a>
                      )}
                      {retired && (
                        <Link
                          href={`/colors/${retired.brandSlug}/${retired.colorSlug}`}
                          className="flex items-center gap-2 border-t border-gray-200 px-3 py-3 text-xs text-gray-600 hover:underline"
                        >
                          <span
                            className="h-5 w-5 shrink-0 rounded border border-gray-200"
                            style={{ backgroundColor: retired.hex }}
                          />
                          <span className="min-w-0">
                            {availabilityLabel(retired.availability)}: {retired.name}
                            {retired.colorNumber ? ` ${retired.colorNumber}` : ""}, {closeness(retired.deltaE, fromPhoto).toLowerCase()}
                          </span>
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-gray-500">
                {fromPhoto
                  ? "These match the color in your photo, which can differ from the real paint. Confirm with a physical sample on your wall before you buy."
                  : "Digital matches, so confirm with a physical sample on your wall before you buy."}
              </p>
            </div>
          )}

          {/* Next steps sit above the ten-card list: below it, phone visitors
              had to scroll past every card to find them. */}
          {matches.length > 0 && (
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {matches.length > 1 && (
                <Link
                  href={`/compare?color1=${matches[0].id}&color2=${matches[1].id}`}
                  onClick={() =>
                    trackEvent("cta_click", {
                      cta_label: "identifier_compare_top_two",
                      color_name: matches[0].name,
                      color_brand: matches[0].brandSlug,
                    })
                  }
                  className={NEXT_STEP}
                >
                  Compare {matches[0].name} and {matches[1].name}
                </Link>
              )}
              <Link
                href={`/tools/hex-to-paint-color?hex=${pickedColor.replace("#", "")}`}
                onClick={() => trackEvent("cta_click", { cta_label: "identifier_every_brand" })}
                className={NEXT_STEP}
              >
                See the closest current color in every brand
              </Link>
            </div>
          )}

          {matches.length > 0 ? (
            <>
              {brandRows.length > 0 && (
                <h2 className="mb-3 text-sm font-semibold text-gray-900">
                  Closest across all brands
                </h2>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {matches.map((match) => {
                  const sample = match.id ? sampleLinks[match.id] : undefined;
                  return (
                    <div
                      key={match.id}
                      className="flex flex-col rounded-lg border border-gray-200 transition-shadow hover:shadow-md"
                    >
                      <Link
                        href={`/colors/${match.brandSlug}/${match.colorSlug}`}
                        className="flex flex-1 items-center gap-4 p-4"
                      >
                        <div
                          className="h-12 w-12 shrink-0 rounded-lg border border-gray-200"
                          style={{ backgroundColor: match.hex }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-gray-900">
                            {match.name}
                          </p>
                          <p className="text-sm text-gray-500">{match.brandName}</p>
                          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-gray-400">
                            <span>
                              {match.hex.toUpperCase()} &middot; {closeness(match.deltaE, fromPhoto)}
                            </span>
                            <RetiredChip
                              availability={match.availability}
                              className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gray-500"
                            />
                          </p>
                        </div>
                      </Link>
                      {sample && (
                        <a
                          href={sample.url}
                          target="_blank"
                          rel={`${sample.affiliate ? "sponsored " : ""}nofollow noopener noreferrer`}
                          className="border-t border-gray-100 px-4 py-2.5 text-xs font-semibold text-blue-700 hover:bg-blue-50/50"
                        >
                          Order a peel-and-stick sample →
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="text-sm text-gray-500">
              No close paint matches found for this color.
            </p>
          )}
          {matches.length > 0 && Object.values(sampleLinks).some((l) => l.affiliate) && (
            <p className="mt-4 text-xs text-gray-400">
              Sample links are affiliate links. If you buy through them, Paint
              Color HQ may earn a small commission at no extra cost to you.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
