// Step 25, the founder's picks of 19 December 2026, tests first: the database's second usage part.
//   - Students' and friends' firms: a mark on the firm record, set only by the founder, read live by the report.
//   - Nudges: the founder records each time they chase a firm (firm and time only), so Day 30 can be "without a nudge".
//   - Who started a month (a person at the firm, or the system), and when each entry was proposed (Day 7).
// Written before src/usage/schema-2.sql and src/usage/founder-marks.ts, and seen failing first. Everything is made up.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { PARTS, setUpDatabase } from "../../src/db/dev-setup";
import { firmsAndMarks, markFirm, recordNudge } from "../../src/usage/founder-marks";
import { writeUsage } from "../../src/usage/postgres-usage";
import type { UsageBatch } from "../../src/usage/usage";
import { freshLedger } from "./harness.mjs";

type Db = Awaited<ReturnType<typeof freshLedger>>;
type Q = (text: string, params?: unknown[]) => Promise<Array<Record<string, unknown>>>;
const open: Db[] = [];
afterEach(async () => {
  for (const d of open.splice(0)) await d.close();
});
const read = (path: string) => readFileSync(decodeURIComponent(new URL(`../../${path}`, import.meta.url).pathname), "utf8");
const PART = "students' and friends' firms, nudges, who started a month and when an entry was proposed (step 25)";

const FIRM_A = "firm-marks-a";
const FIRM_B = "firm-marks-b";
const NOW = new Date("2026-12-19T12:00:00.000Z");

let n = 0;
async function db() {
  const d = await freshLedger();
  open.push(d);
  const q: Q = (text, params) => d.ownerPool.query(text, params).then((r: { rows: Array<Record<string, unknown>> }) => r.rows);
  const setUp = () => setUpDatabase(q, read, {}, { worker: `t_mw_${process.pid}_${++n}`, auth: `t_ma_${process.pid}_${n}` });
  return { d, q, setUp };
}
/** Two made-up firms on the firm record, as sign-in makes them. */
async function twoFirms() {
  const w = await db();
  await w.setUp();
  for (const f of [FIRM_A, FIRM_B]) await w.q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ($1, '1000.00')", [f]);
  return w;
}
/** One connection as the founder's script uses it: a transaction of its own. */
async function owner<T>(d: Db, fn: (c: { query: (t: string, p?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }> }) => Promise<T>): Promise<T> {
  const c = await d.ownerPool.connect();
  try {
    return await fn(c);
  } finally {
    c.release();
  }
}
/**
 * The local test owner is a superuser and passes every wall. This role is stricter than the dev branch's owner (which
 * has BYPASSRLS, rehearsal of 19 December 2026): the owner's rights on these two tables and no way past the walls, so
 * the founder's script is shown to set the firm itself.
 */
async function asNeonLikeOwner<T>(d: Db, q: Q, fn: (c: { query: (t: string, p?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }> }) => Promise<T>): Promise<T> {
  const role = `t_neon_owner_${process.pid}_${++n}`;
  await q(`CREATE ROLE ${role} NOLOGIN NOSUPERUSER NOBYPASSRLS`);
  await q(`GRANT SELECT, UPDATE ON door_firms TO ${role}; GRANT SELECT, INSERT ON usage_nudges TO ${role}`);
  return owner(d, async (c) => {
    await c.query(`SET ROLE ${role}`);
    try {
      return await fn(c);
    } finally {
      await c.query("RESET ROLE");
    }
  });
}
async function asReporter(d: Db, text: string) {
  return owner(d, async (c) => {
    await c.query("BEGIN");
    try {
      await c.query("SET LOCAL ROLE usage_reporter");
      return await c.query(text).then((r) => ({ ok: true as const, rows: r.rows }), (e: Error) => ({ ok: false as const, error: e.message }));
    } finally {
      await c.query("ROLLBACK");
    }
  });
}
const batch = (over: Partial<UsageBatch>): UsageBatch => ({ jobs: [], calls: [], entries: [], outcomes: [], signed: [], ...over });

