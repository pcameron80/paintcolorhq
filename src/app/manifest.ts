import type { MetadataRoute } from "next";

// Installable-site test (2026-12): lets phones and Chrome add the site as an
// app window. No service worker on purpose (no offline cache, no stale pages).
// The icons are transparent and fill the canvas, so they are "any" only; a
// maskable icon needs its own artwork with a safe zone.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "PaintColorHQ",
    short_name: "PaintColorHQ",
    description: "Match paint colors across brands, identify colors from a photo and plan your project.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
