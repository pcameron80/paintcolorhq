import Link from "next/link";
import { formatLrv, usableLrv } from "@/lib/lrv-gap";
import type { NearbyColor } from "@/lib/queries";

type Shown = Pick<NearbyColor, "name" | "slug" | "hex" | "color_number" | "lrv">;

interface LighterDarkerProps {
  color: Shown;
  brandSlug: string;
  brandName: string;
  lighter: Shown | null;
  darker: Shown | null;
}

/** Three touching swatches: one step lighter, this color, one step darker. */
export function LighterDarker({ color, brandSlug, brandName, lighter, darker }: LighterDarkerProps) {
  const steps = [
    ...(lighter ? [{ label: "Lighter", c: lighter, link: true }] : []),
    { label: "This color", c: color, link: false },
    ...(darker ? [{ label: "Darker", c: darker, link: true }] : []),
  ];
  const which = lighter && darker ? "lighter or darker" : lighter ? "lighter" : "darker";

  return (
    <>
      <h2 className="font-headline text-2xl font-bold text-on-surface tracking-tight">A shade {which} than {color.name}</h2>
      <p className="mt-2 max-w-3xl text-sm text-on-surface-variant">
        {steps.length === 3 ? `Two ${brandName} colors` : `A ${brandName} color`} similar in hue to {color.name}, a small step {which}. Picked from digital values, so compare physical samples.
      </p>
      <ul className={`mt-6 grid overflow-hidden rounded-2xl border border-outline-variant/30 md:mt-8 ${steps.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
        {steps.map(({ label, c, link }) => {
          const lrv = usableLrv(c.lrv);
          const body = (
            <>
              <span className="block h-28 w-full sm:h-40" style={{ backgroundColor: c.hex }} />
              <span className="block p-3 sm:p-4">
                <span className="block text-xs text-on-surface-variant">{label}</span>
                <span className={`mt-1 block font-headline text-sm font-bold text-on-surface sm:text-base ${link ? "underline decoration-outline-variant underline-offset-4 group-hover:text-primary" : ""}`}>{c.name}</span>
                {c.color_number && <span className="mt-0.5 block text-xs text-on-surface-variant">{c.color_number}</span>}
                {lrv !== null && <span className="mt-1 block text-xs text-on-surface-variant">Estimated LRV {formatLrv(lrv)}</span>}
              </span>
            </>
          );
          return (
            <li key={label} className="min-w-0 bg-surface-container-lowest">
              {link ? <Link href={`/colors/${brandSlug}/${c.slug}`} className="group block h-full focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-foreground">{body}</Link> : <div className="h-full" aria-current="true">{body}</div>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
