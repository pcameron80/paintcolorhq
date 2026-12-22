# Plan: build-time availability snapshot (2026-12-21)

Built in this branch. Only the "Revised" section was built; the original approach above it is kept for the record and was rejected after Codex's plan check (duo task 137).


Repo: /Users/philipcameron/Documents/GitHub/projects/paintcolorhq (Next.js 16.5.3 App Router on Vercel, Supabase). Read code from origin/main.

## Problem

Tagging colors `retired` in the database does not reach the site for up to 24 hours, even after a redeploy:
- Every Supabase read goes through `fetchWithRetry` in `src/lib/supabase.ts` with `next: { revalidate: 86400 }`. That fetch cache survives deploys.
- Color pages (`src/app/colors/[brandSlug]/[colorSlug]/page.tsx`) are ISR with `revalidate = 2592000` (30 days).
- So a redeploy rebuilds the page from 24h-old cached fetch data. On 2026-12-21, 16 newly retired Behr pages stayed unlabeled after a same-day redeploy, and 7 of 147 did after an earlier one.
- Next batch: about 761 Valspar colors after 2027-01-17.

Constraint: database egress is the site's top cost. Do not shorten the 24h fetch cache globally, and do not key the color-page fetch cache per deploy (that refetches about 25,000 pages' data on every deploy).

## Approach

Use `revalidatePath` on exactly the affected URLs. Per the bundled Next 16.5 docs (`node_modules/next/dist/docs/app/api-reference/functions/revalidatePath.md` and `config/next-config-js/cacheHandlers.md`, soft tags), calling it from a Route Handler marks the path stale, and the next visit re-renders it with fresh data for the fetches that page makes, because fetch entries are checked against the path's implicit `_N_T_` tags. The work is lazy (only on the next visit), so egress grows only with the pages actually touched and visited. No redeploy is needed.

1. **Route handler** `POST /api/admin/refresh-colors`, gated by the existing `checkAdminSession()` from `src/lib/admin-auth.ts` (404 when not "ok", same as `/api/admin/live`), `dynamic = "force-dynamic"`, `Cache-Control: private, no-store`. Body: `{ ids: string[] }` (color UUIDs, max 1000, validated as UUIDs).
2. **Affected-path resolver** `src/lib/refresh-paths.ts` (pure function, unit-tested; data loaded by a small query function):
   - each color's own page `/colors/{brandSlug}/{slug}`;
   - color pages that list it as a match: source colors from `cross_brand_matches` where `match_color_id` is in the ids (all ranks the page renders), mapped to `/colors/{brandSlug}/{slug}`;
   - match pages that can show it: `/match/{sourceBrand}/{sourceSlug}-to-{targetBrand}` for those same source rows, and `/match/{brand}/{slug}-to-{otherBrand}` for each id;
   - brand-to-brand listings `/match/{a}/to/{b}` for the affected brand pairs;
   - `/brands/{brandSlug}` and `/brands/{brandSlug}/colors-a-z` for each affected brand, and `/discontinued`.
   - Pages with their own `unstable_cache` (`/discontinued` hub, colors-a-z, hue bands, `brand-count-cache.ts`): give those caches a stable tag (for example `availability`) and call `revalidateTag("availability", "max")` once per request, instead of relying on the path.
   - Dedupe; cap the total (for example 20,000 paths). Over the cap, return 413 and say to redeploy 24h later instead.
3. **Admin UI**: a small form on the existing admin area (next to `/admin/live`): paste color codes or slugs for one brand, preview the path count, then a Refresh button. Shows counts per path type, and the time.
4. **Script hook**: `scripts/apply-availability.ts` (and any SQL runbook) prints the changed ids at the end, in the exact format the form accepts.
5. **Docs**: update the comment in `src/lib/supabase.ts` ("redeploy to bust the ISR cache") and `docs/superpowers/specs/2026-10-11-color-availability-states-design.md` with the new step.

## Verification (preview first, then production)

- Unit tests for the resolver (paths, dedupe, cap) and for the route's auth (anonymous and non-admin get 404, no body leaks).
- On the Vercel preview: pick a color, change its `availability_source` text only (harmless, reversible) or use one of the 16 Behr colors, call the route, load the page twice, and confirm the change shows within one or two visits with no redeploy. Confirm an untouched color page still serves from cache (unchanged `x-vercel-cache` / age behavior).
- Egress check: compare Supabase egress for the day before and after on the first real use.
- Production: use it for the 16 Behr pages if they are still stale, else on the Valspar batch.

## Risks and open questions

- Does Vercel's data cache honor soft path tags for `fetch` the same way as local `next start`? The preview test answers this; if it does not, fall back to adding a coarse tag in `fetchWithRetry` per table plus per-row tags parsed from PostgREST filters (`slug=eq.`, `id=eq.`, `id=in.`), and `revalidateTag` those.
- Fan-out: one Valspar color may be a match target on many pages. 761 colors might touch tens of thousands of paths. The cap and preview count make that visible before clicking.
- Admin-only via the existing Google session: no new secret or env var for Philip to set.

---

## Revised 2026-12-21 after Codex plan check (duo task 137): replaces the approach above

Codex verdict on the original: unsound as written (misses that match badges come from build-time `/match-data/{id}.json`, wrong page list, Vercel revalidation rate limits of 200/s on Pro make a 20k-path fan-out silently incomplete). Its simpler alternative, which I verified against origin/main 359b28c, is adopted:

1. **Build-time availability snapshot.** `scripts/build-match-data.ts` already reads every color with `availability` straight from Supabase at prebuild (line 174), outside Next's fetch cache, which is why match badges were right after the redeploys. Emit one more small file from that same read: `public/availability.json` (or a generated TS module), `{ [colorId]: "retired" | "discontinued" }`, non-current only (about 3,000 entries). No extra database query.
2. **Overlay at render.** In `src/lib/queries.ts`, apply the snapshot to every color record that can carry a stale `availability` from the 24h fetch cache: `getColorBySlug`, the neighbor/similar/lighter-darker lists, brand page "most viewed", LRV finder and hex-to-paint results. Where a query filters `availability = 'current'` in SQL, also drop rows the snapshot marks non-current after the fetch.
3. **Result:** any redeploy shows new labels at once. Workflow stays tag, then redeploy; the 24h wait disappears. No admin route, no fan-out, no global cache change, no extra egress.
4. **Tests:** unit-test the overlay; on the preview, use one of the 16 Behr pages that is still stale on production (or a warmed page) and confirm the notice shows on the first render. Note that preview match fetches may read production's JSON (`VERCEL_PROJECT_PRODUCTION_URL`), so check which deployment supplied the data.
5. Update the `src/lib/supabase.ts` comment and the availability spec with the new rule.
