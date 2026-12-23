/**
 * Whether this page runs in the installed web app window or a browser tab
 * (installable-site test, 2026-12). iOS Safari home-screen apps report
 * navigator.standalone; Chromium reports the display-mode media query.
 */
export type DisplayMode = "standalone" | "browser";

export function getDisplayMode(): DisplayMode | undefined {
  if (typeof window === "undefined") return undefined;
  const nav = window.navigator as (Navigator & { standalone?: boolean }) | undefined;
  if (nav?.standalone === true) return "standalone";
  const mq = window.matchMedia?.bind(window);
  // standalone only: a fullscreen browser tab is not the installed app.
  if (mq && mq("(display-mode: standalone)").matches) {
    return "standalone";
  }
  return "browser";
}
