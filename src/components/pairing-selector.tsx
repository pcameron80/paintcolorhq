"use client";

import { useMemo, useState } from "react";
import { RoomCanvas } from "@/components/room-canvas";
import { ROOMS } from "@/lib/rooms";
import { TrackedLink } from "@/components/tracked-link";
import type { CoordinatingPreview } from "@/lib/coordinating-colors";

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

interface Pairing {
  name: string;
  description: string;
  trim: { hex: string; label: string; desc: string };
  accent: { hex: string; label: string; desc: string };
}

function generatePairings(hex: string): Pairing[] {
  const [h, s, l] = hexToHsl(hex);
  const isDark = l < 40;
  // A true gray has no hue of its own (0 would read as red), so it goes to slate.
  const isNeutral = s < 4;
  // A darkened yellow turns olive, so yellows and yellow creams get slate as well.
  const isYellow = !isDark && s > 35 && h >= 38 && h <= 75;
  const useSlate = isNeutral || isYellow;

  return [
    {
      name: "Classic",
      description: "Timeless pairing with clean white trim and a tonal accent wall",
      trim: {
        hex: "#FFFFFF",
        label: "Digital white",
        desc: "Crisp white trim for a clean, traditional look.",
      },
      accent: {
        hex: hslToHex(h + 30, Math.max(s * 0.6, 20), Math.min(l + 10, 60)),
        label: "Tonal Shift",
        desc: "A warm shift that adds depth without clashing.",
      },
    },
    {
      name: "Bold Contrast",
      description: `Light trim with one ${isDark ? "pale" : "deep"} accent${useSlate ? "" : " from the same color family"}`,
      trim: {
        hex: "#F6F5F1",
        label: "Soft White",
        desc: "A light frame, so the accent does the work.",
      },
      accent: {
        hex: useSlate ? hslToHex(210, 12, isDark ? 84 : 21) : hslToHex(h, Math.min(s, 32), isDark ? 84 : 21),
        label: useSlate ? (isDark ? "Pale Blue-Gray" : "Dark Slate") : isDark ? "Pale Accent" : "Deep Accent",
        desc: isYellow
          ? "A cool dark beside a wall that leans yellow."
          : isNeutral
          ? "The wall is close to a plain gray, so this adds a little blue."
          : isDark ? "The wall color's own hue, taken much lighter." : "The wall color's own hue, taken much darker.",
      },
    },
    {
      name: "Warm Neutral",
      description: "Soft, inviting palette with warm-toned trim and an earthy accent",
      trim: {
        hex: hslToHex(35, 20, 90),
        label: "Warm Cream",
        desc: "A creamy warm tone that softens transitions.",
      },
      accent: {
        hex: hslToHex(Math.max(h - 15, 0), Math.max(s * 0.4, 15), Math.min(l + 15, 65)),
        label: "Earthy Tone",
        desc: "An analogous shift toward warmth and comfort.",
      },
    },
    {
      name: "Cool Modern",
      description: "Sleek palette with cool gray trim and a muted complementary accent",
      trim: {
        hex: hslToHex(210, 8, 85),
        label: "Cool Gray",
        desc: "Contemporary gray trim with a subtle blue undertone.",
      },
      accent: {
        hex: hslToHex(h + 150, Math.max(s * 0.35, 15), Math.min(Math.max(l, 35), 50)),
        label: "Split Complement",
        desc: "A sophisticated offset that feels curated, not random.",
      },
    },
  ];
}

// One room per room type. Each is picked so the main walls (this page's color) are
// a large share of the painted area; kitchen-1 is skipped because its main walls are
// slivers beside one big accent wall.
const PREVIEW_ROOMS = [
  { id: "living-1", label: "Living room" },
  { id: "bedroom-1", label: "Bedroom" },
  { id: "kitchen-2", label: "Kitchen" },
  { id: "dining-1", label: "Dining room" },
  { id: "bathroom-1", label: "Bathroom" },
].flatMap(({ id, label }) => {
  const room = ROOMS.find((r) => r.id === id);
  return room ? [{ room, label }] : [];
});

interface PairingSelectorProps {
  colorHex: string;
  colorName: string;
  /** Phones: tighter section and the three swatch cards as one scroll-snap rail. md and up unchanged. */
  compact?: boolean;
  /** Replaces "Colors That Work With X" where a named set above already answers that. */
  heading?: string;
  /** Our own set of real paints for this color. Shown first when the page has one. */
  named?: CoordinatingPreview;
}

const NAMED_TAB = "Our pairing";

