// Step 26, item 3 of the founder's brief (19 December 2026): the feedback intake. Written before
// src/feedback/schema.sql, src/feedback/postgres-feedback.ts and src/feedback/feedback-week.ts, and seen failing first.
// "Columns: firm ID, kind (bug, request, praise, confusion), job correlation ID, short description, created at. No names
// or contact details. Forced row-level security. The tenant comes from the sign-in. Test: firm A can't read firm B's
// items." Everything is made up: firms, jobs and words.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { PARTS, setUpDatabase } from "../../src/db/dev-setup";
import { feedbackWeekText, runFeedbackWeek } from "../../src/feedback/feedback-week";
import { postgresFeedback } from "../../src/feedback/postgres-feedback";
import { writeUsage } from "../../src/usage/postgres-usage";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
type Q = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;
const open: Db[] = [];
afterEach(async () => {
  for (const d of open.splice(0)) await d.close();
});
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");
const PART = "the feedback intake (step 26)";

const FIRM_A = "firm-feedback-a";
const FIRM_B = "firm-feedback-b";

let n = 0;
async function db() {
  const d = await freshLedger();
  open.push(d);
  const q: Q = (text, params) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  const setUp = () => setUpDatabase(q, read, {}, { worker: `t_fw_${process.pid}_${++n}`, auth: `t_fa_${process.pid}_${n}` });
  return { d, q, setUp };
}
/** Two made-up firms, each with one item sent through the Worker's own store, as each firm. */
async function twoFirms() {
  const w = await db();
  await w.setUp();
  const store = postgresFeedback(w.d.records);
  await store.add(FIRM_A, { kind: "bug", correlationId: null, description: "Made-up Firm A: the month screen showed no breaks." });
  await store.add(FIRM_B, { kind: "praise", correlationId: null, description: "Made-up Firm B: the approval page was clear." });
  return { ...w, store };
}
/** One read-only transaction as the founder's report role, the way scripts/feedback-week.sh runs. */
async function asReporter(d: Db, text: string, params: unknown[] = []) {
  const c = await d.ownerPool.connect();
  try {
    await c.query("BEGIN");
    await c.query("SET LOCAL ROLE usage_reporter");
    return await c.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => ({ ok: true as const, rows: r.rows }), (e: Error) => ({ ok: false as const, error: e.message }));
  } finally {
    await c.query("ROLLBACK");
    c.release();
  }
}

describe("the feedback part", () => {
  it("is added under forced row-level security, and running again changes nothing", async () => {
    const { q, setUp } = await db();
    expect((await q("SELECT to_regclass('public.feedback_items') AS t"))[0]?.t).toBeNull();
    expect(await setUp()).toContain(`${PART}: added`);
    const [r] = await q("SELECT relrowsecurity AS on, relforcerowsecurity AS forced FROM pg_class WHERE oid = 'feedback_items'::regclass");
    expect(r).toEqual({ on: true, forced: true });
    expect(await setUp()).toContain(`${PART}: already there`);
  });

  it("comes after every usage part, since it is read by the usage report's role", () => {
    const names = PARTS.map((p) => p.name);
    expect(names).toContain(PART);
    for (const file of ["src/usage/schema.sql", "src/usage/schema-2.sql"]) expect(names.indexOf(PART), file).toBeGreaterThan(PARTS.findIndex((p) => p.file === file));
  });

  it("has no column for who sent an item: no user, name, email or phone", async () => {
    const { q, setUp } = await db();
    await setUp();
    const cols = (await q("SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'feedback_items' ORDER BY ordinal_position")).map((r) => r.column_name);
    expect(cols).toEqual(["id", "firm_id", "kind", "correlation_id", "description", "created_at"]);
  });
});