describe("the second usage part", () => {
  it("is added after the first, and running again changes nothing", async () => {
    const { q, setUp } = await db();
    const said = await setUp();
    expect(said).toContain(`${PART}: added`);
    expect(said.indexOf(`${PART}: added`)).toBeGreaterThan(said.indexOf("usage rows and the weekly report (step 25): added"));
    const [r] = await q("SELECT relrowsecurity AS on, relforcerowsecurity AS forced FROM pg_class WHERE oid = 'usage_nudges'::regclass");
    expect(r).toEqual({ on: true, forced: true });
    expect(await setUp()).toContain(`${PART}: already there`);
  });

  // Was "is the last part" until step 26's parts came after it (19 December 2026). Now by position.
  it("comes right after the first usage part", () => {
    expect(PARTS[PARTS.findIndex((p) => p.file === "src/usage/schema.sql") + 1]?.name).toBe(PART);
  });
});

describe("students' and friends' firms: a mark on the firm record that only the founder sets", () => {
  it("every firm starts unmarked", async () => {
    const { q } = await twoFirms();
    expect(await q("SELECT firm_id, student_or_friend FROM door_firms ORDER BY firm_id")).toEqual([
      { firm_id: FIRM_A, student_or_friend: false },
      { firm_id: FIRM_B, student_or_friend: false },
    ]);
  });

  it("the founder marks a firm and unmarks it; the other firm is untouched", async () => {
    const { d, q } = await twoFirms();
    expect(await owner(d, (c) => markFirm(c, FIRM_A, true))).toEqual({ firmId: FIRM_A, studentOrFriend: true });
    expect((await q("SELECT firm_id FROM door_firms WHERE student_or_friend")).map((r) => r.firm_id)).toEqual([FIRM_A]);
    await owner(d, (c) => markFirm(c, FIRM_A, false));
    expect((await q("SELECT count(*)::int AS n FROM door_firms WHERE student_or_friend"))[0]!.n).toBe(0);
  });

  it("a firm that does not exist is refused, and nothing changes", async () => {
    const { d, q } = await twoFirms();
    await expect(owner(d, (c) => markFirm(c, "firm-nobody", true))).rejects.toThrow(/No firm with the ID firm-nobody/);
    expect((await q("SELECT count(*)::int AS n FROM door_firms WHERE student_or_friend"))[0]!.n).toBe(0);
  });

  it("works for an owner the walls hold (stricter than the dev branch's owner)", async () => {
    const { d, q } = await twoFirms();
    expect(await asNeonLikeOwner(d, q, (c) => markFirm(c, FIRM_B, true))).toEqual({ firmId: FIRM_B, studentOrFriend: true });
    expect((await q("SELECT firm_id FROM door_firms WHERE student_or_friend")).map((r) => r.firm_id)).toEqual([FIRM_B]);
  });

  it("the Worker's role cannot set it", async () => {
    const { d } = await twoFirms();
    const r = await d.asAppOfFirm("UPDATE door_firms SET student_or_friend = true WHERE firm_id = $1", [FIRM_A], FIRM_A);
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/permission denied/);
  });

  it("the report's role reads every firm's mark, and not the firm's other settings", async () => {
    const { d } = await twoFirms();
    await owner(d, (c) => markFirm(c, FIRM_A, true));
    expect(await asReporter(d, "SELECT firm_id, student_or_friend FROM door_firms ORDER BY firm_id")).toEqual({
      ok: true,
      rows: [{ firm_id: FIRM_A, student_or_friend: true }, { firm_id: FIRM_B, student_or_friend: false }],
    });
    const other = await asReporter(d, "SELECT exception_limit FROM door_firms");
    expect(other.ok).toBe(false);
    expect((await asReporter(d, "UPDATE door_firms SET student_or_friend = false")).ok).toBe(false);
  });

  it("the founder's list shows each firm's ID, its name from sign-in when there is one, and its mark", async () => {
    const { d } = await twoFirms();
    await owner(d, (c) => markFirm(c, FIRM_B, true));
    const list = await owner(d, (c) => firmsAndMarks(c));
    expect(list).toEqual([
      { firmId: FIRM_A, name: null, studentOrFriend: false, rehearsal: false },
      { firmId: FIRM_B, name: null, studentOrFriend: true, rehearsal: false },
    ]);
  });
});

