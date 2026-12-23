import { test } from "node:test";
import assert from "node:assert/strict";
import { COORDINATING_COLORS_DATE, COORDINATING_SETS, coordinatingFaq, coordinatingPreview, coordinatingRoom, coordinatingRoomPath, getCoordinatingSet } from "./coordinating-colors";
import { contrast, swatchTextColor } from "./readable-text";
import { COLOR_TEMPLATE_DATE, colorLastmod } from "./content-dates";

test("each set stays in one brand, never repeats a color and never names itself", () => {
  for (const [key, set] of Object.entries(COORDINATING_SETS)) {
    const keys = [key, ...set.partners.map((p) => p.key)];
    assert.equal(new Set(keys).size, 4, key);
    assert.equal(new Set(keys.map((k) => k.split("/")[0])).size, 1, key);
    for (const k of keys) assert.match(k, /^[a-z-]+\/[a-z0-9-]+$/);
  }
});

test("each set says where the trim comes from", () => {
  for (const [key, set] of Object.entries(COORDINATING_SETS)) {
    const trims = set.partners.filter((p) => p.role === "trim").length;
    assert.equal(trims + (/trim/i.test(set.own.use) ? 1 : 0), 1, key);
  }
});

test("copy has no em dash and none of the banned closeness words", () => {
  for (const [key, set] of Object.entries(COORDINATING_SETS)) {
    assert.doesNotMatch(set.why, /\u2014|exact|identical|perfect|Delta E/i, key);
  }
});

test("lookup misses and prototype names return null", () => {
  assert.equal(getCoordinatingSet("sherwin-williams", "nope"), null);
  assert.equal(getCoordinatingSet("constructor", "x"), null);
});

test("the room link puts a dark page color on the accent, not the walls", () => {
  const bronze = COORDINATING_SETS["sherwin-williams/urbane-bronze-7048"];
  assert.deepEqual(coordinatingRoom(bronze, "own", ["a", "b", "c"]), { walls: "a", trim: "b", accents: ["own", "c"], cabinets: ["own"] });
  const white = COORDINATING_SETS["sherwin-williams/alabaster-7008"];
  assert.deepEqual(coordinatingRoom(white, "own", ["a", "b", "c"]), { walls: "own", trim: "own", accents: ["c", "b", "a"], cabinets: ["b"] });
});

test("the room link offers every color in the set", () => {
  const hexes = ["#000001", "#000002", "#000003"];
  for (const [key, set] of Object.entries(COORDINATING_SETS)) {
    const params = new URL(coordinatingRoomPath(set, { hex: "#00000F" }, hexes.map((hex) => ({ hex }))), "https://x.test").searchParams;
    const offered = ["walls", "trim", "accent"].flatMap((p) => params.get(p)!.split(","));
    assert.deepEqual([...new Set(offered)].sort(), ["000001", "000002", "000003", "00000F"], key);
  }
  const agreeable = COORDINATING_SETS["sherwin-williams/agreeable-gray-7029"];
  assert.equal(
    coordinatingRoomPath(agreeable, { hex: "#D1CBC1" }, [{ hex: "#EDECE6" }, { hex: "#7A8076" }, { hex: "#44484D" }]),
    "/tools/room-visualizer?walls=D1CBC1&trim=EDECE6&accent=44484D,7A8076&cabinets=F2F0EB,7A8076",
  );
});

test("the page preview names every paint in the set, with its use", () => {
  const paint = (name: string, n: number) => ({ name, hex: `#00000${n}`, code: null });
  for (const [key, set] of Object.entries(COORDINATING_SETS)) {
    const view = coordinatingPreview(set, paint("own", 0), [paint("a", 1), paint("b", 2), paint("c", 3)]);
    const names = [view.walls, view.trim, ...view.accents].map((p) => p.name);
    assert.deepEqual([...new Set(names)].sort(), ["a", "b", "c", "own"], key);
    assert.ok(view.accents.length >= 2, key);
  }
  const bronze = coordinatingPreview(COORDINATING_SETS["sherwin-williams/urbane-bronze-7048"], paint("own", 0), [paint("a", 1), paint("b", 2), paint("c", 3)]);
  assert.deepEqual([bronze.walls.name, bronze.walls.use, bronze.accents[0].name], ["a", "Walls around it", "own"]);
});

test("the FAQ names every partner with its place", () => {
  const set = COORDINATING_SETS["sherwin-williams/agreeable-gray-7029"];
  const { question, answer } = coordinatingFaq("Agreeable Gray", set, [{ name: "Pure White" }, { name: "Retreat" }, { name: "Cyberspace" }]);
  assert.equal(question, "What colors go with Agreeable Gray?");
  assert.ok(answer.startsWith("Our pairing for Agreeable Gray is Pure White (trim), Retreat (cabinets or island) and Cyberspace (front door or accent). "));
});

test("only pages with a set get the new lastmod", () => {
  assert.equal(colorLastmod({ brandSlug: "sherwin-williams", colorSlug: "agreeable-gray-7029" }), COORDINATING_COLORS_DATE);
  assert.equal(colorLastmod({ brandSlug: "benjamin-moore", colorSlug: "revere-pewter-hc-172" }), COLOR_TEMPLATE_DATE);
});

test("small swatch text reaches 4.5:1, including the mid-tones navy and white miss", () => {
  // Cavern Clay, Retreat, Gloucester Sage, then a light and a dark swatch.
  for (const hex of ["#ac6b53", "#7a8076", "#7c7766", "#edeae0", "#44484d"]) {
    assert.ok(contrast(hex, swatchTextColor(hex)) >= 4.5, hex);
  }
  for (let v = 0; v < 256; v++) {
    const h = v.toString(16).padStart(2, "0");
    assert.ok(contrast(`#${h}${h}${h}`, swatchTextColor(`#${h}${h}${h}`)) >= 4.5, h);
  }
});
