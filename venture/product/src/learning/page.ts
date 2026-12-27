// Step 44: what the reviewer's page shows (src/api/lessons.ts). Read as the app's own role, behind the firm's and the client's walls.
import type { RecordsConnection } from "../db/records-connection";
import type { BooksRef } from "../dsor/types";
import type { Today } from "./read-today";
import { type LessonState, lessonStates, measure, releaseNow, type Side } from "./releases";

export interface LessonLine {
  candidateId: string;
  /** Set once a reviewer approved it. */
  memoryId: string | null;
  state: LessonState;
  /** Null until the privacy filter has read it, today's too (read-today.ts), and for good once the filter found something in it, also in a release's later check. */
  lesson: string | null;
  /** The finished months behind it. */
  months: string[];
  /** The gate's answer: how many held-out cases it was tried on, and what the judge said. The judge's words can repeat the lesson's, so they show only with it. */
  gate: { result: "passed" | "rejected"; cases: number; targets: number; targetsRight: number; broken: number; judgeWhy: string | null; /** Where the privacy filter would hide something in it, such as "name: private_person". */ hidden: string[] } | null;
  releases: number[];
}
/** A release's check found something in lesson k. A check that found more than it names (from before it kept a list) may mean any lesson of its release. */
const FOUND_IN_IT = `EXISTS (SELECT 1 FROM memory m WHERE m.candidate_id = k.candidate_id AND (m.memory_id = ANY (c.unclean_lessons)
        OR (c.unclean > cardinality(c.unclean_lessons) AND EXISTS (SELECT 1 FROM release_lessons l WHERE l.release_no = c.release_no AND l.memory_id = m.memory_id))))`;

/** `until`: when the page stops waiting for the filter. A lesson that was not read by then is there without its words. */
export async function lessonLines(sql: Pick<RecordsConnection, "ledger">, books: BooksRef, today: Today, until = Number.POSITIVE_INFINITY): Promise<LessonLine[]> {
  const states = new Map((await lessonStates(sql, books)).map((s) => [s.candidateId, s]));
  const rows = await sql.ledger.tx(books, (q) => q(`
    SELECT k.candidate_id::text AS id, k.lesson, (SELECT m.memory_id::text FROM memory m WHERE m.candidate_id = k.candidate_id LIMIT 1) AS memory_id,
      ARRAY(SELECT e.month FROM experience e WHERE e.job_id = ANY (k.evidence_jobs) ORDER BY e.month) AS months,
      g.result, g.cases, g.targets, g.targets_right, cardinality(g.broken) AS broken, g.judge_why,
      -- The judge is asked only after the filter read the lesson and found nothing (gate.ts).
      EXISTS (SELECT 1 FROM lesson_gate_reports x WHERE x.candidate_id = k.candidate_id AND x.judge_ok IS NOT NULL)
        AND NOT EXISTS (SELECT 1 FROM release_checks c WHERE ${FOUND_IN_IT}) AS shown,
      ARRAY(SELECT h FROM lesson_gate_reports x, unnest(x.hidden_why) h WHERE x.candidate_id = k.candidate_id
        UNION SELECT h FROM release_checks c, unnest(c.hidden_why) h WHERE ${FOUND_IN_IT} ORDER BY 1) AS hidden_why
    FROM lesson_candidates k LEFT JOIN LATERAL (SELECT x.* FROM lesson_gate_reports x WHERE x.candidate_id = k.candidate_id ORDER BY x.try DESC LIMIT 1) g ON true
    WHERE k.firm_id = $1 AND k.client_id = $2 ORDER BY k.at DESC, k.candidate_id`, [books.firmId, books.clientId]));
  // The filter takes one text at a time. What it can't read, or not in time, is not shown.
  const read = new Map<string, { hidden: string[]; why: string | null }>();
  for (const r of rows) {
    if (r.shown !== true || (r.hidden_why as string[]).length) continue;
    const left = Math.min(until - Date.now(), 60_000);
    if (left <= 0) break;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const said = await Promise.race([
      (async () => ({ hidden: await today.hidden(String(r.lesson)), why: r.judge_why === null ? null : await today.words(String(r.judge_why)) }))().catch(() => null),
      new Promise<null>((done) => { timer = setTimeout(() => done(null), left); }),
    ]);
    clearTimeout(timer);
    // One that is down would only make the others wait too.
    if (!said) break;
    read.set(String(r.id), said);
  }
  return rows.flatMap((r) => {
    const s = states.get(String(r.id));
    // Proposed between the two reads: it shows the next time the page is opened.
    if (!s) return [];
    const now = read.get(String(r.id));
    const shown = now !== undefined && !now.hidden.length;
    return [{
      candidateId: s.candidateId, memoryId: r.memory_id as string | null, state: s.state, lesson: shown ? String(r.lesson) : null, months: r.months as string[], releases: s.releases,
      gate: r.result ? { result: r.result as "passed" | "rejected", cases: Number(r.cases), targets: Number(r.targets), targetsRight: Number(r.targets_right), broken: Number(r.broken), judgeWhy: shown ? now.why : null, hidden: (r.hidden_why as string[]).length ? (r.hidden_why as string[]) : (now?.hidden ?? []) } : null,
    }];
  });
}

