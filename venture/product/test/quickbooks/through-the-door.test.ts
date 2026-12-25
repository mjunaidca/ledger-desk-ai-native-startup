// Step 45: the door's own suites, unchanged, with a client's books in QuickBooks Online (OUR OWN FAKE, not Intuit's
// sandbox), then a client switched there in its settings, and one whole month from the first read to the signature.
import { runInDurableObject } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { chooseAdapter, fakeAdapter, type BooksSeed, type FakeControls } from "../../src/dsor/adapters";
import { createDoor, createDoorAndSettler } from "../../src/dsor/door";
import { toCents } from "../../src/dsor/money";
import { memoryStore } from "../../src/dsor/store";
import type { AdapterName, LedgerPort } from "../../src/dsor/types";
import type { WorkStep } from "../../src/month/contract";
import { MonthLinks } from "../../src/month/links";
import { MonthDesk } from "../../src/month/work";
import { memoryCaseFile } from "../../src/ssor/case-file";
import { agreeingDocuments, AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER, routineEntry, RULES, type TestBackends } from "../kit";
import { ANSWERED, coordinator } from "../month-kit";
import { quickbooksWorld } from "./kit";

/** The same switches the door's tests use, turned on our fake QuickBooks. */
async function switched(seeds: BooksSeed[]): Promise<LedgerPort & FakeControls> {
  const w = await quickbooksWorld(seeds);
  const first = w.qb.companies.get("900001")!;
  const controls: FakeControls = {
    failAfterNextPost: () => w.qb.failNextPost("lands-then-silence"),
    failBeforeNextPost: () => w.qb.failNextPost("silence"),
    revokeAccess: () => w.qb.revokeAll(),
    changeBalance: (account, balance) => {
      const a = first.accounts.find((x) => x.AcctNum === account)!;
      const other = first.accounts.find((x) => x.AcctNum === "30000")!;
      const by = toCents(balance) - a.opening;
      a.opening += by;
      other.opening -= by;
    },
    posted: () => [...w.qb.companies.values()].flatMap((c) => w.qb.entries(c.realmId).map((t) => ({
      entryId: t.id, idempotencyKey: t.note!.split("Ledger Desk key: ")[1]!, clientId: "", month: t.date.slice(0, 7), date: t.date,
      lines: t.lines.map((l) => ({ account: c.accounts.find((a) => a.Id === l.accountId)!.AcctNum!, amount: (l.cents < 0n ? "-" : "") + `${(l.cents < 0n ? -l.cents : l.cents) / 100n}.${String((l.cents < 0n ? -l.cents : l.cents) % 100n).padStart(2, "0")}` })),
    }))),
  };
  // The door's suites settle an outcome at once, and take "not found" as an answer, as our own books can. QuickBooks can't,
  // and what the door does then has its own tests (approved-for.test.ts, adapter.test.ts).
  return Object.assign({}, w.port, { landsWithinMs: 0, missProvesNothing: false }, controls);
}
(globalThis as { __ledgerTestBackends?: TestBackends }).__ledgerTestBackends = { port: switched };
await import("../dsor/door.test");
await import("../cross-client.test");
await import("../dsor/duplicates.test");
await import("../dsor/settle-as-system.test");
await import("../failure-cases.test");

const two = () => [booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), booksSeed({ firmId: FIRM_A, clientId: CLIENT_2 })];
const firmWith = (adapter: AdapterName) => { const s = firmSeed(FIRM_A); return { ...s, clients: s.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, adapter } : c)) }; };