describe("nudges: the founder records each time they chase a firm", () => {
  it("one row: the firm and the time, nothing else", async () => {
    const { d, q } = await twoFirms();
    expect(await owner(d, (c) => recordNudge(c, FIRM_A, "2026-12-18T09:30:00.000Z", NOW))).toEqual({ firmId: FIRM_A, nudgedAt: "2026-12-18T09:30:00.000Z" });
    expect(await q("SELECT firm_id, nudged_at FROM usage_nudges")).toEqual([{ firm_id: FIRM_A, nudged_at: new Date("2026-12-18T09:30:00.000Z") }]);
    const cols = (await q("SELECT column_name FROM information_schema.columns WHERE table_name = 'usage_nudges' ORDER BY ordinal_position")).map((r) => r.column_name);
    expect(cols).toEqual(["firm_id", "nudged_at", "written_at"]);
  });

  it("the same nudge recorded twice is one row", async () => {
    const { d, q } = await twoFirms();
    await owner(d, (c) => recordNudge(c, FIRM_A, "2026-12-18T09:30:00.000Z", NOW));
    await owner(d, (c) => recordNudge(c, FIRM_A, "2026-12-18T09:30:00.000Z", NOW));
    expect((await q("SELECT count(*)::int AS n FROM usage_nudges"))[0]!.n).toBe(1);
  });

  it("refuses a firm that does not exist, a time that is not a time, and a time in the future", async () => {
    const { d, q } = await twoFirms();
    await expect(owner(d, (c) => recordNudge(c, "firm-nobody", "2026-12-18T09:30:00.000Z", NOW))).rejects.toThrow(/No firm with the ID firm-nobody/);
    await expect(owner(d, (c) => recordNudge(c, FIRM_A, "yesterday", NOW))).rejects.toThrow(/not a time/);
    await expect(owner(d, (c) => recordNudge(c, FIRM_A, "2026-12-20T09:30:00.000Z", NOW))).rejects.toThrow(/in the future/);
    expect((await q("SELECT count(*)::int AS n FROM usage_nudges"))[0]!.n).toBe(0);
  });

  it("works for an owner the walls hold (stricter than the dev branch's owner)", async () => {
    const { d, q } = await twoFirms();
    await asNeonLikeOwner(d, q, (c) => recordNudge(c, FIRM_B, "2026-12-18T09:30:00.000Z", NOW));
    expect((await q("SELECT firm_id FROM usage_nudges")).map((r) => r.firm_id)).toEqual([FIRM_B]);
  });

  it("is never changed or deleted, not even by the owner", async () => {
    const { d, q } = await twoFirms();
    await owner(d, (c) => recordNudge(c, FIRM_A, "2026-12-18T09:30:00.000Z", NOW));
    await expect(q("UPDATE usage_nudges SET nudged_at = now()")).rejects.toThrow(/IMMUTABLE/);
    await expect(q("DELETE FROM usage_nudges")).rejects.toThrow(/IMMUTABLE/);
    await expect(q("TRUNCATE usage_nudges")).rejects.toThrow(/IMMUTABLE/);
  });

  it("the Worker's role can neither read nor write one", async () => {
    const { d } = await twoFirms();
    expect((await d.asAppOfFirm("SELECT * FROM usage_nudges", [], FIRM_A)).error).toMatch(/permission denied/);
    expect((await d.asAppOfFirm("INSERT INTO usage_nudges (firm_id, nudged_at) VALUES ($1, now())", [FIRM_A], FIRM_A)).error).toMatch(/permission denied/);
  });

  it("the report's role reads every firm's nudges, and cannot add one", async () => {
    const { d } = await twoFirms();
    await owner(d, (c) => recordNudge(c, FIRM_A, "2026-12-18T09:30:00.000Z", NOW));
    await owner(d, (c) => recordNudge(c, FIRM_B, "2026-12-17T09:30:00.000Z", NOW));
    expect(await asReporter(d, "SELECT firm_id FROM usage_nudges ORDER BY firm_id")).toEqual({ ok: true, rows: [{ firm_id: FIRM_A }, { firm_id: FIRM_B }] });
    expect((await asReporter(d, "INSERT INTO usage_nudges (firm_id, nudged_at) VALUES ('f', now())")).ok).toBe(false);
  });
});

