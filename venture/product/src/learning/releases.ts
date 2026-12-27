// Step 44: an approved lesson reaches a job only inside a release. The database holds the rules (releases.sql): who may, what a
// release holds, which job gets which release, the verdict and the way back. This file calls it, and does the two things a
// database can't: say what our own code is made of, and read a release's lessons through the privacy filter.
import type { RecordsConnection } from "../db/records-connection";
import type { BooksRef } from "../dsor/types";
import { matterIdFor } from "../month/ids";
import { DEFINITIONS } from "../platform/definitions";
import { MODEL_REGISTRY } from "../platform/models";
import { type Clean, errorKind } from "../privacy/clean";
import { PLANTED_DETAILS, PLANTED_NOTE } from "../privacy/planted";
import { admittedRules } from "../rules/admitted";
import { sha256Hex } from "../search/hash";
import { TYPED_TOOLS } from "../typed-tools/contract";
import type { ToolsInUse } from "./tools-in-use";
import { CHAT_INSTRUCTIONS, CLOSE_INSTRUCTIONS } from "../worker/instructions";
import { type Lesson, standing, suggest } from "./memory";
import { hiddenIn } from "./read-back";
import { matches } from "./words";

type Sql = Pick<RecordsConnection, "tx">;
type Query = Parameters<Parameters<RecordsConnection["tx"]>[1]>[0];

/** The shared layer as it runs now: every version of ours a job depends on. It holds no lesson, because none may be shared. */
export async function sharedManifest(tools: ToolsInUse = TYPED_TOOLS): Promise<string> {
  const worker = DEFINITIONS.at(-1)!;
  return JSON.stringify({
    worker: `${worker.worker}@${worker.version}`,
    instructions: await sha256Hex(CLOSE_INSTRUCTIONS + CHAT_INSTRUCTIONS),
    rulebook: admittedRules().version,
    models: MODEL_REGISTRY.filter((m) => m.status === "active").map((m) => `${m.id}: ${[...m.passed].sort().join(" ")}`).sort(),
    typedTools: tools.map((t) => `${t.name}@${t.version}`).sort(),
  });
}

const one = async (q: Query, text: string, params: unknown[]) => (await q(text, params))[0]!.out;

export interface ReleaseNow { active: number; canary: number | null }
export const releaseNow = (sql: Sql, firmId: string): Promise<ReleaseNow> =>
  sql.tx<ReleaseNow>(firmId, async (q) => {
    const [r] = await q("SELECT active_no, canary_no FROM release_now()");
    return { active: Number(r!.active_no), canary: r!.canary_no === null ? null : Number(r!.canary_no) };
  });

/** `yes`, here and below: the ID of the person's sign-off (signoff.ts).
 *  Every lesson of the firm that is approved and still stands, as one numbered release. The same lessons twice are one release. */
export async function makeRelease(sql: Sql, firmId: string, yes: string, tools?: ToolsInUse): Promise<number> {
  const shared = await sharedManifest(tools);
  return sql.tx<number>(firmId, async (q) => Number(await one(q, "SELECT release_make($1::uuid, $2) AS out", [yes, shared])));
}

/** A release's lessons on one client's cases, all together: wrong answers, and lessons that no case proves. */
export function tryRelease(lessons: readonly Lesson[], cases: ReadonlyArray<{ words: string; expected: string | null }>): { wrong: number; unproven: number } {
  const said = cases.map((c) => suggest(lessons, c.words)?.account ?? null);
  const proven = (l: Lesson) => cases.some((c, i) => matches(c.words, l.matchWords) && said[i] !== null && said[i] === c.expected);
  return { wrong: cases.filter((c, i) => said[i] !== null && said[i] !== c.expected).length, unproven: lessons.filter((l) => !proven(l)).length };
}

/** `hidden`: where the filter would hide something in a lesson, and what kind, never the words. */
export interface Checked { passed: boolean; clients: number; hidden: string[] }
/**
 * The check a release must pass, and pass again when a client's cases change. Step 31's planted details must be hidden; the
 * filter must find no personal detail in a lesson (read-back.ts), and which lessons it found one in is kept; and today's held-out cases must come out right with all the
 * release's lessons together, because each one passed its own gate beside others, on that day's cases. For each client and set
 * of cases a pass and a failure are both kept, as the gate's role, and a failure counts whichever came first: a release isn't
 * asked again until it passes, and an old pass doesn't hide a new failure. Nothing is written while the filter is down.
 * This reads the lessons alone. That no personal detail reaches a model, a log or a table is step 31's own suite, in the tests.
 */
