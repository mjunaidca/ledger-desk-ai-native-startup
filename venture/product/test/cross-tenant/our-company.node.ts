// Step 46: our own company is a firm like any other in the database. Signed in as the Worker, with our own firm set, no
// row of a customer can be read in any table. Every table is asked, so a new one is covered the day it is added.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { WORKER_ROLE_SQL } from "../../src/db/records-connection";
import { postgresCaseFile } from "../../src/ssor/postgres-case-file";
import { factsFrom } from "../../src/operations/ours";
import { answerFor, monthsFrom, OWN_STOPS, signals } from "../../src/operations/late-months";
import { monthJobId } from "../../src/usage/usage";
import { fillEveryTable } from "../native/fill-every-table";
import { freshLedger } from "../native/harness.mjs";

const read = (p: string) => readFileSync(decodeURIComponent(new URL(`../../${p}`, import.meta.url).pathname), "utf8");
const [US, ...CUSTOMERS] = ["xt-our-company", "xt-customer-a", "xt-customer-b"] as const;
const LOGIN = `t_oc_login_${process.pid}`;
type Row = Record<string, unknown>;
let d: Awaited<ReturnType<typeof freshLedger>>;
let tables: string[];
const q = (t: string, p?: unknown[]): Promise<Row[]> => d.ownerPool.query(t, p).then((r: { rows: Row[] }) => r.rows);

beforeAll(async () => {
  d = await freshLedger();
  await setUpDatabase(q, read, {}, { worker: `t_ocw_${process.pid}`, auth: `t_oca_${process.pid}` });
  await q(`DROP ROLE IF EXISTS ${LOGIN}`);
  for (const x of WORKER_ROLE_SQL) await q(x.replaceAll("ledger_worker", LOGIN).replace("$PASSWORD", "'test-only-not-a-real-password'"));
  expect(await fillEveryTable(q, [US, ...CUSTOMERS])).toEqual([]);
  tables = (await q("SELECT DISTINCT table_name AS t FROM information_schema.columns WHERE table_schema = 'public' AND column_name = 'firm_id' ORDER BY 1")).map((r) => String(r.t));
}, 120_000);
afterAll(async () => { await q(`DROP ROLE IF EXISTS ${LOGIN}`).catch(() => undefined); await d?.close(); });

/** The firms whose rows can be seen in a table, by the Worker's login or as the app, with a client set or none. */
async function seen(table: string, client: string | null): Promise<string[]> {
  const c = await d.ownerPool.connect();
  const firms = new Set<string>();
  try {
    for (const role of [`SESSION AUTHORIZATION "${LOGIN}"`, "ROLE ledger_app"]) {
      await c.query("BEGIN");
      try {
        await c.query(`SET LOCAL ${role}`);
        await c.query("SELECT set_config('app.firm_id', $1, true), set_config('app.client_id', $2, true)", [US, client ?? ""]);
        for (const r of (await c.query(`SELECT DISTINCT firm_id FROM public."${table}"`)).rows as Row[]) firms.add(String(r.firm_id));
      } catch (e) {
        if (!/permission denied/.test((e as Error).message)) throw e;
      } finally {
        await c.query("ROLLBACK");
      }
    }
  } finally {
    c.release();
  }
  return [...firms];
}

