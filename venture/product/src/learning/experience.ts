// Step 43: one row for every finished job, and what a person answered in it. Its words go through step 31's privacy module
// first, names hidden too, as the search index does. Experience is evidence for the dream, never an instruction.
import type { RecordsConnection } from "../db/records-connection";
import type { LedgerSql } from "../dsor/adapters/native-postgres";
import type { Approval } from "../dsor/store";
import type { BooksRef, LedgerLine, Proposal } from "../dsor/types";
import type { Clean } from "../privacy/clean";
import { learningOn } from "./budget";
import { isMoveMemo, RECLASSIFICATION_RULE, wordsOfLine } from "../prepare/reclassify";

export interface ExperienceItem {
  source: "reviewer" | "client_document" | "supplier" | "chat" | "worker";
  kind: "answer" | "refused" | "note";
  words: string;
  fromAccount?: string;
  toAccount?: string;
  evidenceId: string;
}
export interface MonthFacts {
  jobId: string;
  month: string;
  outcome: "finished" | "rejected" | "expired";
  correlationId: string;
  finishedAt: string;
  /** IDs, fingerprints and counts only. */
  inputs: Record<string, unknown>;
  output: Record<string, unknown>;
  items: ExperienceItem[];
}

const WORDS_MAX = 500;

/**
 * What the reviewer decided about each line: a posted move is their answer, a rejected one says the account was wrong. One line
 * has one answer, the last one: a move that corrects an earlier move is followed back to the line it began with, and the earlier
 * answer is dropped. A refusal is dropped when the same account was approved for that line in the end. The words are the first
 * line's own, read from the books; the reviewer's name and the reason typed are left out.
 * `entries`: the ledger entry each posted move became, by the proposal's ID.
 */
export function itemsFrom(month: string, proposals: readonly Proposal[], lines: readonly LedgerLine[], approvals: ReadonlyMap<string, Pick<Approval, "approverId">>, entries: ReadonlyMap<string, string>): ExperienceItem[] {
  const subject = `reclassify:${month}:`;
  const moves = proposals.flatMap((p) => {
    const [from, to] = p.entry.lines;
    if (p.entry.ruleId !== RECLASSIFICATION_RULE || !p.entry.subject?.startsWith(subject) || !from || !to) return [];
    return [{ id: p.id, state: p.state, lineId: p.entry.subject.slice(subject.length), from: from.account, to: to.account }];
  });
  const moveOf = new Map(moves.flatMap((m) => (entries.has(m.id) ? [[entries.get(m.id)!, m] as const] : [])));
  /** The line a move began with, and how many moves came before this one. Nothing when that can't be told. */
  const start = (m: (typeof moves)[number]): { line: LedgerLine; after: number } | null => {
    let lineId = m.lineId;
    for (let after = 0; after <= moves.length; after += 1) {
      const line = lines.find((l) => l.id === lineId);
      if (!line) return null;
      const before = line.entryId ? moveOf.get(line.entryId) : undefined;
      // A move's own memo holds the reason a person typed. It is never a line's words.
      if (!before) return isMoveMemo(line.memo) ? null : { line, after };
      // The other side of an earlier move says nothing about where the line belongs.
      if (line.account !== before.to) return null;
      lineId = before.lineId;
    }
    return null;
  };
  const found = moves.flatMap((m) => {
    const s = start(m);
    return s ? [{ ...m, ...s, posted: m.state === "COMMITTED" || m.state === "HANDED_OVER" }] : [];
  });
  const last = new Map<string, (typeof found)[number]>();
  for (const f of found) if (f.posted && f.after >= (last.get(f.line.id)?.after ?? 0)) last.set(f.line.id, f);
  return found.flatMap((f): ExperienceItem[] => {
    const words = wordsOfLine(f.line).slice(0, WORDS_MAX);
    if (!words) return [];
    const final = last.get(f.line.id);
    // An answer needs a person's approval on record. A posted entry without one is no evidence.
    const kind = f === final && approvals.has(f.id) ? "answer" : f.state === "REJECTED" && final?.to !== f.to ? "refused" : null;
    return kind ? [{ source: "reviewer", kind, words, fromAccount: f.from, toAccount: f.to, evidenceId: f.id }] : [];
  });
}

/**
 * One ended month, for a firm whose learning is on (budget.ts). For any other firm nothing is read, passed on or kept.
 * `facts`: reads the month; null while it is not over.
 */
export async function keepMonth(deps: { sql: Pick<RecordsConnection, "tx" | "ledger">; clean: Clean; facts(): Promise<MonthFacts | null> }, books: BooksRef): Promise<"kept" | "already" | "not_over" | "off"> {
  if (!(await learningOn(deps.sql, books.firmId))) return "off";
  const facts = await deps.facts();
  return facts ? recordExperience({ sql: deps.sql.ledger, clean: deps.clean }, books, facts) : "not_over";
}

/** Keeps one job once. The same job again, or two at the same moment, adds nothing. Throws when the words can't be checked. */
export async function recordExperience(deps: { sql: LedgerSql; clean: Clean }, books: BooksRef, f: MonthFacts): Promise<"kept" | "already"> {
  const items: ExperienceItem[] = [];
  for (const i of f.items) {
    const c = await deps.clean("names_too", i.words);
    if (!c.ok) throw new Error(c.say);
    items.push({ ...i, words: c.text.slice(0, WORDS_MAX) });
  }
  return deps.sql.tx(books, async (q) => {
    const made = await q(
      `INSERT INTO experience (firm_id, client_id, job_id, month, outcome, correlation_id, inputs, output, cost, finished_at)
       SELECT $1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, coalesce((SELECT sum(u.cost) FROM usage u WHERE u.firm_id = $1 AND u.correlation_id = $6), 0), $9::timestamptz
       ON CONFLICT DO NOTHING RETURNING job_id`,
      [books.firmId, books.clientId, f.jobId, f.month, f.outcome, f.correlationId, JSON.stringify(f.inputs), JSON.stringify(f.output), f.finishedAt],
    );
    if (!made.length) return "already" as const;
    await q(
      `INSERT INTO experience_items (firm_id, client_id, job_id, n, source, kind, words, from_account, to_account, evidence_id)
       SELECT $1, $2, $3, r.n, r.source, r.kind, r.words, r."fromAccount", r."toAccount", r."evidenceId"
       FROM jsonb_to_recordset($4::jsonb) AS r(n integer, source text, kind text, words text, "fromAccount" text, "toAccount" text, "evidenceId" text)`,
      [books.firmId, books.clientId, f.jobId, JSON.stringify(items.map((i, n) => ({ n: n + 1, ...i })))],
    );
    return "kept" as const;
  });
}

// Assumed by Claude:
// - A job is one client's month (docs/learning-rules.md). A chat turn or a tool call is not a job here.
// - Names are hidden, as in the search index, so a supplier the filter takes for a person can't become a lesson.
// - A reviewer who rejects a move and later approves the same account for that line has shown nothing opposite; the last word counts.
// - A correction made in a later month, or straight in the books, is not followed back: the later month's own answers count then.
// - Once a firm's learning is on, its months that ended before that day are kept too. Before that day nothing is.
// - The cost is what the job's usage rows add up to at that moment; a row that arrives later is not in it.
