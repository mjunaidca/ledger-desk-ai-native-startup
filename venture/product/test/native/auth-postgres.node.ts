// Sign-in over Postgres (step 20). Better Auth's own tables, made by Better Auth itself, plus
// src/auth/postgres.sql: the walls between sign-in and the records, and the trigger that copies a
// firm's members into the door's records. The tenant tests then run again, unchanged, over it.
import { readFileSync, writeFileSync } from "node:fs";
import pg from "pg";
import { afterEach, describe, expect, it } from "vitest";
import { createAuth } from "../../src/auth/auth";
import { getMigrations } from "better-auth/db/migration";
import { FULL_TODAY, NEW_FIRMS_A_DAY, OPENING, whyNoFirm } from "../../src/auth/open-sign-up";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { setUpDatabase } from "../../src/db/dev-setup";
import { startRun } from "../../src/deletion/delete-firm";
import type { AuthBackend } from "../tenant/auth-kit";
import { BASE, SECRET } from "../tenant/auth-kit";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
type Pool = { query(text: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[] }>; end(): Promise<void> };
const open: Array<{ db: Db; pools: Pool[] }> = [];
afterEach(async () => {
  for (const o of open.splice(0)) {
    for (const p of o.pools) await p.end();
    await o.db.close();
  }
});

const AUTH_SQL = readFileSync(decodeURIComponent(new URL("../../src/auth/postgres.sql", import.meta.url).pathname), "utf8");
const path = (p: string) => decodeURIComponent(new URL(p, import.meta.url).pathname);
const CONNECTOR = path("../../src/auth/connector-schema.generated.sql");
const CONNECTOR_WALLS = readFileSync(path("../../src/auth/connector.sql"), "utf8");
const LIMITS = path("../../src/auth/step24-schema.generated.sql");
const SSO = path("../../src/auth/sso-schema.generated.sql");
const LIMITS_WALLS = readFileSync(path("../../src/auth/step24.sql"), "utf8");
const GENERATED = decodeURIComponent(new URL("../../src/auth/schema.generated.sql", import.meta.url).pathname);

/** A fresh database with sign-in's tables, as a deploy would make it. */
async function withSignIn() {
  const db = await freshLedger();
  const owner = db.ownerPool;
  // Steps 20's, 21's and 24's tables as staging has them, then what Better Auth's own migration plan says is still missing.
  await owner.query(readFileSync(GENERATED, "utf8"));
  await owner.query(AUTH_SQL);
  await owner.query(readFileSync(CONNECTOR, "utf8"));
  await owner.query(CONNECTOR_WALLS);
  await owner.query(readFileSync(LIMITS, "utf8"));
  const plan = await getMigrations(createAuth({ database: owner, secret: SECRET, baseURL: BASE }).options);
  const sql = await plan.compileMigrations();
  await owner.query(sql);
  await owner.query(LIMITS_WALLS);
  // Sign-in's own login: a role that acts as ledger_auth, as the Worker's second connection does.
  await owner.query("DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ledger_auth_login') THEN CREATE ROLE ledger_auth_login LOGIN NOINHERIT; END IF; END $$");
  await owner.query("GRANT ledger_auth TO ledger_auth_login WITH INHERIT FALSE, SET TRUE");
  const authPool: Pool = new pg.Pool({ connectionString: db.connectionStringFor("ledger_auth_login"), max: 4, options: "-c role=ledger_auth" });
  open.push({ db, pools: [authPool] });
  return { db, authPool, sql };
}

(globalThis as { __authTestBackend?: () => Promise<AuthBackend> }).__authTestBackend = async () => {
  const { db, authPool } = await withSignIn();
  // Step 30: every later part too, as production has them, so a firm can be marked as leaving the way production does it.
  const q = (t: string, p?: unknown[]) => db.ownerPool.query(t, p).then((r: { rows: Record<string, unknown>[] }) => r.rows);
  await setUpDatabase(q, (f) => readFileSync(path(`../../${f}`), "utf8"), {}, { worker: `t_apw_${process.pid}`, auth: "ledger_auth_login" });
  const marking: Array<Promise<unknown>> = [];
  const store = Object.assign(postgresStore(db.records), {
    dump: () => null,
    // A content run, started as the founder's script starts one: from then on firm_not_leaving hides the firm's rows.
    markLeaving: (firmId: string) => void marking.push(startRun(db.ownerPool as never, { firmId, stage: "content", askedBy: "test", exportGivenAt: "2026-12-22T10:00:00Z" })),
    leaving: async (firmId: string) => (await Promise.all(marking), postgresStore(db.records).leaving(firmId)),
    member: async (firmId: string, userId: string) => (await Promise.all(marking), postgresStore(db.records).member(firmId, userId)),
  });
  return {
    database: authPool,
    store,
    async assign(firmId, userId, clientId) {
      await db.asOwner("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, $2, '{\"adapter\":\"fake\",\"knownVendors\":[]}'::jsonb) ON CONFLICT DO NOTHING", [firmId, clientId]);
      await db.asOwner("INSERT INTO door_assignments (firm_id, user_id, client_id) VALUES ($1, $2, $3)", [firmId, userId, clientId]);
    },
    members: async () => (await authPool.query('SELECT * FROM "member"')).rows,
  };
};

