"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { closenessLabel } from "@/lib/closeness";
import { matchBoxHex, otherBrandMatches, type MatchRow } from "@/lib/match-box";
import { trackToolEngagement } from "@/lib/analytics";
import { useSearchTracking } from "@/lib/use-search-tracking";
import type { ColorWithBrand } from "@/lib/types";

const MAX_RESULTS = 8;
const EXAMPLES = ["Agreeable Gray", "OC-17", "#D1CBC1"];

/** What the matches are for: a paint from the list, or a typed color value. */
interface Picked {
  hex: string;
  color: ColorWithBrand | null;
}

interface SearchState {
  term: string;
  results: ColorWithBrand[];
  total: number;
  failed: boolean;
}

interface MatchState {
  picked: Picked;
  rows: ReturnType<typeof otherBrandMatches> | null;
  failed: boolean;
}

const EMPTY_SEARCH: SearchState = { term: "", results: [], total: 0, failed: false };

/**
 * The /match search box: any color in any brand (name, number, hex or RGB),
 * then its closest current color in every other brand. Names and numbers go to
 * /api/search; the match list comes from /api/hex-nearest, so retired colors
 * are never suggested.
 */
export function MatchAnySearch({ brandCount }: { brandCount: number }) {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<SearchState>(EMPTY_SEARCH);
  const [matches, setMatches] = useState<MatchState | null>(null);
  const requestId = useRef(0);
  const hexTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);

  const term = query.trim();
  const hex = matchBoxHex(term);
  // A color picked from the list puts its own name in the box.
  const showingPick = matches?.picked.color ? pickedLabel(matches.picked.color) === term : false;
  const searching = term.length >= 2 && !hex && !showingPick;
  const loading = searching && search.term !== term;

  const loadMatches = useCallback(async (picked: Picked) => {
    const id = ++requestId.current;
    setMatches({ picked, rows: null, failed: false });
    try {
      const res = await fetch(`/api/hex-nearest?hex=${picked.hex.replace("#", "")}`);
      if (!res.ok) throw new Error(String(res.status));
      const body = (await res.json()) as { results: MatchRow[] };
      if (id !== requestId.current) return;
      setMatches({ picked, rows: otherBrandMatches(body.results, picked.color?.brand.slug ?? null), failed: false });
      trackToolEngagement("match-hub", "complete", picked.color ? pickedLabel(picked.color) : picked.hex);
    } catch {
      if (id === requestId.current) setMatches({ picked, rows: null, failed: true });
    }
  }, []);

  useEffect(() => {
    if (!searching) return;
    let stale = false;
    const timer = setTimeout(async () => {
      let next: SearchState = { ...EMPTY_SEARCH, term, failed: true };
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`);
        if (res.ok) {
          const results: ColorWithBrand[] = (await res.json()).results ?? [];
          next = { term, results: results.slice(0, MAX_RESULTS), total: results.length, failed: false };
        }
      } catch {
        // Reported below as a failed search.
      }
      if (!stale) setSearch(next);
    }, 300);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [term, searching]);

  // A full color value needs no list to pick from.
  useEffect(() => {
    if (!hex) return;
    hexTimer.current = setTimeout(() => void loadMatches({ hex, color: null }), 400);
    return () => clearTimeout(hexTimer.current);
  }, [hex, loadMatches]);

  // Picking a color or pressing Enter moves focus to the matches as soon as
  // they appear, since the button that was pressed is gone.
  const pickedColor = matches?.picked;
  useEffect(() => {
    if (!pickedColor || !focusHeading.current) return;
    focusHeading.current = false;
    headingRef.current?.focus();
  }, [pickedColor]);

  useSearchTracking(showingPick ? "" : term, hex ? 1 : loading ? null : search.total, "match_hub");

  function pick(color: ColorWithBrand) {
    focusHeading.current = true;
    setQuery(pickedLabel(color));
    void loadMatches({ hex: color.hex, color });
  }

  function submitHex(value: string) {
    clearTimeout(hexTimer.current);
    if (matches && !matches.failed && !matches.picked.color && matches.picked.hex === value) {
      headingRef.current?.focus();
      return;
    }
    focusHeading.current = true;
    void loadMatches({ hex: value, color: null });
  }

  function change(value: string) {
    setQuery(value);
    // The matches belong to the last color, so they go once the text means
    // something else. A space after the same color value changes nothing.
    if (matches && !matches.picked.color && matchBoxHex(value) === matches.picked.hex) return;
    requestId.current++;
    setMatches(null);
  }

  const picked = matches?.picked ?? null;
  const pickedName = picked ? (picked.color?.name ?? picked.hex.toUpperCase()) : "";

  return (
    <div className="max-w-3xl">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (hex) submitHex(hex);
          else if (searching && !loading && search.results.length > 0) pick(search.results[0]);
        }}
      >
        <label htmlFor="match-any-search" className="block text-base font-bold text-on-surface mb-2">
          Which color do you want to match?
        </label>
        <div className="relative">
          <svg aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-outline" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
          <input
            ref={inputRef}
            id="match-any-search"
            type="search"
            value={query}
            onChange={(e) => change(e.target.value)}
            placeholder="Name, number or hex code"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            className="w-full rounded-xl bg-surface-container-lowest pl-12 pr-4 py-4 text-lg text-on-surface shadow-sm border border-outline-variant/30 placeholder:text-outline focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
      </form>

      {term.length < 2 && (
        <p className="mt-3 flex flex-wrap items-center gap-x-1 text-sm text-on-surface-variant">
          Try
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => {
                change(example);
                inputRef.current?.focus();
              }}
              className="min-h-11 px-2 font-semibold text-primary underline-offset-4 hover:underline"
            >
              {example}
            </button>
          ))}
        </p>
      )}

      {searching && (
        <div className="mt-3 rounded-xl border border-outline-variant/20 bg-surface-container-lowest overflow-hidden">
          <p role="status" className={!loading && search.results.length > 0 ? "sr-only" : "px-4 py-3 text-sm text-on-surface-variant"}>
            {loading
              ? "Searching..."
              : search.failed
                ? "The search did not load. Please try again."
                : search.results.length > 0
                  ? `${search.total} colors found. Pick one to see its matches.`
                  : `No colors found for "${term}". Try the number on the paint chip or can label.`}
          </p>
          {!loading && search.results.length > 0 && (
            <>
              <ul className="divide-y divide-outline-variant/20">
                {search.results.map((color) => (
                  <li key={color.id}>
                    <button
                      type="button"
                      onClick={() => pick(color)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-surface-container-low"
                    >
                      <span className="h-10 w-10 rounded-md shrink-0 border border-outline-variant/30" style={{ backgroundColor: color.hex }} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium text-on-surface">{color.name}</span>
                        <span className="block text-sm text-on-surface-variant">
                          {color.brand.name}
                          {color.color_number ? ` ${color.color_number}` : ""}
                        </span>
                      </span>
                      <span className="text-primary text-sm font-bold shrink-0">See matches</span>
                    </button>
                  </li>
                ))}
              </ul>
              {search.total > search.results.length && (
                <p className="border-t border-outline-variant/20 px-4 py-3 text-sm text-on-surface-variant">
                  Not in the list? Add the brand or the color number.
                </p>
              )}
            </>
          )}
        </div>
      )}

      {matches && picked && (
        <section aria-labelledby="match-any-heading" className="mt-6 rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-4 sm:p-6">
          <div className="flex items-center gap-4">
            <span className="h-16 w-16 shrink-0 rounded-lg border border-outline-variant/30" style={{ backgroundColor: picked.hex }} />
            <div className="min-w-0">
              <h2 id="match-any-heading" ref={headingRef} tabIndex={-1} className="font-headline text-xl font-bold text-on-surface focus:outline-none">
                Closest matches to {pickedName}
              </h2>
              {picked.color && (
                <p className="text-sm text-on-surface-variant">
                  {picked.color.brand.name}
                  {picked.color.color_number ? ` ${picked.color.color_number}` : ""} ·{" "}
                  <Link href={`/colors/${picked.color.brand.slug}/${picked.color.slug}`} className="text-primary underline-offset-4 hover:underline">
                    Color details
                  </Link>
                </p>
              )}
            </div>
          </div>

          <p role="status" className={matches.rows ? "sr-only" : "mt-4 text-sm text-on-surface-variant"}>
            {matches.failed
              ? "The matches did not load. Please search again."
              : matches.rows
                ? `${matches.rows.length} brands matched.`
                : `Checking ${brandCount} brands...`}
          </p>

          {matches.rows && (
            <>
              <ul className="mt-4 divide-y divide-outline-variant/20 border-t border-outline-variant/20">
                {matches.rows.map(({ brandName, brandSlug, match }) => (
                  <li key={brandSlug} className="flex items-center gap-3 py-3">
                    <Link href={`/colors/${brandSlug}/${match.colorSlug}`} prefetch={false} className="group flex min-w-0 flex-1 items-center gap-3">
                      <span className="h-12 w-12 shrink-0 rounded-md border border-outline-variant/30" style={{ backgroundColor: match.hex }} />
                      <span className="min-w-0">
                        <span className="block text-sm text-on-surface-variant">{brandName}</span>
                        <span className="block font-medium text-on-surface group-hover:text-primary">
                          {match.name}
                          {match.colorNumber ? ` ${match.colorNumber}` : ""}
                        </span>
                        <span className="block text-sm text-on-surface-variant">{closenessLabel(match.deltaE)}</span>
                      </span>
                    </Link>
                    {picked.color && (
                      <Link
                        href={`/compare?color1=${picked.color.id}&color2=${match.id}`}
                        prefetch={false}
                        aria-label={`Compare ${pickedName} with ${brandName} ${match.name}`}
                        className="inline-flex min-h-11 shrink-0 items-center px-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
                      >
                        Compare
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-on-surface-variant">
                These are digital matches. Confirm yours with a physical sample before you buy paint.
              </p>
            </>
          )}
        </section>
      )}
    </div>
  );
}

function pickedLabel(color: ColorWithBrand): string {
  return `${color.brand.name} ${color.name}`;
}
