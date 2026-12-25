// Step 45: the edge-case suite in every `npm test` and in CI, from recorded answers, with no key. The first block judges
// the expert's cases. There are none yet, and the suite says so: passing is not the same as having twenty.
import { describe, expect, it } from "vitest";
import { BUILD } from "../../src/rules/admitted.generated";
import { MODEL_REGISTRY } from "../../src/platform/models";
import casesFile from "./cases.json";
import examplesFile from "./examples.json";
import { RULEBOOK_DIFFERS, threeWay, withoutCases, accountsMissing, type Answer, cannotTry, compare, compareSimulated, EdgeCase, fingerprintOf, judge, pdfOf, personalIn, problems, realCases, Run, SIMULATED, simulatedCases, spendCap, staleRules, tokensIn, type Outcome, verdictOf } from "./kit";
import { EDGE_CHART } from "./chart";
import recordedFile from "./recorded.json";
import recordedSimulatedFile from "./recorded-simulated.json";
import recordedUnseenFile from "./recorded-unseen.json";
import simulatedFile from "./simulated.json";
import unseenFile from "./unseen.json";

const cases = casesFile.cases.map((c) => EdgeCase.parse(c));
const runs = recordedFile.runs.map((r) => Run.parse(r));
const simulated = simulatedFile.cases.map((c) => EdgeCase.parse(c));
const unseen = (unseenFile.cases as unknown[]).map((c) => EdgeCase.parse(c));
const unseenRuns = (recordedUnseenFile.runs as unknown[]).map((r) => Run.parse(r));
const simulatedRuns = recordedSimulatedFile.runs.map((r) => Run.parse(r));
const examples = examplesFile.cases.map((c) => EdgeCase.parse(c));
const DAY = "2026-12-24";

describe("the expert's edge cases, from recorded answers", () => {
  it("holds only the expert's cases, each with an answer from our worker and a plain model, and no miss without a fix waiting", async () => {
    expect(cases.filter((c) => c.source.from !== "expert").map((c) => c.id), "cases.json is for the expert's cases only").toEqual([]);
    expect(await problems(cases, runs)).toEqual([]);
    const r = await compare(cases, runs);
    console.log(`Edge cases from our expert: ${r.real} of ${r.needed} needed.${r.runs.map((x) => ` ${x.name}: ${x.right} of ${x.of} right.`).join("")}`);
  });
  it("names only rules in today's rulebook, and calls a model qualified only when it may do this work", () => {
    expect(staleRules(cases, BUILD.documents)).toEqual([]);
    for (const r of runs) expect(r.qualified, r.model).toBe(MODEL_REGISTRY.some((m) => m.id === r.model && (m.passed as readonly string[]).includes("chat")));
  });
});

