// Step 45, from Codex's review of 24 December 2026: an approval is for one company's books, given by a person who still may
// give it, and an outcome is recorded only when it is known. OUR OWN FAKE of QuickBooks, made-up companies.
import { describe, expect, it } from "vitest";
import { chooseAdapter } from "../../src/dsor/adapters";
import { quickbooksOnlineAdapter } from "../../src/dsor/adapters/quickbooks-online";
import { type Kept, PROVIDER } from "../../src/dsor/adapters/quickbooks/connection";
import { sealConnection } from "../../src/dsor/connections";
import { createDoorAndSettler } from "../../src/dsor/door";
import { memoryStore } from "../../src/dsor/store";
import { AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, PREPARER, REVIEWER, routineEntry, RULES } from "../kit";
import { quickbooksWorld } from "./kit";

const MINE = "900001";
const OTHER = "900002";
const BOOKS = { firmId: FIRM_A, clientId: CLIENT_1 };

/** One client in company 900001, with one entry waiting for approval. `during` runs once, just before a call that matches. */
async function start(entry = routineEntry()) {
  const w = await quickbooksWorld([booksSeed(BOOKS)]);
  w.qb.addCompany(booksSeed({ firmId: FIRM_A, clientId: CLIENT_2 }), OTHER);
  const clock = { now: NOW };
  let during: { at: string; run: () => Promise<void> | void } | undefined;
  const port = quickbooksOnlineAdapter({ ...w.deps, fetch: async (u, i) => { if (during && String(u).includes(during.at)) { const { run } = during; during = undefined; await run(); } return w.qb.fetch(u, i); } });
  const seed = firmSeed(FIRM_A);
  const firm = { ...seed, clients: seed.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, adapter: "quickbooks-online" as const } : c)) };
  const store = memoryStore();
  await store.seed(firm);
  const { door, settler } = createDoorAndSettler({ store, adapterFor: chooseAdapter({ "quickbooks-online": () => port }), rules: RULES, linkSecret: LINK_SECRET, now: () => clock.now });
  const p = await door.propose(AI, { entry, idempotencyKey: "k" });
  if (!p.ok) throw new Error(p.message);
  const id = p.value.id;
  return {
    w, store, firm, clock, id, door,
    /** The owner connects this client to another company. */
    async connect(realmId: string) {
      const c = w.qb.companies.get(realmId)!;
      const kept: Kept = { v: 1, company: { realmId, name: c.name, createdAt: c.createdAt }, tokens: w.qb.grant(realmId) };
      await w.turns.store.save(await sealConnection(await w.deps.key, FIRM_A, CLIENT_1, PROVIDER, JSON.stringify(kept)), "test");
    },
    approve: () => (p.value.lane === "batch" ? door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [id]: p.value.payloadHash }, channel: { kind: "screen" } }) : door.decideException(REVIEWER, { proposalId: id, payloadHash: p.value.payloadHash, decision: "approve", channel: { kind: "screen" } })),
    post: () => door.execute(AI, { proposalId: id }),
    byPerson: () => door.reconcileUnknown(REVIEWER, { proposalId: id }),
    bySystem: () => settler.settleUnknown({ ...BOOKS, proposalId: id }),
    state: async () => (await store.proposal(FIRM_A, id))?.state,
    outcome: async () => (await store.intentFor(FIRM_A, id))?.outcome,
    entries: () => [w.qb.entries(MINE).length, w.qb.entries(OTHER).length],
    when: (at: string, run: () => Promise<void> | void) => void (during = { at, run }),
    later: (ms: number) => void (clock.now = new Date(clock.now.getTime() + ms)),
  };
}
type S = Awaited<ReturnType<typeof start>>;

