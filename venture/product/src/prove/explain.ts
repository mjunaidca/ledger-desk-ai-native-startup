// explain_balance (step 21): why does this balance not agree? It looks for a real line, entry or listed item that
// fits the difference exactly, names it, and stops there. Nothing that fits means "I don't know". It proposes
// nothing: a difference is never closed with an amount made for it (rulebook D2.1.2).
import { LIVE, party } from "../dsor/duplicates";
import { taxLine } from "../books/tax-account";
import { fromCents, sumCents, toCents } from "../dsor/money";
import type { DoorStore } from "../dsor/store";
import type { AccountBalance, Caller, Decimal, Door, LedgerLine, Proposal } from "../dsor/types";
import { otherMonth, type ReconId, type Workpaper } from "./types";

export interface Finding {
  kind: "not_cleared" | "twice" | "wrong_side" | "waiting_entry" | "listed_item" | "same_amount";
  /** The IDs of the lines, the entry or the document it rests on. */
  refs: string[];
  say: string;
}
export interface Explained {
  recon: ReconId;
  account: string;
  difference: Decimal;
  /** True only when exactly one thing fits the whole difference. */
  known: boolean;
  findings: Finding[];
  say: string;
}
export type ExplainResult = { ok: true; balances: Explained[]; say: string; /** One of them is a tax account. */ tax?: true } | { ok: false; say: string };

const show = (l: LedgerLine) => `${l.date} ${l.amount} "${l.memo}"${l.vendor ? `, ${l.vendor}` : ""} (line ${l.id})`;

/** Everything that fits the whole difference exactly. A part of it, or a mix of unrelated lines, is not reported. */
function findings(w: Workpaper, lines: LedgerLine[], proposals: Proposal[], windowDays: number): Finding[] {
  const gap = toCents(w.difference);
  const found: Finding[] = [];
  const mine = lines.filter((l) => l.account === w.account);
  const listed = (l: LedgerLine) => w.reconcilingItems.some((i) => i.date === l.date && i.amount === l.amount);

  const open = mine.filter((l) => l.cleared === false && !listed(l));
  const one = open.filter((l) => toCents(l.amount) === gap);
  if (one.length) for (const l of one) found.push({ kind: "not_cleared", refs: [l.id], say: `In the books and not cleared, and not on the list of open items: ${show(l)}.` });
  else if (open.length > 1 && sumCents(open.map((l) => l.amount)) === gap) found.push({ kind: "not_cleared", refs: open.map((l) => l.id), say: `In the books and not cleared, and not on the list of open items, together the whole difference: ${open.map(show).join("; ")}.` });

  const same = mine.filter((l) => toCents(l.amount) === gap && !one.includes(l));
  const inPairs = new Set<string>();
  same.forEach((a, i) => {
    for (const b of same.slice(i + 1)) {
      const days = Math.abs(Date.parse(a.date) - Date.parse(b.date)) / 86_400_000;
      if (!party(a.vendor) || party(a.vendor) !== party(b.vendor) || days > windowDays) continue;
      inPairs.add(a.id).add(b.id);
      found.push({ kind: "twice", refs: [a.id, b.id], say: `Perhaps recorded twice: ${show(a)} and ${show(b)}.` });
    }
  });
  for (const l of same.filter((x) => !inPairs.has(x.id) && !listed(x))) {
    found.push({ kind: "same_amount", refs: [l.id], say: `A line for exactly the difference: ${show(l)}. ${l.cleared ? "The books mark it cleared, so check it against the statement." : "The books do not say whether it cleared."}` });
  }
  for (const l of mine.filter((x) => toCents(x.amount) * 2n === gap)) found.push({ kind: "wrong_side", refs: [l.id], say: `Perhaps on the wrong side: ${show(l)}. The difference is exactly twice its amount.` });
  for (const p of proposals.filter((x) => LIVE.has(x.state) && x.state !== "COMMITTED" && x.state !== "HANDED_OVER")) {
    const moves = sumCents(p.entry.lines.filter((l) => l.account === w.account).map((l) => l.amount));
    if (moves !== 0n && moves + gap === 0n) found.push({ kind: "waiting_entry", refs: [p.id], say: `Entry ${p.id} (${p.entry.date}, "${p.entry.memo}") is drafted and not in the books yet. Once posted it would make this balance agree.` });
  }
  for (const i of w.reconcilingItems.filter((x) => toCents(x.amount) + gap === 0n)) found.push({ kind: "listed_item", refs: [w.document?.id ?? ""], say: `The document's list still shows ${i.date} ${i.amount} "${i.memo}" as open. Without it the balance agrees, so the bank may already have taken it.` });
  return found;
}

