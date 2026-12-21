/**
 * One-off correction for stored match scores that plain rounding pushed onto
 * a label boundary (code review 2026-12-20).
 *
 * compute-matches.ts stored Math.round(deltaE * 100) / 100, so a true 1.996
 * was saved as 2.00 and read "Very similar" instead of "Nearly identical"
 * (likewise 4.996 -> 5.00). It now uses roundDeltaE. This script recomputes
 * CIEDE2000 from the colors' stored Lab for every row at exactly 2.00 or 5.00
 * and, where the true value is under the boundary, sets it to 1.99 or 4.99.
 * Nothing else changes; ranks were always computed on unrounded values.
 *
 *   tsx scripts/fix-boundary-deltae.ts            # dry run: counts and samples
 *   tsx scripts/fix-boundary-deltae.ts --apply    # writes, backup first
 *   tsx scripts/fix-boundary-deltae.ts --revert=scripts/data/backups/boundary-deltae-<ts>.json
 *
 * After --apply or --revert, bump HASH_VERSION in build-match-data.ts and
 * deploy. Its cache fingerprint does not cover scores, so without the bump
 * Vercel reuses the old /match-data files and pages keep the old labels.
 */
import * as fs from "fs";
import * as path from "path";
import * as dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { deltaE2000 } from "./lib/color-utils";
import { NEARLY_IDENTICAL_MAX, VERY_SIMILAR_MAX } from "../src/lib/closeness";

dotenv.config({ path: path.resolve(__dirname, "../.env.local"), quiet: true });

const APPLY = process.argv.includes("--apply");
const REVERT = process.argv.find((a) => a.startsWith("--revert="))?.split("=")[1];
const PAGE = 1000;

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing Supabase env vars in .env.local");
  process.exit(1);
}
const supabase = createClient(url, key);

interface LabRow { lab_l: number | string | null; lab_a: number | string | null; lab_b_val: number | string | null }
interface Row {
  id: string;
  delta_e_score: number | string;
  source: LabRow;
  match: LabRow;
}
interface Change { id: string; from: number; to: number; raw: number }

function lab(r: LabRow): { L: number; a: number; b: number } | null {
  if (r.lab_l == null || r.lab_a == null || r.lab_b_val == null) return null;
  return { L: Number(r.lab_l), a: Number(r.lab_a), b: Number(r.lab_b_val) };
}

async function rowsAt(score: number): Promise<Row[]> {
  const out: Row[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("cross_brand_matches")
      .select("id, delta_e_score, source:source_color_id (lab_l, lab_a, lab_b_val), match:match_color_id (lab_l, lab_a, lab_b_val)")
      .eq("delta_e_score", score)
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw error;
    out.push(...((data ?? []) as unknown as Row[]));
    if (!data || data.length < PAGE) return out;
  }
}

/**
 * Each update names the score it expects to find, so a row that changed
 * since the scan (a reseed, a partial earlier run) is left alone and reported,
 * and the count is of rows actually updated, not rows planned.
 */
async function write(changes: { id: string; expect: number; score: number }[]) {
  let updated = 0;
  const conflicts: string[] = [];
  for (const [i, c] of changes.entries()) {
    const { data, error } = await supabase
      .from("cross_brand_matches")
      .update({ delta_e_score: c.score })
      .eq("id", c.id)
      .eq("delta_e_score", c.expect)
      .select("id");
    if (error) throw new Error(`update ${c.id} failed after ${i} rows (${updated} updated): ${error.message}`);
    if (data?.length === 1) updated++;
    else conflicts.push(c.id);
  }
  return { updated, conflicts };
}

function report(r: { updated: number; conflicts: string[] }) {
  console.log(`Updated ${r.updated} rows.`);
  if (r.conflicts.length) {
    console.log(`${r.conflicts.length} rows skipped: score no longer as expected or row gone, e.g. ${r.conflicts.slice(0, 5).join(", ")}`);
  }
}

async function main() {
  if (REVERT) {
    const backup = JSON.parse(fs.readFileSync(REVERT, "utf8")) as { changes: Change[] };
    console.log(`Reverting from ${REVERT}`);
    report(await write(backup.changes.map((c) => ({ id: c.id, expect: c.to, score: c.from }))));
    return;
  }

  const changes: Change[] = [];
  let missingLab = 0;
  for (const edge of [NEARLY_IDENTICAL_MAX, VERY_SIMILAR_MAX]) {
    const rows = await rowsAt(edge);
    let under = 0;
    for (const r of rows) {
      const s = lab(r.source);
      const m = lab(r.match);
      if (!s || !m) { missingLab++; continue; }
      const raw = deltaE2000(s, m);
      if (raw < edge) {
        under++;
        changes.push({ id: r.id, from: edge, to: edge - 0.01, raw: Number(raw.toFixed(5)) });
      }
    }
    console.log(`At ${edge.toFixed(2)}: ${rows.length} rows, ${under} truly under ${edge} -> ${(edge - 0.01).toFixed(2)}`);
  }
  if (missingLab) console.log(`Skipped ${missingLab} rows with missing Lab`);
  console.log("Samples:", changes.slice(0, 5));

  if (!APPLY) {
    console.log("Dry run. Re-run with --apply to write.");
    return;
  }
  const dir = path.resolve(process.cwd(), "scripts/data/backups");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `boundary-deltae-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  fs.writeFileSync(file, JSON.stringify({ createdAt: new Date().toISOString(), changes }, null, 1));
  console.log(`Backup: ${file}`);
  report(await write(changes.map((c) => ({ id: c.id, expect: c.from, score: c.to }))));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
