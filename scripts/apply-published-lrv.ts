/**
 * Set colors.lrv to the manufacturer's published LRV, read from a palette
 * drift scan (data/brand-scans/<date>/<brand>-live.json).
 *
 * Why: most rows still carry the LRV computed from hex at import (migration
 * 004). scrape-bm-lrv.ts / scrape-behr-lrv.ts only overwrote rows off by 2+,
 * so ~1,250 Benjamin Moore rows stayed 1-2 points off the published value
 * (Hale Navy HC-154: 7.1 stored, 8.4 published). Brands whose feed carries
 * LRV: Benjamin Moore, Behr, Sherwin-Williams, Dutch Boy, and since
 * 2026-10-24 Dunn-Edwards, Hirshfield's, Vista Paint and PPG (all four read
 * it off pages the scan already fetches).
 *
 * Scope: LRV only. Rows listed in <brand>-hex-changed.json are skipped;
 * apply-hex-corrections.ts owns those and sets their LRV with the hex.
 * LRV does not feed Delta E, so matches do not need recomputing.
 *
 * Matching: the row's own color_number only, mapped through the brand's
 * normalizeCode from scripts/lib/palette-sources.ts (Behr "PR-W05" and
 * "PR-W5" are one code; PPG's "PPG1104-2" is our "1104-2"). Never
 * alternate_numbers: aliases such as BM premixes carry different data than
 * the colors they alias (changed 2026-12-21). Every DB row holding the code
 * is updated, so duplicate rows stay in step. A row whose name does not match
 * the feed entry's name is reported and skipped.
 *
 * Guards (scripts/lib/published-lrv.ts, unit-tested): a change under
 * --min-diff (default 0.05) is not written. A published value missing or 0 is
 * skipped. A published value within 0.6 of the row's L* that differs from
 * ours by 2+ is skipped: the brand printed L* in its LRV field. A change of
 * --max-delta (default 10 points) or more is listed as an outlier for review
 * and not written: a jump that size usually means the code points at a
 * different color, not a corrected LRV. Every skipped row is listed.
 *
 * Changing lrv bumps colors.content_updated_at (trigger, migration 014), so
 * each changed color page gets a new sitemap lastmod. Pages read colors
 * through a 24-hour fetch cache: new values reach pages only through a deploy
 * made more than 24 hours after the write.
 * Codes in scripts/lib/published-lrv-holds.ts (LRV_HOLD_CODES) are never
 * written: their published value passes the cap but is wrong (a neighbor's
 * value copied, or contradicted by the brand's own hex).
 * Each write is conditional on the row's lrv still holding the value read,
 * so a concurrent edit is skipped rather than overwritten.
 *
 * Usage:
 *   tsx scripts/apply-published-lrv.ts --scan-dir=data/brand-scans/2026-10-11              # dry run
 *   tsx scripts/apply-published-lrv.ts --scan-dir=... --brand=dunn-edwards --verbose        # every row, per-prefix tally
 *   tsx scripts/apply-published-lrv.ts --scan-dir=... --min-diff=0.5 --max-delta=15         # thresholds
 *   tsx scripts/apply-published-lrv.ts --scan-dir=... --brand=benjamin-moore --apply       # writes, backup first
 *   tsx scripts/apply-published-lrv.ts --revert=scripts/data/backups/published-lrv-<ts>-applied.json
 *
 * --apply writes published-lrv-<ts>.json (every planned change) before any
 * write, then published-lrv-<ts>-applied.json (only the rows actually
 * written). Revert from the -applied file: a planned row that was skipped
 * because someone else changed it must not be rolled back.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SOURCES } from './lib/palette-sources';
import { isLrvHeld } from './lib/published-lrv-holds';
import { decideLrv, type SkipRule } from './lib/published-lrv';

// Env, scan dir and backups resolve from the working directory, so the script
// can be run from the main checkout even when the file lives in a worktree.
dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), quiet: true });

const arg = (name: string) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const APPLY = process.argv.includes('--apply');
const VERBOSE = process.argv.includes('--verbose');
const scanDir = arg('scan-dir');
const brandArg = arg('brand');
const revertFile = arg('revert');
const numArg = (name: string, dflt: number) => {
  const v = arg(name);
  if (v === undefined) return dflt;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new Error(`--${name} must be a non-negative number, got "${v}"`);
  return n;
};
const MIN_DIFF = numArg('min-diff', 0.05);
const MAX_DELTA = numArg('max-delta', 10);

interface Row {
  id: string;
  slug: string;
  name: string;
  color_number: string | null;
  lrv: number | string | null;
  lab_l: number | string | null;
}
interface LiveColor {
  code: string;
  name: string;
  lrv?: number;
}
interface Update {
  id: string;
  slug: string;
  from: number | null;
  to: number;
}

// Feed codes whose LRV disagrees with the manufacturer's own color page.
// BM's API gives premixed PM- codes their own LRV (PM-1 Super White 89.1)
// while the color page shows the base color's (87.36). Checked 2026-10-11.
// Vista's R-line pages print CIELAB L* under the "LRV" label: R132 Tannic Tea
// (#5A4A43) shows 32.7, where its LRV is about 7. 125 of 132 R rows tripped
// --max-delta on 2026-10-24.
const SKIP_CODES: Record<string, RegExp> = { 'benjamin-moore': /^PM-/, 'vista-paint': /^R\d/ };

const code = (s: string | null | undefined) => (s ?? '').trim().toUpperCase();
// Leading letters of a code, for the per-prefix tally ("DET477" -> "DET", "0471" -> "#").
const prefixOf = (c: string) => c.match(/^[A-Z]+/)?.[0] ?? '#';
// Compare names loosely: case, punctuation, accents and trademark marks differ
// between feed and DB without being different colors.
const nameKey = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[®™]|\breg$/gi, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

async function pool<T>(items: T[], n: number, fn: (item: T) => Promise<void>) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) await fn(items[i++]);
  }));
}

async function loadBrandRows(supabase: SupabaseClient, brandId: string): Promise<Row[]> {
  const rows: Row[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from('colors')
      .select('id, slug, name, color_number, lrv, lab_l')
      .eq('brand_id', brandId)
      .order('slug')
      .range(from, from + 999);
    if (error) throw new Error(`DB read failed: ${error.message}`);
    rows.push(...(data as Row[]));
    if (!data || data.length < 1000) return rows;
  }
}

async function writeAll(supabase: SupabaseClient, updates: Update[]): Promise<Update[]> {
  const applied: Update[] = [];
  let done = 0;
  let skipped = 0;
  let failed = 0;
  await pool(updates, 8, async (u) => {
    let q = supabase.from('colors').update({ lrv: u.to }, { count: 'exact' }).eq('id', u.id);
    q = u.from === null ? q.is('lrv', null) : q.eq('lrv', u.from);
    const { error, count } = await q;
    if (error) {
      failed++;
      console.error(`  update failed for ${u.slug}: ${error.message}`);
    } else if (count !== 1) {
      skipped++;
      console.warn(`  skip ${u.slug}: lrv changed since it was read`);
    } else {
      applied.push(u);
      if (++done % 500 === 0) console.log(`  ${done}/${updates.length}`);
    }
  });
  if (skipped) console.warn(`${skipped} rows skipped (edited concurrently).`);
  if (failed) console.error(`${failed} updates failed; ${done} applied. Re-run is safe (applied rows match and are skipped).`);
  return applied;
}

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
    process.exit(1);
  }
  const supabase = createClient(url, key);

  if (revertFile) {
    const backup = JSON.parse(fs.readFileSync(revertFile, 'utf8')) as Update[];
    // Revert swaps from/to so the conditional write only touches rows still at the applied value.
    const n = (await writeAll(supabase, backup.map((u) => ({ ...u, from: u.to, to: u.from as number })))).length;
    console.log(`Reverted ${n} of ${backup.length} rows.`);
    if (n !== backup.length) process.exitCode = 1;
    return;
  }
  if (!scanDir) {
    console.error('Usage: tsx scripts/apply-published-lrv.ts --scan-dir=data/brand-scans/<date> [--brand=a,b] [--apply]');
    process.exit(1);
  }
  const dir = path.resolve(process.cwd(), scanDir);
  const wanted = brandArg ? new Set(brandArg.split(',')) : null;
  const { data: brands, error } = await supabase.from('brands').select('id, slug').order('slug');
  if (error) throw new Error(error.message);

  const updates: Update[] = [];
  for (const b of brands as { id: string; slug: string }[]) {
    const liveFile = path.join(dir, `${b.slug}-live.json`);
    if ((wanted && !wanted.has(b.slug)) || !fs.existsSync(liveFile)) continue;
    const live = JSON.parse(fs.readFileSync(liveFile, 'utf8')) as LiveColor[];
    if (!live.some((c) => c.lrv != null)) continue;

    const normalize = SOURCES[b.slug]?.normalizeCode;
    const key = (s: string | null | undefined) => code(normalize && s ? normalize(s) : s);
    const byCode = new Map<string, LiveColor>();
    // A missing or 0 LRV stays in the map so the row is counted under that rule.
    const skipCode = SKIP_CODES[b.slug];
    for (const c of live) {
      if (!byCode.has(key(c.code))) byCode.set(key(c.code), c);
    }
    const hexFile = path.join(dir, `${b.slug}-hex-changed.json`);
    const hexOwned = new Set(
      fs.existsSync(hexFile) ? (JSON.parse(fs.readFileSync(hexFile, 'utf8')) as { slug?: string }[]).map((h) => h.slug) : [],
    );

    const notInScan: string[] = [];
    const hexOwnedRows: string[] = [];
    const tally = { rows: 0, matched: 0, hexOwned: 0, nameMismatch: 0, truncatedName: 0, same: 0, update: 0, over1: 0, over3: 0 };
    const mismatches: string[] = [];
    // Every skipped row, by rule, so the run can be checked by hand.
    const skipped: Record<SkipRule | 'skip-code' | 'held', string[]> = {
      'no-published-value': [], 'published-is-lstar': [], 'gap-over-max': [], 'skip-code': [], held: [],
    };
    const byPrefix = new Map<string, { update: number; over3: number; outlier: number; sumAbs: number }>();
    const brandUpdates: Update[] = [];
    for (const r of await loadBrandRows(supabase, b.id)) {
      tally.rows++;
      const c = r.color_number ? byCode.get(key(r.color_number)) : undefined;
      if (!c) { notInScan.push(`${r.slug.padEnd(40)} ${r.color_number ?? '(no code)'} "${r.name}"`); continue; }
      tally.matched++;
      if (hexOwned.has(r.slug)) { tally.hexOwned++; hexOwnedRows.push(r.slug); continue; }
      // Prefix match tolerates names truncated at import ("Almond" for CC-280 Almond Bisque).
      const [dbName, feedName] = [nameKey(r.name), nameKey(c.name)];
      if (!dbName || !feedName.startsWith(dbName)) {
        tally.nameMismatch++;
        mismatches.push(`${r.slug} ("${r.name}" vs feed "${c.name}" ${c.code})`);
        continue;
      }
      if (dbName !== feedName) tally.truncatedName++;
      const from = r.lrv == null ? null : Number(r.lrv);
      const lstar = r.lab_l == null ? null : Number(r.lab_l);
      const line = `${r.slug.padEnd(40)} ${r.color_number} "${r.name}": ours ${from}, published ${c.lrv ?? 'none'}, L* ${lstar} (feed ${c.code})`;
      if (skipCode?.test(code(c.code))) { skipped['skip-code'].push(line); continue; }
      // Published values the 2026-11 audit found wrong (scripts/lib/published-lrv-holds.ts).
      if (isLrvHeld(b.slug, code(c.code))) { skipped.held.push(line); continue; }
      const decision = decideLrv({ from, published: c.lrv, lstar, minDiff: MIN_DIFF, maxDelta: MAX_DELTA });
      if (decision.action === 'same') { tally.same++; continue; }
      const p = byPrefix.get(prefixOf(key(r.color_number))) ?? { update: 0, over3: 0, outlier: 0, sumAbs: 0 };
      byPrefix.set(prefixOf(key(r.color_number)), p);
      if (decision.action === 'skip') {
        skipped[decision.rule].push(line);
        if (decision.rule === 'gap-over-max') p.outlier++;
        continue;
      }
      const to = decision.to;
      const delta = from === null ? null : Math.abs(from - to);
      tally.update++;
      p.update++;
      if (delta === null || delta >= 1) tally.over1++;
      if (delta === null || delta >= 3) { tally.over3++; p.over3++; }
      p.sumAbs += delta ?? 0;
      brandUpdates.push({ id: r.id, slug: r.slug, from, to });
    }
    console.log(`[${b.slug}]`, tally, 'skipped:', Object.fromEntries(Object.entries(skipped).map(([k, v]) => [k, v.length])));
    console.log('  by prefix (update / off by 3+ / outlier / mean shift):');
    for (const [pre, p] of [...byPrefix].sort((x, y) => y[1].update - x[1].update)) {
      console.log(`    ${pre.padEnd(6)} ${String(p.update).padStart(5)} ${String(p.over3).padStart(5)} ${String(p.outlier).padStart(4)}  ${p.update ? (p.sumAbs / p.update).toFixed(2) : '-'}`);
    }
    const ruleText: Record<string, string> = {
      'no-published-value': 'published LRV missing or 0',
      'published-is-lstar': 'published value is the row\'s L* (within 0.6), 2+ from ours',
      'gap-over-max': `change of --max-delta=${MAX_DELTA} or more (review by hand)`,
      'skip-code': 'code family whose pages print a wrong LRV (SKIP_CODES)',
      held: 'held by LRV_HOLD_CODES (computed LRV kept)',
    };
    for (const [rule, list] of Object.entries(skipped)) {
      if (!list.length) continue;
      console.log(`  skipped, ${ruleText[rule]}: ${list.length}`);
      for (const o of list) console.log(`    ${o}`);
    }
    if (notInScan.length) {
      console.log(`  skipped, code not in the scan: ${notInScan.length}`);
      for (const m of notInScan) console.log(`    ${m}`);
    }
    if (hexOwnedRows.length) {
      console.log(`  skipped, listed in ${b.slug}-hex-changed.json (apply-hex-corrections.ts owns them): ${hexOwnedRows.length}`);
      for (const m of hexOwnedRows) console.log(`    ${m}`);
    }
    if (mismatches.length) {
      console.log(`  skipped, name mismatch: ${mismatches.length}`);
      for (const m of mismatches) console.log(`    ${m}`);
    }
    brandUpdates.sort((x, y) => Math.abs(y.to - (y.from ?? 0)) - Math.abs(x.to - (x.from ?? 0)));
    for (const u of brandUpdates.slice(0, VERBOSE ? Infinity : 8)) console.log(`    ${u.slug.padEnd(40)} ${u.from} -> ${u.to}`);
    updates.push(...brandUpdates);
  }

  console.log(`\nTotal rows to update: ${updates.length}`);
  if (!APPLY) {
    console.log('Dry run — no DB changes. Re-run with --apply.');
    return;
  }
  const backupDir = path.resolve(process.cwd(), 'scripts/data/backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const backupPath = path.join(backupDir, `published-lrv-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  fs.writeFileSync(backupPath, JSON.stringify(updates, null, 1));
  console.log(`Backup: ${path.relative(process.cwd(), backupPath)}`);
  const applied = await writeAll(supabase, updates);
  const appliedPath = backupPath.replace(/\.json$/, '-applied.json');
  fs.writeFileSync(appliedPath, JSON.stringify(applied, null, 1));
  console.log(`Applied: ${path.relative(process.cwd(), appliedPath)} (revert from this file)`);
  console.log(`Updated ${applied.length} of ${updates.length} rows. Deploy more than 24 hours later (fetch cache) so color pages pick up the new values.`);
  if (applied.length !== updates.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
