// Step 19: marking an announcement as sent, against a real Postgres. The Worker's role is never given
// UPDATE: one function sets the time, once, inside the caller's own firm. Made-up data only.
import { afterEach, describe, expect, it } from "vitest";
import { WORKER_ROLE_SQL } from "../../src/db/records-connection";
import type { MonthKey } from "../../src/month/contract";
import { runSchedule } from "../../src/month/schedule";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { postgresCaseFile } from "../../src/ssor/postgres-case-file";
import { CLIENT_1, FIRM_A, FIRM_B, firmSeed, MONTH, NOW } from "../kit";
import { freshLedger } from "./harness.mjs";

// Roles belong to the whole test server, and the test files run side by side: this file has a login of its own.
type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((d) => d.close()));
});
const KEY: MonthKey = { firmId: FIRM_A, clientId: CLIENT_1, month: MONTH };
const AT = NOW.toISOString();

async function started() {
  const db = await freshLedger();
  open.push(db);
  const caseFile = postgresCaseFile(db.records);
  const { matter } = await caseFile.openMatter(KEY, AT);
  const before = await caseFile.waitingToSend(FIRM_A);
  await caseFile.setState(KEY, "started", AT, "starting");
  const [row] = await caseFile.waitingToSend(FIRM_A);
  if (!row) throw new Error("nothing waits");
  return { db, caseFile, matter, before, row };
}

describe("what waits, in Postgres", () => {
  it("a month that was opened but not started is held back; once started it waits with its client and month", async () => {
    const { before, row, matter } = await started();
    expect(before).toEqual([]);
    expect(row).toEqual({ id: row.id, topic: "month.started", matterId: matter.id, clientId: CLIENT_1, month: MONTH });
  });

  it("is marked once, by the database's own clock, and then no longer waits; two at once mark it once", async () => {
    const { db, caseFile, row } = await started();
    const marks = await Promise.all([caseFile.markSent(FIRM_A, row.id), caseFile.markSent(FIRM_A, row.id)]);
    expect(marks.sort()).toEqual([false, true]);
    expect(await caseFile.waitingToSend(FIRM_A)).toEqual([]);
    expect((await caseFile.outbox(FIRM_A))[0]?.sentAt).not.toBeNull();
    const [near] = await db.records.owner("SELECT abs(extract(epoch FROM now() - sent_at)) < 60 AS yes FROM outbox");
    expect(near?.yes).toBe(true);
  });

  it("another firm neither sees the row nor can mark it", async () => {
    const { caseFile, row } = await started();
    expect(await caseFile.waitingToSend(FIRM_B)).toEqual([]);
    expect(await caseFile.markSent(FIRM_B, row.id)).toBe(false);
    expect(await caseFile.waitingToSend(FIRM_A)).toHaveLength(1);
  });

  it("with no firm set, the function marks nothing", async () => {
    const { db, caseFile, row } = await started();
    expect((await db.asAppOfFirm("SELECT outbox_mark_sent($1) AS done", [row.id])).rows).toEqual([{ done: false }]);
    expect(await caseFile.waitingToSend(FIRM_A)).toHaveLength(1);
  });
});

describe("what nobody can do to the outbox", () => {
  it("the app's role has no UPDATE or DELETE on it, only the function", async () => {
    const { db } = await started();
    for (const text of ["UPDATE outbox SET sent_at = now()", "UPDATE outbox SET topic = 'month.finished'", "DELETE FROM outbox"]) {
      expect([text, (await db.asAppOfFirm(text, [], FIRM_A)).error]).toEqual([text, expect.stringContaining("permission denied")]);
    }
  });

  it("even the owner cannot unsend a row, change what it says or delete it", async () => {
    const { db, caseFile, row } = await started();
    const tries = async (text: string) => db.records.owner(text).then(() => "changed", (e) => String((e as Error).message));
    expect(await tries("UPDATE outbox SET topic = 'month.finished'")).toContain("IMMUTABLE");
    expect(await tries("UPDATE outbox SET topic = 'month.finished', sent_at = now()")).toContain("IMMUTABLE");
    await caseFile.markSent(FIRM_A, row.id);
    for (const text of ["UPDATE outbox SET sent_at = NULL", "UPDATE outbox SET sent_at = now() + interval '1 day'", "DELETE FROM outbox", "TRUNCATE outbox"]) {
      expect([text, await tries(text)]).toEqual([text, expect.stringContaining("IMMUTABLE")]);
    }
  });

  it("the role behind the function can set that one column and nothing else, cannot log in, and the app cannot become it", async () => {
    const { db } = await started();
    const [role] = await db.records.owner("SELECT rolcanlogin, rolsuper, rolbypassrls, rolcreaterole FROM pg_roles WHERE rolname = 'outbox_marker'");
    expect(role).toEqual({ rolcanlogin: false, rolsuper: false, rolbypassrls: false, rolcreaterole: false });
    const [can] = await db.records.owner(
      `SELECT has_column_privilege('outbox_marker', 'outbox', 'sent_at', 'UPDATE') AS mark, has_column_privilege('outbox_marker', 'outbox', 'topic', 'UPDATE') AS topic,
              has_table_privilege('outbox_marker', 'outbox', 'DELETE') AS remove, has_table_privilege('outbox_marker', 'case_records', 'SELECT') AS records,
              has_schema_privilege('outbox_marker', 'public', 'CREATE') AS make, pg_has_role('ledger_app', 'outbox_marker', 'MEMBER') AS app,
              has_function_privilege('public', 'outbox_mark_sent(text)', 'EXECUTE') AS anyone`,
    );
    expect(can).toEqual({ mark: true, topic: false, remove: false, records: false, make: false, app: false, anyone: false });
    const [fn] = await db.records.owner("SELECT pg_get_userbyid(proowner) AS owner, prosecdef, proconfig::text AS config FROM pg_proc WHERE proname = 'outbox_mark_sent'");
    expect(fn).toEqual({ owner: "outbox_marker", prosecdef: true, config: expect.stringContaining("search_path") });
  });
});

describe("the scheduled run picks up what was left unsent", () => {
  it("nudges the firm that has a row waiting, and not the other", async () => {
    const { db } = await started();
    const store = postgresStore(db.records);
    await store.seed(firmSeed(FIRM_A));
    await store.seed(firmSeed(FIRM_B));
    await db.records.owner("DROP ROLE IF EXISTS ledger_worker_outbox");
    for (const statement of WORKER_ROLE_SQL) await db.records.owner(statement.replaceAll("ledger_worker", "ledger_worker_outbox").replace("$PASSWORD", "'test-only-not-a-real-password'"));
    const sent: unknown[] = [];
    const bindings = {
      RECORDS_DB: { connectionString: db.connectionStringFor("ledger_worker_outbox") },
      COORDINATOR: { idFromName: (name: string) => name, get: () => ({ readyList: async () => [], dueClients: async () => { throw new Error("the schedule's other half is down"); } }) },
      MONTH_EVENTS: { sendBatch: async () => undefined, send: async (m: unknown) => void sent.push(m) },
    };
    // The months that are due cannot be read. The announcements go all the same, and the run is reported as failed.
    await expect(runSchedule(bindings as unknown as Env, NOW)).rejects.toThrow(/2 of 2 firms/);
    expect(sent).toEqual([{ kind: "outbox-waiting", firmId: FIRM_A }]);
  });
});
