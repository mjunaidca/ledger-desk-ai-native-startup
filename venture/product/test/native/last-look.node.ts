// Step 23's last look, for our own ledger (Codex, 26 December 2026): a post can wait for its turn while another one of the
// client's is written, and its approver can lose the role or the client meanwhile. The look is inside the step that writes,
// on the one connection a request has, as production is wired. Made-up data only.
import { afterEach, describe, expect, it } from "vitest";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { nativeLedgerAdapter } from "../../src/dsor/adapters";
import type { LedgerSql } from "../../src/dsor/adapters/native-postgres";
import { createDoor } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { AI, booksSeed, CLIENT_1, FIRM_A, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER, routineEntry, RULES } from "../kit";
import { freshLedger } from "./harness.mjs";

const books = { firmId: FIRM_A, clientId: CLIENT_1 };
const closing: Array<() => Promise<unknown>> = [];
afterEach(async () => { for (const c of closing.splice(0)) await c(); });

/** One approved entry, and another post of the same client that is written but not ended, so ours has to wait. */
async function waiting() {
  const db = await freshLedger([booksSeed(books)]);
  const login = `ledger_last_look_${process.pid}`;
  await db.asOwner(`DROP ROLE IF EXISTS ${login}`);
  for (const x of WORKER_ROLE_SQL) await db.asOwner(x.replaceAll("ledger_worker", login).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  const records = recordsOver(db.connectionStringFor(login));
  closing.push(async () => { await records.close(); await db.asOwner(`DROP ROLE IF EXISTS ${login}`); await db.close(); });
  const owner = postgresStore(db.records);
  await owner.seed(firmSeed(FIRM_A));
  const store = postgresStore(records);
  const ledger = nativeLedgerAdapter(records.ledger);
  const door = createDoor({ store, adapterFor: () => ledger, rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
  const p = await door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
  if (!p.ok) throw new Error(p.message);
  await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.value.id]: p.value.payloadHash }, channel: { kind: "screen" } });
  let written = () => {};
  const isWritten = new Promise<void>((done) => (written = done));
  let end = () => {};
  const mayEnd = new Promise<void>((done) => (end = done));
  const slow: LedgerSql = { tx: (b, fn) => (db.sql as LedgerSql).tx(b, async (q) => { const r = await fn(q); written(); await mayEnd; return r; }) };
  const other = nativeLedgerAdapter(slow).postEntry(books, routineEntry({ vendor: "Sample Fuel Stop", memo: "Another cost" }), "another");
  await isWritten;
  return {
    db, owner, id: p.value.id,
    /** Posts ours, changes the firm while it waits, then lets it go on. */
    async post(meanwhile: string) {
      const ours = door.execute(AI, { proposalId: p.value.id });
      // It waits for the lock: the door's own look, before the wait, is over.
      for (;;) {
        const [n] = await db.asOwner("SELECT count(*)::int AS n FROM pg_locks WHERE locktype = 'advisory' AND NOT granted");
        if (Number(n?.n) > 0) break;
        await new Promise((done) => setTimeout(done, 20));
      }
      if (meanwhile) await db.asOwner(meanwhile);
      end();
      await other;
      return ours;
    },
    state: async () => (await owner.proposal(FIRM_A, p.value.id))?.state,
    posted: () => nativeLedgerAdapter(db.sql as LedgerSql).findByKey(books, `post:${p.value.id}`),
  };
}

describe("our own ledger looks at the approval again after its wait, just before it writes", () => {
  it.each([
    ["is only a preparer now", `UPDATE door_members SET roles = '{preparer}' WHERE user_id = '${REVIEWER.userId}'`],
    ["is taken off the client", `DELETE FROM door_assignments WHERE user_id = '${REVIEWER.userId}' AND client_id = '${CLIENT_1}'`],
  ])("the approver %s: nothing is posted", async (_what, change) => {
    const w = await waiting();
    expect(await w.post(change)).toMatchObject({ ok: false, code: "APPROVAL_INVALIDATED" });
    expect(await w.state()).toBe("INVALIDATED");
    expect(await w.posted()).toBeNull();
  });
  it("nothing changed: it is posted, on the same one connection", async () => {
    const w = await waiting();
    expect(await w.post("")).toMatchObject({ ok: true, outcome: "COMMITTED" });
    expect(await w.posted()).not.toBeNull();
  });
  it("records that can't be read at that moment: nothing is posted, and the entry stays approved", async () => {
    const w = await waiting();
    expect(await w.post("ALTER TABLE door_assignments RENAME TO door_assignments_away")).toMatchObject({ ok: false, code: "CONNECTOR_UNAVAILABLE" });
    await w.db.asOwner("ALTER TABLE door_assignments_away RENAME TO door_assignments");
    expect(await w.state()).toBe("APPROVED");
    expect(await w.posted()).toBeNull();
  });
});

// Assumed by Claude:
// - A role changed after this look and before the transaction ends, a few milliseconds later, counts as changed after the post.