export async function checkRelease(deps: { sql: Pick<RecordsConnection, "tx" | "learning">; clean: Clean }, firmId: string, no: number): Promise<Checked> {
  const hidden = await deps.clean("names_too", PLANTED_NOTE);
  if (!hidden.ok) throw new Error(hidden.say);
  const planted = Object.values(PLANTED_DETAILS);
  const caught = planted.filter((p) => !hidden.text.includes(p)).length;
  const clients = await deps.sql.tx<string[]>(firmId, async (q) => (await q("SELECT client_id FROM door_clients WHERE firm_id = $1 ORDER BY client_id", [firmId])).map((r) => String(r.client_id)));
  const out = { passed: true, clients: 0, hidden: new Set<string>() };
  for (const clientId of clients) {
    const books: BooksRef = { firmId, clientId };
    const { lessons, today, cases } = await deps.sql.learning.tx<{ lessons: Array<Record<string, unknown>>; today: Lesson[]; cases: Array<Record<string, unknown>> }>("lesson_gate", books, async (q) => ({
      lessons: await q("SELECT m.memory_id::text AS id, m.lesson FROM release_lessons l JOIN memory m ON m.memory_id = l.memory_id AND m.version = l.memory_version WHERE l.release_no = $1 ORDER BY m.memory_id", [no]),
      today: await standing(q, books),
      cases: await q("SELECT set_version, words, expected_account FROM lesson_cases WHERE split = 'held_out' AND set_version = (SELECT max(set_version) FROM lesson_cases) ORDER BY case_id"),
    }));
    if (!lessons.length) continue;
    const cleaned = async (text: string) => {
      const c = await deps.clean("names_too", text);
      if (!c.ok) throw new Error(c.say);
      return c.text;
    };
    const unclean: string[] = [];
    const why = new Set<string>();
    for (const l of lessons) {
      const found = await hiddenIn(deps.clean, String(l.lesson));
      if (found.length) unclean.push(String(l.id));
      for (const f of found) why.add(f), out.hidden.add(f);
    }
    const tries = [];
    // A person wrote the cases, so they pass the privacy step here, as in the gate.
    for (const c of cases) tries.push({ words: await cleaned(String(c.words)), expected: c.expected_account as string | null });
    // A lesson taken back since is shown to nobody, so it is not tried.
    const { wrong, unproven } = tryRelease(today.filter((l) => lessons.some((x) => x.id === l.memoryId)), tries);
    const set = Number(cases[0]?.set_version ?? 0);
    const passed = await deps.sql.learning.tx<boolean>("lesson_gate", books, async (q) => {
      await q("INSERT INTO release_checks (firm_id, client_id, release_no, planted, hidden, lessons, unclean, hidden_why, set_version, cases, wrong, unproven, passed, unclean_lessons) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::text[], $9, $10, $11, $12, $13, $14::uuid[]) ON CONFLICT DO NOTHING",
        [firmId, clientId, no, planted.length, caught, lessons.length, unclean.length, [...why].sort(), set, tries.length, wrong, unproven, caught === planted.length && unclean.length === 0 && wrong === 0 && unproven === 0, unclean]);
      return (await q("SELECT bool_and(passed) AS passed FROM release_checks WHERE release_no = $1 AND set_version = $2 AND cases = $3", [no, set, tries.length]))[0]!.passed === true;
    });
    out.passed &&= passed;
    out.clients += 1;
  }
  return { passed: out.passed && out.clients > 0, clients: out.clients, hidden: [...out.hidden].sort() };
}

/** Before a release is tried or given to every job: a pass it has may be from an older privacy filter, so today's reads its lessons
 *  first. A no is kept, and the database then refuses the release (RELEASE_NOT_CLEAN). */
export async function readToday(deps: { sql: Pick<RecordsConnection, "tx" | "learning">; clean: Clean }, firmId: string, no: number): Promise<void> {
  await checkRelease(deps, firmId, no).catch(() => { throw new Error("RELEASE_NOT_CHECKED: the privacy filter could not read this release's lessons"); });
}
/** `over`: the release in use that the person was looking at. */
export const startCanary = (sql: Sql, firmId: string, o: { no: number; over: number; yes: string }) => sql.tx<string>(firmId, async (q) => String(await one(q, "SELECT release_canary($1::uuid, $2, $3) AS out", [o.yes, o.no, o.over])));
export const promote = (sql: Sql, firmId: string, o: { no: number; yes: string }) => sql.tx<string>(firmId, async (q) => String(await one(q, "SELECT release_promote($1::uuid, $2) AS out", [o.yes, o.no])));
/** It names the release to leave, so a second press goes back no further. */
export const rollBack = (sql: Sql, firmId: string, o: { no: number; yes: string }) => sql.tx<string>(firmId, async (q) => String(await one(q, "SELECT release_rollback($1::uuid, $2) AS out", [o.yes, o.no])));
export const reportCritical = (sql: Pick<RecordsConnection, "ledger">, books: BooksRef, o: { month: string; yes: string }) =>
  sql.ledger.tx(books, async (q) => String(await one(q, "SELECT release_report_critical($1::uuid, $2) AS out", [o.yes, matterIdFor({ ...books, month: o.month })])));

