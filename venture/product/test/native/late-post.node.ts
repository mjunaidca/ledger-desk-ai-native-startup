// Step 19, from the independent review, against a real Postgres: a read that settles an unknown post
// must not miss one that is being written, and a month's early end is announced in its own transaction.
import { afterEach, describe, expect, it } from "vitest";
import { nativeLedgerAdapter } from "../../src/dsor/adapters";
import type { LedgerSql } from "../../src/dsor/adapters/native-postgres";
import { postgresCaseFile } from "../../src/ssor/postgres-case-file";
import { booksSeed, CLIENT_1, FIRM_A, MONTH, NOW, routineEntry } from "../kit";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((d) => d.close()));
});
const books = { firmId: FIRM_A, clientId: CLIENT_1 };
const key = { ...books, month: MONTH };
const soon = (ms: number) => new Promise((done) => setTimeout(done, ms));

describe("our own ledger: a post under way and the read that looks for it", () => {
  it("the read waits for the post to end and finds it", async () => {
    const db = await freshLedger([booksSeed(books)]);
    open.push(db);
    const sql = db.sql as LedgerSql;
    let written = () => {};
    const isWritten = new Promise<void>((done) => (written = done));
    let commit = () => {};
    const mayCommit = new Promise<void>((done) => (commit = done));
    // Everything is written and the transaction is not over yet: the moment a read can miss it.
    const slow: LedgerSql = { tx: (b, fn) => sql.tx(b, async (q) => { const r = await fn(q); written(); await mayCommit; return r; }) };
    const post = nativeLedgerAdapter(slow).postEntry(books, routineEntry(), "post:p1");
    await isWritten;
    let answered = false;
    const look = nativeLedgerAdapter(sql).findByKey(books, "post:p1").then((r) => ((answered = true), r));
    await soon(150);
    const early = answered;
    commit();
    expect((await look)?.entryId).toBe((await post).entryId);
    expect(early).toBe(false);
  });

  it("the read of another key does not wait", async () => {
    const db = await freshLedger([booksSeed(books)]);
    open.push(db);
    const sql = db.sql as LedgerSql;
    let commit = () => {};
    const mayCommit = new Promise<void>((done) => (commit = done));
    let written = () => {};
    const isWritten = new Promise<void>((done) => (written = done));
    const slow: LedgerSql = { tx: (b, fn) => sql.tx(b, async (q) => { const r = await fn(q); written(); await mayCommit; return r; }) };
    const post = nativeLedgerAdapter(slow).postEntry(books, routineEntry(), "post:p1");
    await isWritten;
    expect(await nativeLedgerAdapter(sql).findByKey(books, "post:p2")).toBeNull();
    commit();
    await post;
  });
});

describe("the end of a month that did not finish", () => {
  async function started() {
    const db = await freshLedger();
    open.push(db);
    const c = postgresCaseFile(db.records);
    await c.openMatter(key, NOW.toISOString());
    await c.setState(key, "started", NOW.toISOString());
    const topics = async () => (await c.outbox(FIRM_A)).map((o) => o.topic);
    return { db, c, topics };
  }
  it.each(["expired", "rejected", "stopped", "outcome_unknown"] as const)("'%s' is announced with the move itself, once", async (state) => {
    const { c, topics } = await started();
    await Promise.all([c.setState(key, state, NOW.toISOString()), c.setState(key, state, NOW.toISOString())]);
    expect(await topics()).toEqual(["month.started", `month.${state}`]);
  });
  it("a month that stops, goes on and stops again is announced twice", async () => {
    const { c, topics } = await started();
    for (const s of ["stopped", "started", "stopped"] as const) await c.setState(key, s, NOW.toISOString());
    expect(await topics()).toEqual(["month.started", "month.stopped", "month.stopped"]);
  });
  it("if the announcement cannot be written, the month has not ended either", async () => {
    const { db, c } = await started();
    await db.asOwner("ALTER TABLE outbox ADD CONSTRAINT broken CHECK (topic <> 'month.expired') NOT VALID");
    await expect(c.setState(key, "expired", NOW.toISOString())).rejects.toThrow(/broken/);
    expect((await c.matter(key))?.state).toBe("started");
  });
  it("a month that was never opened can be put on record", async () => {
    const { c } = await started();
    expect(await c.recordMismatch(FIRM_A, { clientId: CLIENT_1, month: "2026-10", what: "never_opened", detail: "", key: "n1" })).toBe(true);
  });
});
