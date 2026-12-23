import { UNPAINTED_CABINETS } from "./visualizer-presets";

// Our own coordinating sets for the colors people most often search with
// "coordinating colors", "complementary colors" or "colors that go with"
// (OpenSEO US demand, 2026-12-23). These are PaintColorHQ picks, chosen for
// lightness contrast and for warmth that agrees with our editorial notes on
// each color. They are not, and must not be replaced by, a manufacturer's
// published set: the makers' terms restrict reuse of theirs.
//
// Pilot: 12 pages, live from COORDINATING_COLORS_DATE. The comparison pages in
// Brain projects/paintcolorhq/coordinating-colors-plan stay without a set until
// the read, so do not add colors here before then.
//
// Keys are "brandSlug/colorSlug". `npm run check:sitemap` fails when any key or
// partner stops being a live, current color.
export const COORDINATING_COLORS_DATE = "2026-12-23";

/** Role names the project tools already use. */
type SaveRole = "walls" | "trim" | "accent";

export interface CoordinatingPartner {
  key: string;
  /** Where to use it, e.g. "Cabinets or island". */
  use: string;
  role: SaveRole;
}

export interface CoordinatingSet {
  /** What the page's own color does in the set. */
  own: { use: string; role: SaveRole };
  partners: readonly [CoordinatingPartner, CoordinatingPartner, CoordinatingPartner];
  why: string;
}

const SW = "sherwin-williams/";
const BM = "benjamin-moore/";
const WALLS = { use: "Walls", role: "walls" } as const;
const WALLS_AND_TRIM = { use: "Walls and trim", role: "walls" } as const;

