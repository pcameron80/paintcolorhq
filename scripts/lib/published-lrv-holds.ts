/**
 * Published LRVs that apply-published-lrv.ts must not write, beyond the
 * --max-delta guard. Found in the 2026-11 data audit
 * (docs/data-audit-2026-11.md, finding lrv-mp50-preflight): each of these
 * passes the 10-point cap but contradicts the brand's own hex, its strip
 * neighbors or another brand's figure for the same color. The row keeps its
 * computed LRV.
 *
 * Codes are the feed's codes, upper-cased, exactly as <brand>-live.json holds
 * them (PPG's feed writes "PPG1031-1", so both spellings are listed).
 * Matching is exact per brand, so Hirshfield's H0027 (published 27.9,
 * correct) is not caught by Vista's H0027.
 *
 * These are frozen exceptions: if the brand corrects its page, remove the
 * entry by hand. If PR #263 (lrv-source.ts, LRV_SKIP_CODES) lands first,
 * move this list there.
 */
export const LRV_HOLD_CODES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  hirshfields: {
    // 2026-12-22 dry run: published 5 (Hirshfield's rounds 91% of its LRVs to
    // whole numbers) against ours 2.4 for a near-black, #2A2B2C. check-lrv-pairs
    // put it at "Visible difference" against nearly identical swatch matches
    // (Valspar Dark Kettle Black 2.3, RAL Graphite Black 2).
    '0515': 'Silent Sea publishes 5; its nearly identical swatch matches sit at 2 to 2.3 (ours 2.4)',
  },
  ppg: {
    // 52 is 1031-2 Misty Meadow's value. ppgpaints.com published 60 for the
    // same RGB 204/204/186 in 2020 and 2022 (Wayback); hex Y is 59.6.
    '1031-1': 'copies 1031-2 (52); old PPG site said 60',
    'PPG1031-1': 'copies 1031-2 (52); old PPG site said 60',
    // Published 79 since 2021, but hex Y is 84.9 and its strip publishes
    // within 2.7 of Y everywhere else. Medium confidence; recheck the page.
    '1235-1': 'off its strip by 5.9 (79 vs hex Y 84.9)',
    'PPG1235-1': 'off its strip by 5.9 (79 vs hex Y 84.9)',
  },
  'dunn-edwards': {
    // 2026-12-21 write: published 23, but its nearly identical swatch matches
    // sit at 36 to 40 (ours 37.2); check-lrv-pairs flagged 8 pairs. Reverted.
    DE5356: 'Roman Gold publishes 23; its swatch matches sit at 36 to 40 (ours 37.2)',
  },
  'vista-paint': {
    '7152': "copies 7153 Lavender Lilac's 57 (hex Y 47.8)",
    '7329': "copies 7330's 62 (hex Y 53.6)",
    '7386': "copies 7385's 53 (hex Y 60.2)",
    // Hand check 2026-12-21 (docs/data-audit-2026-11.md asked for it): the
    // 7325-7332 strip publishes 1 to 3 points below hex Y except 7328 and
    // 7329 (held above); 7328 publishes 46, 6.2 above.
    '7328': 'off its strip by +6.2 (46 vs hex Y 39.8)',
    // 2026-12-21 write: check-lrv-pairs put each of these against every
    // nearly identical swatch match at "Visible difference"; reverted by hand.
    '8535': 'Tumble Tan publishes 19; its swatch matches sit at 28 to 32 (ours 29.6)',
    '8480': 'Head for the Beach publishes 46; its swatch matches sit at 33 to 36 (ours 35.3)',
    AC124: 'AC120-AC128 publish within 0.5 of Y; AC124 says 19 vs Y 12.9',
    H0027: "Hirshfield's publishes 27.9 for the same Farmhouse Ochre; Vista says 36",
    // Vista's page contradicts itself (RGB text 219/185/152 vs hex #775745);
    // the hex needs a review too, see the audit doc.
    '8560': 'page RGB and hex disagree; 17 fits neither',
  },
};

/** True when the feed code's published LRV must not be written. */
export function isLrvHeld(brandSlug: string, feedCode: string): boolean {
  const held = LRV_HOLD_CODES[brandSlug];
  return !!held && Object.prototype.hasOwnProperty.call(held, feedCode.trim().toUpperCase());
}
