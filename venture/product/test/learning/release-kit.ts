// Step 44's made-up firms: each test makes its own, so one test's releases are never another's.
import type { BooksRef } from "../../src/dsor/types";
import { runDream } from "../../src/learning/dream";
import { recordExperience } from "../../src/learning/experience";
import { runGate } from "../../src/learning/gate";
import { checkRelease } from "../../src/learning/releases";
import { testEmbedder } from "../../src/search/embed";
import { testClean } from "../privacy/kit";
import { approveLesson, makeRelease, startCanary } from "./as-person";
import { addCase, facts, MONTHS, said, type World } from "./kit";

/** Made-up suppliers a lesson can be about, each with its account. None is a real business. */
export const SUPPLIERS = { tolvane: "52000", quillmere: "61500", brackworth: "63000" } as const;
export type Supplier = keyof typeof SUPPLIERS;

let made = 0;
/** A firm with two clients, a reviewer who works on both, one who works on neither, and an AI worker. */
export async function newFirm(w: World): Promise<{ id: string; one: BooksRef; two: BooksRef; rev: string }> {
  const id = `rel-${++made}`;
  await w.q("INSERT INTO door_firms (firm_id, exception_limit) VALUES ($1, '100.00')", [id]);
  for (const [i, [u, role, kind]] of [["rev", "reviewer", "human"], ["prep", "preparer", "human"], ["away", "reviewer", "human"], ["ai", "preparer", "ai"]].entries()) await w.q("INSERT INTO door_members (firm_id, user_id, roles, kind, position) VALUES ($1, $2, $3::text[], $4, $5)", [id, `${u}-${id}`, [role], kind, i + 1]);
  for (const c of ["client-1", "client-2"]) {
    await w.q("INSERT INTO door_clients (firm_id, client_id, settings) VALUES ($1, $2, '{\"adapter\":\"fake\"}')", [id, c]);
    for (const u of ["rev", "prep", "ai"]) await w.q("INSERT INTO door_assignments (firm_id, user_id, client_id) VALUES ($1, $2, $3)", [id, `${u}-${id}`, c]);
  }
  return { id, one: { firmId: id, clientId: "client-1" }, two: { firmId: id, clientId: "client-2" }, rev: `rev-${id}` };
}

/** The numbers used in the tests only. They are not the founder's, and say nothing about them. */
export const NUMBERS = { canary_percent: 10, min_jobs: 3, corrected_points: 0, minutes_percent: 0, cost_percent: 0, month_budget_micros: 1_000_000, failed_dreams: 3 };
export async function settings(w: World, firmId: string, over: Partial<typeof NUMBERS> = {}) {
  const s = { ...NUMBERS, ...over };
  await w.q("INSERT INTO learning_settings (firm_id, n, canary_percent, min_jobs, corrected_points, minutes_percent, cost_percent, month_budget_micros, failed_dreams, set_by) SELECT $1, coalesce(max(n), 0) + 1, $2, $3, $4, $5, $6, $7, $8, 'test' FROM learning_settings WHERE firm_id = $1",
    [firmId, s.canary_percent, s.min_jobs, s.corrected_points, s.minutes_percent, s.cost_percent, s.month_budget_micros, s.failed_dreams]);
}

/** Three finished months in which the reviewer placed a line of every supplier. A number stands after the name, as banks write it, so the words behind it are no part of the name. */
export async function past(w: World, books: BooksRef) {
  for (const m of MONTHS.slice(0, 3)) await recordExperience({ sql: w.sql.ledger, clean: testClean }, books, facts(books, m, Object.entries(SUPPLIERS).map(([s, a]) => said(`${s} ${m.slice(5)}18 supply line`, a))));
  for (const [s, a] of Object.entries(SUPPLIERS)) await addCase(w, books, `case-${s}`, "held_out", s, `${s.toUpperCase()} 7781`, a);
}
/** One lesson, from a recorded dream to a reviewer's yes. Returns its memory ID. */
export async function learn(w: World, books: BooksRef, s: Supplier): Promise<string> {
  const { candidates } = await runDream({ sql: w.sql, ask: async () => ({ model: "p", text: JSON.stringify({ lessons: [{ match: [s], account: SUPPLIERS[s] }] }), costMicros: 0n }) }, books, { dreamId: `dream-${s}`, now: new Date() });
  await runGate({ sql: w.sql, clean: testClean, judge: async () => ({ model: "j", text: '{"ok":true,"why":"One supplier."}', costMicros: 0n }) }, books, candidates[0]!, "week-1");
  return approveLesson({ sql: w.sql, clean: testClean, embedder: testEmbedder() }, books, { candidateId: candidates[0]!, by: `rev-${books.firmId}` });
}
/** A release that passed its check, ready to try. */
export async function ready(w: World, firmId: string): Promise<number> {
  const no = await makeRelease(w.sql, firmId, `rev-${firmId}`);
  await checkRelease({ sql: w.sql, clean: testClean }, firmId, no);
  return no;
}
export async function tried(w: World, firmId: string, over = 0): Promise<number> {
  const no = await ready(w, firmId);
  await startCanary(w.sql, firmId, { no, over, by: `rev-${firmId}` });
  return no;
}
/** Puts a release in use without a trial, as the owner: for tests about something else. */
export async function useNow(w: World, firmId: string, no: number) {
  await w.q("INSERT INTO release_events (firm_id, n, kind, release_no, active_no, by_who, why) SELECT $1, coalesce(max(n), 0) + 1, 'promote', $2, $2, 'test', 'asked' FROM release_events WHERE firm_id = $1", [firmId, no]);
}
export async function releaseToAll(w: World, firmId: string) {
  const no = await ready(w, firmId);
  await useNow(w, firmId, no);
  return no;
}

export interface End { corrected?: boolean; /** Null: nobody knows how long the review took. */ minutes?: number | null; cost?: number; outcome?: "finished" | "rejected" | "expired"; words?: string; to?: string }
/** Ends a job that already has its release: its experience row, and the outcome a person's decisions gave it. */
export async function end(w: World, books: BooksRef, month: string, o: End = {}) {
  const f = facts(books, month, o.words ? [said(o.words, o.to!)] : [], { outcome: o.outcome ?? "finished" });
  await w.q("INSERT INTO usage (firm_id, call_id, correlation_id, job_kind, client_id, model, provider, tokens_in, tokens_out, cache_read_tokens, cache_write_tokens, cost, currency, called_at, budget_month, counted) VALUES ($1, $2, $3, 'month_close', $4, 'm', 'anthropic', 1, 1, 0, 0, $5, 'USD', now(), '2026-12', true)", [books.firmId, `call-${f.correlationId}`, f.correlationId, books.clientId, o.cost ?? 0.04]);
  await recordExperience({ sql: w.sql.ledger, clean: testClean }, books, f);
  await w.q("INSERT INTO usage_outcomes (firm_id, correlation_id, client_id, outcome, entries, corrected_entries, review_minutes, decided_at, rule, outcome_key) VALUES ($1, $2, $3, $4, 1, $5, $6, now(), 'test', $2)", [books.firmId, f.correlationId, books.clientId, o.corrected ? "corrected" : "accepted", o.corrected ? 1 : 0, o.minutes === undefined ? 10 : o.minutes]);
}
/** The next `n` months, from 2101 on, far from every other month in these tests. */
export const months = (n: number, from = 0) => Array.from({ length: n }, (_, i) => `${2101 + Math.floor((i + from) / 12)}-${String(((i + from) % 12) + 1).padStart(2, "0")}`);

// Assumed by Claude:
// - The numbers in NUMBERS were picked to make short tests.
