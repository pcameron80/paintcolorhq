function relLuminance(hex: string): number {
  const ch = (i: number) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * ch(1) + 0.7152 * ch(3) + 0.0722 * ch(5);
}

// Text on a swatch: whichever of the page's dark text (#161935, on-surface) or
// white (on-primary) has the higher WCAG contrast against it. One of the two
// always reaches 4.5:1.
export function prefersDarkText(hex: string): boolean {
  const l = relLuminance(hex);
  const dark = (l + 0.05) / (relLuminance("#161935") + 0.05);
  const white = 1.05 / (l + 0.05);
  return dark >= white;
}
