// The status board reads each client's month once per request, not three times (plan: step 51's status-board-speed-plan.md,
// fix A). Each rule in that plan's "What must not break" table has its test here or in test/native/board-trips.node.ts.
// Everything is made up; no model runs here.
import { describe, expect, it } from "vitest";
import { AI, CLIENT_1, CLIENT_2, FIRM_A, FIRM_B, firmSeed, MONTH, PREPARER, REVIEWER, REVIEWER_B, routineEntry } from "../kit";
import type { Caller, Door } from "../../src/dsor/types";
import { monthOnce, readMonth } from "../../src/needs/month-read";
import { whatNeedsMe } from "../../src/needs/needs";
import { findMisfiled, holdingCheck } from "../../src/prepare/reclassify";
import { AI_2, firm as plainFirm, VIEWER } from "./kit";

const board = (over: object = {}) => ({ part: "status_board", show: "month_progress", month: MONTH, clients: null, ...over });
const A = firmSeed(FIRM_A);
const ASSIGNED = [...A.assignments.filter((x) => x.clientId !== "client-sheet"), { userId: AI_2, clientId: CLIENT_2 }, { userId: VIEWER.userId, clientId: CLIENT_1 }];
/** Firm A with a holding account in each client's books, without which the month was read twice and not three times. Fuel stands in for one, so client one's two fuel lines are questions (the fake books keep one set of lines, whatever the month). */
const seedA = (assignments = ASSIGNED) => ({
  ...A, clients: A.clients.map((c) => ({ ...c, holdingAccounts: ["62100"] })), assignments,
  members: [...A.members, { userId: AI_2, roles: ["preparer" as const], kind: "ai" as const }, { userId: VIEWER.userId, roles: ["viewer" as const], kind: "human" as const }],
});
const firm = async (over: Parameters<typeof plainFirm>[0] = {}) => { const f = await plainFirm(over); await f.store.seed(seedA()); return f; };
const on = { clientId: CLIENT_1, month: MONTH };
type F = Awaited<ReturnType<typeof firm>>;
type R = Awaited<ReturnType<F["show"]>>;
const rows = (r: R) => r.result.structuredContent.dashboard.parts[0].rows as any[];
const row = (r: R, clientId: string) => rows(r).find((x) => x.clientId === clientId);
const draft = async (f: F, key: string, memo = "Parts") => {
  const p = await f.door.propose(AI, { entry: routineEntry({ memo, lines: [{ account: "51100", amount: "10.00" }, { account: "20000", amount: "-10.00" }] }), idempotencyKey: key });
  if (!p.ok) throw new Error(p.message);
  return p.value;
};
/** The records of reads kept while `f` ran: who read what, about which client. */
const recordsOf = async (f: F, work: () => Promise<unknown>) => {
  const before = (await f.store.decisions()).length;
  await work();
  return (await f.store.decisions()).slice(before).map((d) => [d.firmId, d.callerId, d.clientId, d.operation, d.outcome].join(" "));
};

describe("one read of a client's month for each request", () => {
  it("the board reads each client's month once, and each read still leaves its record", async () => {
    const f = await firm();
    const kept = await recordsOf(f, () => f.show(REVIEWER, board()));
    expect(kept.filter((r) => / month ALLOW$/.test(r)).sort()).toEqual([`${FIRM_A} ${AI.userId} ${CLIENT_1} month ALLOW`, `${FIRM_A} ${AI_2} ${CLIENT_2} month ALLOW`]);
  });
  it("what_needs_me for one client reads it once too", async () => {
    const f = await firm();
    const kept = await recordsOf(f, () => f.ask(REVIEWER, "tools/call", { name: "what_needs_me", arguments: on }));
    expect(kept.filter((r) => / month /.test(r))).toEqual([`${FIRM_A} ${AI.userId} ${CLIENT_1} month ALLOW`]);
  });
  it("the next request reads again: what changed between two boards is on the second, and both left a record", async () => {
    const f = await firm();
    const kept = await recordsOf(f, async () => {
      expect(row(await f.show(REVIEWER, board()), CLIENT_1).counts.waiting).toBe(0);
      await draft(f, "k1");
      expect(row(await f.show(REVIEWER, board()), CLIENT_1).counts.waiting).toBe(1);
    });
    expect(kept.filter((r) => r.includes(`${CLIENT_1} month ALLOW`))).toHaveLength(2);
  });
});

