// Step 19, from the third independent review, against a real Postgres: the look for the same cost and the write are
// one locked step in our own ledger, so two people entering one cost at one moment cannot both pass it. Made-up data only.
import { afterEach, describe, expect, it } from "vitest";
import { nativeLedgerAdapter } from "../../src/dsor/adapters";
import type { LedgerSql } from "../../src/dsor/adapters/native-postgres";
import { createDoor } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER, routineEntry, RULES } from "../kit";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((d) => d.close()));
});
const books = { firmId: FIRM_A, clientId: CLIENT_1 };
const soon = (ms: number) => new Promise((done) => setTimeout(done, ms));
const unless = { windowDays: 5, known: [] as string[] };

async function ready() {
  const db = await freshLedger([booksSeed(books), booksSeed({ firmId: FIRM_A, clientId: CLIENT_2 })]);
  open.push(db);
  const sql = db.sql as LedgerSql;
  return { db, sql, ledger: nativeLedgerAdapter(sql) };
}
/** A post that has written everything and has not ended: nobody else can see it yet. */
function heldOpen(sql: LedgerSql) {
  let written = () => {};
  const isWritten = new Promise<void>((done) => (written = done));
  let commit = () => {};
  const mayCommit = new Promise<void>((done) => (commit = done));
  const slow: LedgerSql = { tx: (b, fn) => sql.tx(b, async (q) => { const r = await fn(q); written(); await mayCommit; return r; }) };
  return { ledger: nativeLedgerAdapter(slow), isWritten, commit: () => commit() };
}

describe("our own ledger: the same cost at the same moment", () => {
  it("the whole door: a bookkeeper's entry is being written while ours goes out, and ours is held back", async () => {
    const { db, sql, ledger } = await ready();
    const store = postgresStore(db.records);
    await store.seed(firmSeed(FIRM_A));
    const door = createDoor({ store, adapterFor: () => ledger, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
    const p = await door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    if (!p.ok) throw new Error(p.message);
    await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.value.id]: p.value.payloadHash }, channel: { kind: "screen" } });

    const hand = heldOpen(sql);
    const typed = hand.ledger.postEntry(books, routineEntry({ memo: "Typed in by the bookkeeper" }), "typed-by-hand");
    await hand.isWritten;
    const ours = door.execute(AI, { proposalId: p.value.id });
    await soon(300);
    hand.commit();
    await typed;
    expect(await ours).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect((await store.proposal(FIRM_A, p.value.id))?.state).toBe("INVALIDATED");
    expect(await ledger.findByKey(books, `post:${p.value.id}`)).toBeNull();
  });

  it("ten posts of one cost under ten keys at once: one is written", async () => {
    const { ledger } = await ready();
    const all = await Promise.allSettled(Array.from({ length: 10 }, (_, i) => ledger.postEntry(books, routineEntry(), `key-${i}`, unless)));
    expect(all.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    for (const r of all) if (r.status === "rejected") expect((r.reason as { code?: string }).code).toBe("SAME_COST");
    const lines = (await ledger.ledgerLines(books, MONTH)).data.filter((l) => l.memo === "Parts and materials" && l.vendor === "Sample Supply Co" && l.amount === "125.50");
    expect(lines).toHaveLength(1);
  });

  it("the same key again gives back the first entry, also when it is told to look", async () => {
    const { ledger } = await ready();
    const first = await ledger.postEntry(books, routineEntry(), "one", unless);
    expect((await ledger.postEntry(books, routineEntry(), "one", unless)).entryId).toBe(first.entryId);
  });

  it("an entry the reviewer knows of does not stop it, and the month before is looked at too", async () => {
    const { db, ledger } = await ready();
    await db.asOwner("UPDATE ledger_periods SET status = 'open' WHERE month = '2026-10'");
    const old = await ledger.postEntry(books, routineEntry({ month: "2026-10", date: "2026-10-30" }), "old");
    const ours = routineEntry({ date: "2026-11-02" });
    await expect(ledger.postEntry(books, ours, "new", unless)).rejects.toMatchObject({ code: "SAME_COST" });
    await expect(ledger.postEntry(books, ours, "new", { windowDays: 5, known: [old.entryId] })).resolves.toMatchObject({ idempotencyKey: "new" });
  });

  it("a read that settles a post still finds it while it waits for its turn", async () => {
    const { sql, ledger } = await ready();
    const hand = heldOpen(sql);
    const typed = hand.ledger.postEntry(books, routineEntry({ vendor: "Sample Fuel Stop" }), "typed-by-hand");
    await hand.isWritten;
    const ours = ledger.postEntry(books, routineEntry(), "post:ours", unless);
    await soon(150);
    const look = ledger.findByKey(books, "post:ours");
    await soon(150);
    hand.commit();
    await typed;
    expect((await look)?.entryId).toBe((await ours).entryId);
  });

  it("another client of the firm does not wait", async () => {
    const { sql, ledger } = await ready();
    const hand = heldOpen(sql);
    const typed = hand.ledger.postEntry(books, routineEntry(), "typed-by-hand");
    await hand.isWritten;
    const other = await ledger.postEntry({ firmId: FIRM_A, clientId: CLIENT_2 }, routineEntry({ clientId: CLIENT_2 }), "other", unless);
    expect(other.clientId).toBe(CLIENT_2);
    hand.commit();
    await typed;
  });
});