describe("a client is switched to QuickBooks in its settings, and no tool or door call changes", () => {
  it("the same calls work on either books, each entry lands in the books the settings name, and the other client stays where it was", async () => {
    const outcome: unknown[] = [];
    for (const adapter of ["fake", "quickbooks-online"] as const) {
      const w = await quickbooksWorld([two()[0]!]);
      const fake = fakeAdapter(two());
      const store = memoryStore();
      await store.seed(firmWith(adapter));
      const door = createDoor({ store, adapterFor: chooseAdapter({ fake: () => fake, "quickbooks-online": () => w.port }), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
      const tb = await door.read(AI, { clientId: CLIENT_1, month: MONTH, what: "trial_balance" });
      const p = await door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
      if (!p.ok || !tb.ok) throw new Error("refused");
      await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.value.id]: p.value.payloadHash }, channel: { kind: "screen" } });
      const done = await door.execute(AI, { proposalId: p.value.id });
      const other = await door.read(REVIEWER, { clientId: CLIENT_2, month: MONTH, what: "trial_balance" });
      expect([fake.posted().length, w.qb.entries("900001").length]).toEqual(adapter === "fake" ? [1, 0] : [0, 1]);
      expect(tb.value.meta.adapter).toBe(adapter);
      expect(other.ok && other.value.meta.adapter).toBe("fake");
      outcome.push([(tb.value.data as Array<{ account: string; balance: string }>).map((a) => [a.account, a.balance]).sort(), p.value.lane, p.value.payloadHash, done.ok && done.outcome]);
    }
    expect(outcome[1]).toEqual(outcome[0]);
  });

  it("the settings change between the approval and the post: nothing is sent to either books", async () => {
    const w = await quickbooksWorld([two()[0]!]);
    const fake = fakeAdapter(two());
    const base = memoryStore();
    await base.seed(firmWith("fake"));
    let now: AdapterName = "fake";
    const store = new Proxy(base, { get: (t, prop) => { const v = Reflect.get(t, prop) as unknown; if (prop === "client") return async (f: string, c: string) => { const x = await t.client(f, c); return x && { ...x, adapter: c === CLIENT_1 ? now : x.adapter }; }; return typeof v === "function" ? (v as (...a: unknown[]) => unknown).bind(t) : v; } });
    const door = createDoor({ store, adapterFor: chooseAdapter({ fake: () => fake, "quickbooks-online": () => w.port }), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
    const p = await door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    if (!p.ok) throw new Error(p.message);
    await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.value.id]: p.value.payloadHash }, channel: { kind: "screen" } });
    now = "quickbooks-online";
    expect(await door.execute(AI, { proposalId: p.value.id })).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect([fake.posted().length, w.qb.entries("900001").length]).toEqual([0, 0]);
  });
});

describe("QuickBooks cannot take it now", () => {
  it("the entry stays approved, the record says nothing was posted, and it posts once later", async () => {
    const w = await quickbooksWorld([two()[0]!]);
    const store = memoryStore();
    await store.seed(firmWith("quickbooks-online"));
    const door = createDoor({ store, adapterFor: chooseAdapter({ "quickbooks-online": () => w.port }), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
    const p = await door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    if (!p.ok) throw new Error(p.message);
    await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.value.id]: p.value.payloadHash }, channel: { kind: "screen" } });
    w.qb.failNextPost("busy");
    expect(await door.execute(AI, { proposalId: p.value.id })).toMatchObject({ ok: false, code: "CONNECTOR_UNAVAILABLE", message: expect.stringContaining("Nothing was posted") });
    expect((await store.proposal(FIRM_A, p.value.id))?.state).toBe("APPROVED");
    expect(await door.execute(AI, { proposalId: p.value.id })).toMatchObject({ ok: true, outcome: "COMMITTED" });
    expect(w.qb.entries("900001")).toHaveLength(1);
  });
});

