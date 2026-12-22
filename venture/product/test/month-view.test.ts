// Step 22: the month screen's data. what_needs_me carries, beside its text, the same month as fields the screen
// can show, and says which view the person lands on (his pick B, 15 December 2026). Written before src/needs/view.ts.
import { testClean } from "./privacy/kit";
import { beforeEach, describe, expect, it } from "vitest";
import type { Caller } from "../src/dsor/types";
import { answerHere, capLists, LIST_MAX, landOn, notesFor, type MonthView } from "../src/needs/view";
import { runTool, TOOLS, type ToolContext } from "../src/tools/index";
import { draftArgs } from "./draft-kit";
import { AI, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, PREPARER, REVIEWER, routineEntry, RULES, world, type World } from "./kit";

const M = { clientId: CLIENT_1, month: MONTH };
const SHA = "a".repeat(64);
const READ = { vendor: "Sample Supply Co", date: "2026-11-21", total: "64.20", currency: "USD", account: "51000" };
let w: World;
beforeEach(async () => { w = await world(); });

const needs = async (speaker: Caller = REVIEWER, viaApp = false) => {
  const tool = TOOLS.find((t) => t.name === "what_needs_me")!;
  const ctx = { door: w.door, store: w.store, caller: AI, speaker, clean: testClean, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: w.now, documents: async () => [], approvals: { open: async () => {}, latest: async () => null, forProposal: async () => null }, attempt: { id: `call-${Math.random()}`, resumed: false }, viaApp } as unknown as ToolContext;
  return (await runTool(tool, ctx, M)) as Awaited<ReturnType<typeof runTool>> & { month?: MonthView };
};
const ask = async () => {
  await w.store.saveDocument(FIRM_A, CLIENT_1, { name: "receipt.jpg", mediaType: "image/jpeg", sha256: SHA });
  const tool = TOOLS.find((t) => t.name === "draft_entry")!;
  const ctx = { door: w.door, store: w.store, caller: AI, speaker: PREPARER, clean: testClean, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: w.now, documents: async () => [], approvals: { open: async () => {}, latest: async () => null, forProposal: async () => null }, attempt: { id: `call-${Math.random()}`, resumed: false } } as unknown as ToolContext;
  await runTool(tool, ctx, draftArgs(M, SHA, { ...READ, total: null }));
};

describe("which view the month screen opens on", () => {
  const none = { questions: 0, untouched: 0, waiting: 0, breaks: 0, toSign: 0, unsure: 0 };
  it("an entry nobody is sure reached the books: progress, for everyone", () => {
    expect(landOn(["reviewer"], { ...none, unsure: 1, waiting: 3 })).toBe("progress");
    expect(landOn(["preparer"], { ...none, unsure: 1, questions: 2 })).toBe("progress");
  });
  it("a question or an untouched document: open tasks, for a preparer and for a reviewer (who may answer too)", () => {
    expect(landOn(["preparer"], { ...none, questions: 1, waiting: 4 })).toBe("tasks");
    expect(landOn(["reviewer"], { ...none, untouched: 1, waiting: 4 })).toBe("tasks");
  });
  it("nothing left to answer and something to approve or sign: review, for a reviewer only", () => {
    expect(landOn(["reviewer"], { ...none, waiting: 4 })).toBe("review");
    expect(landOn(["reviewer"], { ...none, toSign: 9 })).toBe("review");
    expect(landOn(["preparer"], { ...none, waiting: 4 })).toBe("progress");
  });
  it("roles that answer nothing land on progress", () => {
    for (const r of [["viewer"], ["admin"], ["owner"], ["client"], []] as const) expect(landOn(r, { ...none, questions: 1, waiting: 1 }), String(r)).toBe("progress");
  });
  // Step 24 (founder's decision, 18 December 2026): roles are a list. An owner who is also the reviewer lands where a reviewer does.
  it("several roles: the person lands where any of their roles would ask them to act", () => {
    expect(landOn(["owner", "reviewer"], { ...none, waiting: 4 })).toBe("review");
    expect(landOn(["owner", "reviewer"], { ...none, questions: 1, waiting: 4 })).toBe("tasks");
    expect(landOn(["viewer", "preparer"], { ...none, questions: 1 })).toBe("tasks");
    expect(landOn(["owner", "admin"], { ...none, questions: 1, waiting: 1 })).toBe("progress");
  });
});

