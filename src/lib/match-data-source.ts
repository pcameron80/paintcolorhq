/**
 * Where getCrossBrandMatches reads a color's match file from.
 *
 * During `next build` the page being prerendered must use the files this
 * build's prebuild step just wrote. Fetching the production domain there
 * returns the previous deployment's files, and the page then keeps them for
 * its whole ISR window (30 days on match pages).
 *
 * At runtime the file comes from the production CDN. Vercel's Data Cache
 * outlives a deployment, so the URL carries the deployment id: a new deploy
 * never reuses the last one's cached response.
 */

import { deployVersion } from "./deploy-version";

type Env = Record<string, string | undefined>;

export function isProductionBuild(env: Env = process.env): boolean {
  return env.NEXT_PHASE === "phase-production-build";
}

/**
 * The file text from this build's public/match-data, or null when missing.
 *
 * fs is loaded with process.getBuiltinModule on purpose. An `import` of fs
 * next to a public/ path makes Next trace all ~400 MB of match files into
 * every function that uses this module, over Vercel's 250 MB limit (#430).
 */
export function readBuiltMatchFile(colorId: string, dir = `${process.cwd()}/public/match-data`): string | null {
  const { existsSync, readFileSync } = process.getBuiltinModule("node:fs");
  const file = `${dir}/${colorId}.json`;
  return existsSync(file) ? readFileSync(file, "utf8") : null;
}

/** Null when no base URL is known (local dev), which means use Supabase. */
export function matchDataUrl(colorId: string, env: Env = process.env): string | null {
  const host = env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL;
  if (!host) return null;
  const version = deployVersion(env);
  return `https://${host}/match-data/${colorId}.json${version ? `?v=${encodeURIComponent(version)}` : ""}`;
}
