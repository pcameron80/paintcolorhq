"use client";

import { useEffect, useRef, useState } from "react";
import {
  CONSENT_CHANGE_EVENT,
  adsAllowed,
  fetchConsentRegion,
  getStoredConsent,
} from "@/lib/consent";
import {
  AD_FLUID_MIN_HEIGHT,
  AD_SLOTS,
  AD_UNIT_MIN_HEIGHT,
  ADSENSE_CLIENT,
  adSensePageAllowed,
  type AdSlot,
  type AdSlotName,
} from "@/lib/adsense";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

// One manual AdSense unit in a reserved-height box. It renders nothing until
// the slot has an id, the page is on the production host and consent allows
// ads, so previews, /admin, opted-out and EEA-without-Accept visitors never
// see an empty box. The box keeps its height while the ad loads; if AdSense
// returns no ad, the box collapses (globals.css).
//
// `inline` drops the page-width wrapper, for units that sit inside a grid
// row or table (the caller supplies the container).
export function AdUnit({ slot, inline = false, className = "" }: { slot: AdSlotName; inline?: boolean; className?: string }) {
  const unit: AdSlot = AD_SLOTS[slot];
  const [show, setShow] = useState(false);
  const pushed = useRef(false);

  useEffect(() => {
    if (!unit.id) return;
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
  }, [unit.id]);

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

  const fluid = unit.kind !== "display";
  const formatProps =
    unit.kind === "in-feed"
      ? { "data-ad-format": "fluid", "data-ad-layout-key": unit.layoutKey }
      : unit.kind === "in-article"
        ? { "data-ad-format": "fluid", "data-ad-layout": "in-article" }
        : { "data-ad-format": "auto", "data-full-width-responsive": "true" };

  return (
    <aside
      aria-label="Advertisement"
      className={`ad-unit ${inline ? "" : "max-w-7xl mx-auto px-6 md:px-12 py-8"} ${className}`}
    >
      <p className="mb-2 text-[11px] uppercase tracking-widest text-on-surface-variant">Advertisement</p>
      <ins
        className="adsbygoogle block"
        style={{ display: "block", minHeight: fluid ? AD_FLUID_MIN_HEIGHT : AD_UNIT_MIN_HEIGHT, ...(unit.kind === "in-article" ? { textAlign: "center" as const } : {}) }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={unit.id}
        {...formatProps}
      />
    </aside>
  );
}
