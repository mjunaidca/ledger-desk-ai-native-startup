// Step 43: the learning parts where they meet the rest of the product. Recorded answers and made-up books only.
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import type { LedgerLine, Proposal } from "../../src/dsor/types";
import { runDream } from "../../src/learning/dream";
import { itemsFrom } from "../../src/learning/experience";
import { runGate } from "../../src/learning/gate";
import { approveLesson } from "./as-person";
import { learningModel, mayDream, modelFor } from "../../src/learning/model";
import { dreamIdFor, learnTonight, weekOf } from "../../src/learning/nightly";
import { suggesterOver } from "../../src/learning/suggest";
import { MODEL_REGISTRY } from "../../src/platform/models";
import type { ModelRow } from "../../src/platform/types";
import { findMisfiled } from "../../src/prepare/reclassify";
import { testEmbedder } from "../../src/search/embed";
import type { Clean } from "../../src/privacy/clean";
import { stoppedClean, testClean } from "../privacy/kit";
import { A, addCase, B, facts, keep, MONTHS, said, type World, world } from "./kit";
import { releaseToAll } from "./release-kit";

let w: World;
beforeAll(async () => { w = await world(); }, 120_000);
afterAll(() => w?.close());

const line = (id: string, memo: string, vendor?: string): LedgerLine => ({ id, date: "2026-11-14", account: "14900", amount: "87.50", memo, ...(vendor ? { vendor } : {}) });
const move = (id: string, lineId: string, state: Proposal["state"], over: Partial<Proposal["entry"]> = {}) =>
  ({ id, state, entry: { ruleId: "D3.16", subject: `reclassify:2026-11:${lineId}`, lines: [{ account: "14900", amount: "-87.50" }, { account: "52000", amount: "87.50" }], ...over } }) as unknown as Proposal;

it("a month's evidence is a posted move a person approved, or one they refused; nothing else in it counts", () => {
  const lines = ["L1", "L2", "L3", "L4", "L5"].map((id) => line(id, `memo ${id}`, "Tolvane Fuel"));
  const got = itemsFrom("2026-11", [
    move("p1", "L1", "COMMITTED"), move("p2", "L2", "REJECTED"), move("p3", "L3", "PENDING_APPROVAL"), move("p4", "L4", "COMMITTED"),
    move("p5", "L5", "COMMITTED", { ruleId: "D2.1" }), move("p6", "gone", "COMMITTED"), move("p7", "L1", "COMMITTED", { subject: "reclassify:2026-10:L1" }),
  ], lines, new Map(["p1", "p5", "p6", "p7"].map((id) => [id, { approverId: "rev" }])), new Map());
  expect(got).toEqual([
    { source: "reviewer", kind: "answer", words: "Tolvane Fuel memo L1", fromAccount: "14900", toAccount: "52000", evidenceId: "p1" },
    { source: "reviewer", kind: "refused", words: "Tolvane Fuel memo L2", fromAccount: "14900", toAccount: "52000", evidenceId: "p2" },
  ]); // p4 is posted with no approval on record, so it is no evidence.
});

/** A posted move as the books show it afterwards: two lines of one entry, with our own memo. */
const postedLines = (entryId: string, lineId: string, from: string, to: string): LedgerLine[] =>
  [[from, "-87.50"], [to, "87.50"]].map(([account, amount], i) => ({ id: `${entryId}-${i + 1}`, entryId, date: "2026-11-14", account: account!, amount: amount!, memo: `Reclassify line ${lineId}: Maria said it was fuel` }));
const to = (account: string, from = "14900") => ({ lines: [{ account: from, amount: "-87.50" }, { account, amount: "87.50" }] }) as Partial<Proposal["entry"]>;
const yesTo = (...ids: string[]) => new Map(ids.map((id) => [id, { approverId: "rev" }]));

it("a reviewer who corrects their own move leaves one answer, the last, with the first line's words and nothing typed", () => {
  const lines = [line("L1", "stop 1180", "Tolvane Fuel"), ...postedLines("e1", "L1", "14900", "52000"), ...postedLines("e2", "e1-2", "52000", "61000")];
  const moves = [move("p1", "L1", "COMMITTED", to("52000")), move("p2", "e1-2", "COMMITTED", to("61000", "52000"))];
  const got = itemsFrom("2026-11", moves, lines, yesTo("p1", "p2"), new Map([["p1", "e1"], ["p2", "e2"]]));
  expect(got).toEqual([{ source: "reviewer", kind: "answer", words: "Tolvane Fuel stop 1180", fromAccount: "52000", toAccount: "61000", evidenceId: "p2" }]);
  // The correction was posted with no approval on record: the first answer no longer stands, and the second is no evidence.
  expect(itemsFrom("2026-11", moves, lines, yesTo("p1"), new Map([["p1", "e1"], ["p2", "e2"]]))).toEqual([]);
  // Not known which entry a move became: its memo is still never taken for a line's words.
  expect(JSON.stringify(itemsFrom("2026-11", moves, lines, yesTo("p1", "p2"), new Map()))).not.toContain("Maria");
});
it("a move rejected and then approved to the same account is a yes; one approved elsewhere keeps the no", () => {
  const lines = [line("L1", "stop", "Tolvane Fuel")];
  const kinds = (last: string) => itemsFrom("2026-11", [move("p1", "L1", "REJECTED", to("52000")), move("p2", "L1", "COMMITTED", to(last))], lines, yesTo("p2"), new Map([["p2", "e2"]])).map((i) => [i.kind, i.toAccount]);
  expect(kinds("52000")).toEqual([["answer", "52000"]]);
  expect(kinds("61000")).toEqual([["refused", "52000"], ["answer", "61000"]]);
});

