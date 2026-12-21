"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SEARCH_CAP, discontinuedSearchStatus, orderDiscontinuedResults } from "@/lib/discontinued-search";
import { useSearchTracking } from "@/lib/use-search-tracking";
import type { ColorWithBrand } from "@/lib/types";

const SHOWN = 8;

interface Answer {
  term: string;
  results: ColorWithBrand[];
  failed: boolean;
}

/**
 * "Is my color discontinued?" search on /discontinued. It searches the whole
 * catalog, not only retired colors, so a color that is still sold gets a
 * clear answer instead of an empty list.
 */
export function DiscontinuedSearch({ brandSlug }: { brandSlug?: string }) {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<Answer>({ term: "", results: [], failed: false });
  const term = query.trim();
  const active = term.length >= 2;
  const loading = active && answer.term !== term;

  useEffect(() => {
    if (term.length < 2) return;
    // Aborting on each keystroke keeps a slow early response from replacing
    // the results for the text now in the box.
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: controller.signal });
        if (!res.ok) throw new Error(`search ${res.status}`);
        const data: { results?: ColorWithBrand[] } = await res.json();
        setAnswer({ term, results: data.results ?? [], failed: false });
      } catch {
        if (!controller.signal.aborted) setAnswer({ term, results: [], failed: true });
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term]);

  // A failed request stays "loading" here, so it is not logged as a search
  // that found nothing.
  useSearchTracking(term, loading || answer.failed ? null : answer.results.length, "discontinued");

  const ordered = orderDiscontinuedResults(answer.results, term, brandSlug);
  const shown = ordered.slice(0, SHOWN);

  return (
    <div className="mt-8 max-w-2xl">
      <label htmlFor="discontinued-search" className="mb-2 block text-sm font-bold text-on-surface">
        Is your color discontinued?
      </label>
      <input
        id="discontinued-search"
        type="search"
        autoComplete="off"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Color name or number"
        aria-describedby="discontinued-search-status"
        className="w-full rounded-xl border border-outline-variant/40 bg-surface-container-lowest px-4 py-3 text-base text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/40"
      />
      <p id="discontinued-search-status" role="status" className="mt-2 text-sm text-on-surface-variant">
        {!active && "Try \"London Clay\" or \"SW 2835\"."}
        {loading && "Searching..."}
        {active && !loading && answer.failed && "Search is not working right now. Try again in a minute, or use the list below."}
        {active && !loading && !answer.failed && shown.length === 0 && (
          <>
            No color in our catalog matches &quot;{term}&quot;. Check the spelling, or{" "}
            <Link href="/tools/color-identifier" className="text-primary hover:underline underline-offset-4">
              match it from a photo
            </Link>
            .
          </>
        )}
        {active && !loading && shown.length > 0 && (
          ordered.length > shown.length
            ? `Showing ${shown.length} of ${ordered.length}${ordered.length >= SEARCH_CAP ? " or more" : ""}. Add the brand or number to narrow it down.`
            : `${shown.length} ${shown.length === 1 ? "color" : "colors"} found. Open one to see its closest matches.`
        )}
      </p>
      {active && !loading && shown.length > 0 && (
        <ul className="mt-3 divide-y divide-outline-variant/20 overflow-hidden rounded-xl border border-outline-variant/30 bg-surface-container-lowest">
          {shown.map((color) => {
            const status = discontinuedSearchStatus(color);
            return (
              <li key={color.id}>
                <Link
                  href={`/colors/${color.brand.slug}/${color.slug}`}
                  prefetch={false}
                  data-swatch-source="discontinued_search"
                  data-swatch-name={color.name}
                  data-swatch-hex={color.hex}
                  data-swatch-code={color.color_number ?? undefined}
                  className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-container-low"
                >
                  <span
                    className="h-8 w-8 shrink-0 rounded-md border border-outline-variant/25"
                    style={{ backgroundColor: color.hex }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-on-surface transition-colors group-hover:text-primary">{color.name}</span>
                    <span className="block text-xs text-on-surface-variant">
                      {color.brand.name}
                      {color.color_number ? ` ${color.color_number}` : ""}
                    </span>
                  </span>
                  {status && (
                    <span className={`shrink-0 text-xs font-bold ${color.availability === "current" ? "text-on-surface-variant" : "text-on-surface"}`}>
                      {status}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
