// Step 19: the one look across firms the schedule is allowed, against a real Postgres. Made-up data only.
import { afterEach, describe, expect, it } from "vitest";
import { recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { runSchedule } from "../../src/month/schedule";
import { CLIENT_1, FIRM_A, FIRM_B, firmSeed } from "../kit";
import { freshLedger } from "./harness.mjs";

// Roles belong to the whole test server, and the test files run side by side: this file has a login of its own.
type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  await Promise.all(open.splice(0).map((db) => db.close()));
});
async function twoFirms() {
  const db = await freshLedger();
  open.push(db);
  const store = postgresStore(db.records);
  const a = firmSeed(FIRM_A);
  await store.seed({ ...a, clients: a.clients.map((c) => (c.clientId === CLIENT_1 ? { ...c, closeDay: 5 } : c)) });
  await store.seed(firmSeed(FIRM_B));
  return { db, store };
}

describe("the schedule's one look across firms", () => {
  it("the app's role gets every firm's ID from one function, with no firm set", async () => {
    const { db } = await twoFirms();
    const r = await db.asAppOfFirm("SELECT * FROM firms_for_schedule() AS id");
    expect(r.rows?.map((x) => x.id)).toEqual([FIRM_A, FIRM_B].sort());
  });

  it("and nothing more: without a firm set it still sees no firm, client or person directly", async () => {
    const { db } = await twoFirms();
    for (const t of ["door_firms", "door_clients", "door_members", "door_assignments"]) expect((await db.asAppOfFirm(`SELECT * FROM ${t}`)).rows, t).toEqual([]);
  });

  it("the role behind the function can read the ID column of one table and nothing else, and cannot log in or pass the wall", async () => {
    const { db } = await twoFirms();
    const [role] = await db.asOwner("SELECT rolcanlogin, rolsuper, rolbypassrls, rolcreaterole FROM pg_roles WHERE rolname = 'firm_lister'");
    expect(role).toEqual({ rolcanlogin: false, rolsuper: false, rolbypassrls: false, rolcreaterole: false });
    const can = async (column: string, table = "door_firms") => (await db.asOwner("SELECT has_column_privilege('firm_lister', $1, $2, 'SELECT') AS yes", [table, column]))[0]?.yes;
    expect(await can("firm_id")).toBe(true);
    expect(await can("exception_limit")).toBe(false);
    expect(await can("settings", "door_clients")).toBe(false);
    const [make] = await db.asOwner("SELECT has_schema_privilege('firm_lister', 'public', 'CREATE') AS yes");
    expect(make?.yes).toBe(false);
    const [fn] = await db.asOwner("SELECT pg_get_userbyid(proowner) AS owner, prosecdef, proconfig::text AS config FROM pg_proc WHERE proname = 'firms_for_schedule'");
    expect(fn?.owner).toBe("firm_lister");
    expect(fn?.prosecdef).toBe(true);
    expect(fn?.config).toContain("search_path");
  });

  it("the app's role cannot become that role, and no one else may call the function", async () => {
    const { db } = await twoFirms();
    const [r] = await db.asOwner("SELECT pg_has_role('ledger_app', 'firm_lister', 'MEMBER') AS member, has_function_privilege('public', 'firms_for_schedule()', 'EXECUTE') AS anyone");
    expect(r).toEqual({ member: false, anyone: false });
  });

  it("the Worker's own connection reads the list, and goes on as one firm at a time", async () => {
    const { db } = await twoFirms();
    await db.asOwner("DROP ROLE IF EXISTS ledger_worker_schedule");
    for (const statement of WORKER_ROLE_SQL) await db.asOwner(statement.replaceAll("ledger_worker", "ledger_worker_schedule").replace("$PASSWORD", "'test-only-not-a-real-password'"));
    const sql = recordsOver(db.connectionStringFor("ledger_worker_schedule"));
    try {
      expect(await sql.firmIds()).toEqual([FIRM_A, FIRM_B].sort());
      expect(await sql.tx(FIRM_A, (q) => q("SELECT firm_id FROM door_firms"))).toEqual([{ firm_id: FIRM_A }]);
    } finally {
      await sql.close();
    }
  });
});

describe("the whole run, over a real database", () => {
  it("asks each listed firm by its own coordinator and queues what each says is due", async () => {
    const { db } = await twoFirms();
    await db.asOwner("DROP ROLE IF EXISTS ledger_worker_schedule");
    for (const statement of WORKER_ROLE_SQL) await db.asOwner(statement.replaceAll("ledger_worker", "ledger_worker_schedule").replace("$PASSWORD", "'test-only-not-a-real-password'"));
    const asked: Array<[string, number]> = [];
    const sent: unknown[] = [];
    const at = new Date("2026-12-05T12:00:00.000Z");
    const bindings = {
      RECORDS_DB: { connectionString: db.connectionStringFor("ledger_worker_schedule") },
      COORDINATOR: { idFromName: (name: string) => name, get: (name: string) => ({ readyList: async () => [], dueClients: async (ms: number) => { asked.push([name, ms]); return name === `firm:${FIRM_A}` ? [CLIENT_1] : []; } }) },
      MONTH_EVENTS: { sendBatch: async (m: Iterable<{ body: unknown }>) => void sent.push(...m) },
    };
    await runSchedule(bindings as unknown as Env, at);
    expect(asked).toEqual([FIRM_A, FIRM_B].sort().map((f) => [`firm:${f}`, at.getTime()]));
    expect(sent).toEqual([{ body: { kind: "month-due", firmId: FIRM_A, clientId: CLIENT_1, month: "2026-11" } }]);
  });
});

describe("a client's day", () => {
  it("is read for one firm only, and a client with none is left out", async () => {
    const { store } = await twoFirms();
    expect(await store.closeDays(FIRM_A)).toEqual([{ clientId: CLIENT_1, closeDay: 5 }]);
    expect(await store.closeDays(FIRM_B)).toEqual([]);
  });

  it("the database refuses a day that some months do not have, and one that is not a whole number", async () => {
    const { db } = await twoFirms();
    for (const day of ["0", "29", "5.5", '"5"', "null"]) {
      const write = db.asOwner("UPDATE door_clients SET settings = jsonb_set(settings, '{closeDay}', $1::jsonb) WHERE firm_id = $2 AND client_id = $3", [day, FIRM_A, CLIENT_1]);
      await expect(write, day).rejects.toThrow(/close_day/);
    }
  });

  it("the app's role cannot change it", async () => {
    const { db } = await twoFirms();
    expect((await db.asAppOfFirm("UPDATE door_clients SET settings = settings || '{\"closeDay\": 9}'", [], FIRM_A)).ok).toBe(false);
  });
});
