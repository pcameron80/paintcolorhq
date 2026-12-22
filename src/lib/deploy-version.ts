type Env = Record<string, string | undefined>;

/**
 * An id that changes with every Vercel deployment, or undefined outside Vercel.
 *
 * Vercel's Data Cache outlives a deployment, so cached data that a release must
 * refresh carries this id in its key or URL. The deployment id comes first
 * because redeploying the same commit must refresh too.
 */
export function deployVersion(env: Env = process.env): string | undefined {
  return env.VERCEL_DEPLOYMENT_ID || env.VERCEL_GIT_COMMIT_SHA || undefined;
}

/** unstable_cache key parts for data each deployment must build fresh. */
export function perDeployKey(name: string, env: Env = process.env): string[] {
  return [name, deployVersion(env) ?? "local"];
}