describe("a read is never used for anyone or anything else", () => {
  it("two people at the same moment each get their own, and each request reads for itself", async () => {
    const f = await firm();
    await draft(f, "k1", "Pay of a made-up person");
    const all: Array<[Caller, object]> = [[REVIEWER, board()], [PREPARER, board()], [VIEWER, board()], [REVIEWER_B, board()]];
    let shown: R[] = [];
    const kept = await recordsOf(f, async () => { shown = await Promise.all(all.map(([who, part]) => f.show(who, part))); });
    expect(shown.map((r) => rows(r).map((x) => x.clientId).sort())).toEqual([[CLIENT_1, CLIENT_2], [CLIENT_1], [CLIENT_1], ["client-b1"]]);
    // Client one's month: once for each of the three people who may see it.
    expect(kept.filter((r) => r.includes(`${CLIENT_1} month ALLOW`))).toHaveLength(3);
    expect(kept.filter((r) => r.startsWith(FIRM_B) && / month /.test(r))).toHaveLength(1);
  });
  it("someone who may see totals only gets no entry or question, beside a reviewer who gets both", async () => {
    const f = await firm();
    await draft(f, "k1", "Pay of a made-up person");
    const list = { part: "action_list", show: "open_items", month: MONTH, clients: [CLIENT_1] };
    const [reviewer, viewer] = await Promise.all([f.show(REVIEWER, list), f.show(VIEWER, list, board())]);
    expect(JSON.stringify(reviewer)).toContain("Pay of a made-up person");
    expect(JSON.stringify(viewer)).not.toContain("Pay of a made-up person");
    expect(viewer.result.structuredContent.dashboard.parts[0]).toMatchObject({ items: [] });
    expect(viewer.result.structuredContent.dashboard.parts[0].total).toBe(reviewer.result.structuredContent.dashboard.parts[0].total);
  });
  it.each<[string, Caller, { clientId: string; month: string }]>([
    ["another person", { ...AI, userId: AI_2 }, on],
    ["another firm", { ...AI, firmId: FIRM_B }, on],
    ["another client", AI, { ...on, clientId: CLIENT_2 }],
    ["another month", AI, { ...on, month: "2026-10" }],
  ])("a read handed on for %s is not used: the door is asked again, and decides", async (_n, caller, about) => {
    const f = await firm();
    await draft(f, "k1");
    const read = await readMonth(f.door, AI, on);
    expect(read.result.ok && read.result.value.proposals).toHaveLength(1);
    const fresh = await f.door.month(caller, about);
    const again = await monthOnce(f.door, caller, about, read);
    expect(again).not.toBe(read.result);
    expect(again.ok).toBe(fresh.ok);
    if (again.ok) expect(again.value.proposals).toEqual([]);
    expect(await monthOnce(f.door, AI, on, read)).toBe(read.result);
  });
  it("whoever signs hands no read on, so the month is read again at that moment", async () => {
    const f = await firm();
    expect((await recordsOf(f, () => holdingCheck({ door: f.door, store: f.store }, AI, on))).filter((r) => / month ALLOW$/.test(r))).toHaveLength(1);
  });
  it("a refusal handed on stays a refusal, and nothing is looked up after it", async () => {
    const f = await firm();
    const other = { ...on, clientId: CLIENT_2 };
    const read = await readMonth(f.door, PREPARER, other);
    expect(read.result.ok).toBe(false);
    const looked: string[] = [];
    const store = new Proxy(f.store, { get: (t, k) => (looked.push(String(k)), Reflect.get(t, k)) });
    expect(await whatNeedsMe({ door: f.door, store }, PREPARER, other, false, read)).toEqual(read.result);
    expect(looked).toEqual([]);
  });
});