it("our own firm reaches its own rows and no customer's row in any table, also with a customer's client named", async () => {
  const reached: string[] = [];
  let own = 0;
  for (const t of tables) {
    const hasClient = (await q("SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1 AND column_name = 'client_id'", [t])).length > 0;
    const clients = hasClient ? (await q(`SELECT DISTINCT client_id FROM public."${t}"`)).map((r) => (r.client_id === null ? null : String(r.client_id))) : [null];
    for (const client of clients) for (const firm of await seen(t, client)) firm === US ? own++ : reached.push(`${t}: ${firm}`);
  }
  expect(tables.length).toBeGreaterThan(30);
  expect(own).toBeGreaterThan(10);
  expect(reached).toEqual([]);
});
it("the late month worker learns a job number, a state and one word about a customer's month, and nothing else", async () => {
  const db = await freshLedger();
  try {
    const caseFile = postgresCaseFile(db.records);
    const at = "2026-12-24T09:00:00.000Z";
    for (const firmId of ["xt-customer-a", "xt-customer-b"]) {
      const { matter } = await caseFile.openMatter({ firmId, clientId: "private-client", month: "2026-11" }, at);
      await caseFile.append(firmId, { matterId: matter.id, kind: "episode", source: "door", occurredAt: at, body: { said: "Dana paid $4,812.20" }, idempotencyKey: `k-${firmId}` });
    }
    const got = await signals(monthsFrom({ tx: db.records.tx, firmIds: async () => ["xt-customer-a", "xt-customer-b"] }, () => Date.now() + 3600_000));
    expect(got).toHaveLength(2);
    for (const s of got) expect(s).toEqual({ item: expect.stringMatching(/^month-[0-9a-f]{32}\/late\/\d+$/), state: "late", why: "other" });
    expect(JSON.stringify([got, got.map(answerFor)])).not.toMatch(/xt-|private|dana|4,812|2026-11/i);
  } finally {
    await db.close();
  }
});
it("a stopped month's case text never leaves the database: only which of our own sentences the reason begins with", async () => {
  const db = await freshLedger();
  try {
    const caseFile = postgresCaseFile(db.records);
    const at = new Date(Date.now() - 60_000).toISOString();
    const stop = async (firmId: string, reason: string) => {
      const key = { firmId, clientId: "private-client", month: "2026-11" };
      const { matter } = await caseFile.openMatter(key, at);
      await caseFile.append(firmId, { matterId: matter.id, kind: "episode", source: "person_message", occurredAt: at, body: { said: "Dana paid $4,812.20" }, idempotencyKey: `said-${firmId}` });
      await caseFile.append(firmId, { matterId: matter.id, kind: "episode", source: "worker", occurredAt: at, body: { action: "stopped", reason: "The month was not prepared. An older stop." }, idempotencyKey: `old-${firmId}` });
      await caseFile.append(firmId, { matterId: matter.id, kind: "episode", source: "worker", occurredAt: at, body: { action: "stopped", reason, note: "Private Fuel Co" }, idempotencyKey: `stop-${firmId}` });
      await caseFile.setState(key, "started", at);
      await caseFile.setState(key, "stopped", at);
    };
    await stop("xt-customer-a", `${OWN_STOPS.budget} Dana asked for $9,999.00 more.`);
    await stop("xt-customer-b", "Dana's bank said no to $9,999.00");
    // Everything the database hands to the worker's code, on the path that production uses.
    const handed: unknown[] = [];
    const tx = ((firmId: string, use: (q: (t: string, p?: unknown[]) => Promise<Row[]>) => Promise<unknown>) =>
      db.records.tx(firmId, (query: (t: string, p?: unknown[]) => Promise<Row[]>) => use(async (t, p) => { const rows = await query(t, p); handed.push(...rows); return rows; }))) as typeof db.records.tx;
    const got = await signals(monthsFrom({ tx, firmIds: async () => ["xt-customer-a", "xt-customer-b"] }, () => Date.now()));
    expect(got.map((s) => `${s.state}/${s.why}`)).toEqual(["stopped/budget", "stopped/other"]);
    // Exactly these four columns, whatever the tables hold: no client, month, Workflow, firm or word of anyone's.
    expect(handed).toHaveLength(2);
    for (const row of handed) expect(Object.keys(row as Row).sort()).toEqual(["job", "moved", "say", "state"]);
    expect(JSON.stringify(handed)).not.toMatch(/dana|4,812|9,999|fuel|bank said|private|xt-|2026-11/i);
    // The database works out the same job number that the runbook and our own code use.
    expect(got[0]!.item.split("/")[0]).toBe(await monthJobId({ firmId: "xt-customer-a", clientId: "private-client", month: "2026-11" }));
  } finally {
    await db.close();
  }
});
it("whether a firm is our own is read from its own records: the owner's mark and its clients, as the Worker's role", async () => {
  const db = await freshLedger();
  try {
    await setUpDatabase((t, p) => db.ownerPool.query(t, p).then((r: { rows: Row[] }) => r.rows), read, {}, { worker: `t_ocw2_${process.pid}`, auth: `t_oca2_${process.pid}` });
    const own = (t: string, p?: unknown[]) => db.ownerPool.query(t, p);
    await fillEveryTable((t, p) => own(t, p).then((r: { rows: Row[] }) => r.rows), ["xt-customer-a", "xt-us"]);
    await own(`UPDATE door_firms SET rehearsal = (firm_id = 'xt-us')`);
    expect(await factsFrom(db.records, "xt-nobody")).toBeNull();
    expect(await factsFrom(db.records, "xt-customer-a")).toMatchObject({ marked: false });
    const us = await factsFrom(db.records, "xt-us");
    expect(us).toMatchObject({ marked: true });
    expect(us!.clients).toBeGreaterThan(0);
    // The Worker's role can't set the mark, so nothing it runs can make a customer ours.
    await expect(db.records.tx("xt-customer-a", (q) => q("UPDATE door_firms SET rehearsal = true WHERE firm_id = $1", ["xt-customer-a"]))).rejects.toThrow(/permission denied/);
  } finally {
    await db.close();
  }
}, 120_000);
// Assumed by Claude: the support worker opens no database. The late month worker is handed four columns about a stuck month of any firm, and the third test holds them.