export interface Side { jobs: number; corrected: number; critical: number; withMinutes: number; minutes: number | null; cost: number | null }
export const measure = (sql: Sql, firmId: string, no: number) => sql.tx<{ canary: Side; current: Side }>(firmId, async (q) => (await one(q, "SELECT release_measure($1) AS out", [no])) as never);

export type Settled = "none" | "waiting" | "ok" | "worse" | "failed";
/** What the database decides at night: a canary that is worse, or a release that fails today's cases, is rolled back. Nothing is ever promoted here. */
export async function settleCanary(sql: Sql, firmId: string): Promise<Settled> {
  const said = (await sql.tx<string>(firmId, async (q) => String(await one(q, "SELECT release_settle() AS out", [])))) as Settled;
  if (said === "worse" || said === "failed") console.error(JSON.stringify({ event: "release_rolled_back", firm: firmId, say: said === "worse" ? "The canary was worse than the release in use, so it was rolled back." : "A release failed its nightly check, on the client's test cases or the privacy filter, so it was rolled back." }));
  return said;
}
/** The whole nightly look: the releases that jobs get are tried on today's cases first. A filter that is down stops only that part. */
export async function settleTonight(deps: { sql: Pick<RecordsConnection, "tx" | "learning">; clean: Clean }, firmId: string): Promise<Settled> {
  const now = await releaseNow(deps.sql, firmId);
  try {
    for (const no of [now.canary, now.active]) if (no) await checkRelease(deps, firmId, no);
  } catch (e) {
    console.warn(JSON.stringify({ event: "release_not_checked", firm: firmId, error: errorKind(e) }));
  }
  return settleCanary(deps.sql, firmId);
}

/** The lessons this month's job may be shown: those of the release it got the first time it asked, for good. None while the firm's learning is off. */
export async function lessonsForJob(q: Query, books: BooksRef, month: string, shared: string): Promise<string[]> {
  const no = Number(await one(q, "SELECT CASE WHEN learning_off() THEN 0 ELSE release_of_job($1, $2) END AS out", [matterIdFor({ ...books, month }), shared]));
  if (no === 0) return [];
  return (await q("SELECT memory_id::text AS id FROM release_lessons WHERE firm_id = $1 AND client_id = $2 AND release_no = $3", [books.firmId, books.clientId, no])).map((r) => String(r.id));
}

export type LessonState = "proposed" | "rejected" | "gated" | "approved" | "canary" | "released" | "retired";
/** Where each of a client's candidates is now. Worked out from the records each time, so it can't disagree with them. */
export const lessonStates = (sql: Pick<RecordsConnection, "ledger">, books: BooksRef): Promise<Array<{ candidateId: string; state: LessonState; releases: number[] }>> =>
  sql.ledger.tx(books, async (q) =>
    (await q(`
      SELECT k.candidate_id::text AS id, r.nos, CASE
        WHEN g.result IS NULL THEN 'proposed' WHEN g.result = 'rejected' THEN 'rejected' WHEN m.memory_id IS NULL THEN 'gated'
        WHEN m.status <> 'verified' OR m.valid_until <= now() THEN 'retired'
        WHEN now_.active_no = ANY (r.nos) THEN 'released' WHEN now_.canary_no = ANY (r.nos) THEN 'canary'
        WHEN EXISTS (SELECT 1 FROM release_events e WHERE e.firm_id = $1 AND e.release_no = ANY (r.nos) AND e.kind <> 'canary') THEN 'retired' ELSE 'approved' END AS state
      FROM lesson_candidates k CROSS JOIN release_now() now_
      LEFT JOIN LATERAL (SELECT x.* FROM lesson_gate_reports x WHERE x.candidate_id = k.candidate_id ORDER BY x.try DESC LIMIT 1) g ON true
      LEFT JOIN LATERAL (SELECT x.* FROM memory x WHERE x.candidate_id = k.candidate_id ORDER BY x.version DESC LIMIT 1) m ON true
      LEFT JOIN LATERAL (SELECT coalesce(array_agg(l.release_no ORDER BY l.release_no), '{}') AS nos FROM release_lessons l WHERE l.candidate_id = k.candidate_id) r ON true
      WHERE k.firm_id = $1 AND k.client_id = $2 ORDER BY k.at, k.candidate_id`, [books.firmId, books.clientId]))
      .map((r) => ({ candidateId: String(r.id), state: r.state as LessonState, releases: (r.nos as unknown[]).map(Number) })));

// Assumed by Claude:
// - A deploy changes the shared layer for every firm at once. Each job records which one it started on, but a job can't stay on old code.
