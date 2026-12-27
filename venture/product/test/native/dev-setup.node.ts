// Step 20, stage 8 (his picks A and B, 14 December 2026 03:25 UTC): setting up the Neon dev branch for
// sign-in, channels and the two logins Hyperdrive will use. The same code runs here on a throwaway
// database first. Written before src/db/dev-setup.ts. Passwords here are made up for the test only.
import { readFileSync } from "node:fs";
import pg from "pg";
import { afterEach, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  for (const d of open.splice(0)) await d.close();
});
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");
const PW = { worker: "test-only-worker-pw-1", auth: "test-only-auth-pw-2" };

let n = 0;
/** Logins belong to the whole Postgres cluster, which other test files share at the same moment, so each test has its own. */
let NAMES = { worker: "", auth: "" };
async function db() {
  const d = await freshLedger();
  open.push(d);
  const tag = `${process.pid}_${++n}_${Date.now() % 100000}`;
  NAMES = { worker: `t_worker_${tag}`, auth: `t_auth_${tag}` };
  return d;
}
// On a Neon branch (LEDGER_TEST_DATABASE_URL) no login is made: a login with a test password must not outlive the run there.
const setUp = (d: Db, read: (p: string) => string, pw: { worker?: string; auth?: string }) => setUpDatabase(q(d), read, d.local ? pw : {}, NAMES);
const made = (d: Db, name: string) => (d.local ? `login ${name}: added` : `login ${name}: not made (no password given)`);
const q = (d: Db) => (text: string, params?: unknown[]) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
async function as(d: Db, user: string, password: string, text: string) {
  const c = new pg.Client({ connectionString: d.connectionStringFor(user), password });
  await c.connect();
  try {
    return await c.query(text).then((r: { rows: unknown[] }) => ({ ok: true as const, rows: r.rows }), (e: Error) => ({ ok: false as const, error: e.message }));
  } finally {
    await c.end();
  }
}

