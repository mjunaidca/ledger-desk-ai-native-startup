// Step 45 (the founder's pick, 25 December 2026): "Free our worker: it sees the booked entries, does the accounting and
// proposes any entry. Code only guards safety, and a person approves." The AI gives one or more whole entries for a
// document: a purchase, a correction, an accrual, a sale with three credits. This code asks only what must be true of any
// entry: a received document of this client, exact amounts that balance, accounts the client has, an admitted rule, a day
// in the open month, and nothing recorded twice. What an accountant could argue about is told to the reviewer beside the
// entry, which then waits for its own decision. It refuses nothing for its accounting.
import { OWN_PROCEDURE, repeats, sayRepeat, whyNotByJournal } from "../dsor/correction";
import { LIVE } from "../dsor/duplicates";
import { fromCents, isDecimal, toCents } from "../dsor/money";
import type { DoorStore } from "../dsor/store";
import type { AccountBalance, Caller, Decimal, Door, EntryInput, LedgerLine, Proposal } from "../dsor/types";
import { DEFAULT_CONFIDENCE } from "./entry";

export interface FreeEntry {
  date: string;
  /** Who the entry is with. Null when it is with nobody, such as depreciation. */
  vendor: string | null;
  lines: Array<{ account: string; side: "debit" | "credit"; amount: Decimal }>;
  ruleId: string;
  reason: string;
  /** How the AI got from the document's figures to the entry's, for the reviewer to check. */
  working: string | null;
  openQuestion: string | null;
  confidence: number;
}
export interface ProposeRequest {
  clientId: string;
  month: string;
  sha256: string;
  entries: FreeEntry[];
  /** One tool call's own identity: the same call again finds the same entries. */
  attemptId: string;
  /** As draftEntry's: from the session or our records, never from the tool's input. */
  reportedBy?: string;
}
export interface ProposeDeps {
  door: Door;
  store: DoorStore;
  rulebookVersion: string;
  isAdmitted(ruleId: string): boolean;
}
export type ProposeResult = { ok: true; proposals: Array<{ proposal: Proposal; already: boolean }>; chart: AccountBalance[]; alreadyUsedFor?: string } | { ok: false; say: string };

/** The first entry has the subject draft_entry gives a document's only one, so the two tools can't both book a document. */
export const subjectOf = (sha256: string, n: number) => `document:${sha256}${n === 1 ? "" : `#${n}`}`;

const byAccount = (lines: EntryInput["lines"]) => {
  const sum = new Map<string, bigint>();
  for (const l of lines) sum.set(l.account, (sum.get(l.account) ?? 0n) + toCents(l.amount));
  return [...sum].sort(([a], [b]) => (a < b ? -1 : 1)).map(([account, cents]) => `${account} ${cents}`);
};
/** The same entry, whatever words explain it. */
export const sameFigures = (a: EntryInput, b: EntryInput) => a.month === b.month && a.date === b.date && a.currency === b.currency && byAccount(a.lines).join() === byAccount(b.lines).join();
const figures = (p: Proposal) => `${p.id}: ${p.entry.date}, ${p.entry.vendor ?? "no vendor"}, ${p.entry.lines.map((l) => `${l.account} ${l.amount}`).join(" / ")}`;

/** What a bill or receipt is paid from in the rulebook's chart: a bank account or petty cash (10), what we owe a supplier (20000), or a card (21). */
export const PAYS = /^(10\d{3}|20000|21\d{3})$/;
/** One bill or receipt with somebody: costs on one side, one account that paid on the other. Its accounts need no note. */
export function isPlainPurchase({ lines, vendor }: Pick<EntryInput, "lines" | "vendor">): boolean {
  const credits = lines.filter((l) => l.amount.startsWith("-"));
  return Boolean(vendor?.trim()) && credits.length === 1 && PAYS.test(credits[0]!.account) && lines.every((l) => l === credits[0] || /^[567]/.test(l.account));
}