export const COORDINATING_SETS: Readonly<Record<string, CoordinatingSet>> = {
  [`${SW}agreeable-gray-7029`]: {
    own: WALLS,
    partners: [
      { key: `${SW}pure-white-7005`, use: "Trim", role: "trim" },
      { key: `${SW}retreat-6207`, use: "Cabinets or island", role: "accent" },
      { key: `${SW}cyberspace-7076`, use: "Front door or accent", role: "accent" },
    ],
    why: "A clean trim white keeps the walls from looking dingy. Retreat adds a gray-green, and Cyberspace is a dark blue-gray for one strong contrast.",
  },
  [`${SW}accessible-beige-7036`]: {
    own: WALLS,
    partners: [
      { key: `${SW}alabaster-7008`, use: "Trim", role: "trim" },
      { key: `${SW}evergreen-fog-9130`, use: "Accent wall or bedroom", role: "accent" },
      { key: `${SW}urbane-bronze-7048`, use: "Doors or fireplace", role: "accent" },
    ],
    why: "Alabaster is about 24 LRV points lighter, enough for the trim to show. Evergreen Fog adds a soft sage, and Urbane Bronze is the dark anchor.",
  },
  [`${SW}urbane-bronze-7048`]: {
    own: { use: "Cabinets, doors or fireplace", role: "accent" },
    partners: [
      { key: `${SW}natural-linen-9109`, use: "Walls around it", role: "walls" },
      { key: `${SW}alabaster-7008`, use: "Trim", role: "trim" },
      { key: `${SW}cavern-clay-7701`, use: "Accent", role: "accent" },
    ],
    why: "Urbane Bronze is the dark piece in this set. Natural Linen and Cavern Clay are both warm, so they bring out its brown instead of its gray.",
  },
  [`${SW}shoji-white-7042`]: {
    own: WALLS,
    partners: [
      { key: `${SW}alabaster-7008`, use: "Trim", role: "trim" },
      { key: `${SW}accessible-beige-7036`, use: "Next room", role: "accent" },
      { key: `${SW}black-fox-7020`, use: "Doors or accent", role: "accent" },
    ],
    why: "Shoji White can look creamy beside a stark white. Alabaster is only about 8 LRV points lighter, so the trim reads as a soft step.",
  },
  [`${SW}evergreen-fog-9130`]: {
    own: WALLS,
    partners: [
      { key: `${SW}alabaster-7008`, use: "Trim", role: "trim" },
      { key: `${SW}natural-linen-9109`, use: "Next room", role: "accent" },
      { key: `${SW}dark-clove-9183`, use: "Island or furniture", role: "accent" },
    ],
    why: "This sage already suits wood and brass. Warm linen and a deep brown continue that without adding a second green.",
  },
  [`${BM}edgecomb-gray-hc-173`]: {
    own: WALLS,
    partners: [
      { key: `${BM}white-dove-oc-17`, use: "Trim", role: "trim" },
      { key: `${BM}gloucester-sage-hc-100`, use: "Cabinets or built-ins", role: "accent" },
      { key: `${BM}hale-navy-hc-154`, use: "Front door or island", role: "accent" },
    ],
    why: "White Dove and Gloucester Sage share Edgecomb Gray's warmth. Hale Navy is the one cool contrast.",
  },
  [`${SW}drift-of-mist-9166`]: {
    own: WALLS,
    partners: [
      { key: `${SW}pure-white-7005`, use: "Trim", role: "trim" },
      { key: `${SW}evergreen-fog-9130`, use: "Accent wall", role: "accent" },
      { key: `${SW}still-water-6223`, use: "Vanity or doors", role: "accent" },
    ],
    why: "Drift of Mist is quiet on its own, so this set adds color beside it: one soft sage and one deep blue-green.",
  },
  [`${SW}alabaster-7008`]: {
    own: WALLS_AND_TRIM,
    partners: [
      { key: `${SW}agreeable-gray-7029`, use: "Next room", role: "accent" },
      { key: `${SW}comfort-gray-6205`, use: "Vanity or bedroom", role: "accent" },
      { key: `${SW}tricorn-black-6258`, use: "Doors or accent", role: "accent" },
    ],
    why: "Use Alabaster on both walls and trim and change only the sheen. Then step up in depth: a greige, a gray-green and a true dark.",
  },
  [`${SW}sea-salt-6204`]: {
    own: WALLS,
    partners: [
      { key: `${SW}alabaster-7008`, use: "Trim", role: "trim" },
      { key: `${SW}natural-linen-9109`, use: "Next room", role: "accent" },
      { key: `${SW}riverway-6222`, use: "Vanity or accent", role: "accent" },
    ],
    why: "Natural Linen is close to Sea Salt in lightness but warm, which balances the green next door. Riverway deepens it toward teal.",
  },
  [`${BM}white-dove-oc-17`]: {
    own: WALLS_AND_TRIM,
    partners: [
      { key: `${BM}edgecomb-gray-hc-173`, use: "Next room", role: "accent" },
      { key: `${BM}caldwell-green-hc-124`, use: "Island or built-ins", role: "accent" },
      { key: `${BM}kendall-charcoal-hc-166`, use: "Doors or accent", role: "accent" },
    ],
    why: "Use White Dove on both walls and trim and change only the sheen. The green and the charcoal supply the contrast.",
  },
  [`${BM}pale-oak-oc-20`]: {
    own: WALLS,
    partners: [
      { key: `${BM}white-dove-oc-17`, use: "Trim", role: "trim" },
      { key: `${BM}alexandria-beige-hc-77`, use: "Next room or accent", role: "accent" },
      { key: `${BM}fairview-taupe-hc-85`, use: "Built-ins or doors", role: "accent" },
    ],
    why: "Pale Oak can look slightly pink next to a cool gray or a stark white, so every color here is warm.",
  },
  [`${SW}natural-linen-9109`]: {
    own: WALLS,
    partners: [
      { key: `${SW}alabaster-7008`, use: "Trim", role: "trim" },
      { key: `${SW}clary-sage-6178`, use: "Bedroom or cabinets", role: "accent" },
      { key: `${SW}urbane-bronze-7048`, use: "Doors or fireplace", role: "accent" },
    ],
    why: "Alabaster is about 16 LRV points lighter for the trim. Sage and bronze give this pale beige something earthy to sit against.",
  },
};

