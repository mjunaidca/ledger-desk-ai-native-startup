// The status board asks the firm's coordinator once for each month, and reads the brief over the request's own connection
// (26 December 2026). "Today's way" below is the same product with neither offered: it asks one by one, as before. The two
// must show the same and leave the same records, for every role and in every state of a month. Everything is made up.
import { describe, expect, it } from "vitest";
import { signLink } from "../../src/approval/link";
import type { MonthDesk } from "../../src/month/for-person";
import type { MatterState, MonthBrief, MonthKey, MonthPages } from "../../src/month/contract";
import { type Connection, runForSoftware } from "../../src/mcp/server";
import { type ApprovalRequest, type ToolDef, whatNeedsMeTool } from "../../src/tools/index";
import type { Caller } from "../../src/dsor/types";
import { memoryDrafts } from "../../src/needs/drafts";
import { AI, CLIENT_1, CLIENT_2, CLIENT_B, FIRM_A, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER, REVIEWER_B, routineEntry } from "../kit";
import { AI_2, CLIENT_OWNER, firm as plainFirm, VIEWER } from "./kit";

const board = (clients: string[] | null = null) => ({ part: "status_board", show: "month_progress", month: MONTH, clients });
const items = { part: "action_list", show: "open_items", month: MONTH, clients: null };
const tokenFor = (clientId: string, reviewerId: string, target: object) =>
  signLink({ reviewerId, firmId: FIRM_A, clientId, month: MONTH, target, payloadHash: "0".repeat(64), expiresAt: NOW.getTime() + 86_400_000 } as Parameters<typeof signLink>[0], LINK_SECRET);
type Held = { state: MatterState; pages: Omit<MonthPages, "marks">; facts: MonthBrief["facts"] };
const nothing = (): Omit<MonthPages, "marks"> => ({ batch: null, byEntry: {}, open: [], decided: [] });

type Shared = { base: Awaited<ReturnType<typeof plainFirm>>; held: Map<string, Held>; drafts: ReturnType<typeof memoryDrafts> };
/** One firm whose coordinator is a stand-in that counts what it is asked. `fast` false: today's way, over the same months when `of` is given. */
async function firm(fast: boolean, of?: { shared: Shared }) {
  const { base, held, drafts } = of?.shared ?? { base: await plainFirm(), held: new Map<string, Held>(), drafts: memoryDrafts() };
  const calls: string[] = [];
  let fail = 0;
  let heard: ((what: string, key: MonthKey) => void) | null = null;
  const at = (key: { firmId: string; clientId: string; month: string }) => held.get(`${key.firmId}:${key.clientId}:${key.month}`);
  const say = (what: string, key: MonthKey) => { calls.push(`${what} ${key.firmId} ${key.clientId}`); if (fail > 0) { fail -= 1; throw new Error("The coordinator did not answer."); } };
  const briefOf = (key: MonthKey) => { const h = at(key); return h ? ({ matter: { state: h.state, startedAt: NOW.toISOString() }, waitingFor: null, facts: h.facts, instructions: [] } as unknown as MonthBrief) : null; };
  const desk = (person: Caller): MonthDesk => ({
    openLink: async (key, id) => { say("openLink", key); const p = at(key)?.pages; return (id ? p?.byEntry[id] : p?.batch) ?? null; },
    openPages: async (key) => { say("openPages", key); return at(key)?.pages.open ?? []; },
    decidedPages: async (key) => { say("decidedPages", key); return at(key)?.pages.decided ?? []; },
    brief: async (key) => { say("brief", key); return briefOf(key); },
    takesEntries: async (key) => { say("takesEntries", key); return { ok: true }; },
    entryArrived: async (key) => { say("entryArrived", key); return "told"; },
    ...(fast ? { monthPages: async (key: MonthKey, userId: string) => { say(`monthPages:${userId}`, key); const said = { ...(at(key)?.pages ?? nothing()), marks: await drafts.get(person.firmId, userId, key.clientId, key.month) }; heard?.("monthPages", key); return said; } } : {}),
  });
  const connections: Partial<Record<string, Partial<Connection>>> = {};
  const over = (person: Caller): Partial<Connection> => (connections[person.userId] ??= {
    drafts: { get: async (f, u, c, m) => { say("draftGet", { firmId: f, clientId: c, month: m }); return drafts.get(f, u, c, m); }, change: drafts.change },
    desk: (clientId, month) => ({ about: { firmId: person.firmId, clientId, month }, desk: desk(person) }),
    matter: async (clientId, month) => { const h = at({ firmId: person.firmId, clientId, month }); return h ? { state: h.state, startedAt: NOW.toISOString() } : null; },
    ...(fast ? { brief: async (clientId: string, month: string) => briefOf({ firmId: person.firmId, clientId, month }) } : {}),
  });
  const as = async (person: Caller) => plainFirm({ store: base.store, door: base.door, ...over(person), log: (l) => void lines.push(l) });
  const lines: Array<Record<string, string | number>> = [];
  const drafted = async (ai: Caller, clientId: string, amount: string, key: string) => {
    const p = await base.door.propose(ai, { entry: routineEntry({ clientId, memo: `Parts ${key}`, lines: [{ account: "51100", amount }, { account: "20000", amount: `-${amount}` }] }), idempotencyKey: key });
    if (!p.ok) throw new Error(p.message);
    return p.value;
  };
  return { shared: { base, held, drafts }, held, calls, onCall: (f: typeof heard) => { heard = f; }, drafts, lines, drafted, store: base.store, connection: async (who: Caller) => (await as(who)).connection(who), failNext: (n: number) => { fail = n; }, show: async (who: Caller, ...parts: object[]) => (await as(who)).show(who, ...parts), call: async (who: Caller, name: string, args: object) => (await as(who)).ask(who, "tools/call", { name, arguments: args }) };
}
type F = Awaited<ReturnType<typeof firm>>;

