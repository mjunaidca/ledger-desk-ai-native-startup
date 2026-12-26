// Step 22: the sample client button. An owner or admin presses it and the firm gets one made-up client,
// mock_sample, with last month's made-up books. Written before src/sample/ was run anywhere but here.
// Everything is made up; the people are rows in Better Auth's own tables, as sign-up and invitations leave them.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { setUpDatabase } from "../../src/db/dev-setup";
import { realFirmWorld } from "../../src/month/real-firm";
import { addSampleClient, sampleMonth } from "../../src/sample/add";
import { lastMonth, SAMPLE_CLIENT_ID, SAMPLE_WORK_CLIENT_ID, SAMPLE_RECEIPT, sampleClient } from "../../src/sample/template";
import { freshLedger } from "./harness.mjs";
import { nativeLedgerAdapter } from "../../src/dsor/adapters";
import type { LedgerSql } from "../../src/dsor/adapters/native-postgres";
import { createDoor } from "../../src/dsor/door";
import { postgresStore } from "../../src/dsor/records/postgres-store";
import { correctEntry } from "../../src/draft/correct";
import { findMisfiled, proposeReclassification } from "../../src/prepare/reclassify";
import { admittedRules } from "../../src/rules/admitted";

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

// Step 24, 18 December 2026 (the founder: "Add another sample client ... and add entries for approval"): a second
// made-up client whose month has work in it: one card charge parked in a holding account and the receipt that
// shows what it was. The preparer's answer drafts the move; the reviewer approves it; nothing else changes.
describe("the second sample client, with work for the month", () => {
  it("an owner adds mock_sample_2: the same books plus one line in a holding account, its receipt kept, the holding account marked", async () => {
    const { d, q } = await twoFirms();
    expect(await addSampleClient(d.records, FIRM, "u-owner", DEC, "second")).toEqual({ ok: true, added: true, clientId: SAMPLE_WORK_CLIENT_ID, month: "2026-11", receipt: SAMPLE_RECEIPT });
    const [sum] = await q("SELECT sum(amount)::text AS total FROM ledger_lines WHERE firm_id = $1 AND client_id = $2", [FIRM, SAMPLE_WORK_CLIENT_ID]);
    expect(sum?.total).toBe("0.00");
    expect(await q("SELECT line_ref, amount::text AS amount FROM ledger_lines WHERE firm_id = $1 AND client_id = $2 AND account = '14900'", [FIRM, SAMPLE_WORK_CLIENT_ID])).toEqual([{ line_ref: "L4", amount: "87.50" }]);
    expect(await q("SELECT name, sha256, sent_by FROM door_documents WHERE firm_id = $1 AND client_id = $2", [FIRM, SAMPLE_WORK_CLIENT_ID])).toEqual([{ name: SAMPLE_RECEIPT.name, sha256: SAMPLE_RECEIPT.sha256, sent_by: "ai-mock_sample_2" }]);
    const [c] = await q("SELECT settings->'holdingAccounts' AS h FROM door_clients WHERE firm_id = $1 AND client_id = $2", [FIRM, SAMPLE_WORK_CLIENT_ID]);
    expect(c?.h).toEqual(["14900"]);
    // Its own AI preparer, assigned to it only; the first sample is untouched.
    expect((await q("SELECT client_id FROM door_assignments WHERE firm_id = $1 AND user_id = 'ai-mock_sample_2'", [FIRM])).map((r: Record<string, unknown>) => r.client_id)).toEqual([SAMPLE_WORK_CLIENT_ID]);
    expect(await q("SELECT count(*)::int AS n FROM door_clients WHERE firm_id = $1 AND client_id = $2", [FIRM, SAMPLE_CLIENT_ID])).toEqual([{ n: 0 }]);
  });

  it("the month loads, and its preparer is asked about the line in the holding account", async () => {
    const { d } = await twoFirms();
    await addSampleClient(d.records, FIRM, "u-owner", DEC, "second");
    const w = await realFirmWorld(d.records, { firmId: FIRM, clientId: SAMPLE_WORK_CLIENT_ID, month: "2026-11" }, { linkSecret: "test-only-link-secret-0123456789abcdef", budgetUsd: "1.00", nowMs: Date.now() });
    expect(w.ok && w.world.ai.userId).toBe("ai-mock_sample_2");
  });

  it("a second press changes nothing; a reviewer is refused; the app still cannot name any other client", async () => {
    const { d, q } = await twoFirms();
    await addSampleClient(d.records, FIRM, "u-owner", DEC, "second");
    // Codex finding 1: a press that finds it there hands the receipt back too, so a lost evidence-store write is put back.
    expect(await addSampleClient(d.records, FIRM, "u-admin", DEC, "second")).toEqual({ ok: true, added: false, clientId: SAMPLE_WORK_CLIENT_ID, month: "2026-11", receipt: SAMPLE_RECEIPT });
    // Codex finding 4: its month is read for this client, and stays November after the calendar turns.
    expect(await sampleMonth(d.records, FIRM, SAMPLE_WORK_CLIENT_ID)).toBe("2026-11");
    expect(await addSampleClient(d.records, FIRM, "u-admin", new Date("2027-01-05T00:00:00Z"), "second")).toMatchObject({ month: "2026-11" });
    expect(await q("SELECT count(*)::int AS n FROM door_documents WHERE firm_id = $1", [FIRM])).toEqual([{ n: 1 }]);
    expect((await addSampleClient(d.records, FIRM, "u-rev", DEC, "second")).ok).toBe(false);
    const rows = JSON.stringify(sampleClient(DEC).rows);
    const sneaky = await d.asAppOfFirm("SELECT set_config('app.user_id', 'u-admin', true), add_sample_client('third', $1::jsonb, '{}'::jsonb)", [rows], FIRM);
    expect(sneaky.ok).toBe(false);
    expect(sneaky.error).toContain("SAMPLE_UNKNOWN");
    expect((await d.asAppOfFirm("SELECT add_sample_client_named('u-admin', 'real_client', $1::jsonb, '{}'::jsonb)", [rows], FIRM)).ok).toBe(false);
    // And the inner function itself names only the two samples, even for a caller that could reach it.
    const c = await d.ownerPool.connect();
    try {
      await c.query("BEGIN");
      await c.query("SELECT set_config('app.firm_id', $1, true)", [FIRM]);
      await expect(c.query("SELECT add_sample_client_named('u-admin', 'real_client', $1::jsonb, '{}'::jsonb)", [rows])).rejects.toThrow(/SAMPLE_UNKNOWN/);
    } finally {
      await c.query("ROLLBACK");
      c.release();
    }
  });
});