describe("the firm wall", () => {
  it("firm A can't read firm B's items, and B can't read A's", async () => {
    const { d, store } = await twoFirms();
    expect((await store.list(FIRM_A)).map((i) => [i.firmId, i.kind])).toEqual([[FIRM_A, "bug"]]);
    expect((await store.list(FIRM_B)).map((i) => [i.firmId, i.kind])).toEqual([[FIRM_B, "praise"]]);
    // And by plain SQL as the Worker's role, asking for B's by name from inside A.
    const r = await d.asAppOfFirm("SELECT firm_id FROM feedback_items WHERE firm_id = $1", [FIRM_B], FIRM_A);
    expect(r.ok).toBe(true);
    expect(r.rows).toEqual([]);
  });

  it("the firm is the transaction's own, filled in by the database: the Worker never names it", async () => {
    const { d } = await twoFirms();
    const r = await d.asAppOfFirm("INSERT INTO feedback_items (kind, description) VALUES ('request', 'Made-up: a CSV export, please.') RETURNING firm_id", [], FIRM_A);
    expect(r.ok).toBe(true);
    expect(r.rows).toEqual([{ firm_id: FIRM_A }]);
  });

  it("firm A can't add an item in firm B's name", async () => {
    const { d, q } = await twoFirms();
    const r = await d.asAppOfFirm("INSERT INTO feedback_items (firm_id, kind, description) VALUES ($1, 'bug', 'Made-up: sent as B from inside A.')", [FIRM_B], FIRM_A);
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/row-level security/);
    expect((await q("SELECT count(*)::int AS n FROM feedback_items WHERE firm_id = $1", [FIRM_B]))[0]!.n).toBe(1);
  });

  it("with no firm set, the Worker's role reads no item of any firm and can add none", async () => {
    const { d } = await twoFirms();
    expect((await d.asAppOfFirm("SELECT count(*)::int AS n FROM feedback_items", [], undefined)).rows![0]!.n).toBe(0);
    const add = await d.asAppOfFirm("INSERT INTO feedback_items (kind, description) VALUES ('bug', 'Made-up: no firm set.')", [], undefined);
    expect(add.ok).toBe(false);
    // An empty firm (a transaction that set none) is refused as well, not kept as a firm called "".
    const empty = await d.asApp("INSERT INTO feedback_items (firm_id, kind, description) VALUES ('', 'bug', 'Made-up: an empty firm.')", [], { firmId: "", clientId: "" });
    expect(empty.ok).toBe(false);
  });
});

describe("only ever added to", () => {
  it("the Worker's role cannot change or delete an item", async () => {
    const { d } = await twoFirms();
    expect((await d.asAppOfFirm("UPDATE feedback_items SET description = 'changed'", [], FIRM_A)).error).toMatch(/permission denied/);
    expect((await d.asAppOfFirm("DELETE FROM feedback_items", [], FIRM_A)).error).toMatch(/permission denied/);
  });

  it("not even the owner can change, delete or empty the table", async () => {
    const { q } = await twoFirms();
    for (const text of ["UPDATE feedback_items SET description = 'changed'", "DELETE FROM feedback_items", "TRUNCATE feedback_items"]) {
      expect(await q(text).then(() => "changed", (e: Error) => e.message), text).toMatch(/IMMUTABLE/);
    }
    expect((await q("SELECT count(*)::int AS n FROM feedback_items"))[0]!.n).toBe(2);
  });

  it("the ID and the time are the database's, whatever an insert says", async () => {
    const { d } = await twoFirms();
    const r = await d.asAppOfFirm("INSERT INTO feedback_items (id, kind, description, created_at) VALUES ('00000000-0000-4000-8000-000000000001', 'bug', 'Made-up: my own ID and time.', '2000-01-01T00:00:00Z') RETURNING id::text AS id, created_at > now() - interval '1 hour' AS recent", [], FIRM_A);
    expect(r.ok).toBe(true);
    expect(r.rows![0]!.id).not.toBe("00000000-0000-4000-8000-000000000001");
    expect(r.rows![0]!.recent).toBe(true);
  });
});

