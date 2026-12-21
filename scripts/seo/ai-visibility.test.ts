import { mock, test } from "node:test";
import assert from "node:assert/strict";
import { citedDomain, cleanUrl, parseAnswer, report, runQuestions } from "./ai-visibility";

test("a failed provider is called out above the results, a healthy one is not", () => {
  const good = parseAnswer("perplexity", [], 0.006);
  const geminiOk = parseAnswer("gemini", [], 0.03);
  const geminiBad = { ...geminiOk, cost: 0, ok: false, error: "40501 Invalid Field: 'model_name'." };
  const run = (...gemini: (typeof good)[]) =>
    report(
      {
        date: "2026-12-26",
        platforms: ["perplexity", "gemini"],
        questions: gemini.map((g, i) => ({ id: `q${i}`, category: "c", question: `q${i}`, target: "/", answers: [good, g] })),
        cost: 0.01,
      },
      null,
    );

  const failed = run(geminiBad, geminiBad);
  assert.ok(failed.includes("**PROVIDER FAILED: gemini, 2/2 calls failed.** 40501 Invalid Field: 'model_name'."));
  assert.ok(failed.indexOf("PROVIDER FAILED") < failed.indexOf("## Cited"));
  assert.ok(!failed.includes("FAILED: perplexity"));
  assert.ok(run(geminiBad, geminiOk).includes("PARTIAL FAILURE: gemini, 1/2 calls failed."));
  assert.doesNotMatch(run(geminiOk, geminiOk), /PROVIDER FAILED|PARTIAL FAILURE/);
});

test("Gemini grounding redirects use the title as the domain", () => {
  assert.equal(citedDomain("https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZ", "www.matchthatpaint.com"), "matchthatpaint.com");
  assert.equal(citedDomain("https://www.paintcolorhq.com/colors/x", "anything"), "paintcolorhq.com");
  assert.equal(citedDomain("not a url", "x"), null);
});

test("utm parameters are stripped from cited URLs", () => {
  assert.equal(cleanUrl("https://www.paintcolorhq.com/match?utm_source=openai"), "https://www.paintcolorhq.com/match");
});

test("ChatGPT reasoning summaries are ignored; the message's citations count", () => {
  const a = parseAnswer(
    "chatgpt",
    [
      { type: "reasoning", sections: [{ type: "summary_text", text: "maybe paintcolorhq", annotations: [{ url: "https://www.paintcolorhq.com/a" }] }] },
      { type: "message", sections: [{ type: "text", text: "Use Cotton Grey.", annotations: [{ title: "x", url: "https://matchthatpaint.com/a?utm_source=openai" }, { title: "y", url: "https://www.paintcolorhq.com/match/sherwin-williams/agreeable-gray-7029-to-behr?utm_source=openai" }] }] },
    ],
    0.03,
  );
  assert.equal(a.cited, true);
  assert.equal(a.mentioned, false);
  assert.deepEqual(a.domains, ["matchthatpaint.com", "paintcolorhq.com"]);
  assert.deepEqual(a.ourUrls, ["https://www.paintcolorhq.com/match/sherwin-williams/agreeable-gray-7029-to-behr"]);
});

test("a Gemini citation of our domain counts, and naming us in text is recorded", () => {
  const a = parseAnswer("gemini", [{ type: "message", sections: [{ text: "Paint Color HQ lists it.", annotations: [{ title: "paintcolorhq.com", url: "https://vertexaisearch.cloud.google.com/grounding-api-redirect/Q" }] }] }], 0.03);
  assert.equal(a.cited, true);
  assert.equal(a.mentioned, true);
  assert.deepEqual(a.ourUrls, ["paintcolorhq.com"]);
});

test("no annotations means not cited", () => {
  const a = parseAnswer("perplexity", [{ type: "message", sections: [{ text: "Cotton Grey", annotations: null }] }], 0.006);
  assert.equal(a.cited, false);
  assert.deepEqual(a.domains, []);
});

/** Runs questions against a stubbed DataForSEO: no network, no real credentials, no charge. */
async function stubbedRun(ids: string[], maxCost: number, task: object) {
  process.env.DATAFORSEO_LOGIN = "test";
  process.env.DATAFORSEO_PASSWORD = "test";
  const fetchStub = mock.method(globalThis, "fetch", async () => Response.json({ tasks: [task] }));
  const log = mock.method(console, "error", () => {});
  try {
    const questions = ids.map((id) => ({ id, category: "c", question: `Question ${id}?`, target: "/" }));
    const snap = await runQuestions("2026-12-26", questions, ["perplexity", "gemini"], maxCost);
    return { snap, calls: fetchStub.mock.callCount() };
  } finally {
    fetchStub.mock.restore();
    log.mock.restore();
  }
}
const answered = { status_code: 20000, status_message: "Ok.", cost: 0.25, result: [{ items: [] }] };

test("spending at --max-cost stops new questions, keeps the answers and says so first", async () => {
  const { snap, calls } = await stubbedRun(["q1", "q2", "q3", "q4"], 1, answered);
  assert.equal(calls, 4); // two platforms, two questions
  assert.deepEqual(snap.questions.map((q) => q.id), ["q1", "q2"]);
  assert.equal(snap.cost, 1);
  assert.deepEqual(snap.stopped, { maxCost: 1, notAsked: ["q3", "q4"] });
  const top = report(snap, null).split("\n")[2];
  assert.ok(top.startsWith("**STOPPED AT THE COST LIMIT: $1.00 spent, limit $1.00.** 2 of 4 questions were asked"), top);
  assert.ok(top.endsWith("Not asked: q3, q4."), top);
});

test("a run that stays under the limit, or reaches it on the last question, is complete", async () => {
  for (const maxCost of [5, 1]) {
    const { snap, calls } = await stubbedRun(["q1", "q2"], maxCost, answered);
    assert.equal(calls, 4);
    assert.equal(snap.stopped, undefined);
    assert.doesNotMatch(report(snap, null), /STOPPED/);
  }
});

test("ten-cent answers stop exactly at a one-dollar limit", async () => {
  const ids = Array.from({ length: 12 }, (_, i) => `q${i + 1}`);
  const { snap, calls } = await stubbedRun(ids, 1, { ...answered, cost: 0.05 });
  assert.equal(calls, 20);
  assert.equal(snap.cost, 1);
  assert.deepEqual(snap.stopped?.notAsked, ["q11", "q12"]);
});

test("a report compared with a run that stopped early says how many questions are comparable", async () => {
  const { snap: partial } = await stubbedRun(["q1", "q2", "q3"], 0.5, answered);
  const { snap: full } = await stubbedRun(["q1", "q2", "q3"], 5, answered);
  assert.match(report(full, partial), /The 2026-12-26 run stopped at its cost limit,\*\* so only 1 of these 3 questions can be compared/);
  assert.doesNotMatch(report(full, full), /stopped at its cost limit/);
});

test("charged calls that fail count toward the limit", async () => {
  const { snap, calls } = await stubbedRun(["q1", "q2"], 1, { status_code: 40501, status_message: "Bad", cost: 0.25 });
  assert.equal(calls, 4); // each platform tried q1 twice
  assert.equal(snap.cost, 1);
  assert.deepEqual(snap.stopped?.notAsked, ["q2"]);
  assert.ok(snap.questions[0].answers.every((a) => !a.ok && a.cost === 0.5));
});