await import("../tenant/tenant.test");
// The passkey touch over the same database: the single-use challenge depends on the delete count Postgres reports.
await import("../tenant/step-up.test");
// The guessing limit and the passkey guard (step 24): both count on what Postgres does with tries at the same moment.
await import("../tenant/sign-in-limits.test");
await import("../tenant/passkey-guard.test");
await import("../tenant/invite-only.test");
await import("../tenant/reviewer-check.test");
// Connecting an AI app, over the same database and the same roles as on Cloudflare.
await import("../mcp/sign-in.test");

describe("sign-in's tables in Postgres", () => {
  it("the committed files are what Better Auth itself makes, and nothing is missing after them", async () => {
    const { sql, db } = await withSignIn();
    const made = `-- Made by Better Auth's own migration plan (better-auth and sso 1.7.30) over step 20's, 21's and 24's tables. Never edit by hand: test/native/auth-postgres.node.ts checks it.\n${sql}`.trim() + "\n";
    // After a Better Auth upgrade: WRITE_AUTH_SCHEMA=1 npm run test:ledger rewrites the file, and the diff shows what changed.
    if (process.env.WRITE_AUTH_SCHEMA === "1") writeFileSync(SSO, made);
    const committed = (() => { try { return readFileSync(SSO, "utf8"); } catch { return ""; } })();
    expect(committed).toBe(made);
    const left = await getMigrations(createAuth({ database: db.ownerPool, secret: SECRET, baseURL: BASE }).options);
    expect([left.toBeCreated, left.toBeAdded]).toEqual([[], []]);
  });

  it("the AI apps' tables are sign-in's alone: the door's role reads none of them", async () => {
    const { db } = await withSignIn();
    const tables = ((await db.ownerPool.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND (table_name LIKE 'oauth%' OR table_name = 'jwks')")).rows as Array<{ table_name: string }>).map((r) => r.table_name);
    expect(tables.length).toBeGreaterThanOrEqual(7);
    for (const t of tables) expect((await db.asAppOfFirm(`SELECT * FROM "${t}"`, [], "any-firm")).ok, t).toBe(false);
  });

  it("the door's role cannot read a password hash, a session token or a passkey", async () => {
    const { db } = await withSignIn();
    for (const t of ["user", "session", "account", "verification", "passkey", "member", "organization", "invitation", "rateLimit", "reviewerCheck"]) {
      const r = await db.asAppOfFirm(`SELECT * FROM "${t}"`, [], "any-firm");
      expect(r.ok, t).toBe(false);
    }
  });

  it("sign-in's role cannot read or write the door's records", async () => {
    const { authPool } = await withSignIn();
    for (const t of ["door_proposals", "door_decisions", "door_members", "door_assignments"]) {
      await expect(authPool.query(`SELECT * FROM ${t}`), t).rejects.toThrow(/permission denied/);
    }
  });

  it("a firm made in sign-in appears in the door's records in the same transaction; deleting it is refused", async () => {
    const { db, authPool } = await withSignIn();
    const now = new Date();
    await authPool.query('INSERT INTO "organization" (id, name, slug, "createdAt") VALUES ($1, $2, $3, $4)', ["firm-x", "Sample Firm X", "sample-firm-x", now]);
    expect(await db.asOwner("SELECT firm_id FROM door_firms WHERE firm_id = 'firm-x'")).toHaveLength(1);
    await expect(authPool.query("DELETE FROM \"organization\" WHERE id = 'firm-x'")).rejects.toThrow(/not deleted here/);
  });

  it("the copy runs inside the same transaction: if it fails, the member is not added either", async () => {
    const { db, authPool } = await withSignIn();
    const now = new Date();
    await authPool.query('INSERT INTO "organization" (id, name, slug, "createdAt") VALUES ($1, $2, $3, $4)', ["firm-y", "Sample Firm Y", "sample-firm-y", now]);
    await authPool.query('INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") VALUES ($1, $2, $3, false, $4, $4)', ["u-1", "Sample Person", "sample@example.test", now]);
    // A role the door does not know: the door's check refuses it, so the whole insert is undone.
    await expect(authPool.query('INSERT INTO "member" (id, "organizationId", "userId", role, "createdAt") VALUES ($1, $2, $3, $4, $5)', ["m-1", "firm-y", "u-1", "superuser", now])).rejects.toThrow();
    expect((await authPool.query('SELECT * FROM "member" WHERE id = $1', ["m-1"])).rows).toEqual([]);
    expect(await db.asOwner("SELECT * FROM door_members WHERE firm_id = 'firm-y'")).toEqual([]);
  });
});

describe("step 40: opening a firm, many at the same moment", () => {
  it("one person gets one place, and a day has no more places than its number", async () => {
    const { db } = await withSignIn();
    const { adapter } = await createAuth({ database: db.ownerPool, secret: SECRET, baseURL: BASE }).$context;
    const now = Date.now();
    const mine = await Promise.all(Array.from({ length: 5 }, () => whyNoFirm(adapter, "one-person", now)));
    expect(mine.filter((x) => x === null)).toHaveLength(1);
    expect(mine.filter((x) => x === OPENING)).toHaveLength(4);
    const all = await Promise.all(Array.from({ length: NEW_FIRMS_A_DAY + 5 }, (_, i) => whyNoFirm(adapter, `person-${i}`, now)));
    expect(all.filter((x) => x === null)).toHaveLength(NEW_FIRMS_A_DAY - 1);
    expect(all.filter((x) => x === FULL_TODAY)).toHaveLength(6);
    // A try that failed: the same person may ask again after a minute, on a day with places left.
    expect(await whyNoFirm(adapter, "one-person", now + 24 * 60 * 60 * 1000)).toBeNull();
  });
});
