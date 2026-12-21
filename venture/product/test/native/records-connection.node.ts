// The Worker's own connection to Postgres (src/db/records-connection.ts): the role it logs in as,
// and what each transaction is allowed. Local Postgres only: it logs in with no password, which a
// throwaway database allows and Neon does not. On Neon the same role is tried by the live run.
import { afterEach, describe, expect, it } from "vitest";
import { beginStatement, type Meter, recordsOver, WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { StoreUnavailable } from "../../src/dsor/store";
import { openDevWorld } from "../../src/worker/dev-world";
import { AI, booksSeed, CLIENT_1, FIRM_A, FIRM_B, firmSeed } from "../kit";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
const closers: Array<() => Promise<void>> = [];
afterEach(async () => {
  await Promise.all(closers.splice(0).map((c) => c()));
  await Promise.all(open.splice(0).map((d) => d.close()));
});

async function setUp() {
  const db = await freshLedger();
  open.push(db);
  await db.asOwner("DROP ROLE IF EXISTS ledger_worker");
  for (const statement of WORKER_ROLE_SQL) await db.asOwner(statement.replace("$PASSWORD", "'test-only-not-a-real-password'"));
  const owner = postgresStore(db.records);
  await owner.seed(firmSeed(FIRM_A));
  await owner.seed(firmSeed(FIRM_B));
  const meter: Meter = { transactions: 0, queries: 0, ms: 0 };
  const sql = recordsOver(db.connectionStringFor("ledger_worker"), meter);
  closers.push(() => sql.close());
  return { db, sql, meter, store: postgresStore(sql) };
}

describe.skipIf(!!process.env.LEDGER_TEST_DATABASE_URL)("the Worker's connection to Postgres", () => {
  it("logs in as a role that is not the owner, owns nothing and cannot pass row-level security", async () => {
    const { sql } = await setUp();
    const who = await sql.tx(FIRM_A, (q) => q("SELECT session_user::text AS login, current_user::text AS acting, (SELECT rolsuper OR rolbypassrls OR rolinherit OR rolcreaterole OR rolcreatedb FROM pg_roles WHERE rolname = session_user) AS powerful, (SELECT count(*)::int FROM pg_tables WHERE tableowner = session_user) AS owned"));
    expect(who).toEqual([{ login: "ledger_worker", acting: "ledger_app", powerful: false, owned: 0 }]);
  });

  it("each transaction acts as the app's role with one firm set, and sees only that firm", async () => {
    const { sql, store } = await setUp();
    await store.recordDecision({ at: "2026-12-05T09:00:00.000Z", operation: "test", callerId: AI.userId, firmId: FIRM_A, clientId: null, outcome: "ALLOW", ruleIds: [] });
    const [a, b] = await Promise.all([FIRM_A, FIRM_B].map((f) => sql.tx(f, (q) => q("SELECT current_setting('app.firm_id', true) AS firm, (SELECT count(*)::int FROM door_decisions) AS decisions, (SELECT count(*)::int FROM door_members) AS members"))));
    expect(a).toEqual([{ firm: FIRM_A, decisions: 1, members: expect.any(Number) }]);
    expect(b?.[0]?.firm).toBe(FIRM_B);
    expect(b?.[0]?.decisions).toBe(0);
  });

  it("the firm set for one transaction is gone in the next", async () => {
    const { sql } = await setUp();
    await sql.tx(FIRM_A, (q) => q("SELECT 1"));
    await expect(sql.tx("", (q) => q("SELECT 1"))).rejects.toThrow("firm");
    const after = await sql.tx(FIRM_B, (q) => q("SELECT current_setting('app.firm_id', true) AS firm, current_user::text AS acting"));
    expect(after).toEqual([{ firm: FIRM_B, acting: "ledger_app" }]);
  });

  it("a firm ID that is not plain letters, digits, dash or underscore is refused before any SQL runs", async () => {
    const { sql, meter } = await setUp();
    for (const bad of ["firm-a'; DROP TABLE door_decisions; --", "firm a", "firm-a\n", "x".repeat(200)]) {
      await expect(sql.tx(bad, (q) => q("SELECT 1"))).rejects.toThrow("firm");
    }
    expect(meter.transactions).toBe(0);
  });

  it("outside a transaction's role the login can read and change nothing, and it cannot become the owner", async () => {
    const { db, sql } = await setUp();
    const pg = (await import("pg")).default;
    const raw = new pg.Client({ connectionString: db.connectionStringFor("ledger_worker") });
    await raw.connect();
    const tryIt = (text: string) => raw.query(text).then(() => "allowed", (e: unknown) => String((e as Error).message));
    expect(await tryIt("SELECT * FROM door_decisions")).toContain("permission denied");
    expect(await tryIt("UPDATE door_members SET roles = ARRAY['reviewer']")).toContain("permission denied");
    expect(await tryIt("SET ROLE ledger_owner")).toContain("permission denied");
    expect(await tryIt("CREATE TABLE mine (x int)")).toContain("permission denied");
    await raw.end();
    await sql.tx(FIRM_A, (q) => q("SELECT 1"));
  });

  it("an error inside a transaction undoes all of it, and the next transaction works", async () => {
    const { sql, store } = await setUp();
    await expect(sql.tx(FIRM_A, async (q) => {
      await q("INSERT INTO door_decisions (decision_id, n, firm_id, body) VALUES ('dec_half', 900001, $1, '{}'::jsonb)", [FIRM_A]);
      await q("SELECT 1 / 0");
    })).rejects.toThrow("division by zero");
    expect(await sql.tx(FIRM_A, (q) => q("SELECT count(*)::int AS n FROM door_decisions"))).toEqual([{ n: 0 }]);
    expect((await store.member(FIRM_A, AI.userId))?.kind).toBe("ai");
  });

  it("many calls at the same moment share one connection without mixing their firms", async () => {
    const { sql, meter } = await setUp();
    const firms = Array.from({ length: 12 }, (_, i) => (i % 2 ? FIRM_A : FIRM_B));
    const seen = await Promise.all(firms.map((f) => sql.tx(f, async (q) => { await q("SELECT pg_sleep(0.01)"); return (await q("SELECT current_setting('app.firm_id', true) AS firm"))[0]?.firm; })));
    expect(seen).toEqual(firms);
    expect(meter.transactions).toBe(12);
    expect(meter.connections).toBe(1);
  });

  it("with a connection, the conversation keeps none of the door's records in its own storage: they go to Postgres", async () => {
    const { db, sql } = await setUp();
    const saved: string[] = [];
    const world = { firm: firmSeed(FIRM_A), books: booksSeed({ firmId: FIRM_A, clientId: CLIENT_1 }), documents: [], linkSecret: "x", conversationCaller: AI, signedInReviewer: AI, prepared: [] };
    const state = openDevWorld(world, { load: () => undefined, save: (k) => void saved.push(k), afterPost: async () => {} }, sql);
    expect(state.recordsInDatabase).toBe(true);
    await state.store.recordDecision({ at: "2026-12-05T09:00:00.000Z", operation: "test", callerId: AI.userId, firmId: FIRM_A, clientId: null, outcome: "DENY", ruleIds: [] });
    expect(saved).not.toContain("store");
    expect(await db.records.owner("SELECT count(*)::int AS n FROM door_decisions WHERE firm_id = $1", [FIRM_A])).toEqual([{ n: 1 }]);
    // The Worker's connection cannot load a firm's set-up: only the owner can.
    await expect(state.store.seed(firmSeed(FIRM_A))).rejects.toThrow("owner");
  });

  it("when the database cannot be reached, the store says so in the door's own words", async () => {
    const down = recordsOver("postgresql://ledger_worker@127.0.0.1:1/nothing-here");
    await expect(postgresStore(down).member(FIRM_A, AI.userId)).rejects.toBeInstanceOf(StoreUnavailable);
    await down.close();
  });
});

// Step 28, debt audit A7: the IDs are pasted into the SQL text, so the check belongs where they are pasted, not only
// in the callers. A new path into a transaction that forgot the check would otherwise let a quote set another firm.
describe("the first statement of a transaction (step 28, A7)", () => {
  it("refuses a firm or client ID that is not plain, whoever calls it", () => {
    const attack = "x', true), set_config('app.firm_id', 'other-firm";
    expect(() => beginStatement(attack)).toThrow(/not plain/);
    expect(() => beginStatement("firm-a", attack)).toThrow(/not plain/);
  });
  it("builds the statement for plain IDs, and for no firm", () => {
    expect(beginStatement("firm-a", "client-1")).toContain("set_config('app.firm_id', 'firm-a', true)");
    expect(beginStatement(null)).toContain("set_config('app.firm_id', '', true)");
  });
});