describe("what an item may hold", () => {
  const tryAdd = (d: Db, kind: string, description: string, correlationId: string | null = null) => d.asAppOfFirm("INSERT INTO feedback_items (kind, description, correlation_id) VALUES ($1, $2, $3)", [kind, description, correlationId], FIRM_A);

  it("a kind of bug, request, praise or confusion, and nothing else", async () => {
    const { d } = await twoFirms();
    for (const k of ["bug", "request", "praise", "confusion"]) expect((await tryAdd(d, k, `Made-up ${k}.`)).ok, k).toBe(true);
    for (const k of ["complaint", "Bug", ""]) expect((await tryAdd(d, k, "Made-up.")).error, k).toMatch(/check constraint/);
  });

  it("a short description: 1 to 500 characters, not blank", async () => {
    const { d } = await twoFirms();
    expect((await tryAdd(d, "bug", "x".repeat(500))).ok).toBe(true);
    for (const text of ["", "   ", "x".repeat(501)]) expect((await tryAdd(d, "bug", text)).error, `${text.length} characters`).toMatch(/check constraint/);
  });

  it("no email address, even if the Worker's own check were skipped", async () => {
    const { d } = await twoFirms();
    expect((await tryAdd(d, "bug", "Made-up: write to someone@example.test about it.")).error).toMatch(/check constraint/);
  });

  it("a job's ID in the same shape as the usage rows', or none", async () => {
    const { d } = await twoFirms();
    expect((await tryAdd(d, "bug", "Made-up.", "mcp-3f2a")).ok).toBe(true);
    expect((await tryAdd(d, "bug", "Made-up.", "has spaces")).error).toMatch(/check constraint/);
  });
});

describe("a job is found only in the firm's own usage rows", () => {
  it("firm A finds its own job, never firm B's", async () => {
    const { d, store } = await twoFirms();
    for (const firm of [FIRM_A, FIRM_B]) {
      await writeUsage(d.records, firm, { jobs: [{ correlationId: `${firm}-job`, kind: "mcp_call", clientId: "client-x", month: "2026-11", what: "what_needs_me", startedAt: "2026-12-18T10:00:00.000Z" }], calls: [], entries: [], outcomes: [], signed: [] });
    }
    expect(await store.job(FIRM_A, `${FIRM_A}-job`)).toEqual({ clientId: "client-x" });
    expect(await store.job(FIRM_A, `${FIRM_B}-job`)).toBeNull();
    expect(await store.job(FIRM_A, "no-such-job")).toBeNull();
  });
});