const row = (id: string, passed: ModelRow["passed"]): ModelRow => ({ id, host: "anthropic", status: "active", contextLimit: 100_000, priceIn: 1, priceOut: 1, dataClasses: ["personal"], passed });
it("no dream starts until one model has passed the dream's test and another one the judge's", () => {
  expect(mayDream([row("m1", ["dream", "judge_lesson"])])).toBe(false);
  expect(mayDream([row("m1", ["dream"]), row("m2", ["chat"])])).toBe(false);
  expect(mayDream([row("m1", ["dream"]), row("m2", ["judge_lesson"])])).toBe(true);
});
it("a model that passed neither test is never called", async () => {
  const run = vi.fn();
  const ask = learningModel({ ai: { run, gateway: run } as never, gateway: "g", key: "k", spend: { mayStart: async () => ({ ok: true }), recordUsage: run }, budget: { reserve: run, settle: run }, registry: MODEL_REGISTRY.map((m) => ({ ...m, passed: ["chat"] as const })), now: () => new Date() });
  await expect(ask("dream", { firmId: "f", clientId: "c", correlationId: "j" }, { system: "", user: "" })).rejects.toThrow(/No model has passed/);
  expect(run).not.toHaveBeenCalled();
});

it("the night keeps each ended month and starts one dream a firm a week; one firm's failure leaves the others", async () => {
  const kept: string[] = [];
  const started: string[] = [];
  const settled: string[] = [];
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  const n = await learnTonight({
    firmIds: async () => ["f1", "bad", "f2"],
    isOn: async () => true,
    notKept: async (f) => { if (f === "bad") throw new Error("down"); return [{ clientId: "c", month: "2026-10" }, { clientId: "c", month: "2026-11" }]; },
    keep: async (k) => { if (k.firmId === "f1" && k.month === "2026-10") throw new Error("filter stopped"); kept.push(`${k.firmId} ${k.month}`); },
    settle: async (f) => void settled.push(f),
    startDream: async (firmId, week) => void started.push(dreamIdFor({ firmId, week })),
  }, new Date("2026-12-24T03:00:00Z"));
  expect(kept).toEqual(["f1 2026-11", "f2 2026-10", "f2 2026-11"]);
  expect(started).toEqual(["dream-f1-2026-12-21", "dream-f2-2026-12-21"]);
  expect(settled).toEqual(["f1", "f2"]);
  expect(n).toEqual({ kept: 3, started: 2, failed: 2 });
  expect([weekOf(new Date("2026-12-27T23:59:00Z")), weekOf(new Date("2026-12-28T00:00:00Z"))]).toEqual(["2026-12-21", "2026-12-28"]);
});

it("a firm whose learning is off is left alone the whole night: no month is looked for or kept, and no dream starts", async () => {
  const asked: string[] = [];
  const note = (what: string) => async (f: string | { firmId: string }) => { asked.push(`${what} ${typeof f === "string" ? f : f.firmId}`); };
  const n = await learnTonight({
    firmIds: async () => ["off", "on"], isOn: async (f) => f === "on",
    notKept: async (f) => { await note("look")(f); return [{ clientId: "c", month: "2026-10" }]; },
    keep: note("keep"), settle: note("settle"), startDream: note("dream"),
  }, new Date("2026-12-24T03:00:00Z"));
  expect(asked).toEqual(["look on", "keep on", "settle on", "dream on"]);
  expect(n).toEqual({ kept: 1, started: 1, failed: 0 });
});

