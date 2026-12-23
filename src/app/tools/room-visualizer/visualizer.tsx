"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { trackToolEngagement, trackEvent } from "@/lib/analytics";
import { CopyLinkButton } from "@/components/copy-link-button";
import { TrackedLink } from "@/components/tracked-link";
import { ROOMS, type Surface } from "@/lib/rooms";
import { RoomCanvas } from "@/components/room-canvas";
import { RetiredChip } from "@/components/retired-chip";
import { BIG_THREE_BRANDS, bigThreeRows } from "@/lib/best-per-brand";
import { closenessLabel } from "@/lib/closeness";
import type { ColorAvailability } from "@/lib/types";
import { UNPAINTED_CABINETS, VISUALIZER_PRESETS, presetForHex } from "@/lib/visualizer-presets";
import { AddPaletteToProject } from "@/components/add-palette-to-project";
import { renderRoomJpeg } from "@/lib/visualizer-download";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type RegionId = "walls" | "accentWall" | "trim" | "windows" | "cabinets";

interface PaintMatch {
  id: string;
  name: string;
  hex: string;
  brandName: string;
  brandSlug: string;
  colorSlug: string;
  colorNumber: string | null;
  deltaE: number;
  availability?: ColorAvailability;
}

interface MatchPayload {
  matches?: PaintMatch[];
  bestPerBrand?: PaintMatch[];
}

// ---------------------------------------------------------------------------
// Region metadata
// ---------------------------------------------------------------------------

const REGIONS: { id: RegionId; label: string; surface: Surface }[] = [
  { id: "walls", label: "Main", surface: "main" },
  { id: "accentWall", label: "Accent", surface: "accent" },
  { id: "trim", label: "Trim", surface: "trim" },
  { id: "windows", label: "Windows", surface: "window" },
  { id: "cabinets", label: "Cabinets", surface: "cabinets" },
];

const SURFACE_TO_REGION: Record<Surface, RegionId> = {
  main: "walls",
  accent: "accentWall",
  trim: "trim",
  window: "windows",
  cabinets: "cabinets",
};

const DEFAULT_COLORS: Record<RegionId, string> = {
  walls: "#D6D0C4",
  accentWall: "#5B7FA5",
  trim: "#FFFFFF",
  windows: "#F4F3EF",
  cabinets: `#${UNPAINTED_CABINETS}`,
};

/** Quiet period before a picker drag or hex edit counts as one "use". */
const TRACK_SETTLE_MS = 800;

/** Regions where pop colors can be tried */
const POP_REGIONS: RegionId[] = ["walls", "accentWall"];

