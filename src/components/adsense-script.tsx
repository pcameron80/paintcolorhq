"use client";

import { useEffect } from "react";
import {
  CONSENT_CHANGE_EVENT,
  CONSENT_STORAGE_KEY,
  adsAllowed,
  fetchConsentRegion,
  getStoredConsent,
} from "@/lib/consent";
import { ADSENSE_SRC, ANCHOR_OVERLAYS, adSensePageAllowed, anchorAllowed } from "@/lib/adsense";

// Sitewide AdSense loader, rendered once from the root layout. It serves the
// manual <AdUnit> placements plus one bottom anchor on phones and tablets:
// data-overlays (ANCHOR_OVERLAYS) turns the anchor on even though Auto ads stay OFF in
// the AdSense dashboard, and turns on nothing else. If Auto ads is ever
// switched on there, Google adds vignettes and its own in-page ads on every
// page this loads on, which the rules forbid. The anchor is decided once, on
// the page the loader first runs on (anchorAllowed in src/lib/adsense.ts).
//
// It loads only on the production host, never on /embed/match or /admin, and
// only when the visitor's consent allows ads (adsAllowed: EEA/UK/CH need an
// explicit Accept, GPC opts out elsewhere). A consent change loads it later in
// the session. The script is ~200-375 KB, so it waits for the page's load
// event and an idle moment to keep it off LCP and INP.
export function AdSenseScript() {
  useEffect(() => {
    if (!adSensePageAllowed(window.location.hostname, window.location.pathname)) return;
    let active = true;
    // The visitor's region, once known. A queued inject rereads consent with
    // it, so a Decline here or in another tab between the check and the idle
    // callback stops the script loading (Codex reviews #27, #31).
    let region: Awaited<ReturnType<typeof fetchConsentRegion>> | null = null;

    function inject() {
      if (!active || region === null || !adsAllowed(getStoredConsent(), region)) return;
      if (document.querySelector("script[data-adsense]")) return;
      const s = document.createElement("script");
      s.async = true;
      s.src = ADSENSE_SRC;
      s.crossOrigin = "anonymous";
      s.setAttribute("data-adsense", "");
      if (anchorAllowed(window.location.pathname, window.innerWidth)) s.setAttribute("data-overlays", ANCHOR_OVERLAYS);
      document.head.appendChild(s);
    }

    function whenIdle() {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
        .requestIdleCallback;
      if (ric) ric(inject, { timeout: 3000 });
      else setTimeout(inject, 1500);
    }

    async function check() {
      region = await fetchConsentRegion();
      if (!active || !adsAllowed(getStoredConsent(), region)) return;
      if (document.readyState === "complete") whenIdle();
      else window.addEventListener("load", whenIdle, { once: true });
    }

    // A choice made in another tab arrives as a storage event.
    const onStorage = (e: StorageEvent) => { if (e.key === CONSENT_STORAGE_KEY) check(); };
    check();
    window.addEventListener(CONSENT_CHANGE_EVENT, check);
    window.addEventListener("storage", onStorage);
    return () => {
      active = false;
      window.removeEventListener(CONSENT_CHANGE_EVENT, check);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("load", whenIdle);
    };
  }, []);

  return null;
}
