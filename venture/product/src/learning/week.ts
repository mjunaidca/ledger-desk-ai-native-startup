// Step 43: what one firm's week does for each of its clients, apart from Cloudflare's Workflow so it can be tested: a dream, then
// the gate for every candidate that has no report yet, then the ways of working its case files hold. The gate's part includes a
// candidate from an earlier week whose gate could not run: a later dream never proposes the same lesson on the same evidence
// again, so one left behind here would be lost.
import type { RecordsConnection } from "../db/records-connection";
import type { BooksRef } from "../dsor/types";
import { errorKind } from "../privacy/clean";

export interface WeekDeps {
  dream(clientId: string): Promise<unknown>;
  waiting(clientId: string): Promise<string[]>;
  gate(clientId: string, candidateId: string): Promise<unknown>;
  /** `error` is the error's name and code, never its message. */
  failed(what: "dream" | "gate" | "procedures", error: string): void;
  /** Ways of working that came back in the case files, proposed for the expert. No model is asked. */
  procedures(clientId: string): Promise<unknown>;
}

/** The candidates of one client that the gate has not answered, the oldest first. */
export async function waitingForGate(deps: { sql: Pick<RecordsConnection, "learning"> }, books: BooksRef): Promise<string[]> {
  return deps.sql.learning.tx<string[]>("lesson_gate", books, async (q) =>
    (await q("SELECT c.candidate_id::text AS id FROM lesson_candidates c WHERE NOT EXISTS (SELECT 1 FROM lesson_gate_reports r WHERE r.firm_id = c.firm_id AND r.client_id = c.client_id AND r.candidate_id = c.candidate_id) ORDER BY c.at, c.candidate_id")).map((r) => String(r.id)));
}

/** One failure, of a dream or of one candidate's gate, leaves everything else its turn. */
export async function learnThisWeek(d: WeekDeps, clientIds: readonly string[]): Promise<void> {
  for (const clientId of clientIds) {
    try { await d.dream(clientId); } catch (e) { d.failed("dream", errorKind(e)); }
    let ids: string[] = [];
    try { ids = await d.waiting(clientId); } catch (e) { d.failed("gate", errorKind(e)); }
    for (const id of ids) {
      try { await d.gate(clientId, id); } catch (e) { d.failed("gate", errorKind(e)); }
    }
    try { await d.procedures(clientId); } catch (e) { d.failed("procedures", errorKind(e)); }
  }
}

// Assumed by Claude:
// - A candidate whose gate fails every week is tried every week. A dream proposes at most twenty, so that stays small.
