// Step 25, item 4: was a job's AI work accepted as it was, or did a person correct it? The baseline of the verified
// autonomy rate (book lesson 36.8): the share of jobs a person accepted without correcting.
//
// THE DEFAULT RULE, chosen by Claude for the founder to keep or change (venture/product/docs/usage-and-report.md):
//   A job's AI work is ACCEPTED when every entry the AI proposed in it was approved as proposed.
//   It is CORRECTED when any of them was rejected, expired, cancelled, or proposed again in its place.
//   A job with an entry nobody has decided yet has no outcome yet. A job that proposed no entry has none at all, and
//   is left out of the rate (a question answered in a chat is not counted as accepted work).
// What happens after a person approved (the books refused it, the outcome is unknown, the door held it back as the
// same cost, it was handed over as a file) is the books' or the system's doing, not a correction of the AI's work.
// Not measured yet: a person moving a posted line with reclassify_line (it names a ledger line, not our entry), and
// "proposed again by a person" (no such path exists today; `supersedes` is counted for when one does).
//
// Which entries are a job's: the ones it linked when it proposed them (src/usage/usage.ts EntryLink), and for the
// month's own job, every entry of its month that no other job linked.
//
// Review minutes: from the first approval request on record that held one of the job's entries to the last decision
// on record about them, both from the case file (approval-requested and decided episodes). Elapsed time, not the
// reviewer's effort, and the decision's time is when the month read it, which is seconds after the press when the
// wake-up arrives. Null when either is missing.
import type { ProposalState } from "../dsor/types";
import { openItemsOf, selfSignedOf } from "../month/end-state";
import type { OutcomeRow } from "./usage";

/** Bumped whenever the rule above changes, so rows made under two rules are never mixed up. */
export const OUTCOME_RULE = "default-2026-12-19";

const NOT_DECIDED: ReadonlySet<ProposalState> = new Set(["PENDING_APPROVAL"]);
const CORRECTED: ReadonlySet<ProposalState> = new Set(["REJECTED", "EXPIRED", "CANCELLED"]);

export interface OutcomeFacts {
  clientId: string;
  month: string;
  /** The month close's own correlation ID. */
  monthJob: string;
  /** Entries other jobs (chat turns, MCP calls, the month's own worker) linked when they proposed them. */
  links: Array<{ correlationId: string; proposalId: string }>;
  /** Every entry of this client's month, with its state now. */
  proposals: Array<{ id: string; state: ProposalState; supersedes?: string }>;
  /** The case file's approval requests and decisions: when, and which entries they held. */
  requested: Array<{ at: string; ids: string[] }>;
  decided: Array<{ at: string; ids: string[] }>;
  now: string;
}

export function jobOutcomes(f: OutcomeFacts): OutcomeRow[] {
  const here = new Map(f.proposals.map((p) => [p.id, p]));
  const replaced = new Set(f.proposals.flatMap((p) => (p.supersedes ? [p.supersedes] : [])));
  const jobs = new Map<string, Set<string>>();
  const add = (job: string, id: string) => (jobs.get(job) ?? jobs.set(job, new Set()).get(job)!).add(id);
  for (const l of f.links) if (here.has(l.proposalId)) add(l.correlationId, l.proposalId);
  const linked = new Set(f.links.map((l) => l.proposalId));
  for (const p of f.proposals) if (!linked.has(p.id)) add(f.monthJob, p.id);

  const rows: OutcomeRow[] = [];
  for (const [correlationId, ids] of [...jobs].sort(([a], [b]) => a.localeCompare(b))) {
    const entries = [...ids].map((id) => here.get(id)!);
    if (entries.some((p) => NOT_DECIDED.has(p.state))) continue;
    const correctedEntries = entries.filter((p) => CORRECTED.has(p.state) || replaced.has(p.id)).length;
    const holds = (x: { ids: string[] }) => x.ids.some((id) => ids.has(id));
    const firstAsked = f.requested.filter(holds).map((x) => Date.parse(x.at)).sort((a, b) => a - b)[0];
    const lastDecided = f.decided.filter(holds).map((x) => Date.parse(x.at)).sort((a, b) => b - a)[0];
    const reviewMinutes = firstAsked !== undefined && lastDecided !== undefined && lastDecided >= firstAsked ? minutes(lastDecided - firstAsked) : null;
    const outcome = correctedEntries === 0 ? "accepted" : "corrected";
    rows.push({
      correlationId,
      clientId: f.clientId,
      outcome,
      entries: entries.length,
      correctedEntries,
      reviewMinutes,
      decidedAt: lastDecided !== undefined ? new Date(lastDecided).toISOString() : f.now,
      rule: OUTCOME_RULE,
      key: [correlationId, OUTCOME_RULE, outcome, entries.length, correctedEntries, reviewMinutes ?? "none"].join("|"),
    });
  }
  return rows;
}

/**
 * Activation (the founder's rule, 19 December 2026: a firm's first client month prepared, approved and signed by its
 * reviewer). A month handed over counts as signed when its hand-over has at least one balance signed: the month
 * reaches its hand-over only after the approval stage and the reviewer's signature (src/month/monthly-close.ts), and
 * src/month/end-state.ts calls it "signed with N open items". The time is the reviewer's latest signature on record,
 * or the hand-over's when none is. Open items and a self-confirmed reviewer are read the way the month's end is told.
 * A month that stopped between the reviewer's signature and its hand-over counts as signed from the signature (the
 * founder's row 8, 19 December 2026), with its open items not known (null): no hand-over counted them.
 */
export function monthSigned(records: ReadonlyArray<{ occurredAt: string; body: Record<string, unknown> }>): { signedAt: string; openItems: number | null; selfConfirmed: boolean } | null {
  const handOver = [...records].reverse().find((r) => r.body.step === "hand-over");
  const signature = [...records].reverse().find((r) => r.body.action === "signed");
  if (handOver) {
    if (!Array.isArray(handOver.body.signed) || handOver.body.signed.length === 0) return null;
    return { signedAt: signature?.occurredAt ?? handOver.occurredAt, openItems: openItemsOf(records) ?? 0, selfConfirmed: selfSignedOf(records) };
  }
  if (!signature) return null;
  return { signedAt: signature.occurredAt, openItems: null, selfConfirmed: signature.body.selfConfirmed === true };
}

/** Milliseconds as minutes with two decimals, rounded half up, in whole numbers only. */
function minutes(ms: number): string {
  const hundredths = Math.floor((ms * 100 + 30_000) / 60_000);
  return `${Math.floor(hundredths / 100)}.${String(hundredths % 100).padStart(2, "0")}`;
}

// Assumed by Claude:
// - monthSigned reads the case file the way src/month/end-state.ts tells the month's end, so the report and the month
//   screen agree on "signed with N open items". A month signed but stopped before its hand-over counts from the
//   signature (the founder's row 8); its self-confirmed mark is read from the signature itself, which says so.
// - An entry still PENDING_APPROVAL holds back its whole job's outcome; when the month ends with it undecided
//   (stopped), the job has no outcome until a later end of the same month decides it.
// - EXPIRED counts as corrected under the default, including an approval that expired before it was posted. The founder
//   may want that one counted as accepted; telling them apart needs the entry's history, which the month's view does not carry.
// - When there is no decision on record, decidedAt is the moment the outcome was worked out.
