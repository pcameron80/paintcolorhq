// Pure matcher for sync-samplize-behr.ts: Samplize's Behr products to our Behr
// colors, by color code with a name check. Kept pure so it is unit-tested.

export interface BehrProduct { handle: string; title: string; vendor?: string; available: boolean }
export interface BehrColor { id: string; slug: string; name: string; color_number: string | null; alternate_numbers: string[] | null }
export interface BehrMatch { id: string; slug: string; handle: string }

/** Uppercase, no spaces; collapse leading zeros on pure-numeric codes. */
export function codeKey(s: string | null | undefined): string {
  const c = (s ?? "").toUpperCase().replace(/\s+/g, "").trim();
  return /^\d+$/.test(c) ? String(parseInt(c, 10)) : c;
}

/** "Swiss Coffee (12)" -> { name: "Swiss Coffee", code: "12" }. The code is the
 *  last parenthesized token that contains a digit. */
export function parseTitle(title: string): { name: string; code: string } {
  const codes = [...title.matchAll(/\(([^)]+)\)/g)].map((m) => m[1]).filter((c) => /\d/.test(c));
  const code = codeKey(codes[codes.length - 1] ?? "");
  const name = title.replace(/\s*\([^)]*\)\s*/g, " ").trim();
  return { name, code };
}

/** Lowercase letters and digits only, with accents folded and "&" read as "and". */
export function nameKey(s: string): string {
  return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]/g, "");
}

export function matchBehrProducts(products: BehrProduct[], colors: BehrColor[]) {
  const byCode = new Map<string, BehrColor[]>();
  for (const c of colors) {
    const codes = new Set([c.color_number, ...(c.alternate_numbers ?? [])].map(codeKey).filter(Boolean));
    for (const code of codes) byCode.set(code, [...(byCode.get(code) ?? []), c]);
  }
  const stats = { products: products.length, noCode: 0, soldOut: 0, matched: 0, unmatched: 0, ambiguous: 0, nameMismatch: 0 };
  const examples: string[] = [];
  const candidate = new Map<string, { color: BehrColor; handles: string[] }>();

  for (const p of products) {
    const { name, code } = parseTitle(p.title);
    if (!code) { stats.noCode++; examples.push(`no code: ${p.title}`); continue; }
    if (!p.available) { stats.soldOut++; continue; }
    const hits = byCode.get(code) ?? [];
    if (hits.length === 0) { stats.unmatched++; continue; }
    // Several of our colors share the code: keep it only if the name picks exactly one.
    const named = hits.filter((c) => nameKey(c.name) === nameKey(name));
    if (hits.length > 1 && named.length !== 1) { stats.ambiguous++; examples.push(`ambiguous code ${code}: ${p.title}`); continue; }
    if (named.length !== 1) { stats.nameMismatch++; examples.push(`name: ${p.title} vs ${hits[0].name}`); continue; }
    const color = named[0];
    const entry = candidate.get(color.id) ?? { color, handles: [] };
    entry.handles.push(p.handle);
    candidate.set(color.id, entry);
  }

  const matches: BehrMatch[] = [];
  for (const { color, handles } of candidate.values()) {
    if (handles.length > 1) { stats.ambiguous += handles.length; examples.push(`two products for ${color.slug}: ${handles.join(", ")}`); continue; }
    matches.push({ id: color.id, slug: color.slug, handle: handles[0] });
  }
  stats.matched = matches.length;
  return { matches, stats, examples };
}
