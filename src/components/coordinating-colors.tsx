import Link from "next/link";
import { AddPaletteToProject } from "@/components/add-palette-to-project";
import { TrackedLink } from "@/components/tracked-link";
import { closenessLabel } from "@/lib/closeness";
import { coordinatingRoom, type CoordinatingSet } from "@/lib/coordinating-colors";
import { swatchTextColor } from "@/lib/readable-text";
import { displayColorNumber } from "@/lib/text";
import type { ColorWithBrand, CrossBrandMatchWithColor } from "@/lib/types";

const COMPARE_BRANDS = [
  { slug: "sherwin-williams", name: "Sherwin-Williams" },
  { slug: "benjamin-moore", name: "Benjamin Moore" },
  { slug: "behr", name: "Behr" },
];

function bestMatch(matches: CrossBrandMatchWithColor[], brandSlug: string): CrossBrandMatchWithColor | undefined {
  return matches
    .filter((m) => m.match_color.brand.slug === brandSlug && m.match_color.availability !== "retired")
    .sort((a, b) => Number(a.delta_e_score) - Number(b.delta_e_score))[0];
}

/** Our own coordinating set for one color, and the same set in other brands. */
export function CoordinatingColors({
  color,
  matches,
  set,
  partners,
  partnerMatches,
  currentPath,
}: {
  color: ColorWithBrand;
  matches: CrossBrandMatchWithColor[];
  set: CoordinatingSet;
  /** Same order as set.partners. */
  partners: ColorWithBrand[];
  partnerMatches: CrossBrandMatchWithColor[][];
  currentPath: string;
}) {
  const swatches = [
    { color, use: set.own.use, role: set.own.role, matches },
    ...partners.map((p, i) => ({ color: p, use: set.partners[i].use, role: set.partners[i].role, matches: partnerMatches[i] })),
  ];
  const brands = COMPARE_BRANDS.filter((b) => b.slug !== color.brand.slug);
  const room = coordinatingRoom(set, color, partners);
  const hex = (c: ColorWithBrand) => c.hex.replace(/^#/, "");

  return (
    <section aria-labelledby="coordinating-colors">
      <h2 id="coordinating-colors" className="font-headline text-2xl font-bold text-on-surface tracking-tight">
        What colors go with {color.name}
      </h2>
      <p className="mt-2 max-w-3xl text-sm text-on-surface-variant">
        Our own pairing, picked from digital color values. {set.why}
      </p>

      <ul className="mt-6 grid grid-cols-2 overflow-hidden rounded-xl border border-outline-variant/20 md:grid-cols-4">
        {swatches.map((s, i) => {
          const code = s.color.color_number ? displayColorNumber(s.color.brand.slug, s.color.color_number) : null;
          const lrv = s.color.lrv != null ? Math.round(Number(s.color.lrv)) : null;
          const body = (
            <>
              <span className="text-xs">{s.use}</span>
              <span className="font-headline text-base font-bold leading-tight underline-offset-4 group-hover:underline">{s.color.name}</span>
              <span className="mt-0.5 text-xs">{[code, lrv != null ? `LRV ${lrv}` : null].filter(Boolean).join(", ")}</span>
            </>
          );
          const className = "flex h-full min-h-36 flex-col justify-end p-4 md:min-h-48";
          return (
            <li key={s.color.id} style={{ backgroundColor: s.color.hex, color: swatchTextColor(s.color.hex) }}>
              {i === 0 ? (
                <div className={className}>{body}</div>
              ) : (
                <Link
                  href={`/colors/${s.color.brand.slug}/${s.color.slug}`}
                  className={`group focus-ring-swatch ${className}`}
                  data-swatch-source="coordinating_colors"
                  data-swatch-name={s.color.name}
                  data-swatch-hex={s.color.hex}
                >
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>

      <h3 className="mt-8 font-headline text-lg font-bold text-on-surface">The same set in other brands</h3>
      <table className="mt-3 w-full table-fixed border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-outline-variant/30 text-on-surface">
            <th scope="col" className="py-2 pr-3 font-bold">{color.brand.name}</th>
            {brands.map((b) => <th key={b.slug} scope="col" className="py-2 pr-3 font-bold">{b.name}</th>)}
          </tr>
        </thead>
        <tbody>
          {swatches.map((s) => (
            <tr key={s.color.id} className="border-b border-outline-variant/15 align-top">
              <th scope="row" className="py-3 pr-3 font-normal text-on-surface [overflow-wrap:anywhere]">{s.color.name}</th>
              {brands.map((b) => {
                const m = bestMatch(s.matches, b.slug);
                return (
                  <td key={b.slug} className="py-3 pr-3 [overflow-wrap:anywhere]">
                    {m ? (
                      <>
                        <Link
                          href={`/colors/${b.slug}/${m.match_color.slug}`}
                          className="font-semibold text-primary underline-offset-4 hover:underline"
                          data-swatch-source="coordinating_colors_match"
                          data-swatch-name={m.match_color.name}
                          data-swatch-hex={m.match_color.hex}
                        >
                          {m.match_color.name}
                        </Link>
                        <span className="block text-xs text-on-surface-variant">{closenessLabel(Number(m.delta_e_score))}</span>
                      </>
                    ) : (
                      <span className="text-xs text-on-surface-variant">No match listed</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-on-surface-variant">Digital matches. Confirm with a physical sample before you buy.</p>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
        <TrackedLink
          href={`/tools/room-visualizer?walls=${hex(room.walls)}&trim=${hex(room.trim)}&accent=${hex(room.accent)}`}
          className="font-headline text-sm font-bold text-primary underline-offset-4 hover:underline"
          eventName="cta_click"
          eventParams={{ cta_label: "coordinating_visualizer", color_name: color.name }}
        >
          See this set in a room
        </TrackedLink>
        <AddPaletteToProject
          colors={swatches.map((s) => ({ colorId: s.color.id, role: s.role }))}
          note={set.own.use === "Walls and trim" ? `Use ${color.name} on the trim too, in a higher sheen.` : undefined}
          currentPath={currentPath}
        />
      </div>
    </section>
  );
}
