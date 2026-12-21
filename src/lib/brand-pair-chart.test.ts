import assert from "node:assert/strict";
import { after, test } from "node:test";

process.env.NEXT_PUBLIC_SUPABASE_URL = "http://supabase.test";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test";

const realFetch = globalThis.fetch;
after(() => {
  globalThis.fetch = realFetch;
});

type Row = { source_color_id: string; match_color_id: string; delta_e_score: number; match_color: { availability: string } };
const row = (source: string, match: string, deltaE: number, availability = "current"): Row => ({
  source_color_id: source,
  match_color_id: match,
  delta_e_score: deltaE,
  match_color: { availability },
});

/** Answers the three PostgREST reads getBrandPairChart makes. */
function stubSupabase(sourceIds: string[], rows: Row[]) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const ids = (key: string) => (url.searchParams.get(key) ?? "").replace(/^in\.\(|\)$/g, "").split(",");
    let body: unknown;
    if (url.pathname.endsWith("/cross_brand_matches")) {
      const wanted = new Set(ids("source_color_id"));
      body = rows.filter((r) => wanted.has(r.source_color_id));
    } else if (url.searchParams.has("brand_id")) {
      assert.equal(url.searchParams.get("availability"), "eq.current");
      body = sourceIds.map((id) => ({ id, name: id }));
    } else {
      body = ids("id").map((id) => ({ id, name: id }));
    }
    return Response.json(body);
  }) as typeof fetch;
}

test("tier counts use the closest current match and the label boundaries", async () => {
  const { getBrandPairChart } = await import("./queries");
  stubSupabase(["a", "b", "c", "d", "e", "f"], [
    row("a", "m1", 1.99),
    row("b", "m2", 2),
    row("c", "m3", 4.99),
    row("d", "m4", 5),
    // Closest target is retired, so the next current one counts.
    row("e", "old", 0.5, "retired"),
    row("e", "m5", 3),
    // f has no stored match at all.
  ]);
  const chart = await getBrandPairChart("src", "dst");
  assert.equal(chart.sourceCount, 6);
  assert.deepEqual(chart.tierCounts, { "nearly-identical": 1, "very-similar": 3, "visible-difference": 1 });
  assert.equal(chart.closeCount, 1);
});

test("tier counts cover every source color, not only the listed pairs", async () => {
  const { getBrandPairChart } = await import("./queries");
  const sources = Array.from({ length: 200 }, (_, i) => `s${i}`);
  stubSupabase(sources, sources.map((id, i) => row(id, `m${i}`, i < 120 ? 1 : 3)));
  const chart = await getBrandPairChart("src", "dst", 50);
  assert.equal(chart.matches.length, 50);
  assert.equal(chart.sourceCount, 200);
  assert.deepEqual(chart.tierCounts, { "nearly-identical": 120, "very-similar": 80, "visible-difference": 0 });
});

test("the nearly identical count is exact only when every source color has a stored match", async () => {
  const { getBrandPairChart } = await import("./queries");
  const exact = async (sources: string[], rows: Row[]) => {
    stubSupabase(sources, rows);
    return (await getBrandPairChart("src", "dst")).closeCountExact;
  };
  assert.equal(await exact(["a", "b"], [row("a", "m1", 1), row("b", "m2", 3)]), true);
  // b has no stored match, so a nearly identical one could be missing.
  assert.equal(await exact(["a", "b"], [row("a", "m1", 1)]), false);
  // Every stored target for b is retired: exact only if one is already past nearly identical.
  assert.equal(await exact(["a", "b"], [row("a", "m1", 1), row("b", "old", 1, "retired")]), false);
  assert.equal(await exact(["a", "b"], [row("a", "m1", 1), row("b", "old", 3, "retired")]), true);
});
