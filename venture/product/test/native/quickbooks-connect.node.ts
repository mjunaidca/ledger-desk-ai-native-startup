// Step 45: the connect page's own parts in a real Postgres. One return and one yes count once, also from two Workers at the same
// moment; a failure half-way leaves nothing; and the lists are read inside one firm's wall. OUR OWN FAKE of QuickBooks.
import { readFileSync } from "node:fs";
import { afterEach, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { chooseAdapter } from "../../src/dsor/adapters";
import { SANDBOX } from "../../src/dsor/adapters/quickbooks/api";
import { connecting } from "../../src/dsor/adapters/quickbooks/connecting";
import { postgresTurns } from "../../src/dsor/adapters/quickbooks/connection";
import { quickbooksOnlineAdapter } from "../../src/dsor/adapters/quickbooks-online";
import { createDoorAndSettler } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { clientsOn, unfinishedEntries } from "../../src/dsor/unfinished";
import { AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, FIRM_B, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER, routineEntry, RULES } from "../kit";
import { FakeQuickbooks } from "../quickbooks/fake-quickbooks";
import { APP, TEST_KEY } from "../quickbooks/kit";
import { freshLedger } from "./harness.mjs";

const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
const open: Array<Awaited<ReturnType<typeof freshLedger>>> = [];
afterEach(async () => { for (const d of open.splice(0)) await d.close(); });

async function ready() {
  const d = await freshLedger();
  open.push(d);
  await setUpDatabase((t, p) => d.ownerPool.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows), read, {}, { worker: `t_cw_${process.pid}`, auth: `t_ca_${process.pid}` });
  const store = postgresStore(d.records);
  for (const f of [FIRM_A, FIRM_B]) {
    const seed = firmSeed(f);
    await store.seed({ ...seed, clients: seed.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, adapter: "quickbooks-online" as const } : c)) });
  }
  const qb = new FakeQuickbooks(() => NOW.getTime());
  qb.addCompany(booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), "777", "Made-up Plumbing");
  const waiting = new Map<string, string>();
  const once = { put: async (k: string, challenge: string) => void waiting.set(k, challenge), take: async (k: string) => { const challenge = waiting.get(k); waiting.delete(k); return challenge ? { challenge, purpose: "", expiresAt: new Date(NOW.getTime() + 1) } as never : null; } };
  const broken = { at: "" };
  const deps = {
    turns: postgresTurns((f, fn) => d.records.tx(f, (q) => fn((t, p) => { if (broken.at && t.includes(broken.at)) throw new Error("made-up database failure"); return q(t, p); }))),
    key: await TEST_KEY(), app: APP, fetch: qb.fetch, now: () => NOW.getTime(), baseUrl: SANDBOX, sleep: async () => undefined, nextCall: new Map<string, number>(),
  };
  const part = connecting({ ...deps, stateSecret: "test-only-state-word", once });
  const who = { firmId: FIRM_A, clientId: CLIENT_1, userId: "u-owner" };
  const signIn = async () => {
    const state = new URL(await part.begin(who)).searchParams.get("state")!;
    expect(await part.back(new URLSearchParams({ state, code: "code-for-777", realmId: "777" }), who, async () => true)).toEqual({ said: "confirm", clientId: CLIENT_1 });
    return (await part.standing(who, who.userId)).hold!;
  };
  const rows = async () => (await d.ownerPool.query("SELECT (SELECT array_agg(provider ORDER BY provider) FROM door_client_connections) AS kept, (SELECT count(*)::int FROM door_company_claims) AS claims")).rows[0];
  return { d, store, qb, deps, part, who, signIn, rows, broken };
}

it("two yeses at the same moment connect once, and the wait is over", async () => {
  const w = await ready();
  const hold = await w.signIn();
  expect(await w.rows()).toEqual({ kept: ["quickbooks-online-on-hold"], claims: 0 });
  const r = await Promise.all([w.part.confirm(w.who, hold.id), w.part.confirm(w.who, hold.id)]);
  expect(r.map((x) => x.ok).sort()).toEqual([false, true]);
  expect(await w.rows()).toEqual({ kept: ["quickbooks-online"], claims: 1 });
});

it("a failure after the company was taken and the sign-in was saved leaves everything as it was, and the same yes then works", async () => {
  const w = await ready();
  const hold = await w.signIn();
  // The last thing the yes does is take the hold away.
  w.broken.at = "DELETE FROM door_client_connections";
  await expect(w.part.confirm(w.who, hold.id)).rejects.toThrow("made-up database failure");
  expect(await w.rows()).toEqual({ kept: ["quickbooks-online-on-hold"], claims: 0 });
  w.broken.at = "";
  expect(await w.part.confirm(w.who, hold.id)).toMatchObject({ ok: true });
});

it("the lists show one firm's QuickBooks clients, and only entries that are approved or lost from sight", async () => {
  const w = await ready();
  expect(await clientsOn(w.d.records, FIRM_A, "quickbooks-online")).toEqual([CLIENT_1]);
  await w.part.confirm(w.who, (await w.signIn()).id);
  const { door } = createDoorAndSettler({ store: w.store, adapterFor: chooseAdapter({ "quickbooks-online": () => quickbooksOnlineAdapter(w.deps) }), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  const p = await door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
  if (!p.ok) throw new Error(p.message);
  const states = async (firmId = FIRM_A, clients = [CLIENT_1]) => (await unfinishedEntries(w.d.records, firmId, clients)).map((e) => [e.proposalId, e.clientId, e.month, e.state, e.entry.memo]);
  const row = (state: string) => [[p.value.id, CLIENT_1, MONTH, state, routineEntry().memo]];
  expect(await states()).toEqual([]);
  await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.value.id]: p.value.payloadHash }, channel: { kind: "screen" } });
  expect(await states()).toEqual(row("APPROVED"));
  expect([await states(FIRM_B), await states(FIRM_A, [CLIENT_2])]).toEqual([[], []]);
  w.qb.failNextPost("lands-then-silence");
  await door.execute(AI, { proposalId: p.value.id });
  expect(await states()).toEqual(row("OUTCOME_UNKNOWN"));
  // Found in the books: it waits for nobody any more.
  const { door: later } = createDoorAndSettler({ store: w.store, adapterFor: chooseAdapter({ "quickbooks-online": () => quickbooksOnlineAdapter(w.deps) }), rules: RULES, linkSecret: LINK_SECRET, now: () => new Date(NOW.getTime() + 600_000) });
  expect(await later.reconcileUnknown(REVIEWER, { proposalId: p.value.id })).toMatchObject({ ok: true, value: { state: "COMMITTED" } });
  expect(await states()).toEqual([]);
});

// Assumed by Claude: None.