/** Project color role each region saves as (the dashboard groups by it and links back with it). */
const REGION_ROLE: Record<RegionId, string> = {
  walls: "walls",
  accentWall: "accent",
  trim: "trim",
  windows: "windows",
  cabinets: "cabinets",
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface RoomVisualizerProps {
  initialColors?: Partial<Record<RegionId, string>>;
  /** Extra color options per region (for toggling between alternatives) */
  colorOptions?: Partial<Record<RegionId, string[]>>;
  /** Pop colors shown as a separate section on walls/accent wall */
  popColors?: string[];
  /** Room to open on (e.g. passed from a color page's preview) */
  initialRoomId?: string;
}

export function RoomVisualizer({ initialColors, colorOptions, popColors, initialRoomId }: RoomVisualizerProps) {
  // The colors the page opened with (URL or color-page colors over the
  // defaults). Reset returns here, not to the bare defaults.
  const merged = useMemo(
    () => (initialColors ? { ...DEFAULT_COLORS, ...initialColors } : DEFAULT_COLORS),
    [initialColors],
  );
  const [colors, setColors] = useState(merged);
  const [selected, setSelected] = useState<RegionId>("walls");
  const [roomIdx, setRoomIdx] = useState(() => Math.max(0, ROOMS.findIndex((r) => r.id === initialRoomId)));
  const [hexInput, setHexInput] = useState(merged.walls.replace("#", ""));
  const [matches, setMatches] = useState<PaintMatch[]>([]);
  const [bestPerBrand, setBestPerBrand] = useState<PaintMatch[]>([]);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);

  const showPayload = (data: MatchPayload) => {
    setMatches(data.matches ?? []);
    setBestPerBrand(data.bestPerBrand ?? []);
  };
  const clearMatches = () => {
    setMatches([]);
    setBestPerBrand([]);
  };

  const room = ROOMS[roomIdx];
  // Rooms only offer the surfaces they have (not every room has paintable windows).
  const regions = REGIONS.filter((r) => room.masks[r.surface]);
  const surfaceColors = useMemo(
    () => ({
      main: colors.walls,
      accent: colors.accentWall,
      trim: colors.trim,
      window: colors.windows,
      cabinets: colors.cabinets,
    }),
    [colors],
  );

  useEffect(() => {
    trackToolEngagement("room-visualizer", "open");
  }, []);

  // The native picker fires onChange on every drag tick. Tracking each tick
  // made one drag look like dozens of uses, so continuous inputs track once,
  // after the value has settled.
  const trackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (trackTimer.current) clearTimeout(trackTimer.current);
  }, []);
  const trackUseSettled = (hex: string) => {
    if (trackTimer.current) clearTimeout(trackTimer.current);
    trackTimer.current = setTimeout(() => {
      trackTimer.current = null;
      trackToolEngagement("room-visualizer", "use", hex);
    }, TRACK_SETTLE_MS);
  };

  // Show a new hex in the input. Matches belong to the hex, so they are
  // cleared only when it changes (the effect below refetches for the new one).
  const showHex = (hex: string) => {
    const next = hex.replace("#", "");
    if (next.toUpperCase() !== hexInput.toUpperCase()) clearMatches();
    setHexInput(next);
  };

  const selectRegion = (id: RegionId) => {
    setSelected(id);
    showHex(colors[id]);
  };

  const changeRoom = (idx: number) => {
    setRoomIdx(idx);
    const next = ROOMS[idx];
    if (!REGIONS.some((r) => r.id === selected && next.masks[r.surface])) selectRegion("walls");
  };

  /** Paint the selected region and sync the hex input. Does not track. */
  const setRegionColor = (hex: string) => {
    const normalized = hex.startsWith("#") ? hex : `#${hex}`;
    setColors((prev) => ({ ...prev, [selected]: normalized }));
    showHex(normalized);
    return normalized;
  };

  /** A discrete choice (swatch or match click): one click is one use. */
  const applyColor = (hex: string) => {
    const normalized = setRegionColor(hex);
    trackToolEngagement("room-visualizer", "use", normalized);
  };

  const handlePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    trackUseSettled(setRegionColor(e.target.value));
  };

  const handleHexInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
    if (val.length === 6) {
      trackUseSettled(setRegionColor(val));
    } else {
      setHexInput(val);
    }
  };

  const findMatches = async () => {
    if (hexInput.length !== 6) return;
    setLoading(true);
    trackToolEngagement("room-visualizer", "complete", hexInput);
    try {
      const res = await fetch(`/api/color-match?hex=${hexInput}&perBrand=1`);
      showPayload(await res.json());
    } catch {
      clearMatches();
    }
    setLoading(false);
  };

  // Load real paint matches whenever the color settles, so every color a
  // visitor tries comes with named paints to open. Before this, matches only
  // appeared after the button, and most visitors left after one page.
  useEffect(() => {
    if (hexInput.length !== 6) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/color-match?hex=${hexInput}&perBrand=1`, { signal: controller.signal });
        const data: MatchPayload = await res.json();
        setMatches(data.matches ?? []);
        setBestPerBrand(data.bestPerBrand ?? []);
      } catch {
        // Aborted by a newer color, or offline: keep the current list.
      }
    }, 600);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [hexInput]);

  const resetColors = () => {
    setColors(merged);
    showHex(merged[selected]);
  };

  const brandRows = bigThreeRows(bestPerBrand);

  // Regions a room save includes: every wall, plus trim, windows and cabinets
  // once they differ from the unpainted default the visualizer opens with.
  const savedRegions = regions.filter(
    (r) => POP_REGIONS.includes(r.id) || colors[r.id].toUpperCase() !== DEFAULT_COLORS[r.id].toUpperCase(),
  );

  /**
   * The catalog paint for each saved region: a preset is that exact paint, any
   * other color its closest match. A paint already on an earlier region is
   * skipped, since a project holds each paint once.
   */
  const resolveRoomColors = async () => {
    const out: { colorId: string; role: string }[] = [];
    const seen = new Set<string>();
    for (const r of savedRegions) {
      let id = presetForHex(colors[r.id])?.id;
      if (!id) {
        const res = await fetch(`/api/color-match?hex=${colors[r.id].replace("#", "")}`);
        const data: MatchPayload = await res.json();
        id = data.matches?.[0]?.id;
      }
      if (id && !seen.has(id)) {
        seen.add(id);
        out.push({ colorId: id, role: REGION_ROLE[r.id] });
      }
    }
    trackEvent("cta_click", { cta_label: "visualizer_save_room", room: room.id });
    return out;
  };

  // Same params page.tsx reads on load, so the link reopens this room with
  // these colors. The choices that came in on the URL are passed back through,
  // so a copied link or a sign-in keeps them: current color first, then the rest.
  const sharePath = () => {
    const hex = (h: string) => h.replace("#", "").toUpperCase();
    const choices = (id: RegionId) => [...new Set([colors[id], ...(colorOptions?.[id] ?? [])].map(hex))].join(",");
    const params = new URLSearchParams({
      walls: choices("walls"),
      accent: choices("accentWall"),
      trim: choices("trim"),
      windows: choices("windows"),
      cabinets: choices("cabinets"),
      room: room.id,
    });
    if (popColors && popColors.length > 0) params.set("pop", popColors.map(hex).join(","));
    return `/tools/room-visualizer?${params}`;
  };
  const shareUrl = () => `${window.location.origin}${sharePath()}`;

  // Saves the room as a JPEG with a credit band naming the colors it shows, so a
  // blogger's readers can find them.
  const downloadImage = async () => {
    setDownloading(true);
    setDownloadError(false);
    let url: string | undefined;
    try {
      // Same surfaces a project save takes: both walls always, the rest once repainted.
      const painted = savedRegions.map((r) => ({ label: r.id === "walls" ? "Walls" : r.label, hex: colors[r.id] }));
      const blob = await renderRoomJpeg(room, surfaceColors, painted);
      url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `paintcolorhq-${room.id}-${colors.walls.replace("#", "").toLowerCase()}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      trackEvent("cta_click", { cta_label: "visualizer_download_image", room: room.id });
    } catch {
      setDownloadError(true);
    } finally {
      // Give the browser a moment to start the download before the URL goes away.
      if (url) setTimeout(() => URL.revokeObjectURL(url!), 1000);
      setDownloading(false);
    }
  };

  return (
    <div className="mt-8 pch-viz">
      {/* ---- Room picker ---- */}
      {ROOMS.length > 1 && (
        <div className="mb-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-primary">Choose a room</p>
          <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
            {ROOMS.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                onClick={() => changeRoom(idx)}
                aria-pressed={roomIdx === idx}
                className={`w-36 shrink-0 overflow-hidden rounded-xl border-2 text-left transition-all ${
                  roomIdx === idx
                    ? "border-primary shadow-sm"
                    : "border-transparent hover:border-outline-variant"
                }`}
              >
                <Image
                  src={r.image}
                  alt=""
                  width={288}
                  height={161}
                  sizes="144px"
                  className="block h-auto w-full"
                />
                <span className="block bg-surface-container-low px-2 py-1.5 text-xs font-semibold text-on-surface">
                  {r.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ---- Room photo + paint overlay ---- */}
      <div className="pch-viz__panel mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-container-low p-4">
        <p aria-live="polite" className="text-sm"><strong>Editing: {REGIONS.find(r => r.id === selected)?.label}</strong><span className="block mt-1">Digital color: {colors[selected].toUpperCase()}</span></p>
        <div className="flex flex-wrap items-center gap-2">
        <AddPaletteToProject
          resolveColors={resolveRoomColors}
          count={savedRegions.length}
          label="Save room to project"
          note="Each surface saves as a paint: presets as themselves, custom colors as their closest match."
          // Login returns here, so the room and its colors survive signing in.
          currentPath={sharePath()}
        />
        <CopyLinkButton
          getUrl={shareUrl}
          label="Copy link to this room"
          onCopied={() => trackEvent("cta_click", { cta_label: "visualizer_copy_link", room: room.id })}
          className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest px-4 py-2 text-sm font-semibold text-on-surface hover:border-outline transition-all"
        />
        <button
          type="button"
          onClick={downloadImage}
          disabled={downloading}
          className="rounded-xl border border-outline-variant/30 bg-surface-container-lowest px-4 py-2 text-sm font-semibold text-on-surface hover:border-outline transition-all disabled:cursor-wait disabled:opacity-60"
        >
          {downloading ? "Preparing..." : "Download image"}
        </button>
        </div>
        <p className="w-full text-xs text-on-surface-variant">Digital room preview only. Lighting, screens, and paint finish affect appearance. Confirm your choice with a physical sample.</p>
        <p className="w-full text-xs text-on-surface-variant">Downloaded images are free to use on your blog or social posts with a link to paintcolorhq.com.</p>
        {downloadError && (
          <p role="alert" className="w-full text-xs text-error">The image couldn&apos;t be prepared. Try again in a moment.</p>
        )}
      </div>
      <div className="pch-viz__canvas overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container">
        <RoomCanvas
          room={room}
          colors={surfaceColors}
          onSelectSurface={(s) => selectRegion(SURFACE_TO_REGION[s])}
          preload={roomIdx === 0}
        />
      </div>

      {/* ---- Controls ---- */}
      <div className="mt-6 rounded-2xl border border-outline-variant/20 bg-surface-container-lowest p-5 sm:p-8">
        {/* Region selector */}
        <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">Select Region</p>
        <div className="flex flex-wrap gap-2">
          {regions.map((r) => (
            <button
              key={r.id}
              aria-pressed={selected === r.id}
              onClick={() => selectRegion(r.id)}
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                selected === r.id
                  ? "border-primary bg-primary-fixed text-on-primary-fixed shadow-sm"
                  : "border-outline-variant/30 text-on-surface-variant hover:border-outline hover:bg-surface-container-low"
              }`}
            >
              <span
                className="inline-block h-5 w-5 rounded-md border border-outline-variant/40 shadow-sm"
                style={{ backgroundColor: colors[r.id] }}
              />
              {r.label}
            </button>
          ))}
          <button
            type="button"
            onClick={resetColors}
            className="ml-auto rounded-xl border border-outline-variant/30 px-4 py-2.5 text-sm font-medium text-on-surface-variant hover:border-outline hover:bg-surface-container-low transition-all"
          >
            Reset All
          </button>
        </div>

        {/* Swatch palette.
            Wall regions (Main + Accent) share one pooled set — Main, Accent,
            and Pop are all applicable to either wall. Trim, windows and cabinets keep
            their own colors so wall swatches can't overwrite them. */}
        {(() => {
          const norm = (h: string) => (h.startsWith("#") ? h : `#${h}`);
          const isWallRegion = POP_REGIONS.includes(selected);

          // Build the labeled swatch pool for the current region.
          const palette: { hex: string; label: string }[] = [];
          const seen = new Set<string>();
          const push = (hex: string, label: string) => {
            const n = norm(hex);
            const key = n.toUpperCase();
            if (seen.has(key)) return;
            seen.add(key);
            palette.push({ hex: n, label });
          };

          if (isWallRegion) {
            // Main + Accent are both available to both walls.
            push(merged.walls, "Main");
            push(merged.accentWall, "Accent");
            (colorOptions?.walls ?? []).forEach((h) => push(h, "Main"));
            (colorOptions?.accentWall ?? []).forEach((h) => push(h, "Accent"));
          } else {
            // Trim, windows or cabinets: only that region's own color(s).
            const label = REGIONS.find((r) => r.id === selected)?.label ?? "";
            push(merged[selected], label);
            (colorOptions?.[selected] ?? []).forEach((h) => push(h, label));
          }

          const pops = isWallRegion ? (popColors ?? []) : [];
          const showPalette = palette.length > 1;
          const showPop = pops.length > 0;
          if (!showPalette && !showPop) return null;

          return (
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
              {/* Pooled palette swatches (apply to the selected region) */}
              {showPalette && (
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold text-on-surface-variant">
                    {isWallRegion ? "Colors:" : "Palette options:"}
                  </span>
                  {palette.map(({ hex, label }) => {
                    const isActive =
                      colors[selected].toUpperCase() === hex.toUpperCase();
                    return (
                      <button
                        key={hex}
                        onClick={() => applyColor(hex)}
                        className={`h-9 w-9 rounded-lg border-2 transition-all ${
                          isActive
                            ? "scale-110 border-primary ring-2 ring-primary-fixed"
                            : "border-outline-variant/40 hover:scale-105 hover:border-outline"
                        }`}
                        style={{ backgroundColor: hex }}
                        title={`${label}: ${hex.toUpperCase()}`}
                        aria-label={`Apply ${label.toLowerCase()} color ${hex.toUpperCase()}`}
                        aria-pressed={isActive}
                      />
                    );
                  })}
                </div>
              )}

              {/* Pop colors — also applicable to either wall */}
              {showPop && (
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold text-secondary">Pop:</span>
                  {pops.map((hex) => {
                    const n = norm(hex);
                    const isActive =
                      colors[selected].toUpperCase() === n.toUpperCase();
                    return (
                      <button
                        key={hex}
                        onClick={() => applyColor(n)}
                        className={`h-9 w-9 rounded-lg border-2 transition-all ${
                          isActive
                            ? "scale-110 border-secondary ring-2 ring-secondary-container"
                            : "border-outline-variant/40 hover:scale-105 hover:border-outline"
                        }`}
                        style={{ backgroundColor: n }}
                        title={`Pop: ${n.toUpperCase()}`}
                        aria-label={`Apply pop color ${n.toUpperCase()}`}
                        aria-pressed={isActive}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

        {/* Preset paints for trim, windows and cabinets, which have no colors of
            their own from the page that opened the visualizer. */}
        {selected !== "walls" && selected !== "accentWall" && (() => {
          const presets = VISUALIZER_PRESETS[selected];
          const active = presetForHex(colors[selected]);
          return (
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold text-on-surface-variant">
                {REGIONS.find((r) => r.id === selected)?.label} paints:
              </p>
              <div className="flex flex-wrap gap-2">
                {presets.map((p) => {
                  const isActive = active?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyColor(p.hex)}
                      aria-pressed={isActive}
                      className={`flex items-center gap-2 rounded-lg border py-1.5 pl-1.5 pr-3 text-left text-xs transition-all ${
                        isActive
                          ? "border-primary bg-primary-fixed text-on-primary-fixed"
                          : "border-outline-variant/30 text-on-surface hover:border-outline"
                      }`}
                    >
                      <span
                        className="h-7 w-7 shrink-0 rounded-md border border-outline-variant/40"
                        style={{ backgroundColor: p.hex }}
                      />
                      <span>
                        <span className="block font-semibold">{p.name}</span>
                        <span className="block text-on-surface-variant">{p.brand} {p.number}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {active && (
                <p className="mt-2 text-xs text-on-surface-variant">
                  <TrackedLink
                    href={`/colors/${active.brandSlug}/${active.slug}`}
                    eventName="cta_click"
                    eventParams={{ cta_label: "visualizer_view_preset", color_name: active.name, brand: active.brandSlug }}
                    className="font-semibold text-primary hover:underline"
                  >
                    View {active.brand} {active.name} {active.number}
                  </TrackedLink>
                </p>
              )}
            </div>
          );
        })()}

        {/* Color picker */}
        <div className="mt-6 pt-5 border-t border-outline-variant/15">
          <p className="text-xs font-bold uppercase tracking-widest text-primary mb-3">
            {REGIONS.find((r) => r.id === selected)?.label} Color
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="color"
              value={colors[selected]}
              onChange={handlePickerChange}
              aria-label={`${REGIONS.find((r) => r.id === selected)?.label} color picker`}
              className="h-11 w-14 cursor-pointer rounded-xl border border-outline-variant/30"
            />
            <div className="flex items-center rounded-xl border border-outline-variant/30 bg-surface-container-low">
              <span className="pl-3 text-sm text-outline">#</span>
              <input
                type="text"
                value={hexInput}
                onChange={handleHexInput}
                maxLength={6}
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                aria-label={`${REGIONS.find((r) => r.id === selected)?.label} hex code`}
                className="w-20 border-none bg-transparent px-1 py-2.5 text-base sm:text-sm font-mono text-on-surface outline-none"
                placeholder="D6D0C4"
              />
            </div>
            <div
              className="h-11 w-11 rounded-xl border border-outline-variant/30 shadow-sm"
              style={{ backgroundColor: colors[selected] }}
            />
            <button
              type="button"
              onClick={findMatches}
              disabled={loading || hexInput.length !== 6}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 transition-colors shadow-sm"
            >
              {loading ? "Searching..." : "Find Paint Match"}
            </button>
          </div>
        </div>

        {/* Closest in each of the three biggest brands. The overall list
            below is often one or two catalogs deep, so these rows make sure a
            Sherwin-Williams, Benjamin Moore or Behr shopper sees their brand. */}
        {brandRows.length > 0 && (
          <div className="mt-6 pt-5 border-t border-outline-variant/15">
            <p className="text-xs font-bold uppercase tracking-widest text-primary mb-4">
              Closest in Sherwin-Williams, Benjamin Moore and Behr
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {brandRows.map((m) => (
                <div
                  key={m.brandSlug}
                  className="flex items-center gap-3 rounded-xl border border-outline-variant/20 bg-surface-container-low p-2.5"
                >
                  <button
                    type="button"
                    onClick={() => applyColor(m.hex)}
                    className="h-12 w-12 shrink-0 rounded-lg border border-outline-variant/30"
                    style={{ backgroundColor: m.hex }}
                    title={`Apply ${m.name}`}
                    aria-label={`Apply ${m.name} by ${m.brandName}`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                      {BIG_THREE_BRANDS.find((b) => b.slug === m.brandSlug)?.name ?? m.brandName}
                    </p>
                    <Link
                      href={`/colors/${m.brandSlug}/${m.colorSlug}`}
                      className="block truncate text-sm font-semibold text-on-surface hover:text-primary"
                    >
                      {m.name}
                    </Link>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-on-surface-variant">
                      <span>
                        {m.colorNumber ? `${m.colorNumber} · ` : ""}
                        {closenessLabel(m.deltaE)}
                      </span>
                      <RetiredChip availability={m.availability} />
                    </p>
                    <TrackedLink
                      href={`/colors/${m.brandSlug}/${m.colorSlug}`}
                      className="mt-1 inline-block text-xs font-semibold text-primary hover:underline"
                      eventName="cta_click"
                      eventParams={{ cta_label: "visualizer_view_paint_brand_row", color_name: m.name, brand: m.brandSlug }}
                    >
                      View paint
                    </TrackedLink>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Paint matches */}
        {matches.length > 0 && (
          <div className="mt-6 pt-5 border-t border-outline-variant/15">
            <p className="text-xs font-bold uppercase tracking-widest text-primary mb-4">
              Closest Paint Colors
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {matches.map((m) => (
                <div
                  key={m.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-outline-variant/20 bg-surface-container-low transition-shadow hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => applyColor(m.hex)}
                    className="relative h-16 w-full"
                    style={{ backgroundColor: m.hex }}
                    title={`Apply ${m.name}`}
                    aria-label={`Apply ${m.name} by ${m.brandName}`}
                  >
                    <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:bg-black/30 group-hover:opacity-100">
                      Apply
                    </span>
                  </button>
                  <div className="p-2.5">
                    <Link
                      href={`/colors/${m.brandSlug}/${m.colorSlug}`}
                      className="block text-xs font-semibold text-on-surface hover:text-primary"
                    >
                      {m.name}
                    </Link>
                    <p className="text-xs text-on-surface-variant">{m.brandName}</p>
                    <p className="text-xs text-on-surface-variant">{closenessLabel(m.deltaE)}</p>
                    <p className="text-xs font-mono text-outline">
                      {m.hex.toUpperCase()}
                    </p>
                    <RetiredChip availability={m.availability} className="mt-1 rounded-full bg-surface-container px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-outline" />
                    <TrackedLink
                      href={`/colors/${m.brandSlug}/${m.colorSlug}`}
                      className="mt-1.5 block text-xs font-semibold text-primary hover:underline"
                      eventName="cta_click"
                      eventParams={{ cta_label: "visualizer_view_paint", color_name: m.name, brand: m.brandSlug }}
                    >
                      View paint
                    </TrackedLink>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