describe("the client is connected to another QuickBooks company", () => {
  it.each<[string, boolean]>([["after the approval", true], ["between the draft and the approval", false]])("%s: the entry goes to neither company, and must be proposed again", async (_when, approvedFirst) => {
    const s = await start();
    if (approvedFirst) await s.approve();
    await s.connect(OTHER);
    if (!approvedFirst) await s.approve();
    expect(await s.post()).toMatchObject({ ok: false, code: "STALE_STATE", message: expect.stringContaining("another company") });
    expect(await s.state()).toBe("INVALIDATED");
    expect(s.entries()).toEqual([0, 0]);
  });

  it.each(["/query", "/reports/GeneralLedger"])("while the entry is being checked (%s): nothing is sent to either", async (at) => {
    const s = await start();
    await s.approve();
    s.when(at, () => s.connect(OTHER));
    expect((await s.post()).ok).toBe(false);
    expect(s.entries()).toEqual([0, 0]);
  });

  it("within the adapter itself, at any call before the write: that call and every later one go nowhere else", async () => {
    // Without the door's own check in front, so only the check inside each call is left.
    for (const at of ["/companyinfo", "/query", "/reports/GeneralLedger"]) {
      const s = await start();
      const port = quickbooksOnlineAdapter({ ...s.w.deps, fetch: async (u, i) => { const r = await s.w.qb.fetch(u, i); if (String(u).includes(at)) await s.connect(OTHER); return r; } });
      s.w.qb.calls.length = 0;
      await expect(port.postEntry(BOOKS, routineEntry(), "k", { windowDays: 5, known: [] })).rejects.toMatchObject({ code: "OTHER_BOOKS" });
      expect(s.w.qb.calls.map((c) => c.realmId), at).not.toContain(OTHER);
      expect(s.entries()).toEqual([0, 0]);
    }
  });

  it("while an outcome is unknown: it is not looked for in the new company, and is found when the first is connected again", async () => {
    const s = await start();
    await s.approve();
    s.w.qb.failNextPost("lands-then-silence");
    expect(await s.post()).toMatchObject({ ok: false, code: "OUTCOME_UNKNOWN" });
    s.later(600_000);
    await s.connect(OTHER);
    s.w.qb.calls.length = 0;
    for (const ask of [s.byPerson, s.bySystem, () => s.door.settleByHand(REVIEWER, { proposalId: s.id, answer: { is: "not_posted" } })]) expect(await ask()).toMatchObject({ ok: false, code: "OUTCOME_UNKNOWN", message: expect.stringContaining("another company") });
    expect(s.w.qb.calls).toEqual([]);
    expect(await s.state()).toBe("OUTCOME_UNKNOWN");
    await s.connect(MINE);
    expect(await s.byPerson()).toMatchObject({ ok: true, value: { state: "COMMITTED" } });
    expect(s.entries()).toEqual([1, 0]);
  });
});

