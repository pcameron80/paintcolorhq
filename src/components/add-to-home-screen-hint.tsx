"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { trackEvent } from "@/lib/analytics";
import { getDisplayMode } from "@/lib/display-mode";

type Platform = "ios" | "android";

const PHONE_QUERY = "(pointer: coarse) and (max-width: 767px)";

// Re-check when the viewport crosses the phone breakpoint (rotation, resize).
function subscribe(onChange: () => void) {
  const mq = window.matchMedia(PHONE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getPlatform(): Platform | null {
  if (getDisplayMode() !== "browser") return null;
  if (!window.matchMedia(PHONE_QUERY).matches) return null;
  const ua = window.navigator.userAgent;
  if (/iPhone|iPod/.test(ua)) return "ios";
  if (/Android/.test(ua)) return "android";
  return null;
}

function getServerPlatform(): Platform | null {
  return null;
}

/**
 * One quiet line telling phone visitors the tool can live on their home
 * screen (installable-site test, 2026-12). No prompt, no banner, no dismiss
 * state: it renders only on phones, never inside the installed app, and logs
 * one view when it actually scrolls into sight.
 */
export function AddToHomeScreenHint() {
  const platform = useSyncExternalStore(subscribe, getPlatform, getServerPlatform);
  const ref = useRef<HTMLParagraphElement>(null);
  const seen = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!platform || !el || seen.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.6)) {
        seen.current = true;
        trackEvent("web_app_hint_view", { hint_platform: platform });
        observer.disconnect();
      }
    }, { threshold: 0.6 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [platform]);

  if (!platform) return null;
  return (
    <p ref={ref} className="mt-6 text-sm text-on-surface-variant">
      {platform === "ios"
        ? "Use this often? In Safari, tap Share, then Add to Home Screen, to open it like an app."
        : "Use this often? In Chrome, open the ⋮ menu and choose Add to Home screen, to open it like an app."}
    </p>
  );
}