describe("someone changes our entry in QuickBooks before its outcome is known", () => {
  /** An approved entry that landed without an answer, and the time for it to land has passed. */
  async function landedUnanswered() {
    const w = await quickbooksWorld([two()[0]!]);
    const store = memoryStore();
    await store.seed(firmWith("quickbooks-online"));
    let now = NOW;
    const { door, settler } = createDoorAndSettler({ store, adapterFor: chooseAdapter({ "quickbooks-online": () => w.port }), rules: RULES, linkSecret: LINK_SECRET, now: () => now });
    const p = await door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    if (!p.ok) throw new Error(p.message);
    const id = p.value.id;
    await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [id]: p.value.payloadHash }, channel: { kind: "screen" } });
    w.qb.failNextPost("lands-then-silence");
    expect(await door.execute(AI, { proposalId: id })).toMatchObject({ ok: false, code: "OUTCOME_UNKNOWN" });
    now = new Date(NOW.getTime() + 600_000);
    const state = async () => (await store.proposal(FIRM_A, id))?.state;
    return { w, door, settler, store, id, state, entry: w.qb.entries("900001")[0]! };
  }
  type Landed = Awaited<ReturnType<typeof landedUnanswered>>;

  it.each<[string, (e: Landed["entry"]) => void]>([
    ["the amounts", (e) => { for (const l of e.lines) l.cents *= 10n; }],
    ["the date", (e) => { e.date = `${MONTH}-28`; }],
    ["one line's account", (e) => { e.lines[0]!.accountId = e.lines[1]!.accountId; }],
  ])("%s: neither a person's read nor the system's records it as posted, until it is put right", async (_what, change) => {
    const c = await landedUnanswered();
    const before = structuredClone({ date: c.entry.date, lines: c.entry.lines });
    change(c.entry);
    expect({ date: c.entry.date, lines: c.entry.lines }).not.toEqual(before);
    const refused = { ok: false, code: "OUTCOME_UNKNOWN", message: expect.stringContaining("not the ones that were approved") };
    expect(await c.door.reconcileUnknown(REVIEWER, { proposalId: c.id })).toMatchObject(refused);
    expect(await c.settler.settleUnknown({ firmId: FIRM_A, clientId: CLIENT_1, proposalId: c.id })).toMatchObject(refused);
    expect(await c.state()).toBe("OUTCOME_UNKNOWN");
    Object.assign(c.entry, before);
    expect(await c.door.reconcileUnknown(REVIEWER, { proposalId: c.id })).toMatchObject({ ok: true, value: { state: "COMMITTED" } });
    expect(c.w.qb.entries("900001")).toHaveLength(1);
  });

  it("a post that finds our own entry already there, changed, is not recorded as posted either", async () => {
    const w = await quickbooksWorld([two()[0]!]);
    const store = memoryStore();
    await store.seed(firmWith("quickbooks-online"));
    // The books answer a post with the entry they already hold under its key, as the adapter does when it finds one.
    const port: LedgerPort = { ...w.port, postEntry: async (...a) => { await w.port.postEntry(...a); for (const l of w.qb.entries("900001")[0]!.lines) l.cents *= 10n; return w.port.postEntry(...a); } };
    const door = createDoor({ store, adapterFor: chooseAdapter({ "quickbooks-online": () => port }), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
    const p = await door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    if (!p.ok) throw new Error(p.message);
    await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.value.id]: p.value.payloadHash }, channel: { kind: "screen" } });
    expect(await door.execute(AI, { proposalId: p.value.id })).toMatchObject({ ok: false, code: "OUTCOME_UNKNOWN", message: expect.stringContaining("not the ones that were approved") });
    expect((await store.proposal(FIRM_A, p.value.id))?.state).toBe("OUTCOME_UNKNOWN");
    expect(w.qb.entries("900001")).toHaveLength(1);
  });
});

describe("one made-up month, end to end, in QuickBooks", () => {
  it("is read, proved, prepared, approved by link, posted once, signed and finished", async () => {
    const w = await quickbooksWorld([two()[0]!]);
    const key = { firmId: FIRM_A, clientId: CLIENT_1, month: MONTH };
    await runInDurableObject(coordinator(`firm-qb-${crypto.randomUUID()}`) as DurableObjectStub, async (_o, state) => {
      const store = memoryStore();
      await store.seed(firmWith("quickbooks-online"));
      const caseFile = memoryCaseFile(() => NOW);
      const links = new MonthLinks(state.storage.sql);
      const desk = new MonthDesk(key, {
        ...createDoorAndSettler({ store, adapterFor: chooseAdapter({ "quickbooks-online": () => w.port }), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW }),
        store, caseFile, links, ai: AI, reviewer: REVIEWER, rulebookVersion: RULES.version, linkSecret: LINK_SECRET, now: () => NOW,
        documents: agreeingDocuments(), prepared: [routineEntry(), routineEntry({ memo: "Fuel", vendor: "Sample Fuel Stop", lines: [{ account: "51100", amount: "40.00" }, { account: "20000", amount: "-40.00" }] })],
        mayWork: () => ({ ok: true }),
      });
      const go = async (...steps: WorkStep[]) => { for (const s of steps) { const r = await desk.run(s); expect([s, r.halt], s).toEqual([s, undefined]); } };
      await caseFile.openMatter(key, NOW.toISOString());
      await go("record-started", "read-books", "prove-balances", "prepare-entries", "open-approval");
      expect(w.qb.entries("900001")).toEqual([]);
      expect(await desk.follow(links.latest(CLIENT_1, MONTH, "batch")!, "approve")).toMatchObject({ ok: true });
      await go("read-approval", "post-entries");
      expect(w.qb.entries("900001")).toHaveLength(2);
      await go("open-signature");
      expect(await desk.follow(links.latest(CLIENT_1, MONTH, "workpapers")!, "sign", ANSWERED)).toMatchObject({ ok: true });
      await go("read-signature", "hand-over", "announce-finished");
      expect((await caseFile.matter(key))?.state).toBe("finished");
      expect(w.qb.entries("900001")).toHaveLength(2);
    });
  });
});

// Assumed by Claude:
// - The month's steps are run in the Workflow's order by hand here. The Workflow itself and its waits are tested in test/month/.