describe("setting up a database for step 20", () => {
  it("adds only what is missing, each part in one transaction, and says what it did", async () => {
    const d = await db();
    const report = await setUp(d, read, PW);
    // The throwaway database already has the ledger, the door's records and the case file (step 19).
    expect(report).toEqual([
      "our own ledger: already there",
      "the door's records: already there",
      "the worker's questions: already there",
      "the case file: already there",
      "sign-in's tables (Better Auth): added",
      "the walls between sign-in and the records: added",
      "the AI apps' sign-in tables (Better Auth): added",
      "the wall around the AI apps' sign-in tables: added",
      "WhatsApp and Telegram links: added",
      "the sample client button (step 22): added",
      "the sample client button, for the signed-in person only (step 24): added",
      "removing a linked number (step 24): added",
      "who sent a document (step 24): already there",
      "the second sample client, with work in its month (step 24): added",
      "sign-in tries and confirmed reviewers (step 24): added",
      "the wall around those two: added",
      // The throwaway database's door_members is made from today's schema, which already keeps roles as a list.
      "roles as a list (step 24): already there",
      // Step 25: the throwaway database is made without the usage tables, as the dev branch is before step 25.
      "usage rows and the weekly report (step 25): added",
      // Step 25's second part (the founder's measures, 19 December 2026), after the first.
      "students' and friends' firms, nudges, who started a month and when an entry was proposed (step 25): added",
      // Step 26 (19 December 2026): rehearsal firms (item 6 of the founder's brief), then the feedback intake (item 3).
      "rehearsal firms (step 26): added",
      "the feedback intake (step 26): added",
      // Step 26 (the founder's yes of 20 December 2026): bringing a client's month in as one package.
      "bringing a client's month in (step 26): added",
      // Step 29: the routing report's columns, then company keys.
      "who made each model call, and why it was handed over (step 29): added",
      "company keys for the public API (step 29): added",
      // Step 30: each client's own connections, then deleting a firm that leaves (after every firm table exists).
      "each client's own connections (step 30): added",
      "deleting a firm that leaves (step 30): added",
      "marking an announcement as sent, mended (25 December 2026): added",
      "search by meaning (step 32): added",
      "the activity log, the access list and the clean-up (step 33): added",
      "who ran the contribution statement (step 36): added",
      "billing (step 37): added",
      "the firm's skills and who may connect (step 39): added",
      "the founder's weekly brief (step 42): added",
      "the worker that learns (step 43): added",
      "names a bank cuts short, in lessons (step 43): added",
      "a lesson returns after three newer months (step 43, rules version 2): added",
      "releases of lessons and the learning budget (step 44): added",
      "why the privacy filter stopped a lesson (step 44): added",
      "what the second review of the releases found (step 44): added",
      "what the third review of the releases found (step 44): added",
      // Step 45: which firm's client holds an outside company.
      "one company, one firm (step 45): added",
      "single sign-on's table (Better Auth, step 47): added",
      "the walls around single sign-on (step 47): added",
      "the sandbox firm (step 47): added",
      "the files sent in a conversation (step 30): added",
      "learning's off switch (step 44): added",
      "two checks at the same moment, and draft procedures (step 43): added",
      made(d, NAMES.worker),
      made(d, NAMES.auth),
    ]);
  });

  it("run twice, the second run changes nothing and keeps the passwords", async () => {
    const d = await db();
    await setUp(d, read, PW);
    const again = await setUp(d, read, { worker: "other-pw-a", auth: "other-pw-b" });
    expect(again.every((line) => line.endsWith("already there") || line.endsWith("already there; password not changed") || (!d.local && line.endsWith("not made (no password given)")))).toBe(true);
  });

  it("a part that fails leaves nothing of itself behind, and stops the rest", async () => {
    const d = await db();
    const broken = (path: string) => (path.endsWith("src/auth/postgres.sql") ? `${read(path)}\nSELECT this_is_not_sql(;` : read(path));
    await expect(setUp(d, broken, PW)).rejects.toThrow(/the walls between sign-in and the records/);
    expect((await q(d)("SELECT count(*)::int AS n FROM pg_proc WHERE proname = 'auth_copy_firm'"))[0]?.n).toBe(0);
    expect((await q(d)("SELECT to_regclass('public.channel_links') AS t"))[0]?.t).toBeNull();
  });

  it("without a password, a login is not made and the report says so", async () => {
    const d = await db();
    const report = await setUp(d, read, {});
    expect(report.slice(-2)).toEqual([`login ${NAMES.worker}: not made (no password given)`, `login ${NAMES.auth}: not made (no password given)`]);
  });

  it("a password with a quote in it cannot run SQL", async () => {
    const d = await db();
    if (!d.local) return;
    await setUp(d, read, { worker: "x'; CREATE TABLE pwned (a int); --", auth: PW.auth });
    expect((await q(d)("SELECT to_regclass('public.pwned') AS t"))[0]?.t).toBeNull();
  });
});

describe("the two logins Hyperdrive will use", () => {
  it("sign-in's login reads sign-in's tables, and cannot read the records, the links or become the app", async () => {
    const d = await db();
    if (!d.local) return;
    await setUp(d, read, PW);
    expect((await as(d, NAMES.auth, PW.auth, 'SELECT count(*) FROM "user"')).ok).toBe(true);
    for (const text of ["SELECT * FROM door_decisions", "SELECT * FROM channel_links", "SELECT * FROM ledger_entries", "SET ROLE ledger_app"]) {
      expect((await as(d, NAMES.auth, PW.auth, text)).ok, text).toBe(false);
    }
  });

  it("the records' login reads nothing on its own and cannot read sign-in's tables even as the app", async () => {
    const d = await db();
    if (!d.local) return;
    await setUp(d, read, PW);
    expect((await as(d, NAMES.worker, PW.worker, "SELECT * FROM door_decisions")).ok).toBe(false);
    expect((await as(d, NAMES.worker, PW.worker, 'SET ROLE ledger_app; SELECT * FROM "session"')).ok).toBe(false);
    expect((await as(d, NAMES.worker, PW.worker, "SET ROLE ledger_auth")).ok).toBe(false);
  });
});

// Assumed by Claude:
// - The local throwaway Postgres trusts local logins, so the login tests check what each role may do, not the password itself; on Neon the password is what lets them in.
// - Step 25: the throwaway database starts without the usage tables, as the dev branch does before step 25.
// - Step 30: the throwaway database starts without step 30's two parts, as the dev branch does before step 30.
