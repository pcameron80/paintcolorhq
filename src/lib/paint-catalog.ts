import "server-only";
import catalog from "@/generated/paint-catalog.json";
import { buildPaintIndex, pickPalette, type ClosestPaint, type PaintCatalogFile, type PaintIndex } from "./closest-paint";
import { paintPairings, type PaintPairing } from "./room-pairings";

export type { ClosestPaint } from "./closest-paint";

let index: PaintIndex | undefined;

function paintIndex(): PaintIndex {
  return (index ??= buildPaintIndex(catalog as unknown as PaintCatalogFile));
}

/** The palettes in a color page's room preview, each place a real current paint. */
export function roomPairings(color: { hex: string; brandId: string }): PaintPairing[] {
  return paintPairings(paintIndex(), color);
}

/** The closest current paint for each hex, in one brand or in all of them. See pickPalette. */
export function closestPaints(hexes: readonly string[], options?: { brandId?: string; avoid?: readonly string[] }): (ClosestPaint | null)[] {
  return pickPalette(paintIndex(), hexes, options);
}
