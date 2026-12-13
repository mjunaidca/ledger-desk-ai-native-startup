// Step 19, my decision of 13 December 2026, against a real Postgres: the same cost twice, with the door's records
// and our own ledger both in the database.
import { afterEach, describe, expect, it } from "vitest";
import { nativeLedgerAdapter } from "../../src/dsor/adapters";
import type { LedgerSql } from "../../src/dsor/adapters/native-postgres";
import { createDoor } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, NOW, REVIEWER, routineEntry, RULES } from "../kit";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((d) => d.close()));
});
const books = { firmId: FIRM_A, clientId: CLIENT_1 };

async function ready(matchWindowDays?: number) {
  const db = await freshLedger([booksSeed(books)]);
  open.push(db);
  const store = postgresStore(db.records);
  const firm = firmSeed(FIRM_A);
  await store.seed({ ...firm, clients: firm.clients.map((c) => (c.clientId === CLIENT_1 && matchWindowDays !== undefined ? { ...c, matchWindowDays } : c)) });
  const ledger = nativeLedgerAdapter(db.sql as LedgerSql);
  const door = createDoor({ store, adapterFor: () => ledger, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  const propose = async (memo: string) => {
    const r = await door.propose(AI, { entry: routineEntry({ memo }), idempotencyKey: memo });
    if (!r.ok) throw new Error(r.message);
    return r.value;
  };
  const approve = async (p: { id: string; payloadHash: string; lane: string; month: string }) => {
    const channel = { kind: "screen" as const };
    const r = p.lane === "batch" ? await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: p.month, payloadHashes: { [p.id]: p.payloadHash }, channel }) : await door.decideException(REVIEWER, { proposalId: p.id, payloadHash: p.payloadHash, decision: "approve", channel });
    if (!r.ok) throw new Error(r.message);
  };
  return { db, store, ledger, door, propose, approve };
}

describe("the same cost twice, on our own ledger", () => {
  it("what the reviewer is shown is kept with the entry, and two that were approved knowing of each other both post", async () => {
    const r = await ready();
    const a = await r.propose("First load");
    await r.approve(a);
    const b = await r.propose("Second load");
    expect((await r.store.proposals()).find((p) => p.id === b.id)?.possibleDuplicates).toMatchObject([{ where: "waiting", ref: a.id, amount: "125.50" }]);
    await r.approve(b);
    expect(await r.door.execute(AI, { proposalId: a.id })).toMatchObject({ ok: true, outcome: "COMMITTED" });
    expect(await r.door.execute(AI, { proposalId: b.id })).toMatchObject({ ok: true, outcome: "COMMITTED" });
  });

  it("one that came into the ledger after the approval stops the post", async () => {
    const r = await ready();
    const a = await r.propose("Ours");
    await r.approve(a);
    await r.ledger.postEntry(books, routineEntry({ memo: "Typed in by hand" }), "typed-by-hand");
    expect(await r.door.execute(AI, { proposalId: a.id })).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect(await r.ledger.findByKey(books, `post:${a.id}`)).toBeNull();
  });

  it("the window reaches into the month before, which the ledger keeps apart", async () => {
    const r = await ready();
    await r.db.asOwner("UPDATE ledger_periods SET status = 'open' WHERE month = '2026-10'");
    await r.ledger.postEntry(books, routineEntry({ memo: "End of October", month: "2026-10", date: "2026-10-30" }), "typed-by-hand");
    const p = await r.door.propose(AI, { entry: routineEntry({ date: "2026-11-02" }), idempotencyKey: "k" });
    expect(p.ok && p.value.possibleDuplicates).toMatchObject([{ where: "books", date: "2026-10-30" }]);
  });

  it("the window is the client's own setting", async () => {
    const r = await ready(0);
    await r.ledger.postEntry(books, routineEntry({ memo: "A day before", date: "2026-11-19" }), "typed-by-hand");
    expect((await r.propose("Ours")).possibleDuplicates).toBeUndefined();
  });
});
