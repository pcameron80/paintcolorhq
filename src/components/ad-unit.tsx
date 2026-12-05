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
  RESERVED_SLOTS,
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
//
// High slots (RESERVED_SLOTS) render their empty box from the server, because
// a box that appears after hydration near the top of the page would push the
// visible content down. The box is removed only where ads cannot show
// (previews, consent withheld).
export function AdUnit({ slot, inline = false, className = "" }: { slot: AdSlotName; inline?: boolean; className?: string }) {
  const unit: AdSlot = AD_SLOTS[slot];
  const reserved = RESERVED_SLOTS.has(slot);
  const [show, setShow] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const pushed = useRef(false);

  useEffect(() => {
    const allowedHere = !!unit.id && adSensePageAllowed(window.location.hostname, window.location.pathname);
    let active = true;
    async function check() {
      const region = allowedHere ? await fetchConsentRegion() : null;
      if (!active) return;
      const ok = allowedHere && region !== null && adsAllowed(getStoredConsent(), region);
      if (ok) setShow(true);
      else setBlocked(true);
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

  const wrapper = `ad-unit ${inline ? "" : "max-w-7xl mx-auto px-6 md:px-12 py-8"} ${className}`;

  if (!show) {
    if (!reserved || blocked) return null;
    // Same height as the filled box: the label line plus the reserved ad height.
    return (
      <div aria-hidden="true" className={wrapper}>
        <div style={{ minHeight: AD_UNIT_MIN_HEIGHT + 24 }} />
      </div>
    );
  }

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
      className={wrapper}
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