// The whole move, against a real Postgres, as staging's end-to-end run does it (18 December 2026): the preparer is
// asked about the line, answers with the receipt, the reviewer approves, the move posts, and nothing is asked again.
describe("the second sample's month, from the question to the posted move", () => {
  it("one question, one move, approved and posted, then the holding account is empty and nothing is asked again", async () => {
    const { d } = await twoFirms();
    await addSampleClient(d.records, FIRM, "u-owner", DEC, "second");
    const store = postgresStore(d.records);
    const door = createDoor({ store, adapterFor: () => nativeLedgerAdapter(d.sql as LedgerSql), rules: admittedRules(), linkSecret: "test-only-link-secret-0123456789abcdef", now: () => DEC });
    const ai = { userId: "ai-mock_sample_2", firmId: FIRM, roles: ["preparer" as const], kind: "ai" as const };
    const reviewer = { userId: "u-rev", firmId: FIRM, roles: ["reviewer" as const], kind: "human" as const };
    const scope = { clientId: SAMPLE_WORK_CLIENT_ID, month: "2026-11" };

    const asked = await findMisfiled({ door, store }, ai, scope);
    expect(asked.lines.map((l) => [l.lineId, l.amount])).toEqual([["L4", "87.50"]]);
    const r = await proposeReclassification({ door, store, rulebookVersion: admittedRules().version }, ai, { ...scope, lineId: "L4", toAccount: "62100", reason: "Fuel for the service van", document: { name: SAMPLE_RECEIPT.name, mediaType: SAMPLE_RECEIPT.mediaType, sha256: SAMPLE_RECEIPT.sha256 } });
    expect(r.status, r.questions.join(" ")).toBe("proposed");
    const p = r.proposal!;
    // Waiting for the reviewer: not asked again.
    expect((await findMisfiled({ door, store }, ai, scope)).lines).toEqual([]);

    const ok = await door.decideException(reviewer, { proposalId: p.id, payloadHash: p.payloadHash, decision: "approve", channel: { kind: "screen" } });
    expect(ok.ok, ok.ok ? "" : ok.message).toBe(true);
    const posted = await door.execute(ai, { proposalId: p.id });
    expect(posted.ok, posted.ok ? "" : posted.message).toBe(true);

    // Posted: the holding account is empty, and neither the line nor the move's own line is a question.
    expect(await findMisfiled({ door, store }, ai, scope)).toEqual({ lines: [], questions: [] });
    const [held] = await d.ownerPool.query("SELECT coalesce(sum(amount), 0)::text AS total FROM ledger_lines WHERE firm_id = $1 AND client_id = $2 AND account = '14900'", [FIRM, SAMPLE_WORK_CLIENT_ID]).then((x: { rows: Array<Record<string, unknown>> }) => x.rows);
    expect(held?.total).toBe("0.00");
  });
});

