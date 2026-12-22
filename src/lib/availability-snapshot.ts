/**
 * Build-time color availability, laid over database rows at render.
 *
 * Every Supabase read goes through a 24-hour fetch cache (src/lib/supabase.ts)
 * that outlives deployments. So after colors are tagged retired, a redeploy
 * still renders them from day-old rows: on 2026-12-21, 16 newly retired Behr
 * color pages stayed unlabeled after a same-day redeploy.
 *
 * scripts/build-match-data.ts reads every color's availability straight from
 * Supabase at prebuild, outside that cache, and writes the non-current ones to
 * src/generated/color-availability.json. The helpers here make that snapshot
 * win over a cached row, so tagging then redeploying shows the new labels at
 * once. No extra database reads, and the 24-hour cache stays as it is.
 *
 * A snapshot marked incomplete (the CI and local-dev fixture) changes nothing,
 * so local pages keep reading live rows. One known gap: a color added after the
 * build is missing from the snapshot and reads as current until the next build.
 */
import snapshotData from "@/generated/color-availability.json";
import type { ColorAvailability } from "./types";

export type NonCurrent = Exclude<ColorAvailability, "current">;

export interface AvailabilitySnapshot {
  // True only when written by prebuild from the full colors table.
  complete: boolean;
  generatedAt: string | null;
  // Color id -> status, for retired and discontinued colors only.
  nonCurrent: Record<string, NonCurrent>;
}

const builtSnapshot = snapshotData as AvailabilitySnapshot;

/** The snapshot's status for a color, or `fallback` when there is no usable snapshot. */
export function snapshotStatus<F>(
  id: string,
  fallback: F,
  snapshot: AvailabilitySnapshot = builtSnapshot,
): ColorAvailability | F {
  if (!snapshot.complete) return fallback;
  return Object.hasOwn(snapshot.nonCurrent, id) ? snapshot.nonCurrent[id] : "current";
}

/** True when the snapshot says the brand no longer sells this color. */
export function isSnapshotNonCurrent(id: string, snapshot: AvailabilitySnapshot = builtSnapshot): boolean {
  return snapshot.complete && Object.hasOwn(snapshot.nonCurrent, id);
}

/**
 * Sets `availability` from the snapshot on a row that already carries the
 * field. Rows from narrow selects without it are returned as they are, so a
 * card that never showed a retired label does not start to. The same object
 * comes back when nothing changes.
 */
export function overlayAvailability<T extends { id: string }>(
  row: T,
  snapshot: AvailabilitySnapshot = builtSnapshot,
): T {
  if (!snapshot.complete || !("availability" in row)) return row;
  const current = (row as { availability?: unknown }).availability;
  const next = snapshotStatus(row.id, current, snapshot);
  return next === current ? row : { ...row, availability: next };
}

export function overlayAll<T extends { id: string }>(
  rows: T[],
  snapshot: AvailabilitySnapshot = builtSnapshot,
): T[] {
  if (!snapshot.complete) return rows;
  return rows.map((r) => overlayAvailability(r, snapshot));
}

/** Overlays each match's `match_color`, for cross_brand_matches rows and match files. */
export function overlayMatches<T extends { match_color: { id: string } }>(
  matches: T[],
  snapshot: AvailabilitySnapshot = builtSnapshot,
): T[] {
  if (!snapshot.complete) return matches;
  return matches.map((m) => {
    const color = overlayAvailability(m.match_color, snapshot);
    return color === m.match_color ? m : { ...m, match_color: color };
  });
}

/**
 * For reads filtered to availability = 'current' in SQL: drops rows the
 * snapshot marks retired or discontinued. A color that went back to current
 * cannot be added here; it appears once the cached read refreshes.
 */
export function dropSnapshotNonCurrent<T>(
  rows: T[],
  idOf: (row: T) => string,
  snapshot: AvailabilitySnapshot = builtSnapshot,
): T[] {
  if (!snapshot.complete) return rows;
  return rows.filter((r) => !isSnapshotNonCurrent(idOf(r), snapshot));
}
