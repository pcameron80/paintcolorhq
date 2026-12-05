"use client";

import { useEffect, useRef, useState } from "react";
import {
  CONSENT_CHANGE_EVENT,
  adsAllowed,
  fetchConsentRegion,
  getStoredConsent,
} from "@/lib/consent";
import { AD_SLOTS, AD_UNIT_MIN_HEIGHT, ADSENSE_CLIENT, adSensePageAllowed, type AdSlotName } from "@/lib/adsense";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

// One manual AdSense display unit in a fixed-height box. It renders nothing
// until the slot has an id, the page is on the production host and consent
// allows ads, so previews, /admin, opted-out and EEA-without-Accept visitors
// never see an empty box. The box keeps its height while the ad loads; if
// AdSense returns no ad, the box collapses (globals.css).
export function AdUnit({ slot, className = "" }: { slot: AdSlotName; className?: string }) {
  const slotId = AD_SLOTS[slot];
  const [show, setShow] = useState(false);
  const pushed = useRef(false);

  useEffect(() => {
    if (!slotId) return;
    if (!adSensePageAllowed(window.location.hostname, window.location.pathname)) return;
    let active = true;
    async function check() {
      const region = await fetchConsentRegion();
      if (active && adsAllowed(getStoredConsent(), region)) setShow(true);
    }
    check();
    window.addEventListener(CONSENT_CHANGE_EVENT, check);
    return () => {
      active = false;
      window.removeEventListener(CONSENT_CHANGE_EVENT, check);
    };
  }, [slotId]);

  useEffect(() => {
    if (!show || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // A failed push leaves the reserved box empty; nothing else depends on it.
    }
  }, [show]);

  if (!show) return null;

  return (
    <aside aria-label="Advertisement" className={`ad-unit max-w-7xl mx-auto px-6 md:px-12 py-8 ${className}`}>
      <p className="mb-2 text-[11px] uppercase tracking-widest text-on-surface-variant">Advertisement</p>
      <ins
        className="adsbygoogle block"
        style={{ display: "block", minHeight: AD_UNIT_MIN_HEIGHT }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
