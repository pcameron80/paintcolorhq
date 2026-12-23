"use client";

import { useLayoutEffect, type RefObject } from "react";

const MARGIN = 16;

/**
 * Shifts an absolutely positioned popover sideways so it stays inside the
 * viewport. The save menus are pinned to their button's right edge, which on
 * a phone with a centered button pushed the panel off the left of the screen.
 */
export function useKeepInViewport(ref: RefObject<HTMLElement | null>, open: boolean) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!open || !el) return;
    function place() {
      if (!el) return;
      el.style.transform = "";
      const rect = el.getBoundingClientRect();
      const viewport = document.documentElement.clientWidth;
      let shift = 0;
      if (rect.left < MARGIN) shift = MARGIN - rect.left;
      else if (rect.right > viewport - MARGIN) shift = viewport - MARGIN - rect.right;
      if (shift !== 0) el.style.transform = `translateX(${Math.round(shift)}px)`;
    }
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [ref, open]);
}