/** Client one waits with a batch link, two entries decided on their own and one page already decided; client two is as `second` says. */
async function months(f: F, second: MatterState | null) {
  const link = async (clientId: string, target: object, proposalId?: string): Promise<ApprovalRequest> => ({ clientId, month: MONTH, ...(proposalId ? { proposalId } : {}), payloadHashes: {}, token: await tokenFor(clientId, REVIEWER.userId, target), expiresAt: NOW.getTime() + 86_400_000, status: "open" });
  const own = [await f.drafted(AI, CLIENT_1, "5000.00", "big-1"), await f.drafted(AI, CLIENT_1, "6000.00", "big-2")];
  await f.drafted(AI, CLIENT_1, "10.00", "small");
  const batch = await link(CLIENT_1, { kind: "batch" });
  const each = await Promise.all(own.map((p) => link(CLIENT_1, { kind: "exception", proposalId: p.id }, p.id)));
  // The second entry's link has run out, so it must not be shown as waiting.
  each[1] = { ...each[1]!, status: "expired" };
  f.held.set(`${FIRM_A}:${CLIENT_1}:${MONTH}`, {
    state: "waiting_approval", facts: [{ kind: "claim", origin: "reported", body: { note: "A made-up note" } }] as unknown as MonthBrief["facts"],
    pages: { batch, byEntry: Object.fromEntries(own.map((p, i) => [p.id, each[i]!])), open: [{ decision: "approve", token: batch.token }, { decision: "approve", token: each[0]!.token, proposalId: own[0]!.id }], decided: [{ decision: "approve", token: await tokenFor(CLIENT_1, REVIEWER.userId, { kind: "batch" }), status: "approved" }] },
  });
  await f.drafts.change(FIRM_A, REVIEWER.userId, CLIENT_1, MONTH, { [own[0]!.id]: "q" }, [own[0]!.id]);
  if (second) f.held.set(`${FIRM_A}:${CLIENT_2}:${MONTH}`, {
    state: second, pages: { ...nothing(), open: second === "waiting_signature" ? [{ decision: "sign", token: await tokenFor(CLIENT_2, REVIEWER.userId, { kind: "workpapers" }) }] : [] },
    facts: (second === "finished" ? [{ kind: "decision", origin: "observed", body: { step: "hand-over", openItems: 2 } }] : []) as unknown as MonthBrief["facts"],
  });
  return own;
}
const STATES: Array<MatterState | null> = [null, "started", "waiting_answer", "waiting_signature", "finished", "stopped", "outcome_unknown"];
/** The mark around what a tool returned is drawn by lot for each answer. */
const plain = (r: unknown) => JSON.stringify(r).replaceAll(/returned-[0-9a-f]{8}/g, "returned");
/** What the AI app gets, without the job's own ID; or the refusal, for a role this tool is not offered to. */
const shown = (r: { result?: any; error?: unknown }) => { if (!r.result) return r.error; const { _meta: _m, ...rest } = r.result; return rest; };
/** The whole answers a person gets: the board, the open items and each client's month. */
const asked = (f: F, who: Caller) => Promise.all([f.show(who, board(), items), f.call(who, "what_needs_me", { clientId: CLIENT_1, month: MONTH }), f.call(who, "what_needs_me", { clientId: CLIENT_2, month: MONTH })]);

