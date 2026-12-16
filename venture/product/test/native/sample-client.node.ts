// Step 22: the sample client button. An owner or admin presses it and the firm gets one made-up client,
// mock_sample, with last month's made-up books. Written before src/sample/ was run anywhere but here.
// Everything is made up; the people are rows in Better Auth's own tables, as sign-up and invitations leave them.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { realFirmWorld } from "../../src/month/real-firm";
import { addSampleClient, sampleMonth } from "../../src/sample/add";
import { lastMonth, SAMPLE_CLIENT_ID, sampleClient } from "../../src/sample/template";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
const open: Db[] = [];
afterEach(async () => {
  for (const d of open.splice(0)) await d.close();
});
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");
const FIRM = "org-sample-a";
const OTHER = "org-sample-b";
const DEC = new Date("2026-12-15T06:30:00Z");

async function twoFirms() {
  const d = await freshLedger();
  open.push(d);
  const q = (text: string, params?: unknown[]) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  await setUpDatabase(q, read, {}, { worker: `t_w_${process.pid}`, auth: `t_a_${process.pid}` });
  const now = new Date().toISOString();
  for (const [id, email] of [["u-owner", "o@example.test"], ["u-admin", "a@example.test"], ["u-rev", "r@example.test"], ["u-prep", "p@example.test"], ["u-view", "v@example.test"], ["u-b-admin", "b@example.test"]]) {
    await q(`INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt") VALUES ($1, $1, $2, false, $3, $3)`, [id, email, now]);
  }
  await q(`INSERT INTO organization (id, name, slug, "createdAt") VALUES ($1, 'Sample Firm A', 'sample-a', $3), ($2, 'Sample Firm B', 'sample-b', $3)`, [FIRM, OTHER, now]);
  const members: Array<[string, string, string, string]> = [["m1", FIRM, "u-owner", "owner"], ["m2", FIRM, "u-admin", "admin"], ["m3", FIRM, "u-rev", "reviewer"], ["m4", FIRM, "u-prep", "preparer"], ["m5", FIRM, "u-view", "viewer"], ["m6", OTHER, "u-b-admin", "admin"]];
  for (const [id, org, user, role] of members) {
    await q(`INSERT INTO member (id, "organizationId", "userId", role, "createdAt") VALUES ($1, $2, $3, $4, $5)`, [id, org, user, role, now]);
  }
  return { d, q };
}

