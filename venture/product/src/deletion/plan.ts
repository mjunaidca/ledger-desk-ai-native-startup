// Step 30: what happens to each table of a firm that leaves, in each of the two stages the founder chose on
// 21 December 2026 (venture/docs/decision-log.md). One line per table, so a new table can't be left out:
// test/deletion/plan.node.ts fails until it has a line here.
//
// content (right after the firm takes its export): the clients' figures, documents, chats, questions, keys, usage
//   and numbers are deleted. What shows who approved and signed what is kept, with its content erased.
// proof (30 days later): everything left is deleted. Only the record of the deletion itself stays.

/** delete: every row of the firm. keep: left as it is (it holds IDs, states and times only). erase: the named
 *  columns are set to the given SQL value, and the row stays, so the history of who did what keeps its shape. A row
 *  matching `except` (the erasure record itself) is left as it is. */
export type Action = "delete" | "keep" | { erase: Record<string, string>; except?: string };

const ERASED = `'{"erased": true}'::jsonb`;
const ERASED_TEXT = `'[erased]'`;

export const CONTENT_STAGE: Record<string, Action> = {
  // The firm, its people by ID and who works on which client: IDs only, kept so the approvals below can be read.
  door_firms: "keep",
  door_members: "keep",
  door_assignments: "keep",
  // A client's settings may hold its name.
  door_clients: { erase: { settings: `'{}'::jsonb` } },
  // Who proposed, approved, decided and signed what, and when: kept, with what the entries and notes said erased.
  door_proposals: { erase: { subject: ERASED_TEXT, body: ERASED } },
  door_approvals: { erase: { body: ERASED } },
  door_transitions: { erase: { cause: ERASED_TEXT, result: "NULL" } },
  door_decisions: { erase: { body: ERASED } },
  door_workpapers: { erase: { body: ERASED } },
  door_workpaper_marks: "keep",
  door_confirmations: "keep",
  // The case file keeps its shape: each matter and its states, every record with its body erased, and one erasure
  // record appended to each matter (src/deletion/delete-firm.ts).
  matters: "keep",
  matter_transitions: "keep",
  case_records: { erase: { body: ERASED }, except: "record_id LIKE 'erasure-%'" },
  // Everything else is the clients' data, or ways in, or our own counts of the firm's use: deleted now.
  door_intents: "delete",
  door_intent_outcomes: "delete",
  door_keys: "delete",
  door_documents: "delete",
  door_document_uses: "delete",
  conversation_files: "delete",
  door_questions: "delete",
  door_question_answers: "delete",
  door_imports: "delete",
  door_import_files: "delete",
  door_client_connections: "delete",
  door_company_claims: "delete",
  door_api_keys: "delete",
  door_api_key_clients: "delete",
  door_api_key_ends: "delete",
  ledger_accounts: "delete",
  ledger_periods: "delete",
  ledger_entries: "delete",
  ledger_lines: "delete",
  ledger_open_items: "delete",
  ledger_documents: "delete",
  outbox: "delete",
  mismatches: "delete",
  web_events: "delete",
  channel_links: "delete",
  channel_misses: "delete",
  // Step 37: what the firm paid and owed. The payment company keeps its own copy, which this does not reach.
  billing_plans: "delete",
  billing_free_start: "delete",
  billing_charges: "delete",
  billing_bills: "delete",
  billing_sent: "delete",
  billing_invoice_states: "delete",
  billing_disputes: "delete",
  billing_dispute_decisions: "delete",
  // Step 39: the firm's own words about its clients, and its choice of who may connect. Who approved what stays in the log.
  firm_skills: "delete",
  firm_skill_approvals: "delete",
  firm_skill_withdrawals: "delete",
  firm_connect_rules: "delete",
  usage_jobs: "delete",
  usage: "delete",
  usage_job_entries: "delete",
  usage_outcomes: "delete",
  usage_months_signed: "delete",
  usage_nudges: "delete",
  feedback_items: "delete",
  // Step 32: the client's documents given to us to search, and their passages and embeddings.
  documents: "delete",
  document_uploads: "delete",
  passages: "delete",
  // Step 43: what the worker saw and learned about this firm's clients goes with the rest.
  experience: "delete",
  experience_items: "delete",
  dreams: "delete",
  lesson_candidates: "delete",
  lesson_cases: "delete",
  lesson_gate_reports: "delete",
  lesson_asks: "delete",
  memory: "delete",
  procedure_drafts: "delete",
  // Step 44: which lessons the firm's jobs got, how its releases went, and what its learning cost.
  learning_settings: "delete",
  learning_switch: "delete",
  releases: "delete",
  release_lessons: "delete",
  release_checks: "delete",
  release_events: "delete",
  release_jobs: "delete",
  release_critical: "delete",
  lesson_signoff_uses: "delete",
  lesson_signoffs: "delete",
  learning_spend: "delete",
  // Step 33: who did what, and the owner's access lists: person IDs, client IDs and times, no names and no figures. Kept
  // with the approval proof and deleted with it, 30 days later.
  activity_log: "keep",
  access_reviews: "keep",
  access_review_confirmations: "keep",
};

/** The tables a deletion never touches: the record of the deletion itself. */
export const NEVER_DELETED = ["deletion_runs", "deletion_steps"] as const;

export type Stage = "content" | "proof";
export const actionFor = (stage: Stage, table: string): Action => (stage === "proof" ? "delete" : CONTENT_STAGE[table] ?? "delete");

/** Tables in an order that deletes each one before any table it points to (children first). */
export function deleteOrder(tables: string[], links: Array<{ from: string; to: string }>): string[] {
  const left = new Set(tables);
  const out: string[] = [];
  while (left.size) {
    // A table may go once no other table still left points to it.
    const free = [...left].filter((t) => !links.some((l) => l.to === t && l.from !== t && left.has(l.from))).sort();
    if (free.length === 0) throw new Error(`The tables point to each other in a ring: ${[...left].join(", ")}.`);
    for (const t of free) { out.push(t); left.delete(t); }
  }
  return out;
}

// Assumed by Claude:
// - door_members and door_assignments hold person IDs, not names; the names stay in sign-in's tables until the
//   proof stage (src/deletion/delete-firm.ts), so the firm's admin can be told who approved what.
// - Our own usage counts are deleted with the rest, by the founder's "everything within 30 days". A law that makes
//   us keep billing records would change this line; nobody has checked one yet (deletion.md, unverified).