export function getCoordinatingSet(brandSlug: string, colorSlug: string): CoordinatingSet | null {
  const key = `${brandSlug}/${colorSlug}`;
  return Object.hasOwn(COORDINATING_SETS, key) ? COORDINATING_SETS[key] : null;
}

/** Every color a set names, page colors included, without repeats. */
export function coordinatingColorKeys(): string[] {
  return [...new Set(Object.entries(COORDINATING_SETS).flatMap(([key, set]) => [key, ...set.partners.map((p) => p.key)]))];
}

const CABINET_USE = /cabinet|island|vanity|built-in/i;

export interface CoordinatingRoom<T> {
  walls: T;
  trim: T;
  /** Every accent in the set. The first is the one the room opens with. */
  accents: T[];
  /** The accents the set suggests for cabinets, an island, a vanity or built-ins. */
  cabinets: T[];
}

/** Where each color of the set goes in the room visualizer. No color is left out. */
export function coordinatingRoom<T>(set: CoordinatingSet, own: T, partners: readonly T[]): CoordinatingRoom<T> {
  const at = (role: SaveRole) => set.partners.findIndex((p) => p.role === role);
  const walls = at("walls");
  const trim = at("trim");
  const accents = [
    ...(set.own.role === "accent" ? [{ use: set.own.use, color: own }] : []),
    ...set.partners.map((p, i) => ({ use: p.use, role: p.role, color: partners[i] })).filter((p) => p.role === "accent").reverse(),
  ];
  return {
    walls: walls >= 0 ? partners[walls] : own,
    trim: trim >= 0 ? partners[trim] : own,
    // The page's own color leads when it is the accent, else the strongest (last) partner.
    accents: accents.map((a) => a.color),
    cabinets: accents.filter((a) => CABINET_USE.test(a.use)).map((a) => a.color),
  };
}

/** The room visualizer link for a set, with every accent offered as a choice. */
export function coordinatingRoomPath(set: CoordinatingSet, own: { hex: string }, partners: ReadonlyArray<{ hex: string }>): string {
  const room = coordinatingRoom(set, own, partners);
  const hex = (c: { hex: string }) => c.hex.replace(/^#/, "");
  const params = [`walls=${hex(room.walls)}`, `trim=${hex(room.trim)}`, `accent=${room.accents.map(hex).join(",")}`];
  // Unpainted comes first so kitchens still open on their own cabinets.
  if (room.cabinets.length > 0) params.push(`cabinets=${[UNPAINTED_CABINETS, ...room.cabinets.map(hex)].join(",")}`);
  return `/tools/room-visualizer?${params.join("&")}`;
}

export interface PreviewPaint {
  name: string;
  hex: string;
  /** The brand's own number, e.g. "SW 6207". */
  code: string | null;
}

/** A coordinating set as the color page's room preview needs it. */
export interface CoordinatingPreview {
  walls: PreviewPaint & { use: string };
  trim: PreviewPaint & { use: string };
  accents: Array<PreviewPaint & { use: string }>;
  /** The room visualizer link for the same set. */
  path: string;
}

export function coordinatingPreview(set: CoordinatingSet, own: PreviewPaint, partners: readonly PreviewPaint[]): CoordinatingPreview {
  const withUse = partners.map((p, i) => ({ ...p, use: set.partners[i].use }));
  const { walls, trim, accents } = coordinatingRoom(set, { ...own, use: set.own.use }, withUse);
  return { walls, trim, accents, path: coordinatingRoomPath(set, own, partners) };
}

/** The FAQ entry, built from the same rows the section shows. */
export function coordinatingFaq(name: string, set: CoordinatingSet, partners: ReadonlyArray<{ name: string }>): { question: string; answer: string } {
  const list = partners.map((p, i) => `${p.name} (${set.partners[i].use.toLowerCase()})`);
  return {
    question: `What colors go with ${name}?`,
    answer: `Our pairing for ${name} is ${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}. ${set.why} We picked these from digital color values, so compare physical samples together before you buy.`,
  };
}