describe("the sample month", () => {
  it("is last month: December 2026 gives November 2026, January gives the December before", () => {
    expect(lastMonth(DEC)).toBe("2026-11");
    expect(lastMonth(new Date("2027-01-03T00:00:00Z"))).toBe("2026-12");
    const s = sampleClient(DEC);
    expect(s.rows.open).toBe("2026-11");
    expect(s.rows.closed).toBe("2026-10");
    expect(JSON.stringify(s)).not.toMatch(/2026-12-\d\d"/);
  });
});

describe("the sample client button", () => {
  it("an admin adds mock_sample with last month open, the month before closed, and the month loads with its card break", async () => {
    const { d, q } = await twoFirms();
    expect(await addSampleClient(d.records, FIRM, "u-admin", DEC)).toEqual({ ok: true, added: true, clientId: SAMPLE_CLIENT_ID, month: "2026-11" });
    expect(await q("SELECT month, status FROM ledger_periods WHERE firm_id = $1 AND client_id = $2 ORDER BY month", [FIRM, SAMPLE_CLIENT_ID])).toEqual([
      { month: "2026-10", status: "closed" },
      { month: "2026-11", status: "open" },
    ]);
    const [sum] = await q("SELECT sum(amount)::text AS total FROM ledger_lines WHERE firm_id = $1 AND client_id = $2", [FIRM, SAMPLE_CLIENT_ID]);
    expect(sum?.total).toBe("0.00");
    const w = await realFirmWorld(d.records, { firmId: FIRM, clientId: SAMPLE_CLIENT_ID, month: "2026-11" }, { linkSecret: "test-only-link-secret-0123456789abcdef", budgetUsd: "1.00", nowMs: Date.now() });
    expect(w.ok && w.world.ai.userId).toBe("ai-mock_sample");
    expect(w.ok && w.world.reviewer.userId).toBe("u-rev");
    expect(w.ok && w.world.documents[SAMPLE_CLIENT_ID]?.find((x) => x.recon === "R03")?.balance).toBe("-990.10");
  });

  it("assigns the AI and the firm's owner, admins, reviewers and preparers, but not a viewer", async () => {
    const { d, q } = await twoFirms();
    await addSampleClient(d.records, FIRM, "u-owner", DEC);
    expect((await q("SELECT user_id FROM door_assignments WHERE firm_id = $1 AND client_id = $2 ORDER BY user_id", [FIRM, SAMPLE_CLIENT_ID])).map((r: Record<string, unknown>) => r.user_id)).toEqual(["ai-mock_sample", "u-admin", "u-owner", "u-prep", "u-rev"]);
  });

  it("a second press changes nothing and says the client is already there", async () => {
    const { d, q } = await twoFirms();
    await addSampleClient(d.records, FIRM, "u-admin", DEC);
    expect(await addSampleClient(d.records, FIRM, "u-owner", DEC)).toEqual({ ok: true, added: false, clientId: SAMPLE_CLIENT_ID, month: "2026-11" });
    expect(await q("SELECT count(*)::int AS n FROM ledger_entries WHERE firm_id = $1", [FIRM])).toEqual([{ n: 2 }]);
    expect(await q("SELECT count(*)::int AS n FROM door_members WHERE firm_id = $1 AND kind = 'ai'", [FIRM])).toEqual([{ n: 1 }]);
  });

  it("two presses at the same moment make one client", async () => {
    const { d, q } = await twoFirms();
    const other = await freshConnection(d);
    const both = await Promise.all([addSampleClient(d.records, FIRM, "u-admin", DEC), addSampleClient(other, FIRM, "u-owner", DEC)]);
    // Both presses answer as success: one added it, the other found it there. Neither is an error.
    expect(both.map((r) => (r.ok ? (r.added ? "added" : "there") : r.reason)).sort()).toEqual(["added", "there"]);
    expect(await q("SELECT count(*)::int AS n FROM door_clients WHERE firm_id = $1", [FIRM])).toEqual([{ n: 1 }]);
  });

  it("a reviewer, a preparer and a viewer are refused, with a true reason, and nothing is added", async () => {
    const { d, q } = await twoFirms();
    for (const who of ["u-rev", "u-prep", "u-view", "u-nobody"]) {
      expect(await addSampleClient(d.records, FIRM, who, DEC)).toEqual({ ok: false, reason: "not_admin", message: "Only the firm's owner or an admin can add the sample client." });
    }
    expect(await q("SELECT count(*)::int AS n FROM door_clients WHERE firm_id = $1", [FIRM])).toEqual([{ n: 0 }]);
  });

  it("another firm's admin cannot add one to this firm: the firm is the transaction's, never the caller's", async () => {
    const { d, q } = await twoFirms();
    expect((await addSampleClient(d.records, FIRM, "u-b-admin", DEC)).ok).toBe(false);
    expect(await addSampleClient(d.records, OTHER, "u-b-admin", DEC)).toMatchObject({ ok: true, added: true });
    expect(await q("SELECT firm_id FROM door_clients ORDER BY firm_id")).toEqual([{ firm_id: OTHER }]);
    // Firm B's sample is not firm A's: A's admin sees no client of B's.
    const seen = await d.asAppOfFirm("SELECT client_id FROM door_clients", [], FIRM);
    expect(seen.rows).toEqual([]);
  });

  it("F-08 (step 24): no caller can name a person; with nobody set it refuses, and the first function is closed to the app", async () => {
    const { d } = await twoFirms();
    const rows = JSON.stringify(sampleClient(DEC).rows);
    const nobody = await d.asAppOfFirm("SELECT add_sample_client($1::jsonb, '{}'::jsonb)", [rows], FIRM);
    expect(nobody.ok).toBe(false);
    expect(nobody.error).toContain("SAMPLE_NOT_ADMIN");
    for (const name of ["add_sample_client", "add_sample_client_inner"]) {
      expect((await d.asAppOfFirm(`SELECT ${name}('u-admin', $1::jsonb, '{}'::jsonb)`, [rows], FIRM)).ok, name).toBe(false);
    }
  });

  it("F-16 (step 24): the sample keeps the month its books are for when the calendar turns", async () => {
    const { d } = await twoFirms();
    const JAN = new Date("2027-01-05T00:00:00Z");
    expect(await sampleMonth(d.records, FIRM)).toBeNull();
    await addSampleClient(d.records, FIRM, "u-owner", DEC);
    expect(await sampleMonth(d.records, FIRM)).toBe("2026-11");
    expect(await sampleMonth(d.records, OTHER)).toBeNull();
    expect(await addSampleClient(d.records, FIRM, "u-owner", JAN)).toEqual({ ok: true, added: false, clientId: SAMPLE_CLIENT_ID, month: "2026-11" });
  });

  it("with no firm set, the function refuses", async () => {
    const { d } = await twoFirms();
    const r = await d.asAppOfFirm("SELECT set_config('app.user_id', 'u-admin', true), add_sample_client($1::jsonb, '{}'::jsonb)", [JSON.stringify(sampleClient(DEC).rows)]);
    expect(r.ok).toBe(false);
    expect(r.error).toContain("SAMPLE_NO_FIRM");
  });

  it("the app's own role still cannot write a client or an account directly", async () => {
    const { d } = await twoFirms();
    expect((await d.asAppOfFirm("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, 'sneaky', '{}')", [FIRM], FIRM)).ok).toBe(false);
    expect((await d.asAppOfFirm("INSERT INTO ledger_accounts (firm_id, client_id, code, name, currency) VALUES ($1, 'mock_sample', '1', 'x', 'USD')", [FIRM], FIRM)).ok).toBe(false);
  });
});

/** A second connection as the app, so two presses really run at the same moment. */
async function freshConnection(d: Db) {
  const pool = new (await import("pg")).default.Pool({ connectionString: d.connectionStringFor("ledger_owner") });
  return {
    tx: async <T,>(firmId: string, fn: (q: (t: string, p?: unknown[]) => Promise<Array<Record<string, unknown>>>) => Promise<unknown>) => {
      const c = await pool.connect();
      try {
        await c.query("BEGIN");
        await c.query("SET LOCAL ROLE ledger_app");
        await c.query("SELECT set_config('app.firm_id', $1, true)", [firmId]);
        const out = (await fn((t, p) => c.query(t, p).then((r: { rows: Array<Record<string, unknown>> }) => r.rows))) as T;
        await c.query("COMMIT");
        return out;
      } catch (e) {
        await c.query("ROLLBACK").catch(() => undefined);
        throw e;
      } finally {
        c.release();
        void pool.end();
      }
    },
  } as unknown as Db["records"];
}

// Assumed by Claude:
// - Viewers are left out of the sample's assignments: they read assigned clients only, and the sample is for trying the work.
