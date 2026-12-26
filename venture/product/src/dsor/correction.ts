// Step 45 (Codex's review, 26 December 2026): what a correction without a document may do, in one place. The chat's tool asks it
// before a person is asked, and the door asks it again when the entry is saved and just before it is posted. So no path and
// no instruction to an AI can go round it.
import { LIVE } from "./duplicates";
import { fromCents, toCents } from "./money";
import type { EntryInput, LedgerLine, Proposal, ProposalState } from "./types";

/** The rulebook's rule for moving an entry inside an open month. */
const MOVES = "D3.16";
/** One correction of one booked entry at a time: the door lets a second one in only when the first was rejected or ran out. */
export const correctionSubject = (month: string, entryId: string) => `corrects:${month}:${entryId}`;

/** Costs in the rulebook's chart (B2.1, B2.2). A client numbered another way gets no correction without a document. */
const COST = /^[567]\d{4}$/;
/** D3.16 corrects receivables, undeposited funds and payables through their own form, and sales tax through its own procedure. */
export const OWN_PROCEDURE: ReadonlySet<string> = new Set(["11000", "14000", "20000", "24100"]);

export interface GuardedAccounts {
  mappingCheckAccounts: readonly string[];
  reconAccounts: Readonly<Record<string, string>>;
  holdingAccounts: readonly string[];
  formOnlyAccounts: readonly string[];
}
type Lines = ReadonlyArray<{ account: string; amount: string }>;
const size = (n: bigint) => (n < 0n ? -n : n);
const totals = (lines: Lines) => {
  const sum = new Map<string, bigint>();
  for (const l of lines) sum.set(l.account, (sum.get(l.account) ?? 0n) + toCents(l.amount));
  return sum;
};

/**
 * Whether the lines only move what the booked entry put somewhere: one of its accounts gives back at most what it got, and
 * accounts it never touched take exactly that, on the same side.
 */
function onlyMoves(lines: Lines, booked: Lines): boolean {
  const was = totals(booked);
  const now = totals(lines);
  const from = [...now].filter(([account]) => was.has(account));
  const to = [...now].filter(([account]) => !was.has(account));
  const [wrong] = from;
  if (from.length !== 1 || !wrong || !to.length || lines.length !== now.size) return false;
  const [account, back] = wrong;
  const got = was.get(account)!;
  // The lines balance, so when every other account takes the booked side, this one gives back.
  return size(back) <= size(got) && to.every(([, n]) => n !== 0n && n > 0n === got > 0n);
}

/** Why this entry may not correct the booked one without a document, or null. `month` is the books as they are now. */
export function whyNotCorrect(entry: EntryInput, month: LedgerLine[], client: GuardedAccounts): string | null {
  const id = entry.corrects!;
  const booked = month.filter((l) => l.entryId === id);
  if (!booked.length) return `There is no booked entry ${id} in ${entry.month}. Find its ID with month_entries.`;
  if (entry.subject !== correctionSubject(entry.month, id)) return "A correction must name the entry it corrects as its subject.";
  if (entry.ruleId !== MOVES) return `Moving a booked entry follows rule ${MOVES}, not ${entry.ruleId}.`;
  if (entry.date !== booked[0]!.date) return `A move is dated as the entry it corrects, ${booked[0]!.date}.`;
  const kept = new Set([...OWN_PROCEDURE, ...client.mappingCheckAccounts, ...Object.values(client.reconAccounts), ...client.holdingAccounts, ...client.formOnlyAccounts]);
  const guarded = entry.lines.find((l) => !COST.test(l.account) || kept.has(l.account));
  if (guarded) return `Account ${guarded.account} can't be changed on a person's word. Only an amount in one cost account can move to another. Anything else takes a document, its own form or an answer to its open question.`;
  if (!onlyMoves(entry.lines, booked)) return `Without a document an entry only moves an amount entry ${id} booked, out of the account it was put in and into others, and never more than was booked. Anything else needs its document.`;
  return null;
}

/** The costs an entry takes out of their account. */
const givesBack = (e: EntryInput) => [...totals(e.lines)].filter(([account, n]) => COST.test(account) && n < 0n);
/** Whether another entry could be the same correction, so the month's other entries must be read. */
export const couldRepeat = (e: EntryInput) => e.corrects !== undefined || givesBack(e).length > 0;

/**
 * The same correction by another way: one entry names the booked entry it corrects, the other rests on a document, and both
 * take a cost out of the same account. Two that both name their entry are told apart by that. A refund has a money line, so it
 * counts only with the same day and the same amount.
 */
function sameCorrection(a: EntryInput, b: EntryInput): bigint | null {
  if ((a.corrects === undefined) === (b.corrects === undefined)) return null;
  const other = a.corrects === undefined ? a : b;
  const costsOnly = other.lines.every((l) => COST.test(l.account));
  const back = new Map(givesBack(b));
  for (const [account, n] of givesBack(a)) {
    const m = back.get(account);
    if (m === undefined) continue;
    const [day, amount] = [a.date === b.date, m === n];
    if ((day && amount) || (costsOnly && (day || amount))) return m;
  }
  return null;
}
/** The entry of this month that already makes this correction, in one of `states`. */
export const repeats = (entry: EntryInput, others: Proposal[], states: ReadonlySet<ProposalState> = LIVE, self?: string): { proposal: Proposal; amount: string } | undefined => {
  for (const p of others) {
    if (p.id === self || !states.has(p.state)) continue;
    const n = sameCorrection(entry, p.entry);
    if (n !== null) return { proposal: p, amount: fromCents(size(n)) };
  }
  return undefined;
};
export const sayRepeat = ({ proposal: p, amount }: { proposal: Proposal; amount: string }) =>
  `Entry ${p.id} already takes ${amount} out of the same account, so this could be the same correction twice. ${p.state === "PENDING_APPROVAL" ? "The reviewer must reject that one before this is drafted." : "That one was approved or posted. If this is another cost, tell the reviewer."}`;

// Assumed by Claude:
// - Costs are 5, 6 and 7 with five digits, as on the approved chart. Income, assets and owners' accounts need a paper.
// - Refusing a possible repeat is better than a warning, although now and then it stops a second, real correction of the same size.