describe("the fast board shows the same as today's", () => {
  it.each(STATES)("client two's month is %s: same board, same open items, same month screen, same records, for each role", async (second) => {
    const fast = await firm(true);
    const today = await firm(false, fast);
    await months(fast, second);
    const records = async (f: F, who: Caller) => { const from = (await f.store.decisions()).length; const r = (await asked(f, who)).map(shown); return { r, kept: (await f.store.decisions()).slice(from).map((d) => [d.firmId, d.callerId, d.clientId, d.operation, d.outcome].join(" ")).sort() }; };
    for (const who of [REVIEWER, PREPARER, VIEWER, CLIENT_OWNER, REVIEWER_B]) {
      const [x, y] = [await records(fast, who), await records(today, who)];
      expect(plain(x.r)).toBe(plain(y.r));
      expect(x.kept).toEqual(y.kept);
    }
    const all = (f: F) => f.calls.filter((c) => !/^(takesEntries|entryArrived)/.test(c)).length;
    expect(all(fast)).toBeLessThan(all(today) / 2);
  });
  it("a page already decided on is told the same way: what was done there, not that a question vanished", async () => {
    const fast = await firm(true);
    const today = await firm(false, fast);
    const signed = await tokenFor(CLIENT_2, REVIEWER.userId, { kind: "workpapers" });
    fast.held.set(`${FIRM_A}:${CLIENT_2}:${MONTH}`, { state: "waiting_signature", facts: [], pages: { ...nothing(), decided: [{ decision: "sign", token: signed, status: "signed" }] } });
    const job = async (f: F) => shown(await f.show(REVIEWER, board([CLIENT_2]))).structuredContent.dashboard.parts[0].rows[0].job.message;
    expect(await job(fast)).toBe(await job(today));
    expect(await job(fast)).toMatch(/signed/i);
    fast.held.get(`${FIRM_A}:${CLIENT_2}:${MONTH}`)!.pages.decided = [];
    expect(await job(fast)).not.toMatch(/you signed/i);
  });
  it("a page used while the board is being made is not asked for again: the job looks once more while a month waits for a person (Codex, 26 December 2026)", async () => {
    const f = await firm(true);
    const token = await tokenFor(CLIENT_2, REVIEWER.userId, { kind: "batch" });
    const h: Held = { state: "waiting_approval", facts: [], pages: { ...nothing(), open: [{ decision: "approve", token }] } };
    f.held.set(`${FIRM_A}:${CLIENT_2}:${MONTH}`, h);
    // The reviewer approves right after the board has read the month's pages; the month itself has not moved on yet.
    f.onCall(() => { h.pages = { ...nothing(), decided: [{ decision: "approve", token, status: "approved" }] }; });
    const job = shown(await f.show(REVIEWER, board([CLIENT_2]))).structuredContent.dashboard.parts[0].rows[0].job.message;
    expect(job).toMatch(/^You approved/);
    expect(job).not.toContain("Waiting for your decision");
  });
  it("the comparison is of something: the links, the marks and the job are on today's screens", async () => {
    const f = await firm(false);
    const [big] = await months(f, "finished");
    const { links, month } = shown(await f.call(REVIEWER, "what_needs_me", { clientId: CLIENT_1, month: MONTH })).structuredContent;
    expect(links).toHaveLength(2);
    expect(month.marks).toEqual({ [big!.id]: "q" });
    const rows = shown(await f.show(REVIEWER, board())).structuredContent.dashboard.parts[0].rows;
    expect(rows.map((r: any) => r.job)).not.toContain(null);
    expect(JSON.stringify(rows)).toContain("signed with 2 open items");
  });
});