describe("the walls hold on every request", () => {
  it("a client taken away between two boards is gone from the second, and refused by name", async () => {
    const f = await firm();
    expect(rows(await f.show(REVIEWER, board())).map((r) => r.clientId).sort()).toEqual([CLIENT_1, CLIENT_2]);
    await f.store.seed(seedA(ASSIGNED.filter((x) => !(x.userId === REVIEWER.userId && x.clientId === CLIENT_2))));
    const after = await f.show(REVIEWER, board());
    expect(rows(after).map((r) => r.clientId)).toEqual([CLIENT_1]);
    expect(JSON.stringify(after)).not.toContain(CLIENT_2);
    expect((await f.show(REVIEWER, board({ clients: [CLIENT_2] }))).result.isError).toBe(true);
  });
  it("the role and the assignment are read for each client, so one taken away while the board is being made is not read", async () => {
    // The person's list still names client two, as it stood a moment ago; the check for that client says no.
    const f = await firm();
    // Since the release up to step 46 the role and the client are read in one look (memberFor), and the board's own list of
    // clients is made with that look too. So the list's look still finds client two, and every look after it does not.
    const gone = (u: string, c: string) => u === REVIEWER.userId && c === CLIENT_2;
    let looks = 0;
    const store = new Proxy(f.store, { get: (t, k) => (k === "assigned" ? async (fi: string, u: string, c: string) => !gone(u, c) && t.assigned(fi, u, c) : k === "memberFor" ? async (fi: string, u: string, c: string) => (gone(u, c) && ++looks > 1 ? null : t.memberFor(fi, u, c)) : Reflect.get(t, k)) });
    const g = await plainFirm({ store, door: f.door });
    const kept = await recordsOf(f, async () => {
      const r = await g.show(REVIEWER, board());
      expect(row(r, CLIENT_1).problem).toBeNull();
      expect(row(r, CLIENT_2)).toMatchObject({ counts: null, stage: null });
      expect(row(r, CLIENT_2).problem).toMatch(/not assigned/);
    });
    expect(kept.filter((r) => r.includes(CLIENT_2))).toEqual([]);
  });
  it("a role taken away while the board is being made is not read either", async () => {
    const f = await firm();
    let asked = 0;
    // The first look at the role lets the board start and the first look at each client puts it in the board's list; every look after those finds the role gone.
    const seen = new Set<string>();
    const first = (c: string) => !seen.has(c) && Boolean(seen.add(c));
    const store = new Proxy(f.store, { get: (t, k) => (k === "member" ? async (fi: string, u: string) => (u === REVIEWER.userId && ++asked > 1 ? null : t.member(fi, u)) : k === "memberFor" ? async (fi: string, u: string, c: string) => (u === REVIEWER.userId && !first(c) ? null : t.memberFor(fi, u, c)) : Reflect.get(t, k)) });
    const g = await plainFirm({ store, door: f.door });
    const kept = await recordsOf(f, async () => { for (const r of rows(await g.show(REVIEWER, board()))) expect(r).toMatchObject({ counts: null, problem: expect.stringMatching(/not open to your role/) }); });
    expect(kept).toEqual([]);
  });
});

describe("the board and the month screen agree", () => {
  it("on the same client, with an entry, a document and a line in a holding account", async () => {
    const f = await firm();
    await draft(f, "k1");
    await f.store.saveDocument(FIRM_A, CLIENT_1, { name: "receipt.png", mediaType: "image/png", sha256: "a".repeat(64) });
    const a = row(await f.show(REVIEWER, board()), CLIENT_1);
    const month = (await f.ask(REVIEWER, "tools/call", { name: "what_needs_me", arguments: on })).result.structuredContent.month;
    expect(a.counts).toEqual(month.counts);
    expect(a.counts).toMatchObject({ questions: 2, waiting: 1, untouched: 1 });
    expect(a.stage).toBe(month.stage);
  });
});

// The month is now read before the ledger lines, so a move the reviewer approved can be posted in between: the month
// still says "approved" and the lines already hold the move's own line. It must not come up as a new question.
describe("a move posted between the month's read and the lines' read", () => {
  const HOLD = "69999";
  const line = (id: string, amount: string, entryId: string) => ({ id, date: "2026-11-14", account: HOLD, amount, memo: "Card charge", entryId });
  const deps = (state: string, entryId: string | null) => ({
    store: { client: async () => ({ holdingAccounts: [HOLD] }), proposal: async () => (entryId ? { entryId } : {}) },
    door: { read: async () => ({ ok: true, value: { data: [line("L4", "87.50", "e-books"), line("e-move-1", "-87.50", "e-move")] } }), month: async () => ({ ok: true, value: { proposals: [{ id: "prop_1", state, entry: { ruleId: "D3.16", memo: "Reclassify line L4: fuel", subject: `reclassify:${MONTH}:L4`, lines: [] } }] } }) } as unknown as Door,
  }) as never;
  it.each(["PENDING_APPROVAL", "APPROVED", "EXECUTING", "OUTCOME_UNKNOWN", "COMMITTED"])("month read while the move was %s: neither line is asked about", async (state) => {
    expect((await findMisfiled(deps(state, "e-move"), AI, on)).lines).toEqual([]);
  });
  it("a line no posted entry explains is still asked about", async () => {
    expect((await findMisfiled(deps("APPROVED", null), AI, on)).lines.map((l) => l.lineId)).toEqual(["e-move-1"]);
    expect((await findMisfiled(deps("PENDING_APPROVAL", null), AI, on)).lines.map((l) => l.lineId)).toEqual(["e-move-1"]);
  });
});

