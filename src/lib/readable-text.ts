function relLuminance(hex: string): number {
  const ch = (i: number) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * ch(1) + 0.7152 * ch(3) + 0.0722 * ch(5);
}

// Text on a swatch: whichever of the page's dark text (#161935, on-surface) or
// white (on-primary) has the higher WCAG contrast against it. On a few mid-tones
// neither reaches 4.5:1; use swatchTextColor where the text is small.
export function prefersDarkText(hex: string): boolean {
  return contrast(hex, NAVY) >= contrast(hex, WHITE);
}

const NAVY = "#161935";
const WHITE = "#ffffff";

export function contrast(a: string, b: string): number {
  const [hi, lo] = [relLuminance(a), relLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Navy or white, or black on the mid-tones where neither reaches 4.5:1. */
export function swatchTextColor(hex: string): string {
  const best = prefersDarkText(hex) ? NAVY : WHITE;
  return contrast(hex, best) >= 4.5 ? best : "#000000";
}