describe("the founder's weekly read, as the report role", () => {
  it("reads every firm's items, read only, and adds none", async () => {
    const { d } = await twoFirms();
    const r = await asReporter(d, "SELECT firm_id FROM feedback_items ORDER BY firm_id");
    expect(r.ok && r.rows.map((x: Record<string, unknown>) => x.firm_id)).toEqual([FIRM_A, FIRM_B]);
    const add = await asReporter(d, "INSERT INTO feedback_items (firm_id, kind, description) VALUES ($1, 'bug', 'Made-up.')", [FIRM_A]);
    expect(add.ok).toBe(false);
  });

  it("prints the week's items grouped by kind, with firm, job, words and time, and leaves out other weeks", async () => {
    const { d, q } = await twoFirms();
    // The owner puts in three made-up items at fixed times (the database's own time is today's), past the immutability
    // trigger's reach: it refuses changes, not inserts.
    await q(`INSERT INTO feedback_items (firm_id, kind, correlation_id, description) VALUES
      ($1, 'confusion', 'mcp-0001', 'Made-up: which month does the screen show?'),
      ($2, 'bug', NULL, 'Made-up: the link "expired" too soon.'),
      ($1, 'request', NULL, 'Made-up: last week''s item.')`, [FIRM_A, FIRM_B]);
    // Their times, set as the owner with the trigger off for this one statement: the only way to make a past week.
    await q("ALTER TABLE feedback_items DISABLE TRIGGER USER");
    await q("UPDATE feedback_items SET created_at = '2026-12-09T10:00:00Z' WHERE correlation_id = 'mcp-0001'");
    await q("UPDATE feedback_items SET created_at = '2026-12-08T09:00:00Z' WHERE description LIKE 'Made-up: the link%'");
    await q("UPDATE feedback_items SET created_at = '2026-12-01T09:00:00Z' WHERE description LIKE 'Made-up: last week%'");
    await q("ALTER TABLE feedback_items ENABLE TRIGGER USER");
    const c = await d.ownerPool.connect();
    try {
      const week = await runFeedbackWeek(c, "2026-12-07");
      expect(week.items.map((i) => [i.kind, i.firmId, i.correlationId])).toEqual([["bug", FIRM_B, null], ["confusion", FIRM_A, "mcp-0001"]]);
      const text = feedbackWeekText(week);
      expect(text).toContain("2026-12-07 to 2026-12-14");
      expect(text.indexOf("bug (1)")).toBeLessThan(text.indexOf("request (0)"));
      expect(text).toContain("confusion (1)");
      expect(text).toContain(`firm ${FIRM_A}, job mcp-0001`);
      expect(text).toContain('"Made-up: the link \\"expired\\" too soon."');
      expect(text).not.toContain("last week");
      // It ran read only: the connection is back to the owner, and nothing was written.
      expect((await c.query("SELECT current_user = session_user AS back")).rows[0].back).toBe(true);
    } finally {
      c.release();
    }
  });

  // Step 26, item 6: an AI-played rehearsal firm's feedback is never read as a real firm's. Each of its items carries the label.
  it("labels each item from a rehearsal firm, and only those", async () => {
    const { d, q } = await twoFirms();
    await q("INSERT INTO door_firms (firm_id, exception_limit, rehearsal) VALUES ($1, '1000.00', true), ($2, '1000.00', false)", [FIRM_A, FIRM_B]);
    const monday = (await q("SELECT to_char(date_trunc('week', now() AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS monday"))[0]?.monday;
    const c = await d.ownerPool.connect();
    try {
      const week = await runFeedbackWeek(c, String(monday));
      expect(week.items.map((i) => [i.firmId, i.rehearsal])).toEqual([[FIRM_A, true], [FIRM_B, false]]);
      const text = feedbackWeekText(week);
      const lineOf = (firm: string) => text.split("\n").find((l) => l.includes(`firm ${firm},`)) ?? "";
      expect(lineOf(FIRM_A)).toContain("[Rehearsal with an AI-played client, not a pilot]");
      expect(lineOf(FIRM_B)).not.toContain("Rehearsal");
      expect(text).toContain("1 of them from rehearsal firms");
    } finally {
      c.release();
    }
  });

  it("refuses a week that does not start on a Monday", async () => {
    const { d } = await twoFirms();
    const c = await d.ownerPool.connect();
    try {
      await expect(runFeedbackWeek(c, "2026-12-08")).rejects.toThrow(/Monday/);
    } finally {
      c.release();
    }
  });
});

// Step 28, debt audit A9: the list grew with every item ever given. It now returns at most FEEDBACK_LIST_MOST
// items, newest first, so a screen that shows it reads a bounded number of rows.
describe("the list is bounded (step 28, A9)", () => {
  it("returns at most the limit, newest first", async () => {
    const w = await db();
    await w.setUp();
    const store = postgresFeedback(w.d.records);
    for (let i = 1; i <= 7; i++) await store.add(FIRM_A, { kind: "bug", correlationId: null, description: `Made-up item ${i}` });
    const got = await store.list(FIRM_A, 5);
    expect(got.map((x) => x.description)).toEqual(["Made-up item 7", "Made-up item 6", "Made-up item 5", "Made-up item 4", "Made-up item 3"]);
  });
});