export interface FirmReleases {
  active: number;
  canary: number | null;
  /** Which trial that is. The same release tried a second time has a higher number. Null while none is tried. */
  trial: number | null;
  /** How the jobs on the release being tried compare with the others. Null while none is tried. */
  compared: { canary: Side; current: Side } | null;
  /** The newest first. What is in one shows only beside the lessons of one's own clients. */
  all: Array<{ no: number; at: string; tried: boolean; rolledBack: boolean }>;
  /** False until Ledger Desk set the firm's share and stop rules, and while the firm's learning is off. */
  canTry: boolean;
  /** Ledger Desk switched the firm's learning off: nothing new is approved, released, tried or suggested. */
  off: boolean;
  /** How many finished months each side needs, with known review minutes. Null until the founder set it. */
  needs: number | null;
}
export async function firmReleases(sql: Pick<RecordsConnection, "tx">, firmId: string): Promise<FirmReleases> {
  const now = await releaseNow(sql, firmId);
  const rows = await sql.tx(firmId, (q) => q(`
    SELECT r.release_no AS no, r.at,
      EXISTS (SELECT 1 FROM release_events e WHERE e.release_no = r.release_no) AS tried,
      EXISTS (SELECT 1 FROM release_events e WHERE e.release_no = r.release_no AND e.kind = 'rollback') AS rolled_back
    FROM releases r WHERE r.firm_id = $1 ORDER BY r.release_no DESC LIMIT 20`, [firmId])) as Array<Record<string, unknown>>;
  const [set] = await sql.tx(firmId, (q) => q("SELECT (SELECT s.min_jobs FROM learning_settings s ORDER BY s.n DESC LIMIT 1) AS needs, learning_off() AS off")) as Array<Record<string, unknown>>;
  const compared = now.canary === null ? null : await measure(sql, firmId, now.canary);
  // Read last. Trials only count up, so a number that is still the one read before means that nothing above is from a later trial.
  const [last] = await sql.tx(firmId, (q) => q("SELECT max(e.n) AS n FROM release_events e WHERE e.firm_id = $1 AND e.kind = 'canary'", [firmId])) as Array<Record<string, unknown>>;
  return {
    ...now,
    trial: now.canary === null ? null : Number(last!.n),
    compared,
    all: rows.map((r) => ({ no: Number(r.no), at: new Date(r.at as string).toISOString(), tried: r.tried === true, rolledBack: r.rolled_back === true })),
    canTry: set!.needs !== null && set!.off !== true,
    off: set!.off === true,
    needs: set!.needs === null ? null : Number(set!.needs),
  };
}

// Assumed by Claude:
// - The last 20 releases are enough for the page.
// - Where one check found something in two lessons, each shows both kinds: the check keeps the kinds together.