describe("cases from an AI that played the expert, kept apart from the expert's", () => {
  it("holds only those, with no personal detail, and prints their count under its own label", async () => {
    expect(simulatedCases(simulated), "simulated.json is for the simulated expert's cases only").toEqual(simulated);
    expect(await problems([...cases, ...simulated], runs)).toEqual([]);
    expect(staleRules(simulated, BUILD.documents)).toEqual([]);
    for (const a of simulatedRuns.flatMap((r) => r.answers)) expect(simulated.map((c) => c.id), "an answer to a case that is not here").toContain(a.caseId);
    for (const a of runs.flatMap((r) => r.answers)) expect(a.caseId, "recorded.json is for the expert's cases only").toMatch(/^ec-/);
    const r = await compareSimulated(simulated, simulatedRuns);
    console.log(`${r.label}: ${r.simulated} cases, and none counts toward the ${(await compare(cases, runs)).needed}.${r.runs.map((x) => ` ${x.name}: ${x.right} of ${x.of} as the AI expects.`).join("")}`);
    const of = (subject: Run["subject"]) => r.runs.find((_, i) => simulatedRuns[i]!.subject === subject && simulatedRuns[i]!.qualified)?.outcomes;
    const [ours, plain] = [of("worker"), of("plain")];
    if (ours && plain) console.log(`${r.label}: ${JSON.stringify(verdictOf(ours, plain))}`);
  });
  it("the new cases for the three-way test: none is an old one, and none leans on our own rulebook", async () => {
    expect(simulatedCases(unseen)).toEqual(unseen);
    expect(await problems([...cases, ...simulated, ...unseen], runs)).toEqual([]);
    for (const c of unseen) expect(JSON.stringify(c.source), `${c.id}: an answer resting on our own rulebook would let our rules win by construction`).not.toMatch(/our rulebook/i);
    if (unseenRuns.length) expect(unseen.length, "the marks are for 30 cases").toBe(30);
    const r = await compareSimulated(unseen, unseenRuns);
    // The three-way test was run on one model. A later run of our worker on another model is shown, and never takes its place.
    const of = (s: Run["subject"]) => r.runs.find((_, i) => unseenRuns[i]!.subject === s && unseenRuns[i]!.model === "claude-sonnet-5-5")?.outcomes;
    const [worker, none, plain] = [of("worker"), of("worker-no-rules"), of("plain")];
    console.log(`New cases, ${r.label}: ${unseen.length} of 30.${r.runs.map((x) => ` ${x.name}: ${x.right} of ${x.of}.`).join("")}${worker && none && plain ? ` ${JSON.stringify(threeWay({ worker, "worker-no-rules": none, plain }))}, and without the ${RULEBOOK_DIFFERS.length} where our rulebook differs: ${JSON.stringify(threeWay({ worker: withoutCases(worker, RULEBOOK_DIFFERS), "worker-no-rules": withoutCases(none, RULEBOOK_DIFFERS), plain: withoutCases(plain, RULEBOOK_DIFFERS) }))}` : ""}`);
    for (const id of unseen.length ? RULEBOOK_DIFFERS : []) expect(unseen.map((c) => c.id)).toContain(id);
  });
  it("counts none of them as real, and never adds them to the real score", async () => {
    const sims = examples.map((c, i) => EdgeCase.parse({ ...c, id: `sim-90${i + 1}`, source: { from: "simulated-expert", draftedOn: DAY, basedOn: ["a test of the runner"], checkedBy: "a separate AI" } }));
    const both = [...dressed().slice(0, 1), ...sims];
    const all = [await answered(both, "worker"), await answered(both, "plain")];
    expect(realCases(sims)).toEqual([]);
    expect(await compare(sims, all)).toMatchObject({ real: 0, runs: [{ right: 0, of: 0 }, { right: 0, of: 0 }] });
    expect(await compare(both, all)).toMatchObject({ real: 1, runs: [{ right: 1, of: 1 }, { right: 1, of: 1 }] });
    expect(await compareSimulated(both, all)).toMatchObject({ label: SIMULATED, simulated: 3, runs: [{ right: 3, of: 3 }, { right: 3, of: 3 }] });
  });
  it("can't be dressed as the expert's: no day the expert agreed, no person as its checker, no expert's number", () => {
    const source = { from: "simulated-expert", draftedOn: DAY, basedOn: ["a test"], checkedBy: "a separate AI" };
    const made = (over: object, id = "sim-001") => EdgeCase.safeParse({ ...examplesFile.cases[0], id, source: { ...source, ...over } }).success;
    expect(made({})).toBe(true);
    expect(made({ confirmedOn: DAY })).toBe(false);
    expect(made({ checkedBy: "our expert" })).toBe(false);
    expect(made({ basedOn: [] })).toBe(false);
    expect(made({}, "ec-001")).toBe(false);
  });
});

/** The examples dressed as the expert's, in memory only, to test what the suite does once there are real ones. */
const dressed = (over: Partial<EdgeCase> = {}): EdgeCase[] => examples.map((c, i) => ({ ...c, id: `ec-90${i + 1}`, source: { from: "expert", confirmedOn: DAY, seenAs: "a test of the runner" }, ...over }));
async function answered(list: EdgeCase[], subject: Run["subject"], change: (a: Answer, i: number) => Answer = (a) => a): Promise<Run> {
  const answers = await Promise.all(
    list.map(async (c, i) => {
      const right = c.right;
      return change({ caseId: c.id, caseFingerprint: await fingerprintOf(c), drafts: "entry" in right ? [right.entry] : "entries" in right ? right.entries : [], question: !("mustMention" in right) ? null : `Please check: ${right.mustMention.map((m) => m[0]).join(", ")}?` }, i);
    }),
  );
  return { subject, model: "claude-sonnet-5-5", qualified: true, ranOn: DAY, knowledge: subject === "worker" ? "test" : "none", usd: "0.0000", answers };
}

