// Step 44: what the reviewer's page shows (src/api/lessons.ts). Read as the app's own role, behind the firm's and the client's walls.
import type { RecordsConnection } from "../db/records-connection";
import type { BooksRef } from "../dsor/types";
import { type LessonState, lessonStates, measure, releaseNow, type Side } from "./releases";

export interface LessonLine {
  candidateId: string;
  /** Set once a reviewer approved it. */
  memoryId: string | null;
  state: LessonState;
  /** Null until the privacy filter has read it, and for good once the filter found something in it, also in a release's later check. */
  lesson: string | null;
  /** The finished months behind it. */
  months: string[];
  /** The gate's answer: how many held-out cases it was tried on, and what the judge said. */
  gate: { result: "passed" | "rejected"; cases: number; targets: number; targetsRight: number; broken: number; judgeWhy: string | null; /** Where the privacy filter would hide something in it, such as "name: private_person". */ hidden: string[] } | null;
  releases: number[];
}
export async function lessonLines(sql: Pick<RecordsConnection, "ledger">, books: BooksRef): Promise<LessonLine[]> {
  const states = new Map((await lessonStates(sql, books)).map((s) => [s.candidateId, s]));
  const rows = await sql.ledger.tx(books, (q) => q(`
    SELECT k.candidate_id::text AS id, k.lesson, (SELECT m.memory_id::text FROM memory m WHERE m.candidate_id = k.candidate_id LIMIT 1) AS memory_id,
      ARRAY(SELECT e.month FROM experience e WHERE e.job_id = ANY (k.evidence_jobs) ORDER BY e.month) AS months,
      g.result, g.cases, g.targets, g.targets_right, cardinality(g.broken) AS broken, g.judge_why,
      -- The judge is asked only after the filter read the lesson and found nothing (gate.ts).
      EXISTS (SELECT 1 FROM lesson_gate_reports x WHERE x.candidate_id = k.candidate_id AND x.judge_ok IS NOT NULL) AS read,
      ARRAY(SELECT h FROM lesson_gate_reports x, unnest(x.hidden_why) h WHERE x.candidate_id = k.candidate_id
        UNION SELECT h FROM release_checks c, unnest(c.hidden_why) h WHERE c.unclean_lessons && ARRAY(SELECT m.memory_id FROM memory m WHERE m.candidate_id = k.candidate_id) ORDER BY 1) AS hidden_why
    FROM lesson_candidates k LEFT JOIN LATERAL (SELECT x.* FROM lesson_gate_reports x WHERE x.candidate_id = k.candidate_id ORDER BY x.try DESC LIMIT 1) g ON true
    WHERE k.firm_id = $1 AND k.client_id = $2 ORDER BY k.at DESC, k.candidate_id`, [books.firmId, books.clientId]));
  return rows.flatMap((r) => {
    const s = states.get(String(r.id));
    // Proposed between the two reads: it shows the next time the page is opened.
    if (!s) return [];
    return [{
      candidateId: s.candidateId, memoryId: r.memory_id as string | null, state: s.state, lesson: r.read && !(r.hidden_why as string[]).length ? String(r.lesson) : null, months: r.months as string[], releases: s.releases,
      gate: r.result ? { result: r.result as "passed" | "rejected", cases: Number(r.cases), targets: Number(r.targets), targetsRight: Number(r.targets_right), broken: Number(r.broken), judgeWhy: r.judge_why as string | null, hidden: r.hidden_why as string[] } : null,
    }];
  });
}

export interface FirmReleases {
  active: number;
  canary: number | null;
  /** How the jobs on the release being tried compare with the others. Null while none is tried. */
  compared: { canary: Side; current: Side } | null;
  /** The newest first. What is in one shows only beside the lessons of one's own clients. */
  all: Array<{ no: number; at: string; tried: boolean; rolledBack: boolean }>;
  /** False until Ledger Desk set the firm's share and stop rules. */
  canTry: boolean;
}
export async function firmReleases(sql: Pick<RecordsConnection, "tx">, firmId: string): Promise<FirmReleases> {
  const now = await releaseNow(sql, firmId);
  const rows = await sql.tx(firmId, (q) => q(`
    SELECT r.release_no AS no, r.at,
      EXISTS (SELECT 1 FROM release_events e WHERE e.release_no = r.release_no) AS tried,
      EXISTS (SELECT 1 FROM release_events e WHERE e.release_no = r.release_no AND e.kind = 'rollback') AS rolled_back
    FROM releases r WHERE r.firm_id = $1 ORDER BY r.release_no DESC LIMIT 20`, [firmId])) as Array<Record<string, unknown>>;
  const [set] = await sql.tx(firmId, (q) => q("SELECT EXISTS (SELECT 1 FROM learning_settings) AS yes")) as Array<Record<string, unknown>>;
  return {
    ...now,
    compared: now.canary === null ? null : await measure(sql, firmId, now.canary),
    all: rows.map((r) => ({ no: Number(r.no), at: new Date(r.at as string).toISOString(), tried: r.tried === true, rolledBack: r.rolled_back === true })),
    canTry: set!.yes === true,
  };
}

// Assumed by Claude:
// - The last 20 releases are enough for the page.
// - Where one check found something in two lessons, each shows both kinds: the check keeps the kinds together.
