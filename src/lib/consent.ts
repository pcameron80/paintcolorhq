// Region-aware consent. Visitors in the EEA, UK and Switzerland must opt in
// before analytics or ad cookies are set, so they see the banner and Google
// Consent Mode defaults them to "denied". Everyone else gets analytics and ads
// by default and can opt out through the footer "Your Privacy Choices" link or
// a Global Privacy Control signal.

/**
 * Paths where no cookie banner, GA4 or ad/pixel script may load: the embeddable
 * widget (third-party iframes) and the private owner dashboard (so the owner's
 * own views do not count as site traffic).
 */
export function isNonTrackedPath(pathname: string): boolean {
  return pathname.startsWith("/embed/match") || pathname === "/admin" || pathname.startsWith("/admin/");
}

export type StoredConsent = "granted" | "denied" | null;
export type ConsentRegion = "regulated" | "other" | "pending";

export const CONSENT_STORAGE_KEY = "cookie_consent";
export const CONSENT_CHANGE_EVENT = "pchq:consent-change";
export const OPEN_PRIVACY_CHOICES_EVENT = "pchq:open-privacy-choices";

// EEA + UK + Switzerland, ISO 3166-1 alpha-2 (the format both Vercel's
// x-vercel-ip-country header and gtag's consent `region` parameter use).
export const REGULATED_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
  "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH",
];

// Fallback for a choice that could not be saved. When storage is blocked the
// write below fails, so readers would see null and treat a Decline as no
// answer; this keeps the choice for the rest of the visit (Codex review #27).
// It is set only when the write fails, so with working storage a choice made
// in another tab still wins (Codex review #29).
let sessionChoice: StoredConsent = null;

export function getStoredConsent(): StoredConsent {
  if (typeof window === "undefined") return null;
  if (sessionChoice) return sessionChoice;
  try {
    const v = localStorage.getItem(CONSENT_STORAGE_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function hasGlobalPrivacyControl(): boolean {
  if (typeof navigator === "undefined") return false;
  return (navigator as Navigator & { globalPrivacyControl?: boolean })
    .globalPrivacyControl === true;
}

// Gate for ad and marketing tags (the AdSense loader). An explicit choice
// always wins; with no choice, only non-regulated visitors without GPC get them.
export function adsAllowed(stored: StoredConsent, region: ConsentRegion): boolean {
  if (stored) return stored === "granted";
  return region === "other" && !hasGlobalPrivacyControl();
}

export function setStoredConsent(value: "granted" | "denied") {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, value);
    sessionChoice = null;
  } catch {
    // Storage blocked: the choice still applies for this page view.
    sessionChoice = value;
  }
  const state = value === "granted" ? "granted" : "denied";
  window.gtag?.("consent", "update", {
    analytics_storage: state,
    ad_storage: state,
    ad_user_data: state,
    ad_personalization: state,
  });
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: value }));
}

// Assigned ISO 3166-1 alpha-2 codes (249) plus XK, which geo providers use
// for Kosovo. Anything else is treated as unknown, which is regulated.
const ISO_COUNTRIES: ReadonlySet<string> = new Set(
  `
  AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE
  BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD
  CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM
  DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF
  GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU
  ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN
  KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME
  MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA
  NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM
  PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI
  SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK
  TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI
  VN VU WF WS XK YE YT ZA ZM ZW
  `.trim().split(/\s+/),
);

let regionPromise: Promise<"regulated" | "other"> | null = null;

// One uncached request per page load; the result is held in sessionStorage so
// client-side navigations and later page loads in the session skip it.
// Unknown countries and failures count as regulated, which is the safe side.
export function fetchConsentRegion(): Promise<"regulated" | "other"> {
  if (regionPromise) return regionPromise;
  regionPromise = (async () => {
    try {
      const cached = sessionStorage.getItem("consent_region");
      if (cached === "regulated" || cached === "other") return cached;
    } catch {}
    let region: "regulated" | "other" = "regulated";
    try {
      const res = await fetch("/api/geo", { cache: "no-store" });
      if (res.ok) {
        const { country } = (await res.json()) as { country: string | null };
        // Only an assigned ISO 3166-1 code outside the list counts as "other";
        // a missing, malformed or placeholder code (XX, ZZ, T1 for Tor, UK)
        // stays regulated, as the comment above promises (code review
        // 2026-12-20, Codex review #28).
        const known = typeof country === "string" && ISO_COUNTRIES.has(country);
        region = known && !REGULATED_REGIONS.includes(country) ? "other" : "regulated";
      }
    } catch {}
    try {
      sessionStorage.setItem("consent_region", region);
    } catch {}
    return region;
  })();
  return regionPromise;
}
