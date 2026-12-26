// Step 45 (Codex's review, 26 December 2026): what a correction without a document may do, in one place. The chat's tool asks it
// before a person is asked, and the door asks it again when the entry is saved and just before it is posted. So no path and
// no instruction to an AI can go round it.
import { LIVE } from "./duplicates";
import { fromCents, toCents } from "./money";
import type { EntryInput, LedgerLine, Proposal, ProposalState } from "./types";

/** The rulebook's rule for moving an entry inside an open month. */
const MOVES = "D3.16";
/** The one setting. Anything but "on" leaves corrections by chat off, for the chat's tool and for the door. */
export const correctionsOn = (env: { CHAT_CORRECTION?: string }) => env.CHAT_CORRECTION === "on";
export const isCorrection = (e: Pick<EntryInput, "corrects" | "subject">) => e.corrects !== undefined || Boolean(e.subject?.startsWith("corrects:"));
export const CORRECTIONS_OFF = "A booked entry can't be moved on a person's request. It takes the document that shows the right account, or the firm's reviewer corrects it in the books themselves.";

/** One correction of one booked entry at a time: the door lets a second one in only when the first was rejected or ran out. */
export const correctionSubject = (month: string, entryId: string) => `corrects:${month}:${entryId}`;

/** Costs in the rulebook's chart (B2.1, B2.2). A client numbered another way gets no correction without a document. */
const COST = /^[567]\d{4}$/;
export const isCost = (account: string) => COST.test(account);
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

/** A bank, petty cash or a card: with one of these an entry can be a payment, not a correction. */
const MONEY = /^(10\d{3}|21\d{3})$/;
/** Undeposited funds and a card processor's clearing account: money arrives there first. Only its arrival counts as a payment, never its taking out. */
const ARRIVES = /^14[01]00$/;
/**
 * The rules whose own posting lowers the account by less than the month put there, with no money moving: a supplier's credit
 * (C2.13, C2.14, C1.18), a bill the owner paid (C3.4), a deposit applied (C1.4), retainage held back (C1.7), an allowance (C1.13), a financing
 * fee (C1.19), a balance given up (C1.20, D3.13) and a sales tax difference on the accountant's word (C5.6). The books look
 * the same as after a reversal in part, so only the rule it names tells them apart, and the reviewer is told to look.
 */
const LOWERS: Readonly<Record<string, readonly string[]>> = {
  "11000": ["C1.4", "C1.7", "C1.13", "C1.19", "C1.20", "D3.13"],
  "20000": ["C1.18", "C2.13", "C2.14", "C3.4"],
  "24100": ["C1.13", "C5.6"],
};
/**
 * D3.16: receivables, undeposited funds and payables are corrected through their own form, and sales tax through its own
 * procedure, never by a journal. Whether a document came with it makes no difference. An entry is a correction when it says
 * so (the rule it names), or when no money moves and it takes back exactly what one line booked there this month (a claim
 * credited, a debt debited), or any part of what the month booked there without naming a rule whose own posting does that.
 */
export function whyNotByJournal(entry: Pick<EntryInput, "lines" | "ruleId">, month: LedgerLine[], client: Pick<GuardedAccounts, "mappingCheckAccounts" | "formOnlyAccounts">): string | null {
  const [cash, receivables, payables] = client.mappingCheckAccounts;
  const own = new Set([...OWN_PROCEDURE, receivables, payables, ...client.formOnlyAccounts]);
  const money = entry.lines.some((l) => MONEY.test(l.account) || l.account === cash || (ARRIVES.test(l.account) && toCents(l.amount) > 0n));
  const rule = entry.ruleId.split(".").slice(0, 2).join(".");
  const takesBack = (account: string, n: bigint) => {
    if (n === 0n || account.startsWith("1") !== n < 0n) return false;
    // What the month put there, on the side this entry takes from.
    const put = month.filter((b) => b.account === account).map((b) => size(toCents(b.amount)) * (toCents(b.amount) < 0n === n < 0n ? 0n : 1n));
    if (put.includes(size(n))) return true;
    const lowers = LOWERS[account === receivables ? "11000" : account === payables ? "20000" : account] ?? [];
    return !lowers.includes(rule) && size(n) <= put.reduce((sum, x) => sum + x, 0n);
  };
  const wrong = [...totals(entry.lines)].find(([account, n]) => own.has(account) && (entry.ruleId === MOVES || (!money && takesBack(account, n))));
  return wrong ? `This takes back or moves what is already booked in ${wrong[0]}. The rulebook corrects that account through its own form or procedure, never by a journal (${MOVES}). The firm's reviewer must correct it in the books themselves.` : null;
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
// - The rules in LOWERS are the ones in our rulebook whose own posting lowers such an account with no money moving. No accountant has checked the list.