describe("the approval is looked at again just before the post, after the last read", () => {
  const without = (s: S) => s.store.seed({ ...s.firm, members: s.firm.members.filter((m) => m.userId !== REVIEWER.userId) });
  const unassigned = (s: S) => s.store.seed({ ...s.firm, assignments: s.firm.assignments.filter((a) => !(a.userId === REVIEWER.userId && a.clientId === CLIENT_1)) });
  const demoted = (s: S) => s.store.seed({ ...s.firm, members: s.firm.members.map((m) => (m.userId === REVIEWER.userId ? { ...m, roles: ["preparer"] } : m)) });
  // The adapter's own ledger read is the last thing before the write. How many come before it is counted on a post that nothing
  // disturbs, so that a new read in the door can't move this test to an earlier moment unseen.
  const GL = "reports/GeneralLedger";
  const readsBeforeTheWrite = async () => {
    const s = await start();
    await s.approve();
    s.w.qb.calls.length = 0;
    expect((await s.post()).ok).toBe(true);
    const all = s.w.qb.calls.map((c) => c.what), written = all.indexOf("journalentry");
    expect(written).toBeGreaterThan(0);
    return all.slice(0, written).filter((w) => w === GL).length;
  };
  const atRead = (s: S, nth: number, run: () => Promise<void> | void): void => s.when(`/${GL}`, () => (nth > 1 ? atRead(s, nth - 1, run) : run()));
  it.each<[string, (s: S) => Promise<void> | void, string, string]>([
    ["runs out", (s) => s.later(14 * 86_400_000), "APPROVAL_EXPIRED", "EXPIRED"],
    ["loses its reviewer, who is removed", without, "APPROVAL_INVALIDATED", "INVALIDATED"],
    ["loses its reviewer, who is taken off the client", unassigned, "APPROVAL_INVALIDATED", "INVALIDATED"],
    ["loses its reviewer, who is only a preparer now", demoted, "APPROVAL_INVALIDATED", "INVALIDATED"],
  ])("an approval that %s while a report is held open posts nothing", async (_what, change, code, state) => {
    const reads = await readsBeforeTheWrite();
    const s = await start();
    await s.approve();
    let readsBefore = 0;
    atRead(s, reads, async () => { readsBefore = s.w.qb.calls.length; await change(s); });
    expect(await s.post()).toMatchObject({ ok: false, code });
    expect(readsBefore).toBeGreaterThan(0);
    // The held report itself, and no other call after it.
    expect(s.w.qb.calls.slice(readsBefore).map((c) => c.what)).toEqual([GL]);
    expect([await s.state(), await s.outcome()]).toEqual([state, "FAILED"]);
    expect(s.w.qb.calls.filter((c) => c.what === "journalentry")).toEqual([]);
  });

  it("records that can't be read at that moment: nothing is sent, and the entry stays approved", async () => {
    const s = await start();
    await s.approve();
    const memberFor = s.store.memberFor.bind(s.store);
    atRead(s, await readsBeforeTheWrite(), () => void (s.store.memberFor = async () => { s.store.memberFor = memberFor; throw new Error("made-up database failure"); }));
    expect(await s.post()).toMatchObject({ ok: false, code: "CONNECTOR_UNAVAILABLE", message: expect.stringContaining("Nothing was posted") });
    expect(await s.state()).toBe("APPROVED");
    expect(await s.post()).toMatchObject({ ok: true, outcome: "COMMITTED" });
    expect(s.entries()).toEqual([1, 0]);
  });
});

