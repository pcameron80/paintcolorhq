import "server-only";
import catalog from "@/generated/paint-catalog.json";
import { buildPaintIndex, pickPalette, type ClosestPaint, type PaintCatalogFile, type PaintIndex } from "./closest-paint";

export type { ClosestPaint } from "./closest-paint";

let index: PaintIndex | undefined;

/** The closest current paint for each hex, in one brand or in all of them. See pickPalette. */
export function closestPaints(hexes: readonly string[], options?: { brandId?: string; avoid?: readonly string[] }): (ClosestPaint | null)[] {
  index ??= buildPaintIndex(catalog as unknown as PaintCatalogFile);
  return pickPalette(index, hexes, options);
}
