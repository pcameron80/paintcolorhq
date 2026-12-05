import { isNonTrackedPath } from "./consent";

// AdSense publisher id. It matches the google.com line in public/ads.txt.
export const ADSENSE_CLIENT = "ca-pub-6269963973031881";

export const ADSENSE_SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;

/**
 * Where the AdSense loader may run, before consent is considered: the
 * production host only (previews and local dev would serve or log ads against
 * the live account), and never on the embed widget or the private dashboard.
 */
export function adSensePageAllowed(hostname: string, pathname: string): boolean {
  return hostname === "www.paintcolorhq.com" && !isNonTrackedPath(pathname);
}