export async function proposeEntries(deps: ProposeDeps, caller: Caller, r: ProposeRequest): Promise<ProposeResult> {
  const no = (say: string): ProposeResult => ({ ok: false, say });
  // The door first: it checks the firm, the client and the assignment before anything is compared or looked up.
  const read = await deps.door.read(caller, { clientId: r.clientId, month: r.month, what: "trial_balance" });
  if (!read.ok) return no(read.message);
  const chart = read.value.data as AccountBalance[];
  const document = await deps.store.receivedDocument(caller.firmId, r.clientId, r.sha256);
  if (!document) return no("No document with that fingerprint was received for this client, so nothing was drafted. The document must be sent first.");
  if (!r.entries.length) return no("There is no entry to draft.");

  // Every entry is checked before any is proposed, so a document is not left half drafted for a mistake in its last entry.
  const of = r.entries.length;
  const wanted: EntryInput[] = [];
  for (const [i, e] of r.entries.entries()) {
    const which = of === 1 ? "The entry" : `Entry ${i + 1} of ${of}`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date) || !e.date.startsWith(`${r.month}-`)) return no(`${which} is dated ${e.date}, outside ${r.month}, the month this conversation is about. Nothing was drafted. Ask which month it belongs to.`);
    if (e.lines.length < 2 || e.lines.some((l) => !isDecimal(l.amount) || toCents(l.amount) <= 0n)) return no(`${which} needs two lines or more, each an exact amount of more than zero with its side. Nothing was drafted.`);
    const total = (side: "debit" | "credit") => e.lines.filter((l) => l.side === side).reduce((n, l) => n + toCents(l.amount), 0n);
    if (total("debit") !== total("credit")) return no(`${which} does not balance: debits ${fromCents(total("debit"))}, credits ${fromCents(total("credit"))}. Nothing was drafted. Work it out again from the document; if it still does not balance, ask.`);
    const unknown = e.lines.find((l) => !chart.some((a) => a.account === l.account));
    if (unknown) return no(`Account ${unknown.account} is not on this client's chart. Nothing was drafted. Use one that is, or ask.`);
    if (!deps.isAdmitted(e.ruleId)) return no(`There is no approved rule ${e.ruleId}. Nothing was drafted. Find the rule the entry follows, or ask.`);
    const currencies = new Set(chart.filter((a) => e.lines.some((l) => l.account === a.account)).map((a) => a.currency));
    if (currencies.size !== 1) return no(`${which} mixes accounts in ${[...currencies].join(" and ")}. Nothing was drafted. Ask a person.`);
    wanted.push({
      subject: subjectOf(r.sha256, i + 1),
      clientId: r.clientId,
      month: r.month,
      date: e.date,
      memo: `${e.vendor ? `${e.vendor}: ` : ""}${e.reason}${e.openQuestion ? ` Open question: ${e.openQuestion}` : ""}`,
      currency: [...currencies][0]!,
      lines: e.lines.map((l) => ({ account: l.account, amount: l.side === "credit" ? `-${l.amount}` : l.amount })),
      ruleId: e.ruleId,
      rulebookVersion: deps.rulebookVersion,
      ...(e.vendor ? { vendor: e.vendor } : {}),
      evidenceIds: [document.documentId],
    });
  }
  if (new Set(wanted.map((e) => JSON.stringify([e.date, byAccount(e.lines)]))).size !== of) return no("Two of the entries are the same. Nothing was drafted. Give each entry once.");

  /** What this document already has waiting or in the books, by its place in the set. Null: it stands in the way. */
  const standing = async (): Promise<{ at: Map<number, Proposal>; all: Proposal[] } | { stop: string }> => {
    const month = await deps.door.month(caller, { clientId: r.clientId, month: r.month });
    if (!month.ok) return { stop: month.message };
    const used = (await deps.store.documentBySha(caller.firmId, r.clientId, r.sha256))?.usedBy;
    const live = month.value.proposals.filter((p) => LIVE.has(p.state) && (p.id === used || p.entry.subject === subjectOf(r.sha256, 1) || p.entry.subject?.startsWith(`${subjectOf(r.sha256, 1)}#`)));
    if (used && !live.some((p) => p.id === used)) {
      const other = await deps.store.proposal(caller.firmId, used);
      if (other && other.clientId === r.clientId && other.month !== r.month && LIVE.has(other.state)) live.push(other);
    }
    const at = new Map<number, Proposal>();
    for (const p of live) {
      const n = p.entry.subject?.startsWith(`${subjectOf(r.sha256, 1)}#`) ? Number(p.entry.subject.split("#")[1]) : 1;
      if ((p.forReviewer?.part?.of ?? 1) !== of || !wanted[n - 1] || !sameFigures(p.entry, wanted[n - 1]!)) {
        return { stop: p.state === "PENDING_APPROVAL" ? `This document already has an entry waiting for the reviewer (${figures(p)}). If that one is wrong, the reviewer must reject it before another is drafted.` : `This document already has an entry that was approved or posted (${figures(p)}). A second one was not drafted. If it is wrong, tell the reviewer.` };
      }
      at.set(n, p);
    }
    return { at, all: month.value.proposals };
  };
  const before = await standing();
  if ("stop" in before) return no(before.stop);
  // The door refuses this too. Asked here first, so that a set isn't left half drafted.
  const twice = wanted.map((e, i) => (before.at.has(i + 1) ? undefined : repeats(e, before.all))).find((x) => x);
  if (twice) return no(`${sayRepeat(twice)} Nothing was drafted.`);

  const client = await deps.store.client(caller.firmId, r.clientId);
  const needed = client?.rulebookSettings?.S18 ?? DEFAULT_CONFIDENCE;
  const byForm = new Set([...OWN_PROCEDURE, client?.mappingCheckAccounts[1], client?.mappingCheckAccounts[2], ...(client?.formOnlyAccounts ?? [])]);
  const books = await deps.door.read(caller, { clientId: r.clientId, month: r.month, what: "ledger_lines" });
  // The door refuses this too. Asked here first, so that a set isn't left half drafted.
  const byJournal = client && books.ok ? wanted.map((e, i) => (before.at.has(i + 1) ? null : whyNotByJournal(e, books.value.data as LedgerLine[], client))).find((x) => x) : null;
  if (byJournal) return no(`${byJournal} Nothing was drafted.`);
  const earlier = (await deps.store.documentBySha(caller.firmId, r.clientId, r.sha256))?.usedBy;
  /** What the reviewer is told beside the entry. None of it stops the entry. */
  const notesOn = (e: EntryInput, given: FreeEntry): string[] => {
    const accounts = new Set(e.lines.map((l) => l.account));
    const plain = isPlainPurchase(e);
    const booked = books.ok ? (books.value.data as LedgerLine[]) : [];
    return [
      ...(given.confidence >= Number(needed) ? [] : [`The AI is ${given.confidence} sure of it, below the ${needed} the rulebook asks for (A2.6).`]),
      ...[...accounts].filter((a) => client?.holdingAccounts.includes(a)).map((a) => `It uses ${a}, a holding account, which is cleared only on an answer or a document (A4.4).`),
      ...(plain ? [] : [...accounts].filter((a) => byForm.has(a)).map((a) => `It uses ${a}. If it corrects a booked entry, the rulebook corrects that account through its own form or procedure and not by a journal (D3.16).`)),
      ...(e.vendor?.trim() ? [] : ["It names nobody it is with, so nobody could check whether the same cost is already recorded, now or when it is posted. Look for it in the books first."]),
      ...(books.ok ? [] : ["The month's booked entries could not be read, so nobody has checked whether this is already in them."]),
      ...e.lines.flatMap((l) => booked.filter((b) => b.account === l.account && toCents(b.amount) === toCents(l.amount)).slice(0, 1).map((b) => `The books already have ${b.amount} in ${b.account} on ${b.date} ("${b.memo.replace(/\s+/g, " ")}").`)),
    ];
  };

  const done: Array<{ proposal: Proposal; already: boolean }> = [];
  for (const [i, entry] of wanted.entries()) {
    const there = before.at.get(i + 1);
    if (there) {
      done.push({ proposal: there, already: true });
      continue;
    }
    const given = r.entries[i]!;
    const notes = notesOn(entry, given);
    const proposed = await deps.door.propose(caller, {
      entry,
      idempotencyKey: `entries:${r.attemptId}:${i + 1}`,
      ...(r.reportedBy !== undefined ? { reportedBy: r.reportedBy } : {}),
      // Always decided alone: code can't tell a category or a figure the AI worked out from one the paper shows (Codex, 26 December 2026).
      forReviewer: { ownDecision: true, notes: [...(given.working ? [`The AI's working: ${given.working}`] : []), ...notes], ...(of > 1 ? { part: { n: i + 1, of } } : {}) },
    });
    if (!proposed.ok) {
      // Another call drafted it between the look and the save: the door let only one through.
      const now = proposed.code === "IDEMPOTENCY_CONFLICT" ? await standing() : null;
      const same = now && "at" in now ? now.at.get(i + 1) : undefined;
      if (same) {
        done.push({ proposal: same, already: true });
        continue;
      }
      const left = done.length ? ` ${done.map((d) => d.proposal.id).join(", ")} of this document ${done.length === 1 ? "is" : "are"} already waiting for the reviewer, and the rest ${of - done.length === 1 ? "is" : "are"} not drafted. Tell the person.` : "";
      return no(`${now && "stop" in now ? now.stop : proposed.message}${left}`);
    }
    done.push({ proposal: proposed.value, already: false });
    if (i === 0) await deps.store.markDocumentUsed(caller.firmId, document.documentId, proposed.value.id);
  }
  return { ok: true, proposals: done, chart, ...(earlier && !done.some((d) => d.proposal.id === earlier) ? { alreadyUsedFor: earlier } : {}) };
}

// Assumed by Claude:
// - "Safety" is the list at the top of this file. An approved rule is on it because an entry must say what it rests on.
// - Confidence below the rulebook's setting S18 no longer stops a draft here. A2.6 says such an entry is never posted by itself,
//   and none is: it waits for the reviewer's own decision, with the figure beside it. The expert has not been asked about this reading.
// - A plain purchase is told by the approved chart's numbers: costs in 5, 6 and 7, paid from a bank account, a card or accounts payable (B2.1, B2.2).
//   It only decides which notes the reviewer gets.
// - The same account and amount in the month's books is worth a sentence, even when it is another cost.
