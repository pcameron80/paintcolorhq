import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dropSnapshotNonCurrent,
  isSnapshotNonCurrent,
  overlayAll,
  overlayAvailability,
  overlayMatches,
  snapshotStatus,
  type AvailabilitySnapshot,
} from "./availability-snapshot";

const SNAP: AvailabilitySnapshot = {
  complete: true,
  generatedAt: "2026-12-21T00:00:00.000Z",
  nonCurrent: { r1: "retired", d1: "discontinued" },
};
const INCOMPLETE: AvailabilitySnapshot = { complete: false, generatedAt: null, nonCurrent: { r1: "retired" } };

test("snapshotStatus: listed ids win, unlisted ids are current", () => {
  assert.equal(snapshotStatus("r1", "current", SNAP), "retired");
  assert.equal(snapshotStatus("d1", "current", SNAP), "discontinued");
  // Reverted in the database since the row was cached.
  assert.equal(snapshotStatus("x", "retired", SNAP), "current");
});

test("snapshotStatus: an incomplete snapshot returns the row's own value", () => {
  assert.equal(snapshotStatus("r1", "current", INCOMPLETE), "current");
  assert.equal(snapshotStatus("x", undefined, INCOMPLETE), undefined);
});

test("snapshotStatus ignores inherited object keys", () => {
  assert.equal(snapshotStatus("constructor", "current", SNAP), "current");
  assert.equal(isSnapshotNonCurrent("toString", SNAP), false);
});

test("overlayAvailability: a stale cached row picks up the retired tag", () => {
  const row = { id: "r1", name: "Arrowhead", availability: "current" as const };
  assert.deepEqual(overlayAvailability(row, SNAP), { id: "r1", name: "Arrowhead", availability: "retired" });
  assert.equal(row.availability, "current", "input is not mutated");
});

test("overlayAvailability: unchanged rows come back as the same object", () => {
  const row = { id: "x", availability: "current" as const };
  assert.equal(overlayAvailability(row, SNAP), row);
  const retired = { id: "r1", availability: "retired" as const };
  assert.equal(overlayAvailability(retired, SNAP), retired);
});

test("overlayAvailability: rows without the field stay without it", () => {
  const row = { id: "r1", name: "Card only" };
  assert.equal(overlayAvailability(row, SNAP), row);
  assert.equal("availability" in overlayAvailability(row, SNAP), false);
});

test("overlayAvailability: a null availability is overlaid too", () => {
  assert.equal(overlayAvailability({ id: "r1", availability: null }, SNAP).availability, "retired");
  assert.equal(overlayAvailability({ id: "x", availability: null }, SNAP).availability, "current");
});

test("overlayAvailability: no change with an incomplete snapshot", () => {
  const row = { id: "r1", availability: "current" as const };
  assert.equal(overlayAvailability(row, INCOMPLETE), row);
});

test("overlayAll maps every row", () => {
  const rows = [
    { id: "r1", availability: "current" },
    { id: "x", availability: "current" },
    { id: "d1", availability: "current" },
  ];
  assert.deepEqual(overlayAll(rows, SNAP).map((r) => r.availability), ["retired", "current", "discontinued"]);
  assert.equal(overlayAll(rows, INCOMPLETE), rows);
});

test("overlayMatches overlays match_color and keeps untouched matches", () => {
  const untouched = { id: "m2", delta_e_score: 1, match_color: { id: "x", availability: "current" } };
  const matches = [{ id: "m1", delta_e_score: 0.5, match_color: { id: "r1", availability: "current" } }, untouched];
  const out = overlayMatches(matches, SNAP);
  assert.equal(out[0].match_color.availability, "retired");
  assert.equal(out[0].delta_e_score, 0.5);
  assert.equal(out[1], untouched);
  assert.equal(matches[0].match_color.availability, "current", "input is not mutated");
});

test("dropSnapshotNonCurrent removes retired and discontinued ids only", () => {
  const rows = [{ id: "r1" }, { id: "x" }, { id: "d1" }, { id: "y" }];
  assert.deepEqual(dropSnapshotNonCurrent(rows, (r) => r.id, SNAP).map((r) => r.id), ["x", "y"]);
  assert.equal(dropSnapshotNonCurrent(rows, (r) => r.id, INCOMPLETE), rows);
});