// Step 45: the staging story of 25 December 2026, on a real Postgres. The charge went to fuel on the wrong receipt, and the
// preparer says in the chat what it really was.
describe("the second sample's month, a posted move put right on the preparer's word, with the setting on", () => {
  it("our code finds the wrong receipt, the reviewer approves, it posts once, and an account the client lacks is refused", async () => {
    const { d } = await twoFirms();
    await addSampleClient(d.records, FIRM, "u-owner", DEC, "second");
    const store = postgresStore(d.records);
    const rules = admittedRules();
    const door = createDoor({ store, adapterFor: () => nativeLedgerAdapter(d.sql as LedgerSql), rules, linkSecret: "test-only-link-secret-0123456789abcdef", now: () => DEC, corrections: true });
    const ai = { userId: "ai-mock_sample_2", firmId: FIRM, roles: ["preparer" as const], kind: "ai" as const };
    const reviewer = { userId: "u-rev", firmId: FIRM, roles: ["reviewer" as const], kind: "human" as const };
    const scope = { clientId: SAMPLE_WORK_CLIENT_ID, month: "2026-11" };
    const approveAndPost = async (p: { id: string; payloadHash: string }) => {
      expect((await door.decideException(reviewer, { proposalId: p.id, payloadHash: p.payloadHash, decision: "approve", channel: { kind: "screen" } })).ok).toBe(true);
      const posted = await door.execute(ai, { proposalId: p.id });
      expect(posted.ok, posted.ok ? "" : posted.message).toBe(true);
    };
    const wrong = await proposeReclassification({ door, store, rulebookVersion: rules.version }, ai, { ...scope, lineId: "L4", toAccount: "62100", reason: "Fuel for the service van", document: { name: SAMPLE_RECEIPT.name, mediaType: SAMPLE_RECEIPT.mediaType, sha256: SAMPLE_RECEIPT.sha256 } });
    await approveAndPost(wrong.proposal!);

    const read = await door.read(ai, { ...scope, what: "ledger_lines" });
    if (!read.ok) throw new Error(read.message);
    const booked = (read.value.data as Array<{ account: string; amount: string; date: string; entryId?: string }>).find((l) => l.account === "62100" && l.amount === "87.50")!;
    const say = (to: string, attemptId: string) => correctEntry({ door, store, rulebookVersion: rules.version, isAdmitted: () => true }, ai, { ...scope, corrects: booked.entryId!, attemptId, reportedBy: "u-prep", said: ["it was pipe for a job, not fuel"], agreed: () => ({ asked: "Is that right?", answer: "yes" }), entry: { date: booked.date, vendor: null, lines: [{ account: "62100", side: "credit", amount: "87.50" }, { account: to, side: "debit", amount: "87.50" }], ruleId: "D3.16", reason: "Pipe for a job, not fuel", working: null, openQuestion: null, confidence: 0.97 } });
    const none = await say("69200", "a0");
    expect("say" in none ? none.say : "").toContain("51100 Job materials");

    const two = await Promise.all([say("51100", "a1"), say("51100", "a2")]);
    const ids = new Set(two.map((r) => (r.ok ? r.proposals[0]!.proposal.id : JSON.stringify(r))));
    expect(ids.size, [...ids].join(" | ")).toBe(1);
    const p = two[0]!.ok ? two[0]!.proposals[0]!.proposal : undefined;
    expect(p).toMatchObject({ lane: "exception", reportedBy: "u-prep" });
    expect(p!.forReviewer!.notes.join("\n")).toContain(SAMPLE_RECEIPT.name);
    await approveAndPost(p!);
    const again = await say("51100", "a3");
    expect(again.ok && again.proposals[0]!.already).toBe(true);
    const totals = await d.ownerPool.query("SELECT account, sum(amount)::text AS total FROM ledger_lines l JOIN ledger_entries e USING (entry_id) WHERE l.firm_id = $1 AND l.client_id = $2 AND e.month = '2026-11' AND (e.entry_id = $3::uuid OR e.memo LIKE '%Corrects the entry%') GROUP BY account ORDER BY account", [FIRM, SAMPLE_WORK_CLIENT_ID, booked.entryId]).then((x: { rows: Array<Record<string, unknown>> }) => x.rows);
    expect(totals).toEqual([{ account: "14900", total: "-87.50" }, { account: "51100", total: "87.50" }, { account: "62100", total: "0.00" }]);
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
