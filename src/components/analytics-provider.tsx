"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isNonTrackedPath } from "@/lib/consent";
import {
  initScrollDepthTracking,
  initTimeOnPageTracking,
  trackSwatchClick,
  trackRetailerClick,
  trackEvent,
} from "@/lib/analytics";
import { getDisplayMode } from "@/lib/display-mode";
import { classifyOutboundLink } from "@/lib/outbound-link";

export function AnalyticsProvider() {
  const pathname = usePathname();

  // Click delegation, once per document.
  useEffect(() => {
    // Event delegation for color swatch clicks and outbound (retailer) links.
    // auxclick catches middle-click "open in new tab", which never fires click.
    function handleClick(e: MouseEvent) {
      if (e.type === "auxclick" && e.button !== 1) return;
      // Don't run site analytics inside the embeddable widget (third-party iframes).
      if (isNonTrackedPath(window.location.pathname)) return;
      const target = e.target as HTMLElement | null;
      const link = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link) return;

      const href = link.getAttribute("href") ?? "";

      // Color swatch click: links matching /colors/{brand}/{slug}
      const colorMatch = href.match(/^\/colors\/([^/]+)\/([^/]+)$/);
      if (colorMatch) {
        // Blog swatches carry their data in data-* attributes
        if (link.dataset.swatchSource) {
          trackSwatchClick(
            link.dataset.swatchName ?? "",
            colorMatch[1],
            link.dataset.swatchHex ?? "",
            undefined,
            link.dataset.swatchSource,
          );
          return;
        }
        // Extract color info from the card's text content
        const card = link.closest(".group") ?? link;
        const nameEl = card.querySelector("p.font-medium, p:first-child");
        const colorName = nameEl?.textContent?.trim() ?? "";
        const brandSlug = colorMatch[1];
        const hexEl = card.querySelector(".font-mono");
        const hex = hexEl?.textContent?.trim() ?? "";

        if (colorName) {
          trackSwatchClick(colorName, brandSlug, hex);
        }
        return;
      }

      // Outbound click: any external http(s) link except share, social and
      // our own hosts (rules and tests in src/lib/outbound-link.ts).
      const outbound = classifyOutboundLink(link.href, {
        pagePath: window.location.pathname,
        pageHost: window.location.hostname,
        rel: link.getAttribute("rel"),
      });
      if (outbound) {
        // The color the link is for: an explicit data-color-name on the link
        // or an ancestor, else the page's h1 on a color page. The old
        // nearest-heading guess recorded section titles such as "Where to buy".
        const tagged = link.closest("[data-color-name]")?.getAttribute("data-color-name")?.trim();
        const onColorPage = /^\/colors\/(?!family\/|hue\/)[^/]+\/[^/]+\/?$/.test(window.location.pathname);
        const colorName = tagged || (onColorPage ? document.querySelector("main h1")?.textContent?.trim() : undefined) || undefined;
        trackRetailerClick({ ...outbound, color_name: colorName });
      }
    }

    document.addEventListener("click", handleClick);
    document.addEventListener("auxclick", handleClick);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("auxclick", handleClick);
    };
  }, []);

  // Installable-site test (2026-12): one launch event per document opened in
  // the installed app window, and the browser's install acceptance (Chromium
  // only; iOS home-screen adds send nothing, so standalone launches are the
  // iOS signal).
  useEffect(() => {
    if (isNonTrackedPath(window.location.pathname)) return;
    if (getDisplayMode() === "standalone") {
      trackEvent("web_app_launch", { launch_path: window.location.pathname });
    }
    function handleInstalled() {
      trackEvent("web_app_install", { install_path: window.location.pathname });
    }
    window.addEventListener("appinstalled", handleInstalled);
    return () => window.removeEventListener("appinstalled", handleInstalled);
  }, []);

  // Scroll depth and time on page restart on every pathname change, so a
  // page reached by a soft navigation gets its own milestones.
  useEffect(() => {
    if (!pathname || isNonTrackedPath(pathname)) return;
    const stopScroll = initScrollDepthTracking(pathname);
    const stopTime = initTimeOnPageTracking(pathname);
    return () => {
      stopScroll();
      stopTime();
    };
  }, [pathname]);

  return null;
}