// A count that leaves out what was not read looks finished when it is not (Codex's review of step 47, 25 December 2026).
describe("holding accounts that could not be read", () => {
  const failing = async (code: string, message: string, what = "ledger_lines", also: Record<string, string> = {}) => {
    const f = await firm();
    const codes: Record<string, string> = { [what]: code, ...also };
    const door = new Proxy(f.door, { get: (t, k) => (k === "read" ? async (c: Caller, r: { clientId: string; what: string }) => (r.clientId === CLIENT_1 && codes[r.what] ? { ok: false, code: codes[r.what], retry: "safe_same_key", message, decisionId: "", requestId: "r" } : t.read(c, r as never)) : Reflect.get(t, k)) });
    return plainFirm({ store: f.store, door });
  };
  it.each(["ledger_lines", "trial_balance"])("the database was lost at that moment (%s): the client could not be read, and no count is shown", async (what) => {
    const g = await failing("EVIDENCE_STORE_UNAVAILABLE", "The record could not be written, so nothing was done.", what);
    const shown = await g.show(REVIEWER, board());
    expect(row(shown, CLIENT_1)).toMatchObject({ stage: null, counts: null, problem: expect.stringContaining("Could not be read") });
    expect(row(shown, CLIENT_2).problem).toBeNull();
  });
  it("the books did not answer: what else waits is shown, and the check that was not done counts as open", async () => {
    const g = await failing("CONNECTOR_UNAVAILABLE", "The books did not answer.");
    expect(row(await g.show(REVIEWER, board()), CLIENT_1).counts.questions).toBe(1);
    const month = (await g.ask(REVIEWER, "tools/call", { name: "what_needs_me", arguments: on })).result.structuredContent.month;
    expect(month.questions).toEqual([{ id: "line:not-read", ask: expect.stringContaining("holding accounts were not checked"), seen: "", suggestion: null }]);
  });
  it("the lines were read and the balances were not: an amount left from an earlier month may be there, so it counts as open and is said (Codex, 26 December 2026)", async () => {
    const whole = await (await firm()).show(REVIEWER, board());
    const g = await failing("CONNECTOR_UNAVAILABLE", "The books did not answer.", "trial_balance");
    const before = row(whole, CLIENT_1).counts.questions as number;
    expect(row(await g.show(REVIEWER, board()), CLIENT_1).counts.questions).toBe(before + 1);
    const answer = (await g.ask(REVIEWER, "tools/call", { name: "what_needs_me", arguments: on })).result;
    expect(answer.structuredContent.month.questions.filter((q: { id: string }) => q.id === "line:not-read")).toEqual([{ id: "line:not-read", ask: expect.stringContaining("The balances could not be read, so holding accounts were not checked"), seen: "", suggestion: null }]);
    expect(answer.content[0].text).toContain("The balances could not be read");
    expect(answer.content[0].text).not.toContain("Nothing needs a person");
  });
  it("both failed for two reasons: the lost database is not hidden behind the books' own refusal", async () => {
    const g = await failing("CONNECTOR_UNAVAILABLE", "It did not answer.", "ledger_lines", { trial_balance: "EVIDENCE_STORE_UNAVAILABLE" });
    expect(row(await g.show(REVIEWER, board()), CLIENT_1)).toMatchObject({ stage: null, counts: null, problem: expect.stringContaining("Could not be read") });
  });
});

// Assumed by Claude:
// - "Two people at the same moment" is four requests started together in one process, which is how one Worker would hold them.
