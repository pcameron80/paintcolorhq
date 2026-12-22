import Link from "next/link";
import { BrandColorView, type ChartRow } from "./brand-color-view";
import { displayUndertone, undertoneKey } from "@/lib/undertone-display";

interface BrandColor {
  id: string;
  name: string;
  slug: string;
  hex: string;
  color_number?: string | null;
  lrv?: number | string | null;
  undertone?: string | null;
  lab_a?: number | string | null;
  lab_b_val?: number | string | null;
}

interface FamilyOption {
  name: string;
  hex: string;
  border?: boolean;
}

interface Props {
  brandSlug: string;
  brandName: string;
  families: FamilyOption[];
  /** Undertone chips to show; the page drops those with no colors. */
  undertones?: readonly string[];
  initialColors: BrandColor[];
  initialTotalCount: number;
  currentPage: number;
  familyFilter: string;
  undertoneFilter: string;
}

const UNDERTONE_COLORS: Record<string, string> = {
  warm: "#E8B87D",
  cool: "#7DA8CC",
  neutral: "#B8B4AC",
};

const PER_PAGE = 60;

export function BrandColorLibrary({
  brandSlug,
  brandName,
  families,
  undertones = ["warm", "cool", "neutral"],
  initialColors,
  initialTotalCount, currentPage, familyFilter, undertoneFilter,
}: Props) {
  const colors = initialColors;
  const totalCount = initialTotalCount;
  const totalPages = Math.max(1, Math.ceil(totalCount / PER_PAGE));
  const rows: ChartRow[] = colors.map((c) => ({
    id: c.id, name: c.name, slug: c.slug, hex: c.hex,
    code: c.color_number ?? null,
    lrv: c.lrv === null || c.lrv === undefined ? null : Number(c.lrv),
    undertone: displayUndertone(c, undertoneKey(brandSlug, c.slug)),
  }));

  function makeHref(opts: {
    family?: string | null;
    undertone?: string | null;
    page?: number;
  }) {
    const p = new URLSearchParams();
    const f = opts.family !== undefined ? opts.family : familyFilter;
    const u = opts.undertone !== undefined ? opts.undertone : undertoneFilter;
    const pg = opts.page !== undefined ? opts.page : currentPage;
    if (f) p.set("family", f);
    if (u) p.set("undertone", u);
    if (pg && pg > 1) p.set("page", String(pg));
    const qs = p.toString();
    return `/brands/${brandSlug}${qs ? `?${qs}` : ""}`;
  }

  const pages: (number | "ellipsis")[] = [];
  if (totalPages > 1) {
    const addPage = (n: number) => {
      if (n >= 1 && n <= totalPages && !pages.includes(n)) pages.push(n);
    };
    addPage(1);
    if (currentPage > 3) pages.push("ellipsis");
    addPage(currentPage - 1);
    addPage(currentPage);
    addPage(currentPage + 1);
    if (currentPage < totalPages - 2) pages.push("ellipsis");
    addPage(totalPages);
  }

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
        <div>
          <h2 className="font-headline text-4xl font-bold tracking-tight text-on-surface">
            {brandName} Color Library
          </h2>
          <p className="text-outline mt-2">
            {totalCount.toLocaleString()} colors
            {familyFilter ? ` in ${familyFilter}` : ""}
            {undertoneFilter ? ` · ${undertoneFilter} undertone` : ""}.
          </p>
        </div>
      </div>

      <form action="/search" role="search" className="mb-6 flex flex-wrap gap-3">
        <label htmlFor="brand-search" className="w-full text-sm font-semibold">Search paint names or numbers across the catalog</label>
        <input id="brand-search" name="q" required placeholder={`Try a ${brandName} color name`} className="min-w-0 flex-1 rounded-xl border border-outline-variant bg-white p-3" />
        <button className="rounded-xl bg-primary text-on-primary px-5 py-3 font-bold">Search</button>
      </form>
      {(familyFilter || undertoneFilter) && <div className="flex flex-wrap gap-3 mb-6">
        {familyFilter && <Link className="rounded-full px-4 py-3 bg-primary-fixed text-primary" href={makeHref({family: null, page: 1})} aria-label="Remove color family filter">{familyFilter} ×</Link>}
        {undertoneFilter && <Link className="rounded-full px-4 py-3 bg-primary-fixed text-primary" href={makeHref({undertone: null, page: 1})} aria-label="Remove undertone filter">{undertoneFilter} ×</Link>}
      </div>}
      {/* Family filter */}
      <div className="flex flex-wrap gap-2 mb-4">
        <Link
          href={makeHref({ family: null, page: 1 })}
          className={`rounded-full px-4 py-2 text-sm font-headline font-bold transition-all ${!familyFilter ? "bg-primary text-on-primary" : "bg-surface-container-lowest text-on-surface-variant hover:text-primary"}`}
        >
          All
        </Link>
        {families.map((f) => (
          <Link
            key={f.name}
            href={makeHref({ family: f.name, page: 1 })}
            className={`rounded-full px-4 py-2 text-sm font-headline font-bold capitalize transition-all flex items-center gap-2 ${familyFilter === f.name ? "bg-primary text-on-primary" : "bg-surface-container-lowest text-on-surface-variant hover:text-primary"}`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 rounded-full shrink-0 ${f.border ? "border border-outline-variant/30" : ""}`}
              style={{ backgroundColor: f.hex }}
            />
            {f.name}
          </Link>
        ))}
      </div>

      {/* Undertone filter */}
      <div className="flex flex-wrap gap-2 mb-10">
        <Link
          href={makeHref({ undertone: null, page: 1 })}
          className={`rounded-full px-4 py-2 text-sm transition-all ${!undertoneFilter ? "bg-secondary text-on-secondary font-bold" : "bg-surface-container-lowest text-on-surface-variant hover:text-secondary"}`}
        >
          All Undertones
        </Link>
        {undertones.map((tone) => (
          <Link
            key={tone}
            href={makeHref({ undertone: tone, page: 1 })}
            className={`rounded-full px-4 py-2 text-sm capitalize transition-all flex items-center gap-2 ${undertoneFilter === tone ? "bg-secondary text-on-secondary font-bold" : "bg-surface-container-lowest text-on-surface-variant hover:text-secondary"}`}
          >
            <span
              className="inline-block h-3.5 w-3.5 rounded-full shrink-0"
              style={{ backgroundColor: UNDERTONE_COLORS[tone] }}
            />
            {tone}
          </Link>
        ))}
      </div>

      {/* Swatch grid or chart (client toggle, same URL) */}
      <BrandColorView brandSlug={brandSlug} brandName={brandName} rows={rows} />

      {colors.length === 0 && (
        <p className="mt-12 text-center text-on-surface-variant">
          No colors found{familyFilter ? ` in the ${familyFilter} family` : ""}.
        </p>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav aria-label="Color library pages" className="mt-12 flex flex-wrap items-center justify-center gap-2">
          {currentPage > 1 && (
            <Link
              href={makeHref({ page: currentPage - 1 })}
              className="rounded-xl bg-surface-container-lowest px-5 py-2.5 text-sm font-headline font-bold text-on-surface-variant border border-outline-variant/15 hover:text-primary transition-colors"
            >
              Previous
            </Link>
          )}
          {pages.map((page, i) =>
            page === "ellipsis" ? (
              <span key={`e${i}`} className="px-2 text-outline">
                ...
              </span>
            ) : (
              <Link
                key={page}
                href={makeHref({ page })}
                aria-current={page === currentPage ? "page" : undefined}
                className={`rounded-xl px-4 py-2.5 text-sm font-headline font-bold transition-all ${page === currentPage ? "bg-primary text-on-primary" : "bg-surface-container-lowest text-on-surface-variant border border-outline-variant/15 hover:text-primary"}`}
              >
                {page}
              </Link>
            ),
          )}
          {currentPage < totalPages && (
            <Link
              href={makeHref({ page: currentPage + 1 })}
              className="rounded-xl bg-surface-container-lowest px-5 py-2.5 text-sm font-headline font-bold text-on-surface-variant border border-outline-variant/15 hover:text-primary transition-colors"
            >
              Next
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
