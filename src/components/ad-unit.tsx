"use client";

import { useEffect, useRef, useState } from "react";
import {
  CONSENT_CHANGE_EVENT,
  CONSENT_STORAGE_KEY,
  adsAllowed,
  fetchConsentRegion,
  getStoredConsent,
} from "@/lib/consent";
import {
  AD_FLUID_MIN_HEIGHT,
  AD_LAZY_ROOT_MARGIN,
  AD_SLOTS,
  AD_UNIT_MIN_HEIGHT,
  ADSENSE_CLIENT,
  RESERVED_SLOTS,
  adPresentation,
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
//
// Display units render at an exact size (adPresentation): 300x250 on phones,
// 336x280 on tablets and desktops, inside the same 280 px box, so no ad grows
// past its box. The width is read once, when the unit is first shown.
//
// Lazy: the <ins> mounts, and adsbygoogle is pushed, only once the box comes
// within about one viewport of the screen (AD_LAZY_ROOT_MARGIN). Until then the
// box holds its full reserved height, so nothing moves when the ad arrives.
// Mounting the <ins> late, rather than pushing late, matters: push({}) fills
// the first unfilled <ins> on the page, so an <ins> left waiting lower down
// would be filled out of turn. Why: deep units had 12-20% viewability in the
// 2026-12-05..18 read; units nobody scrolls to cost a request and an
// impression with almost no chance of being seen.
export function AdUnit({ slot, inline = false, className = "" }: { slot: AdSlotName; inline?: boolean; className?: string }) {
  const unit: AdSlot = AD_SLOTS[slot];
  const reserved = RESERVED_SLOTS.has(slot);
  const [show, setShow] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [near, setNear] = useState(false);
  const pushed = useRef(false);
  const boxRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const allowedHere = !!unit.id && adSensePageAllowed(window.location.hostname, window.location.pathname);
    let active = true;
    async function check() {
      const region = allowedHere ? await fetchConsentRegion() : null;
      if (!active) return;
      const ok = allowedHere && region !== null && adsAllowed(getStoredConsent(), region);
      if (ok) {
        setViewportWidth(window.innerWidth);
        setBlocked(false);
        setShow(true);
      } else {
        // Declining after accepting takes down this unit too, and units further
        // down the page no longer mount (code review 2026-12-20). A later Accept
        // starts the unit over.
        pushed.current = false;
        setNear(false);
        setShow(false);
        setBlocked(true);
      }
    }
    // A choice made in another tab arrives as a storage event (Codex review #31).
    const onStorage = (e: StorageEvent) => { if (e.key === CONSENT_STORAGE_KEY) check(); };
    check();
    window.addEventListener(CONSENT_CHANGE_EVENT, check);
    window.addEventListener("storage", onStorage);
    return () => {
      active = false;
      window.removeEventListener(CONSENT_CHANGE_EVENT, check);
      window.removeEventListener("storage", onStorage);
    };
  }, [unit.id]);

  useEffect(() => {
    if (!show || near) return;
    const el = boxRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      // No observer (very old browsers): load on the next frame, as before lazy-loading.
      const id = requestAnimationFrame(() => setNear(true));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: AD_LAZY_ROOT_MARGIN },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [show, near]);

  useEffect(() => {
    if (!show || !near || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // A failed push leaves the reserved box empty; nothing else depends on it.
    }
  }, [show, near]);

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

  const p = adPresentation(unit, viewportWidth);

  return (
    <aside
      ref={boxRef}
      aria-label="Advertisement"
      className={wrapper}
    >
      <p className="mb-2 text-[11px] uppercase tracking-widest text-on-surface-variant">Advertisement</p>
      {!near ? (
        // Same height as the filled box below, held until the unit is near the screen.
        <div style={{ minHeight: p.exact ? AD_UNIT_MIN_HEIGHT : AD_FLUID_MIN_HEIGHT }} />
      ) : p.exact ? (
        // Exact size per AdSense's documented method: width and height set on
        // the <ins> itself, no data-ad-format or data-full-width-responsive.
        <div style={{ minHeight: AD_UNIT_MIN_HEIGHT }}>
          <ins
            className="adsbygoogle"
            style={{ display: "block", width: p.exact.width, height: p.exact.height, margin: "0 auto" }}
            data-ad-client={ADSENSE_CLIENT}
            data-ad-slot={p.slotId}
          />
        </div>
      ) : (
        <ins
          className="adsbygoogle block"
          style={{ display: "block", minHeight: AD_FLUID_MIN_HEIGHT }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={p.slotId}
          {...p.formatProps}
        />
      )}
    </aside>
  );
}
