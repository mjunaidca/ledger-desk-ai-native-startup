// Step 19, from the second independent review, against a real Postgres: an approval is for the books the entry was
// drafted for, and a month that could not start is found again. Made-up data only.
import { afterEach, describe, expect, it } from "vitest";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { chooseAdapter, exportFileFrom, nativeLedgerAdapter, spreadsheetExportAdapter } from "../../src/dsor/adapters";
import type { LedgerSql } from "../../src/dsor/adapters/native-postgres";
import { createDoor } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import type { AdapterName } from "../../src/dsor/types";
import { runSchedule } from "../../src/month/schedule";
import { postgresCaseFile } from "../../src/ssor/postgres-case-file";
import { AI, booksSeed, CLIENT_1, FIRM_A, FIRM_B, firmSeed, LINK_SECRET, MONTH, NOW, REVIEWER, routineEntry, RULES } from "../kit";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((d) => d.close()));
});
const books = { firmId: FIRM_A, clientId: CLIENT_1 };

describe("an approval for an export, and the client then moves to our own ledger", () => {
  it("nothing is posted in the ledger; the same item can be proposed again, and posts once when it is approved for the ledger", async () => {
    const db = await freshLedger([booksSeed(books)]);
    open.push(db);
    const store = postgresStore(db.records);
    const firm = firmSeed(FIRM_A);
    const using = (adapter: AdapterName) => ({ ...firm, clients: firm.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, adapter } : c)) });
    await store.seed(using("spreadsheet-export"));
    const ledger = nativeLedgerAdapter(db.sql as LedgerSql);
    const sheet = spreadsheetExportAdapter([exportFileFrom(booksSeed(books))]);
    const door = createDoor({ store, adapterFor: chooseAdapter({ "native-postgres": () => ledger, "spreadsheet-export": () => sheet }), rules: RULES, linkSecret: LINK_SECRET, now: () => NOW });
    const entry = routineEntry({ subject: "reclassify:2026-11:line-1" });
    const approvedAs = async (idempotencyKey: string) => {
      const p = await door.propose(AI, { entry, idempotencyKey });
      if (!p.ok) throw new Error(p.message);
      const r = await door.approveBatch(REVIEWER, { clientId: CLIENT_1, month: MONTH, payloadHashes: { [p.value.id]: p.value.payloadHash }, channel: { kind: "screen" } });
      if (!r.ok) throw new Error(r.message);
      return p.value;
    };
    const p = await approvedAs("k");
    await db.asOwner("UPDATE door_clients SET settings = settings || '{\"adapter\": \"native-postgres\"}'::jsonb WHERE firm_id = $1 AND client_id = $2", [FIRM_A, CLIENT_1]);
    expect((await store.client(FIRM_A, CLIENT_1))?.adapter).toBe("native-postgres");

    expect(await door.execute(AI, { proposalId: p.id })).toMatchObject({ ok: false, code: "STALE_STATE" });
    expect((await store.proposal(FIRM_A, p.id))?.state).toBe("INVALIDATED");
    expect(await ledger.findByKey(books, `post:${p.id}`)).toBeNull();
    const again = await approvedAs("again");
    expect(again.id).not.toBe(p.id);
    expect(await door.execute(AI, { proposalId: again.id })).toMatchObject({ ok: true, outcome: "COMMITTED" });
  });
});

describe("a month that was asked for and could not start", () => {
  it("the real schedule finds it by its state, however old it is, and leaves one that started alone", async () => {
    const db = await freshLedger();
    open.push(db);
    const store = postgresStore(db.records);
    await store.seed(firmSeed(FIRM_A));
    await store.seed(firmSeed(FIRM_B));
    const caseFile = postgresCaseFile(db.records);
    await caseFile.openMatter({ ...books, month: "2026-08" }, NOW.toISOString());
    for (const [month, state] of [["2026-09", "started"], ["2026-10", "finished"]] as const) {
      await caseFile.openMatter({ ...books, month }, NOW.toISOString());
      await caseFile.setState({ ...books, month }, state, NOW.toISOString());
    }
    await db.asOwner("DROP ROLE IF EXISTS ledger_worker_second");
    for (const statement of WORKER_ROLE_SQL) await db.asOwner(statement.replaceAll("ledger_worker", "ledger_worker_second").replace("$PASSWORD", "'test-only-not-a-real-password'"));
    const sent: unknown[] = [];
    const bindings = {
      RECORDS_DB: { connectionString: db.connectionStringFor("ledger_worker_second") },
      COORDINATOR: { idFromName: (name: string) => name, get: () => ({ readyList: async () => [], dueClients: async () => [] }) },
      MONTH_EVENTS: { sendBatch: async (m: Iterable<{ body: unknown }>) => void sent.push(...[...m].map((x) => x.body)), send: async () => undefined },
    };
    await runSchedule(bindings as unknown as Env, new Date("2027-01-05T12:00:00.000Z"));
    expect(sent).toEqual([{ kind: "month-due", firmId: FIRM_A, clientId: CLIENT_1, month: "2026-08" }]);
  });
});