describe("an entry that can't be found is not called unposted", () => {
  /** The entry landed, the answer was lost, and the time for it to land has passed. */
  async function lost(how: "lands-then-silence" | "silence" = "lands-then-silence", entry = routineEntry()) {
    const s = await start(entry);
    await s.approve();
    s.w.qb.failNextPost(how);
    expect(await s.post()).toMatchObject({ ok: false, code: "OUTCOME_UNKNOWN" });
    s.later(600_000);
    return Object.assign(s, { say: (answer: Parameters<S["door"]["settleByHand"]>[1]["answer"], who = REVIEWER) => s.door.settleByHand(who, { proposalId: s.id, answer }) });
  }
  // The case Codex named: no vendor, so the duplicate check could not see it a second time either.
  const plain = () => routineEntry({ vendor: undefined, lines: [{ account: "51000", amount: "125.50" }, { account: "10100", amount: "-125.50" }] });

  it("renumbered in QuickBooks: neither a person's read nor the system's settles it, and it is not sent again", async () => {
    const s = await lost("lands-then-silence", plain());
    s.w.qb.entries(MINE)[0]!.docNumber = "1001";
    for (const ask of [s.byPerson, s.bySystem]) expect(await ask()).toMatchObject({ ok: false, code: "OUTCOME_UNKNOWN", message: expect.stringContaining("A reviewer must look") });
    expect(await s.post()).toMatchObject({ ok: false, code: "OUTCOME_UNKNOWN" });
    expect([await s.state(), await s.outcome()]).toEqual(["OUTCOME_UNKNOWN", undefined]);
    expect(s.entries()).toEqual([1, 0]);
  });

  it("the reviewer names the renumbered entry, and it is recorded as posted under their name", async () => {
    const s = await lost();
    const e = s.w.qb.entries(MINE)[0]!;
    e.docNumber = "1001";
    expect(await s.say({ is: "not_posted" })).toMatchObject({ ok: false, code: "CONFLICT", message: expect.stringContaining(e.id) });
    expect(await s.say({ is: "posted", entryId: "L1" })).toMatchObject({ ok: false, code: "CONFLICT" });
    expect(await s.say({ is: "posted", entryId: e.id })).toMatchObject({ ok: true, value: { state: "COMMITTED" } });
    expect((await s.store.proposal(FIRM_A, s.id))?.entryId).toBe(e.id);
    expect((await s.store.decisions()).at(-1)).toMatchObject({ operation: "settle_by_hand", callerId: REVIEWER.userId, outcome: "ALLOW" });
  });

  it("an entry with other amounts can't be named as ours", async () => {
    const s = await lost();
    const e = s.w.qb.entries(MINE)[0]!;
    e.docNumber = "1001";
    for (const l of e.lines) l.cents *= 10n;
    expect(await s.say({ is: "posted", entryId: e.id })).toMatchObject({ ok: false, code: "CONFLICT", message: expect.stringContaining("Nothing was changed") });
    expect(await s.state()).toBe("OUTCOME_UNKNOWN");
  });

  it("the reviewer looked and it is not there: recorded as not posted, and only then", async () => {
    const s = await lost("silence");
    expect(await s.byPerson()).toMatchObject({ ok: false, code: "OUTCOME_UNKNOWN" });
    expect(await s.say({ is: "not_posted" })).toMatchObject({ ok: true, value: { state: "FAILED" } });
    expect(await s.outcome()).toBe("FAILED");
  });

  it("another entry just like it must be named as another before 'not posted' is taken", async () => {
    const s = await lost("silence");
    const other = s.w.qb.typeInQuickbooks(MINE, { date: routineEntry().date, vendor: "Sample Supply Co", memo: "Typed by hand", lines: [["51000", "125.50"], ["20000", "-125.50"]] });
    expect(await s.say({ is: "not_posted" })).toMatchObject({ ok: false, code: "CONFLICT", message: expect.stringContaining(other) });
    expect(await s.say({ is: "not_posted", notOurs: [other] })).toMatchObject({ ok: true, value: { state: "FAILED" } });
  });

  it("an entry that is there under our own number can't be called not posted", async () => {
    const s = await lost();
    expect(await s.say({ is: "not_posted", notOurs: [s.w.qb.entries(MINE)[0]!.id] })).toMatchObject({ ok: false, code: "CONFLICT" });
    expect(await s.state()).toBe("OUTCOME_UNKNOWN");
  });

  it("nobody but a reviewer may say it: not the AI, not a preparer; and nobody while it may still arrive", async () => {
    const s = await lost("silence");
    for (const who of [AI, PREPARER]) expect(await s.say({ is: "not_posted" }, who)).toMatchObject({ ok: false, code: "AUTHORIZATION_DENIED" });
    s.later(-590_000);
    expect(await s.say({ is: "not_posted" })).toMatchObject({ ok: false, code: "OUTCOME_UNKNOWN" });
    expect(await s.state()).toBe("OUTCOME_UNKNOWN");
  });

  it("the first answer holds other amounts than were approved: not recorded as posted", async () => {
    const s = await start();
    await s.approve();
    const was = s.w.qb.fetch;
    Object.assign(s.w.qb, { fetch: async (u: string, i?: RequestInit) => { const r = await was(u, i); if (!String(u).includes("/journalentry")) return r; const body = (await r.json()) as { JournalEntry: { Line: Array<{ Amount: number }> } }; for (const l of body.JournalEntry.Line) l.Amount = 9.99; return Response.json(body); } });
    expect(await s.post()).toMatchObject({ ok: false, code: "OUTCOME_UNKNOWN", message: expect.stringContaining("not the ones that were approved") });
    expect(await s.state()).toBe("OUTCOME_UNKNOWN");
  });
});

// Assumed by Claude:
// - The owner's reconnecting is made here by saving another sealed connection, as keepConnection does. No page can do it yet.