describe("a signed month's open items may be unknown (the founder's row 8, 19 December 2026)", () => {
  it("after the second part, a signed month is kept with no open-item count, and a negative count is still refused", async () => {
    const { q } = await twoFirms();
    const row = (open: number | null, month: string) =>
      q(`INSERT INTO usage_months_signed (firm_id, client_id, month, correlation_id, signed_at, open_items, self_confirmed, sample)
         VALUES ('firm-a', 'client-a', $2, 'job-' || $2, '2026-12-19 10:00Z', $1, false, false)`, [open, month]);
    await row(null, "2026-11");
    expect(await q("SELECT open_items FROM usage_months_signed WHERE month = '2026-11'")).toEqual([{ open_items: null }]);
    await expect(row(-1, "2026-10")).rejects.toThrow(/check constraint/);
  });
});

describe("who started a month, and when an entry was proposed", () => {
  it("a month's job says whether a person or the system started it; other jobs say neither", async () => {
    const { d, q } = await twoFirms();
    await writeUsage(d.records, FIRM_A, batch({
      jobs: [
        { correlationId: "m-person", kind: "month_close", clientId: "client-x", month: "2026-11", what: null, startedAt: "2026-12-07T10:00:00.000Z", startedBy: "person" },
        { correlationId: "m-system", kind: "month_close", clientId: "client-x", month: "2026-10", what: null, startedAt: "2026-12-07T10:00:00.000Z", startedBy: "system" },
        { correlationId: "chat-1", kind: "chat_turn", clientId: "client-x", month: "2026-11", what: null, startedAt: "2026-12-07T10:00:00.000Z" },
      ],
    }));
    expect(await q("SELECT correlation_id, started_by FROM usage_jobs ORDER BY correlation_id")).toEqual([
      { correlation_id: "chat-1", started_by: null },
      { correlation_id: "m-person", started_by: "person" },
      { correlation_id: "m-system", started_by: "system" },
    ]);
  });

  it("the database refuses any other starter, and a starter on a job that is not a month", async () => {
    const { d } = await twoFirms();
    const ins = (kind: string, by: string) => d.asAppOfFirm("INSERT INTO usage_jobs (firm_id, correlation_id, kind, started_at, started_by) VALUES ($1, $2, $3, now(), $4)", [FIRM_A, `j-${kind}-${by}`, kind, by], FIRM_A);
    expect((await ins("month_close", "the-ai")).error).toMatch(/check constraint/);
    expect((await ins("chat_turn", "person")).error).toMatch(/check constraint/);
  });

  it("an entry's link keeps the time it was proposed", async () => {
    const { d, q } = await twoFirms();
    await writeUsage(d.records, FIRM_A, batch({ entries: [{ correlationId: "chat-1", proposalId: "p-1", clientId: "client-x", month: "2026-11", proposedAt: "2026-12-08T09:00:00.000Z" }] }));
    expect(await q("SELECT proposal_id, proposed_at FROM usage_job_entries")).toEqual([{ proposal_id: "p-1", proposed_at: new Date("2026-12-08T09:00:00.000Z") }]);
  });
});

// Assumed by Claude:
// - The founder's list shows the firm's name from sign-in only on the founder's own screen (scripts/founder-marks.sh);
//   no name is ever written to a file. The made-up firms here have no sign-in record, so their name is null.
// - "Not even by the owner": the local owner is a superuser, and the immutability is a trigger, which a superuser does
//   not pass, as in the first usage part's tests.