export async function explainBalance(deps: { door: Door; store: DoorStore }, caller: Caller, req: { clientId: string; month: string; recon: ReconId | null }, totalsOnly = false): Promise<ExplainResult> {
  const on = { clientId: req.clientId, month: req.month };
  const month = await deps.door.month(caller, on);
  if (!month.ok) return { ok: false, say: month.message };
  // The newest workpaper of each reconciliation is the one that counts.
  const latest = [...new Map(month.value.workpapers.map((w) => [w.recon, w])).values()];
  if (!latest.length) return { ok: true, balances: [], say: `${req.month} has not been proved yet, so there is no difference to explain.` };
  const asked = latest.filter((w) => (req.recon ? w.recon === req.recon : w.status !== "proved" || otherMonth(w)));
  if (!asked.length) return { ok: true, balances: [], say: req.recon ? `There is no workpaper for ${req.recon} in ${req.month}.` : "Every balance agrees with its document." };

  const [chart, ledger] = await Promise.all([deps.door.read(caller, { ...on, what: "trial_balance" }), deps.door.read(caller, { ...on, what: "ledger_lines" })]);
  if (!chart.ok) return { ok: false, say: chart.message };
  const windowDays = (await deps.store.client(caller.firmId, req.clientId))?.matchWindowDays ?? 0;
  const balances = asked.map((w): Explained => {
    const base = { recon: w.recon, account: w.account, difference: w.difference };
    const account = (chart.value.data as AccountBalance[]).find((a) => a.account === w.account);
    const name = `${w.recon}, account ${w.account}${account ? ` ${account.name}` : ""}`;
    const unknown = (say: string): Explained => ({ ...base, known: false, findings: [], say: `${name}: ${say}` });
    if (account && account.balance !== w.bookBalance) return unknown(`the books have changed since this was checked (then ${w.bookBalance}, now ${account.balance}). It must be proved again before the difference means anything.`);
    if (!w.document) return unknown(`there is no document on file to compare with the books' ${w.bookBalance}. Please send it.`);
    if (otherMonth(w)) return { ...base, known: true, findings: [], say: `${name}: the document on file is dated ${w.document.asOf}, which is not in ${req.month}, so it was not used. Please send the one for ${req.month}.` };
    const items = w.reconcilingItems.length ? `, open items ${fromCents(sumCents(w.reconcilingItems.map((i) => i.amount)))}` : "";
    const figures = `books ${w.bookBalance}, document ${w.document.balance} as of ${w.document.asOf}${items}`;
    const reported = w.draft ? " One of these figures is only reported, not read by us." : "";
    if (w.status === "proved") return { ...base, known: true, findings: [], say: `${name} agrees: ${figures}.${reported}` };
    const start = `the difference is ${w.difference} (${figures}).${reported}`;
    // A line or an entry may name a person's pay, and the bank account holds them all.
    if (totalsOnly) return unknown(`${start} Your role sees totals only. A preparer or the reviewer can look at the lines behind it.`);
    if (!ledger.ok) return unknown(`${start} I don't know why: the books' lines could not be read (${ledger.message}).`);
    const found = findings(w, ledger.value.data as LedgerLine[], month.value.proposals, windowDays);
    if (!found.length) return unknown(`${start} I don't know why. No line of the month, waiting entry or open item fits it. I see the document's closing balance and open items, not its own lines, so a payment the books never had would not show here. Please check the statement's lines against the books.`);
    return { ...base, known: found.length === 1, findings: found, say: [`${name}: ${start}`, ...(found.length > 1 ? ["More than one thing fits, so I can't say which it is:"] : []), ...found.map((f) => f.say), "It fits the amount exactly. A person still has to check it against the document."].join("\n") };
  });
  // Said once, after the balances: a tax account's balance is not the tax owed.
  const names = chart.value.data as AccountBalance[];
  const tax = taxLine(balances.map((b) => names.find((a) => a.account === b.account) ?? b));
  return { ok: true, balances, say: [...balances.map((b) => b.say), ...(tax ? [tax] : [])].join("\n\n"), ...(tax ? { tax: true as const } : {}) };
}

// Assumed by Claude:
// - Only an exact fit of the whole difference counts. Two separate mistakes in one month end as "I don't know" rather than a guess.
// - The list of causes is Claude's, from common bookkeeping. The expert has not reviewed it.
// - Only the month's own lines are searched. A cause from an earlier month is not found.
