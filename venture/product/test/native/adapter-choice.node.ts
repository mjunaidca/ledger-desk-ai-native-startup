// Step 19, left over from step 18: a client kept on our own ledger is opened there because its
// settings say so, over the Worker's own connection. Real Postgres, made-up data only.
import { afterEach, describe, expect, it } from "vitest";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { chooseAdapter, fakeAdapter, nativeLedgerAdapter } from "../../src/dsor/adapters";
import { createDoor } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { AI, booksSeed, CLIENT_1, CLIENT_2, FIRM_A, FIRM_B, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER, RULES, routineEntry } from "../kit";
import { freshLedger } from "./harness.mjs";

const close: Array<() => Promise<unknown>> = [];
afterEach(async () => {
  for (const c of close.splice(0)) await c();
});

describe("the Worker's own connection and a client on our own ledger", () => {
  it("reads and posts in our ledger for that client, in the made-up books for the other, each by its settings", async () => {
    const db = await freshLedger([booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 })]);
    const seed = firmSeed(FIRM_A);
    await postgresStore(db.records).seed({ ...seed, clients: seed.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, adapter: "native-postgres" as const } : c)) });
    await db.asOwner("DROP ROLE IF EXISTS ledger_worker_adapter");
    for (const statement of WORKER_ROLE_SQL) await db.asOwner(statement.replaceAll("ledger_worker", "ledger_worker_adapter").replace("$PASSWORD", "'test-only-not-a-real-password'"));
    const sql = recordsOver(db.connectionStringFor("ledger_worker_adapter"));
    close.push(() => sql.close(), () => db.close());
    const fake = fakeAdapter([booksSeed({ firmId: FIRM_A, clientId: CLIENT_2 })]);
    const door = createDoor({ store: postgresStore(sql), adapterFor: chooseAdapter({ fake: () => fake, "native-postgres": () => nativeLedgerAdapter(sql.ledger) }), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });

    // The reviewer, because the AI is not assigned to the second client.
    const read = async (clientId: string) => {
      const r = await door.read(REVIEWER, { clientId, month: MONTH, what: "trial_balance" });
      return r.ok ? r.value.meta.adapter : r.code;
    };
    expect(await read(CLIENT_1)).toBe("native-postgres");
    expect(await read(CLIENT_2)).toBe("fake");

    const p = await door.propose(AI, { entry: routineEntry(), idempotencyKey: "k" });
    if (!p.ok) throw new Error(p.message);
    await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.value.id]: p.value.payloadHash }, channel: { kind: "screen" } });
    expect(await door.execute(AI, { proposalId: p.value.id, attemptId: "a" })).toMatchObject({ ok: true, outcome: "COMMITTED" });
    expect(await sql.ledger.tx({ firmId: FIRM_A, clientId: CLIENT_1 }, (q) => q("SELECT 1 FROM ledger_accounts LIMIT 1"))).toHaveLength(1);
    expect(await nativeLedgerAdapter(sql.ledger).findByKey({ firmId: FIRM_A, clientId: CLIENT_1 }, `post:${p.value.id}`)).not.toBeNull();
    expect(fake.posted()).toEqual([]);

    // Both walls stand on this connection: another client of the firm, and another firm, see nothing of it.
    for (const other of [{ firmId: FIRM_A, clientId: CLIENT_2 }, { firmId: FIRM_B, clientId: CLIENT_1 }]) expect(await sql.ledger.tx(other, (q) => q("SELECT 1 FROM ledger_accounts"))).toEqual([]);
    // And a transaction for the records leaves no client set behind it.
    expect(await sql.tx(FIRM_A, (q) => q("SELECT coalesce(current_setting('app.client_id', true), '') AS c"))).toEqual([{ c: "" }]);
    await expect(sql.ledger.tx({ firmId: FIRM_A, clientId: "x'; DROP TABLE matters; --" }, async () => [])).rejects.toThrow(/client ID/);
  });
});