it("more than a night's worth of months: the ones that always fail don't hold up the others for good", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  const left = new Set(Array.from({ length: 45 }, (_, i) => `m${i}`));
  for (let night = 0; night < 12; night += 1) {
    await learnTonight({ settle: async () => undefined, isOn: async () => true,
      firmIds: async () => ["f1"], notKept: async () => [...left].map((month) => ({ clientId: "c", month })),
      keep: async (k) => { if (Number(k.month.slice(1)) < 20) throw new Error("the books can't be read"); left.delete(k.month); },
    }, new Date(Date.UTC(2026, 11, 1 + night, 3)));
  }
  expect([...left]).toEqual(Array.from({ length: 20 }, (_, i) => `m${i}`));
});
it("the models the founder chose: Haiku proposes, Sonnet judges, and a dream may start", () => {
  expect(mayDream(MODEL_REGISTRY)).toBe(true);
  expect(modelFor("dream", MODEL_REGISTRY, 1000)).toBe("claude-haiku-5-5");
  expect(modelFor("judge_lesson", MODEL_REGISTRY, 1000, "claude-haiku-5-5")).toBe("claude-sonnet-5-5");
});

it("the question about a line carries the suggestion for this client only, and nothing is proposed or posted from it", async () => {
  for (const m of MONTHS.slice(0, 3)) await keep(w, A, facts(A, m, [said("Tolvane Fuel stop", "52000")]));
  await addCase(w, A, "h1", "held_out", "tolvane", "TOLVANE FUEL 7781", "52000");
  const { candidates } = await runDream({ sql: w.sql, ask: async () => ({ model: "p", text: '{"lessons":[{"match":["tolvane","fuel"],"account":"52000"}]}', costMicros: 0n }) }, A, { dreamId: "d", now: new Date() });
  await runGate({ sql: w.sql, clean: testClean, judge: async () => ({ model: "j", text: '{"ok":true,"why":"One supplier."}', costMicros: 0n }) }, A, candidates[0]!, "week-1");
  await approveLesson({ sql: w.sql, clean: testClean, embedder: testEmbedder() }, A, { candidateId: candidates[0]!, by: "rev-learn-a" });
  await releaseToAll(w, "learn-a");
  let embedded = 0;
  const suggester = (clean: Clean = testClean) => suggesterOver({ sql: w.sql.ledger, clean, embedder: () => ({ ...testEmbedder(), embed: async (t) => { embedded += 1; return testEmbedder().embed(t); } }) });
  const asked: string[] = [];
  const door = { read: async () => { asked.push("read"); return { ok: true, value: { data: [line("L1", "card 0091", "Tolvane Fuel"), line("L2", "Quillmere Paper")] } }; }, month: async () => { asked.push("month"); return { ok: true, value: { proposals: [] } }; } };
  const store = { client: async () => ({ holdingAccounts: ["14900"] }) };
  const ask = (firmId: string, suggest = suggester()) => findMisfiled({ door, store, suggest } as never, { userId: "ai", firmId, roles: ["preparer"], kind: "ai" }, { clientId: "client-1", month: "2026-11" });

  const a = await ask("learn-a");
  expect(a.questions[0]).toContain("Which account does it belong to");
  expect(a.questions[0]).toContain("Suggestion from past months: the reviewer filed lines like this to 52000 in 2026-06, 2026-07, 2026-08. It is only a suggestion");
  expect(a.questions[1]).not.toContain("Suggestion");
  expect([...new Set(asked)].sort()).toEqual(["month", "read"]);

  embedded = 0;
  let read = 0;
  expect((await ask(B.firmId, suggester(async (u, t) => { read += 1; return testClean(u, t); }))).questions.join()).not.toContain("Suggestion");
  expect([embedded, read]).toEqual([0, 0]); // A client with no lessons costs nothing: no search, and the filter isn't woken.
  // The filter stopped, or the database gone: the question is asked as before.
  expect((await ask("learn-a", suggester(stoppedClean))).questions).toHaveLength(2);
  // It says so for the line that a lesson names, and only there. The month screen gets it in the question, never as a suggestion to use.
  const down = await ask("learn-a", suggester(stoppedClean));
  expect(down.questions[0]).toContain("which document shows it? Past months may say where this line goes, but that could not be looked up this time. Ask again in a minute.");
  expect(down.questions[1]).not.toContain("Past months");
  expect(down.lines[0]!.suggestion).toBeUndefined();
  const broken = suggesterOver({ sql: { tx: async () => { throw new Error("down"); } } as never, clean: testClean, embedder: () => testEmbedder() });
  expect((await ask("learn-a", broken)).questions[0]).toMatch(/which document shows it\?/);
  // A filter that never answers holds the question up only for the wait, and one that is down is asked once, not once a line.
  const hung = suggesterOver({ sql: w.sql.ledger, clean: () => new Promise(() => undefined), embedder: () => testEmbedder(), waitMs: 50 });
  expect((await ask("learn-a", hung)).questions).toHaveLength(2);
  let filterAsked = 0;
  await ask("learn-a", suggester(async (u, t) => { filterAsked += 1; return stoppedClean(u, t); }));
  expect(filterAsked).toBe(1);
});
// Assumed by Claude:
// - None.