export function PairingSelector({ colorHex, colorName, compact = false, heading, named }: PairingSelectorProps) {
  // Ordinary pages: 12px minimum for content text. Head colors keep 10px.
  const tiny = compact ? "text-xs" : "text-[10px]";
  const generated = useMemo(() => generatePairings(colorHex), [colorHex]);
  const tabs = named ? [NAMED_TAB, ...generated.map((p) => p.name)] : generated.map((p) => p.name);
  const [activeIndex, setActiveIndex] = useState(0);
  const [accentIndex, setAccentIndex] = useState(0);
  const [roomIndex, setRoomIndex] = useState(0);
  const preview = PREVIEW_ROOMS[roomIndex];
  const showNamed = named !== undefined && activeIndex === 0;
  const active = useMemo(() => {
    if (!named || activeIndex > 0) {
      const p = generated[named ? activeIndex - 1 : activeIndex];
      return { ...p, walls: { hex: colorHex, label: colorName, code: null }, trim: { ...p.trim, code: null }, accent: { ...p.accent, code: null } };
    }
    const card = (c: CoordinatingPreview["trim"]) => ({ hex: c.hex, label: c.name, code: c.code, desc: "" });
    const accent = named.accents[accentIndex];
    return {
      description: `${named.walls.name} on the walls with ${named.trim.name} trim. Pick an accent to see it on the wall.`,
      walls: card(named.walls),
      trim: card(named.trim),
      accent: { ...card(accent), desc: `We suggest it for: ${accent.use.toLowerCase()}.` },
    };
  }, [named, generated, activeIndex, accentIndex, colorHex, colorName]);
  const hexLine = (c: { hex: string; code: string | null }) => [c.code, c.hex.toUpperCase()].filter(Boolean).join(", ");
  const roomColors = useMemo(
    () => ({ main: active.walls.hex, accent: active.accent.hex, trim: active.trim.hex, window: "#F4F3EF" }),
    [active],
  );
  const namedUrl = () => {
    const params = new URLSearchParams(named!.path.split("?")[1]);
    // The accent on the wall now comes first, so the visualizer opens on it.
    const hexes = named!.accents.map((a) => a.hex.slice(1));
    params.set("accent", [hexes[accentIndex], ...hexes.filter((_, i) => i !== accentIndex)].join(","));
    params.set("room", preview.room.id);
    return `/tools/room-visualizer?${params}`;
  };
  const vizUrl = showNamed ? namedUrl() : `/tools/room-visualizer?walls=${colorHex.slice(1)}&trim=${active.trim.hex.slice(1)}&accent=${active.accent.hex.slice(1)}&room=${preview.room.id}`;

  return (
    <section className={`bg-tertiary-fixed ${compact ? "py-10 md:py-24" : "py-24"} px-6 md:px-12`}>
      <div className="max-w-7xl mx-auto">
        <div className={compact ? "mb-6 md:mb-12" : "mb-12"}>
          <span className={`inline-block px-4 py-1 bg-on-secondary-container/10 text-on-surface ${tiny} font-bold uppercase tracking-widest rounded-full mb-6`}>
            {showNamed ? "Room preview" : "Generated palette previews"}
          </span>
          <h2 className="font-headline text-4xl font-extrabold text-on-surface tracking-tight leading-tight">
            {heading ?? <>Colors That Work With {colorName}</>}
          </h2>
        </div>

        <p className="mb-6 text-sm text-on-surface-variant">
          {showNamed
            ? "These are real paints, shown as a digital preview. Confirm them with physical samples before you buy."
            : "These are generated digital colors, not named manufacturer paints. Use the palette tools to find paint candidates, then compare physical samples."}
        </p>
        {/* Pairing tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {tabs.map((name, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={i === activeIndex}
              onClick={() => setActiveIndex(i)}
              className={`px-4 py-2 rounded-full text-sm font-headline font-bold transition-all ${
                i === activeIndex
                  ? "bg-primary text-on-primary shadow-md shadow-primary/20"
                  : "bg-surface-container-lowest text-on-surface-variant border border-outline-variant/20 hover:bg-surface-container-low"
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        <p className={`text-sm text-on-surface-variant ${showNamed ? "mb-4" : "mb-8"}`}>{active.description}</p>
        {showNamed && named.accents.length > 1 && (
          <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Accent color">
            {named.accents.map((a, i) => (
              <button
                key={a.hex}
                type="button"
                onClick={() => setAccentIndex(i)}
                aria-pressed={i === accentIndex}
                className={`flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3 text-xs font-semibold text-on-surface transition-colors ${
                  i === accentIndex ? "border-primary bg-primary-fixed" : "border-outline-variant/40 hover:border-outline"
                }`}
              >
                <span className="h-6 w-6 rounded-full border border-outline-variant/40" style={{ backgroundColor: a.hex }} />
                {a.name}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-8 items-start">
          {/* Room visualization (landscape, so it stays in view beside the taller cards) */}
          <div className="lg:sticky lg:top-24">
            <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Preview room">
              {PREVIEW_ROOMS.map((r, i) => (
                <button
                  key={r.room.id}
                  type="button"
                  onClick={() => setRoomIndex(i)}
                  aria-pressed={i === roomIndex}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                    i === roomIndex
                      ? "bg-on-surface text-surface"
                      : "bg-surface-container-lowest text-on-surface-variant border border-outline-variant/20 hover:bg-surface-container-low"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <div className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-lg border-[8px] border-surface-container-lowest">
              <RoomCanvas
                room={preview.room}
                colors={roomColors}
                alt={`${preview.label} with ${active.walls.label} walls, ${showNamed ? `${active.accent.label} on the accent wall and ${active.trim.label}` : `a ${active.accent.label.toLowerCase()} accent wall and ${active.trim.label.toLowerCase()}`} trim`}
                maxWidth={800}
                deferUntilVisible
                sizes="(max-width: 1024px) 100vw, 760px"
              />
            </div>
          </div>

          {/* Pairing swatches */}
          <div className={compact ? "flex snap-x snap-mandatory gap-3 overflow-x-auto -mx-6 px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:block md:space-y-6 md:overflow-visible md:px-0 md:pb-0" : "space-y-6"}>
            <div className={`bg-surface-container-lowest rounded-xl p-6 border border-outline-variant/10 ${compact ? "w-[78%] shrink-0 snap-start md:w-auto md:shrink" : ""}`}>
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 rounded-lg shrink-0 border border-outline-variant/10" style={{ backgroundColor: active.walls.hex }} />
                <div>
                  <p className={`${tiny} uppercase text-outline font-bold tracking-widest`}>Main Walls</p>
                  <h4 className="font-headline font-bold text-on-surface">{active.walls.label}</h4>
                </div>
              </div>
              <p className={`${tiny} text-outline`}>{hexLine(active.walls)}</p>
            </div>

            <div className={`bg-surface-container-lowest rounded-xl p-6 border border-outline-variant/10 ${compact ? "w-[78%] shrink-0 snap-start md:w-auto md:shrink" : ""}`}>
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 rounded-lg shrink-0 border border-outline-variant/10" style={{ backgroundColor: active.accent.hex }} />
                <div>
                  <p className={`${tiny} uppercase text-outline font-bold tracking-widest`}>Accent Wall</p>
                  <h4 className="font-headline font-bold text-on-surface">{active.accent.label}</h4>
                </div>
              </div>
              <p className="text-sm text-on-surface-variant">{active.accent.desc}</p>
              <p className={`${tiny} text-outline mt-1`}>{hexLine(active.accent)}</p>
            </div>

            <div className={`bg-surface-container-lowest rounded-xl p-6 border border-outline-variant/10 ${compact ? "w-[78%] shrink-0 snap-start md:w-auto md:shrink" : ""}`}>
              <div className="flex items-center gap-4 mb-3">
                <div className="w-14 h-14 rounded-lg shrink-0 border border-outline-variant/10" style={{ backgroundColor: active.trim.hex }} />
                <div>
                  <p className={`${tiny} uppercase text-outline font-bold tracking-widest`}>Trim &amp; Molding</p>
                  <h4 className="font-headline font-bold text-on-surface">{active.trim.label}</h4>
                </div>
              </div>
              {active.trim.desc && <p className="text-sm text-on-surface-variant">{active.trim.desc}</p>}
              <p className={`${tiny} text-outline mt-1`}>{hexLine(active.trim)}</p>
            </div>

            <div className={`flex flex-col gap-3 pt-2 ${compact ? "w-[78%] shrink-0 snap-start md:w-auto md:shrink" : ""}`}>
              <TrackedLink
                href={vizUrl}
                className="bg-gradient-to-br from-primary to-primary-container text-on-primary px-6 py-3 rounded-xl font-headline font-bold text-sm shadow-lg shadow-primary/20 text-center"
                eventName="cta_click"
                eventParams={{ cta_label: "visualize_pairings", color_name: colorName }}
              >
                Customize in Room Visualizer
              </TrackedLink>
              <TrackedLink
                href={`/tools/palette-generator?hex=${encodeURIComponent(colorHex)}`}
                className="inline-flex items-center justify-center gap-2 border-b-2 border-primary text-primary font-headline font-bold text-sm py-2 hover:gap-3 transition-all"
                eventName="cta_click"
                eventParams={{ cta_label: "full_palette", color_name: colorName }}
              >
                Explore full palette <span>&rarr;</span>
              </TrackedLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