describe("the coordinator is asked once for each month", () => {
  it("one call for each client of a board, and one more for a month that waits for a person, where today's way makes many", async () => {
    const [fast, today] = [await firm(true), await firm(false)];
    for (const f of [fast, today]) { await months(f, "finished"); f.calls.length = 0; await f.show(REVIEWER, board()); }
    expect(fast.calls.sort()).toEqual([`monthPages:${REVIEWER.userId} ${FIRM_A} ${CLIENT_1}`, `monthPages:${REVIEWER.userId} ${FIRM_A} ${CLIENT_1}`, `monthPages:${REVIEWER.userId} ${FIRM_A} ${CLIENT_2}`]);
    expect(today.calls.length).toBeGreaterThanOrEqual(14);
  });
  it("the next request asks again, so what changed between two boards is on the second", async () => {
    const f = await firm(true);
    await months(f, "started");
    const job = async () => (shown(await f.show(REVIEWER, board([CLIENT_2]))).structuredContent.dashboard.parts[0].rows[0].job);
    const before = await job();
    f.held.set(`${FIRM_A}:${CLIENT_2}:${MONTH}`, { state: "waiting_signature", facts: [], pages: { ...nothing(), open: [{ decision: "sign", token: await tokenFor(CLIENT_2, REVIEWER.userId, { kind: "workpapers" }) }] } });
    expect(await job()).not.toEqual(before);
    // Three: once for each board, and once more on the second, where the month waits for a signature.
    expect(f.calls.filter((c) => c.startsWith("monthPages"))).toHaveLength(3);
  });
  it("asks nothing about a client the person is not assigned to, by name or on the month screen", async () => {
    const f = await firm(true);
    await months(f, "started");
    f.calls.length = 0;
    expect((await f.show(PREPARER, board([CLIENT_2]))).result.isError).toBe(true);
    expect((await f.call(PREPARER, "what_needs_me", { clientId: CLIENT_2, month: MONTH })).result.isError).toBe(true);
    expect((await f.call(REVIEWER_B, "what_needs_me", { clientId: CLIENT_1, month: MONTH })).result.isError).toBe(true);
    expect(f.calls).toEqual([]);
  });
  it("people at the same moment each ask for themselves, in their own firm, and get their own marks", async () => {
    const f = await firm(true);
    const [big] = await months(f, "started");
    f.calls.length = 0;
    const on = { clientId: CLIENT_1, month: MONTH };
    const [mine, theirs] = await Promise.all([f.call(REVIEWER, "what_needs_me", on), f.call(PREPARER, "what_needs_me", on), f.show(REVIEWER_B, board())]);
    expect(mine.result.structuredContent.month.marks).toEqual({ [big!.id]: "q" });
    expect(theirs.result.structuredContent.month.marks).toEqual({});
    expect(f.calls.sort()).toEqual([`monthPages:${PREPARER.userId} ${FIRM_A} ${CLIENT_1}`, `monthPages:${REVIEWER_B.userId} ${REVIEWER_B.firmId} ${CLIENT_B}`, `monthPages:${REVIEWER.userId} ${FIRM_A} ${CLIENT_1}`].sort());
  });
  it("a tool that writes still asks each time, whether the month takes entries included", async () => {
    const f = await firm(true);
    await months(f, "started");
    f.calls.length = 0;
    await f.call(PREPARER, "answer_question", { clientId: CLIENT_1, month: MONTH, questionId: "q-none", answer: "Diesel", moveTo: null, nothingToBook: false });
    expect(f.calls.some((c) => c.startsWith("monthPages"))).toBe(false);
    expect(f.calls.some((c) => c.startsWith("takesEntries"))).toBe(true);
  });
  it("kept answers are for tools that only read: the very same tool, marked as one that writes, asks anew each time", async () => {
    // No tool that writes asks for a page today, so the test above can't see them share one (Codex, 26 December 2026).
    const f = await firm(true);
    await months(f, "started");
    const pagesAsked = async (readOnly: boolean) => {
      f.calls.length = 0;
      await runForSoftware(await f.connection(REVIEWER), { ...(whatNeedsMeTool as ToolDef), readOnly }, { clientId: CLIENT_1, month: MONTH });
      return { together: f.calls.filter((c) => c.startsWith("monthPages")).length, alone: f.calls.filter((c) => c.startsWith("openLink")).length };
    };
    expect(await pagesAsked(true)).toEqual({ together: 1, alone: 0 });
    const writer = await pagesAsked(false);
    expect(writer.together).toBe(0);
    expect(writer.alone).toBeGreaterThan(1);
  });
  it("a coordinator that does not answer fails the board, as today, and is asked again by the next request", async () => {
    for (const fast of [true, false]) {
      const f = await firm(fast);
      await months(f, null);
      f.failNext(1);
      const failed = await f.show(REVIEWER, board([CLIENT_1]));
      expect(failed.result?.isError ?? Boolean(failed.error)).toBe(true);
      expect(JSON.stringify(failed)).not.toContain('"counts"');
      expect((await f.show(REVIEWER, board([CLIENT_1]))).result.structuredContent.dashboard.parts[0].rows[0].problem).toBeNull();
    }
  });
});

describe("the board's log line", () => {
  it("says how many questions the coordinator got and names no client, person or figure", async () => {
    const f = await firm(true);
    await months(f, "finished");
    await f.show(REVIEWER, board());
    const line = f.lines.find((l) => l.event === "board_cost")!;
    // Client one waits for the reviewer, so its pages are asked for once more.
    expect(line).toMatchObject({ clients: 2, desk_calls: 3, firm: FIRM_A });
    expect(Object.keys(line).sort()).toEqual(["clients", "correlation", "desk_calls", "desk_ms", "desk_slowest_ms", "event", "firm", "ms"]);
    for (const hidden of [CLIENT_1, CLIENT_2, REVIEWER.userId, AI_2]) expect(JSON.stringify(line)).not.toContain(hidden);
  });
});

// Assumed by Claude:
// - The stand-in coordinator answers as the real one does; test/month/month-pages.test.ts holds the real one to that.
