"use client";

import { useEffect } from "react";
import {
  CONSENT_CHANGE_EVENT,
  adsAllowed,
  fetchConsentRegion,
  getStoredConsent,
} from "@/lib/consent";
import { ADSENSE_SRC, adSensePageAllowed } from "@/lib/adsense";

// Sitewide AdSense Auto ads loader, rendered once from the root layout so
// every template (color, family and brand pages included) can carry ads.
// Google places the ads; turn Auto ads on in the AdSense dashboard.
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

    function inject() {
      if (!active || document.querySelector("script[data-adsense]")) return;
      const s = document.createElement("script");
      s.async = true;
      s.src = ADSENSE_SRC;
      s.crossOrigin = "anonymous";
      s.setAttribute("data-adsense", "");
      document.head.appendChild(s);
    }

    function whenIdle() {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
        .requestIdleCallback;
      if (ric) ric(inject, { timeout: 3000 });
      else setTimeout(inject, 1500);
    }

    async function check() {
      const region = await fetchConsentRegion();
      if (!active || !adsAllowed(getStoredConsent(), region)) return;
      if (document.readyState === "complete") whenIdle();
      else window.addEventListener("load", whenIdle, { once: true });
    }

    check();
    window.addEventListener(CONSENT_CHANGE_EVENT, check);
    return () => {
      active = false;
      window.removeEventListener(CONSENT_CHANGE_EVENT, check);
      window.removeEventListener("load", whenIdle);
    };
  }, []);

  return null;
}