describe("what_needs_me carries the month as fields", () => {
  it("a question with what was read and its suggestion; an entry with its amount added in code", async () => {
    await ask();
    await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    const r = await needs(PREPARER);
    expect(r.month?.view).toBe("month");
    expect(r.month?.questions).toEqual([expect.objectContaining({ ask: "What is the total on this document?", seen: "a made-up receipt" })]);
    expect(r.month?.entries).toEqual([expect.objectContaining({ date: "2026-11-20", memo: "Parts and materials", amount: "125.50", currency: "USD", lane: "batch", rule: "C2.1" })]);
    expect(r.month?.counts).toMatchObject({ questions: 1, waiting: 1 });
    expect(r.month?.land).toBe("tasks");
    // The text every AI app reads is still there, word for word as before.
    expect(r.text).toContain("Questions to answer:");
  });
  it("the reviewer with nothing to answer lands on review", async () => {
    await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    expect((await needs(REVIEWER)).month?.land).toBe("review");
  });
  it("in an AI app, tells the model that a screen showing the month needs one line from it; in our own chat, says nothing of screens", async () => {
    await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    expect((await needs(REVIEWER, true)).next).toMatch(/If the person can see Ledger Desk's month screen/);
    expect((await needs(REVIEWER, false)).next ?? "").not.toMatch(/screen/i);
  });
});

describe("a reader who may see totals only", () => {
  it("gets the counts in the screen's data and none of what the questions, entries or documents say", async () => {
    const VIEWER: Caller = { userId: "u-viewer", firmId: FIRM_A, roles: ["viewer"], kind: "human" };
    const seed = firmSeed(FIRM_A);
    await w.store.seed({ ...seed, members: [...seed.members, { userId: VIEWER.userId, roles: ["viewer"], kind: "human" }], assignments: [...seed.assignments, { userId: VIEWER.userId, clientId: CLIENT_1 }] });
    await ask();
    await w.door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    const m = (await needs(VIEWER)).month;
    expect(m?.counts).toMatchObject({ questions: 1, waiting: 1 });
    expect([m?.questions, m?.entries, m?.breaks, m?.untouched]).toEqual([[], [], [], []]);
    expect(JSON.stringify(m)).not.toContain("made-up receipt");
  });
});

// Step 22, after the mid-review ("think about all scenarios and test", 15 December 2026). Each scenario is one way the
// screen could say something untrue or hide something a person needs. notesFor gives the lines each view shows.
describe("what each view says, in every scenario", () => {
  const counts = { questions: 0, untouched: 0, waiting: 0, breaks: 0, toSign: 0, unsure: 0 };
  const month = (over: Partial<MonthView> = {}): MonthView => ({ view: "month", clientId: "c", month: "2026-12", stage: "waiting for approval", land: "progress", roles: ["reviewer"], totalsOnly: false, asOf: "2026-12-15T08:00:00.000Z", links: 0, counts, questions: [], entries: [], breaks: [], untouched: [], ...over });
  const q = { id: "q_1", ask: "Which account?", seen: "a receipt", suggestion: null };
  const e = { id: "p1", date: "2026-12-01", memo: "m", vendor: "v", amount: "1.00", currency: "USD", lane: "batch" as const, reasons: [], duplicateOf: null, rule: "C2.1", lines: [] };

  it("S1 a viewer who may see totals only is told why the list is empty, never that there is nothing", () => {
    const said = notesFor("tasks", month({ roles: ["viewer"], totalsOnly: true, counts: { ...counts, questions: 1 } })).join(" ");
    expect(said).toMatch(/1 thing waits for an answer/);
    expect(said).toMatch(/may see how many/);
    expect(said).not.toMatch(/Nothing to answer/);
  });
  it("S2 a reviewer on review is told a balance is apart, and that the month cannot be signed until it is explained", () => {
    const said = notesFor("review", month({ counts: { ...counts, waiting: 1, breaks: 2 }, entries: [e] })).join(" ");
    expect(said).toMatch(/2 balances are apart/);
    expect(said).toMatch(/cannot be signed/);
  });
  it("S3 an entry nobody is sure reached the books is said on every view, not only where the person lands", () => {
    for (const v of ["progress", "tasks", "review"] as const) expect(notesFor(v, month({ counts: { ...counts, unsure: 1 } })).join(" "), v).toMatch(/not known.*reached the books/);
  });
  it("S4 an empty list says nothing waits only when the count says so too", () => {
    expect(notesFor("tasks", month()).join(" ")).toMatch(/Nothing to answer/);
    expect(notesFor("review", month()).join(" ")).toMatch(/Nothing waits for approval/);
    // The count says 1 and the list was cut: never "nothing".
    expect(notesFor("tasks", month({ counts: { ...counts, questions: 1 } })).join(" ")).not.toMatch(/Nothing to answer/);
  });
  it("S5 a preparer looking at review is told only the reviewer approves", () => {
    expect(notesFor("review", month({ roles: ["preparer"], counts: { ...counts, waiting: 1 }, entries: [e] })).join(" ")).toMatch(/Only a reviewer who prepared nothing this month approves/);
  });
  it("S6 a reviewer with something to answer, who opens review, is told the questions still wait", () => {
    expect(notesFor("review", month({ counts: { ...counts, questions: 1, waiting: 1 }, questions: [q], entries: [e] })).join(" ")).toMatch(/1 thing still waits for an answer/);
  });
  it("S7 entries wait and nobody has asked the reviewer: the screen says so and offers no approval", () => {
    expect(notesFor("review", month({ counts: { ...counts, waiting: 1 }, entries: [e], links: 0 })).join(" ")).toMatch(/not been asked yet/);
    expect(notesFor("review", month({ counts: { ...counts, waiting: 1 }, entries: [e], links: 1 })).join(" ")).not.toMatch(/not been asked yet/);
  });
  it("S8 every view says when Ledger Desk last looked, so a screen opened earlier is not taken as now", () => {
    for (const v of ["progress", "tasks", "review"] as const) expect(notesFor(v, month()).at(-1), v).toBe("As Ledger Desk saw it at 08:00 UTC on 15 December 2026.");
  });
  it("S9 a month not started says so on progress, rather than looking clean", () => {
    expect(notesFor("progress", month({ stage: "not started" })).join(" ")).toMatch(/has not started/);
  });
});

// Assumed by Claude:
// - A reviewer may answer a question (answer_question is open to reviewers), so a reviewer with one lands on open tasks.
// - Times on the screen are in UTC: the server does not know the person's time zone.

// After the Codex review (15 December 2026).
describe("what the screen may do with a question, and how much it is sent", () => {
  it("a line in a holding account is not answered by free text on the screen: it needs an account and its document", () => {
    expect(answerHere({ id: "line:L4" })).toBe(false);
    expect(answerHere({ id: "q_324" })).toBe(true);
  });
  it("a month with 1,000 entries and questions sends at most LIST_MAX of each, keeps the true counts, and fits 128 KB", () => {
    const e = { id: "p", date: "2026-12-01", memo: "m".repeat(80), vendor: "v".repeat(40), amount: "1.00", currency: "USD", lane: "batch" as const, reasons: [], duplicateOf: null, rule: "C2.1", lines: [{ account: "51000", amount: "1.00" }, { account: "20000", amount: "-1.00" }] };
    const q = { id: "q", ask: "a".repeat(200), seen: "s".repeat(400), suggestion: "x".repeat(200) };
    const counts = { questions: 1000, untouched: 0, waiting: 1000, breaks: 0, toSign: 0, unsure: 0 };
    const big: MonthView = { view: "month", clientId: "c", month: "2026-12", stage: "s", land: "review", roles: ["reviewer"], totalsOnly: false, asOf: "2026-12-15T08:00:00.000Z", links: 0, counts,
      questions: Array.from({ length: 1000 }, (_, i) => ({ ...q, id: `q${i}` })), entries: Array.from({ length: 1000 }, (_, i) => ({ ...e, id: `p${i}` })), breaks: [], untouched: [] };
    const out = capLists(big);
    expect(out.entries.length).toBe(LIST_MAX);
    expect(out.questions.length).toBe(LIST_MAX);
    expect(out.counts).toEqual(counts);
    expect(new TextEncoder().encode(JSON.stringify(out)).length).toBeLessThan(128 * 1024);
    expect(notesFor("review", out).join(" ")).toMatch(new RegExp(`Showing the first ${LIST_MAX} of 1000 entries`));
  });
});