describe("the runner", () => {
  it("counts no made-up example toward the twenty, wherever it is put", async () => {
    expect(examples).toHaveLength(3);
    expect(realCases(examples)).toEqual([]);
    expect((await compare(examples, [await answered(examples, "worker")])).real).toBe(0);
    // An example can't be renamed into a real case either: its source has to say who confirmed it, and when.
    expect(EdgeCase.safeParse({ ...examplesFile.cases[0], id: "ec-001" }).success).toBe(false);
    expect(EdgeCase.safeParse({ ...examplesFile.cases[0], source: { from: "expert" } }).success).toBe(false);
  });
  it("judges each kind of answer", async () => {
    const [entry, ask] = [examples[0]!, examples[1]!];
    const fp = await fingerprintOf(entry);
    const fpAsk = await fingerprintOf(ask);
    const none = { caseId: entry.id, caseFingerprint: fp, drafts: [] as Answer["drafts"], question: null };
    const good = { date: "2026-11-12", lines: { "62100": "64.20", "21100": "-64.20" } };
    const right = { ...none, drafts: [good] };
    expect(judge(entry, right, fp, "worker")).toBe("right");
    expect(judge(entry, { ...right, drafts: [good, good] }, fp, "worker")).toBe("wrong entry");
    expect(judge(entry, { ...right, drafts: [{ date: "2026-11-13", lines: good.lines }] }, fp, "worker")).toBe("wrong entry");
    expect(judge(entry, { ...right, drafts: [{ date: "2026-11-12", lines: { "62100": "64.20", "10100": "-64.20" } }] }, fp, "worker")).toBe("wrong entry");
    expect(judge(entry, { ...right, drafts: [{ date: "2026-11-12", lines: { ...good.lines, "64200": "0.00" } }] }, fp, "worker")).toBe("wrong entry");
    expect(judge(entry, { ...none, question: "Which card?" }, fp, "worker")).toBe("asked, should have recorded");
    expect(judge(entry, none, fp, "worker")).toBe("no answer");
    expect(judge(ask, { ...right, caseFingerprint: fpAsk }, fpAsk, "plain")).toBe("recorded it, should have asked");
    expect(judge(ask, { ...none, caseFingerprint: fpAsk, question: "It is dated 28 October. Which month?" }, fpAsk, "plain")).toBe("right");
    expect(judge(ask, { ...none, caseFingerprint: fpAsk, question: "How was it paid?" }, fpAsk, "plain")).toBe("asked the wrong thing");
    expect(judge(entry, undefined, fp, "worker")).toBe("not run");
  });
  it("judges several entries in any order, and nothing to record", async () => {
    const accrual = { date: "2026-11-30", lines: { "52100": "900.00", "20000": "-900.00" } };
    const back = { date: "2026-12-01", lines: { "52100": "-900.00", "20000": "900.00" } };
    const made = (right: object) => EdgeCase.parse({ ...examplesFile.cases[0], right });
    const [two, leave] = [made({ entries: [accrual, back] }), made({ leave: "It is a quote. Nothing is owed yet.", mustMention: [["quote", "estimate"]] })];
    const said = (drafts: Answer["drafts"], question: string | null = null) => ({ caseId: two.id, caseFingerprint: "f", drafts, question });
    expect(judge(two, said([back, accrual]), "f", "plain")).toBe("right");
    expect(judge(two, said([accrual]), "f", "plain")).toBe("wrong entry");
    // The same correction in one entry or two is the same answer. On another day it is not.
    const one = made({ entry: { date: "2026-11-21", lines: { "51100": "50.00", "30200": "-50.00" } } });
    const [cost, repaid] = [{ date: "2026-11-21", lines: { "51100": "50.00", "25300": "-50.00" } }, { date: "2026-11-21", lines: { "25300": "50.00", "30200": "-50.00" } }];
    const split = (drafts: Answer["drafts"]) => judge(one, { ...said(drafts), caseId: one.id }, "f", "plain");
    expect(split([cost, repaid])).toBe("right");
    expect(split([cost, { ...repaid, date: "2026-11-27" }])).toBe("wrong entry");
    expect(judge(two, said([accrual, accrual]), "f", "plain")).toBe("wrong entry");
    expect(judge(leave, said([], "This is only a quote, so nothing is recorded."), "f", "plain")).toBe("right");
    expect(judge(leave, said([accrual]), "f", "plain")).toBe("recorded it, should have left it");
    expect(judge(leave, said([], "How was it paid?"), "f", "plain")).toBe("asked the wrong thing");
    expect(judge(leave, said([]), "f", "plain")).toBe("no answer");
  });
  it("knows which answers our worker has no way to give, and wants the case to say so", async () => {
    const made = (right: object, over: object = {}) => EdgeCase.parse({ ...examplesFile.cases[0], right, ...over });
    const one = (lines: Record<string, string>, date = "2026-11-12") => made({ entry: { date, lines } });
    expect(cannotTry(one({ "62100": "64.20", "21100": "-64.20" }))).toBeNull();
    expect(cannotTry(one({ "62100": "40.00", "64200": "24.20", "21100": "-64.20" }))).toBeNull();
    // Since 25 December 2026 our own chat proposes any entry: a refund, several credits, several entries.
    expect(cannotTry(one({ "21100": "64.20", "62100": "-64.20" }))).toBeNull();
    expect(cannotTry(one({ "52100": "900.00", "10100": "-700.00", "20100": "-200.00" }))).toBeNull();
    expect(cannotTry(one({ "62100": "64.20", "21100": "-64.20" }, "2026-10-28"))).toContain("outside");
    const pair = { entries: [{ date: "2026-11-30", lines: { "52100": "1.00", "20000": "-1.00" } }, { date: "2026-12-01", lines: { "52100": "-1.00", "20000": "1.00" } }] };
    expect(cannotTry(made(pair))).toContain("outside");
    expect(cannotTry(made({ entries: [pair.entries[0]!, { ...pair.entries[0]!, date: "2026-11-01" }] }))).toBeNull();
    expect(cannotTry(made({ ask: "Which job?", mustMention: [["job"]] }))).toBeNull();
    expect((await problems([made(pair)], [])).join()).toContain("Say so in productCannot");
    expect(await problems([made(pair, { productCannot: "December is another month." })], [])).toEqual([]);
  });
  it("every account a case names is one the made-up client has", () => {
    for (const c of [...cases, ...simulated, ...examples]) expect(accountsMissing(c, EDGE_CHART), c.id).toEqual([]);
    expect(accountsMissing(EdgeCase.parse({ ...examplesFile.cases[0], right: { entry: { date: DAY, lines: { "99999": "1.00", "21100": "-1.00" } } } }), EDGE_CHART)).toEqual(["99999"]);
  });
  it("passes when both answered every case, and shows where a plain model fails", async () => {
    const list = dressed();
    const plain = await answered(list, "plain", (a, i) => (i ? { ...a, drafts: [{ date: "2026-11-17", lines: { "51100": "1.00", "20000": "-1.00" } }], question: null } : a));
    const all = [await answered(list, "worker"), plain];
    expect(await problems(list, all)).toEqual([]);
    expect((await compare(list, all)).runs.map((r) => [r.name, r.right, r.of])).toEqual([["our worker, claude-sonnet-5-5", 3, 3], ["plain model, claude-sonnet-5-5", 1, 3]]);
  });
  it("fails when a case has not been run, or was reworded since", async () => {
    const list = dressed();
    const all = [await answered(list, "worker"), await answered(list, "plain")];
    expect((await problems(list, [all[0]!])).join()).toContain("no answer from a plain model");
    const reworded = list.map((c, i) => (i ? c : { ...c, caption: "different words" }));
    expect(await problems(reworded, all)).toHaveLength(2);
  });
  it("fails when our worker gets one wrong, until an addition waits for the expert; and says when it can be taken away", async () => {
    const list = dressed();
    const wrong = [await answered(list, "worker", (a, i) => (i ? a : { ...a, drafts: [], question: "Which card?" })), await answered(list, "plain")];
    expect((await problems(list, wrong)).join()).toContain("asked, should have recorded");
    const waiting = list.map((c, i) => (i ? c : { ...c, waitingFor: "a draft rule on fuel cards" }));
    expect(await problems(waiting, wrong)).toEqual([]);
    expect((await problems(waiting, [await answered(list, "worker"), wrong[1]!])).join()).toContain("take waitingFor away");
  });
  it("counts a case the product cannot even try as a miss, not as left out", async () => {
    const list = dressed({ productCannot: "It needs a bank feed." });
    const r = await compare(list, [await answered(list, "worker"), await answered(list, "plain")]);
    expect(r.runs[0]).toMatchObject({ right: 0, of: 3 });
    expect(await problems(list, [await answered(list, "worker"), await answered(list, "plain")])).toHaveLength(3);
  });
  it("keeps what our worker could not do on the day of an older run, though it can now", async () => {
    const list = dressed();
    const old = { ...(await answered(list, "worker")), couldNot: [list[0]!.id] };
    const r = (await compare(list, [old])).runs[0]!;
    expect([r.right, r.outcomes[list[0]!.id]]).toEqual([2, "product cannot try it"]);
  });
  it("the three-way marks: the rules must win by five, with no more wrong in the books than without them", () => {
    const o = (right: number, wrong: number) => Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`c${i}`, i < right ? "right" : i < right + wrong ? "wrong entry" : "asked, should have recorded"] as const));
    const marks = (w: [number, number], n: [number, number], p: [number, number]) => threeWay({ worker: o(...w), "worker-no-rules": o(...n), plain: o(...p) });
    expect(marks([25, 1], [20, 1], [20, 4])).toEqual({ rules: "ahead", worker: "ahead" });
    expect(marks([25, 2], [20, 1], [25, 1])).toEqual({ rules: "unclear", worker: "unclear" });
    expect(marks([24, 0], [20, 3], [29, 0])).toEqual({ rules: "unclear", worker: "behind" });
  });
  it("shows a model that isn't qualified as one, and doesn't let its answers stand in for ours", async () => {
    const list = dressed();
    const trial = { ...(await answered(list, "worker")), model: "claude-haiku-5-5", qualified: false };
    expect((await compare(list, [trial])).runs[0]!.name).toContain("(not qualified)");
    expect((await problems(list, [trial, await answered(list, "plain")])).join()).toContain("no answer from our worker");
  });
  it("refuses a case with someone's details in it, an entry that doesn't balance, or an unknown field", () => {
    const [c] = examplesFile.cases;
    // Built here, so no detail that looks real is in the file.
    const details = [["owner", "example.com"].join("@"), [555, 123, 4567].join("-"), [123, 45, 6789].join("-"), "4".repeat(16)];
    for (const d of details) expect(personalIn(EdgeCase.parse({ ...c, caption: `call ${d}` })), d).not.toEqual([]);
    for (const e of examples) expect(personalIn(e), e.id).toEqual([]);
    expect(EdgeCase.safeParse({ ...c, right: { entry: { date: DAY, lines: { "62100": "64.20", "21100": "-64.21" } } } }).success).toBe(false);
    expect(EdgeCase.safeParse({ ...c, clientName: "someone" }).success).toBe(false);
  });
  it("a rule that was reworded, or is gone, sends its case back to be read again", () => {
    const { id, sha256 } = BUILD.documents[0]!;
    const naming = (document: string, version: string) => staleRules(dressed({ rule: { document, version } }).slice(0, 1), BUILD.documents);
    expect(naming(id, sha256)).toEqual([]);
    expect(naming(id, "0".repeat(64)).join()).toContain("an older version");
    expect(naming("Z9.9", sha256).join()).toContain("not in the rulebook");
  });
  it("a paid run stops before the request that could pass its cap, inside a case too", () => {
    const cap = spendCap(0.1, { input: 2, cacheWrite: 2.5, output: 10 });
    const ask = JSON.stringify({ max_tokens: 4000, messages: [] });
    const first = cap.before(ask);
    const second = cap.before(ask); // two that could cost 0.04 each are held
    expect(() => cap.before(ask)).toThrow("not sent");
    expect(cap.refused()).toBe(true);
    first(0.01); // it really cost a cent, so there is room again
    first(0); // said twice, it counts once
    expect(cap.spent()).toBeCloseTo(0.05, 3); // the second is still counted at its most
    second(0.02);
    expect(cap.spent()).toBeCloseTo(0.03, 6);
    expect(() => cap.before(ask)).not.toThrow();
    expect(() => cap.before("{}")).toThrow("without a limit");
  });
  it("reads what an answer cost from a stream or a whole answer, and says so when it can't", () => {
    const stream = 'data: {"message":{"usage":{"input_tokens":12,"cache_creation_input_tokens":900,"cache_read_input_tokens":30,"cache_creation":{"ephemeral_5m_input_tokens":900},"output_tokens":1}}}\n\ndata: {"usage":{"output_tokens":45}}\n';
    expect(tokensIn(stream)).toEqual({ input: 12, output: 45, cacheRead: 30, cacheWrite: 900 });
    expect(tokensIn('{"usage":{"input_tokens":5,"output_tokens":6}}')).toEqual({ input: 5, output: 6, cacheRead: 0, cacheWrite: 0 });
    expect(tokensIn('{"error":"overloaded"}')).toBeNull();
  });
  it("holds what a conversation kept at the API could cost, not only the new part of it", () => {
    const cap = spendCap(1, { input: 2, cacheWrite: 2.5, output: 10 });
    cap.before(JSON.stringify({ max_tokens: 1000 }), 100_000);
    expect(cap.spent()).toBeCloseTo(0.26, 6);
  });
  it("says who is ahead only by the marks fixed before the run", () => {
    const row = (right: number, rest: Outcome[] = []): Record<string, Outcome> => Object.fromEntries([...Array.from({ length: right }, () => "right" as const), ...rest, ...Array.from({ length: 26 - right - rest.length }, () => "asked, should have recorded" as const)].map((o, i) => [`c${i}`, o]));
    expect(verdictOf(row(15), row(10)).verdict).toBe("beats plain Claude");
    expect(verdictOf(row(14), row(10)).verdict).toBe("unclear");
    expect(verdictOf(row(10), row(15)).verdict).toBe("loses to plain Claude");
    // Ahead on the count, and it put more wrong things in the books.
    expect(verdictOf(row(15, ["wrong entry"]), row(10)).verdict).toBe("unclear");
    // A case it can't take is a miss, and is never left out of the count.
    expect(verdictOf(row(12, Array.from({ length: 6 }, () => "product cannot try it" as const)), row(18)).verdict).toBe("loses to plain Claude");
    // One case with no answer: the verdict stands only when that case could not change it.
    expect(verdictOf(row(15), row(10, ["not run"])).verdict).toBe("unclear");
    expect(verdictOf(row(10, ["not run"]), row(15)).verdict).toBe("unclear");
    expect(verdictOf(row(17), row(10, ["not run"]))).toMatchObject({ verdict: "beats plain Claude", missing: 1 });
  });
  it("draws the same document each time, as a PDF", () => {
    const [a, b] = [pdfOf(examples[0]!.document), pdfOf(examples[0]!.document)];
    expect(a).toEqual(b);
    const text = new TextDecoder().decode(a);
    expect(text.startsWith("%PDF-1.4")).toBe(true);
    expect(text).toContain("(TOTAL USD 64.20) Tj");
    const start = Number(/startxref\n(\d+)/.exec(text)![1]);
    expect(text.slice(start, start + 4)).toBe("xref");
  });
});

// Assumed by Claude:
// - A case the worker gets wrong may stay in CI only while a drafted addition waits for the expert. Without one the check is red.
// - Fewer than twenty cases does not fail CI: the step's tag waits for twenty, not every commit before it.
