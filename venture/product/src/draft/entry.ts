// draft_entry (step 21): the AI decides what a document is and how it is booked, and says why. This code
// checks that the draft holds together and hands it to the door. It picks no account, no rule and no side.
// Until step 21 code chose the paying account (always payables), the rule (always C2.1) and one cost line.
import { LIVE } from "../dsor/duplicates";
import { fromCents, isDecimal, sumCents, toCents } from "../dsor/money";
import type { DoorStore } from "../dsor/store";
import type { AccountBalance, Caller, Decimal, Door, EntryInput, Proposal } from "../dsor/types";
import { linesOn } from "./chart";

export interface DraftRequest {
  clientId: string;
  month: string;
  /** The kept document the entry rests on. */
  sha256: string;
  vendor: string;
  date: string;
  /** The total as printed. The costs must add up to it. */
  total: Decimal;
  currency: string;
  costs: Array<{ account: string; amount: Decimal }>;
  /** Where the money came from: the card, the bank, petty cash, or payables when nothing is paid yet. */
  paidFrom: string;
  ruleId: string;
  reason: string;
  /** A question the rule opens without holding the entry. The reviewer reads it beside the entry. */
  openQuestion?: string | null;
  /** Rulebook A2.6.1: how sure the AI is that the whole entry is right, from 0 to 1. */
  confidence: number;
  idempotencyKey: string;
  /**
   * Step 24 (founder's decision, 18 December 2026): the person who reported the fact behind the entry: who is speaking
   * in the chat, or who sent the document. Set by the tool from the session or our records, never from its input.
   * Absent: nobody did. The door checks it and keeps it beside the entry.
   */
  reportedBy?: string;
}
export interface DraftDeps {
  door: Door;
  store: DoorStore;
  rulebookVersion: string;
}
export type DraftResult = { ok: true; proposal: Proposal; chart: AccountBalance[]; /** An earlier entry from this same file that was rejected or ran out. */ alreadyUsedFor?: string; /** True when this very entry was drafted before: nothing new was made. */ already?: true } | { ok: false; say: string };

/** The same cost, whatever words explain it: the date, the vendor, the currency, the rule and every line. */
const sameFigures = (a: EntryInput, b: EntryInput) => {
  const key = (e: EntryInput) => JSON.stringify([e.month, e.date, e.vendor, e.currency, e.ruleId, e.lines.map((l) => `${l.account} ${l.amount}`).sort()]);
  return key(a) === key(b);
};

/** Rulebook 0.5, setting S18: used when the client has none of its own. */
export const DEFAULT_CONFIDENCE = "0.95";

export async function draftEntry(deps: DraftDeps, caller: Caller, r: DraftRequest): Promise<DraftResult> {
  const no = (say: string): DraftResult => ({ ok: false, say });
  // The door first: it checks the firm, the client and the assignment before anything is compared or looked up.
  const read = await deps.door.read(caller, { clientId: r.clientId, month: r.month, what: "trial_balance" });
  if (!read.ok) return no(read.message);
  const chart = read.value.data as AccountBalance[];

  const document = await deps.store.receivedDocument(caller.firmId, r.clientId, r.sha256);
  if (!document) return no("No document with that fingerprint was received for this client, so nothing was drafted. The receipt or bill must be sent first.");
  if (!r.date.startsWith(r.month)) return no(`The document is dated ${r.date}, outside ${r.month}. Ask which month it belongs to.`);
  if (!r.costs.length || [r.total, ...r.costs.map((c) => c.amount)].some((a) => !isDecimal(a) || toCents(a) <= 0n)) return no("Every cost and the total must be an exact amount of more than zero.");
  const sum = sumCents(r.costs.map((c) => c.amount));
  if (sum !== toCents(r.total)) return no(`The costs add up to ${fromCents(sum)} and the total given is ${r.total}. Read the document again; if they still differ, ask.`);
  const named = linesOn(chart, [...r.costs.map(({ account, amount }) => ({ account, amount })), { account: r.paidFrom, amount: `-${r.total}` }]);
  if (!named.ok) return no(`${named.say}${named.known ? "" : " Use one that is, or ask."}`);
  const { lines } = named;
  const paidFrom = lines.at(-1)!.account;
  if (lines.slice(0, -1).some((l) => l.account === paidFrom)) return no(`Account ${paidFrom} is on both sides of the entry.`);
  const needed = (await deps.store.client(caller.firmId, r.clientId))?.rulebookSettings?.S18 ?? DEFAULT_CONFIDENCE;
  if (!(r.confidence >= Number(needed))) return no(`Your confidence is ${r.confidence}, below the ${needed} the rulebook asks for (A2.6). Do not draft it: ask a person, with the answer you would suggest.`);

  const earlier = await deps.store.documentBySha(caller.firmId, r.clientId, r.sha256);
  const subject = `document:${r.sha256}`;
  const entry: EntryInput = {
      subject,
      clientId: r.clientId,
      month: r.month,
      date: r.date,
      memo: `${r.vendor}: ${r.reason}${r.openQuestion ? ` Open question: ${r.openQuestion}` : ""}`,
      currency: r.currency,
      lines,
      ruleId: r.ruleId,
      rulebookVersion: deps.rulebookVersion,
      vendor: r.vendor,
      evidenceIds: [document.documentId],
  };
  // One document, one entry. An AI app may send the same receipt again in other words, and that is not a second cost.
  const standing = async (): Promise<DraftResult | null> => {
    const before = (await deps.store.documentBySha(caller.firmId, r.clientId, r.sha256))?.usedBy;
    const month = await deps.door.month(caller, { clientId: r.clientId, month: r.month });
    const inMonth = month.ok ? month.value.proposals.find((p) => LIVE.has(p.state) && (p.entry.subject === subject || p.entry.subject?.startsWith(`${subject}#`) || p.id === before)) : undefined;
    const held = inMonth ?? (before ? await deps.store.proposal(caller.firmId, before) : null);
    if (!held || held.clientId !== r.clientId || !LIVE.has(held.state)) return null;
    const { firmId: _f, ...proposal } = held as typeof held & { firmId?: string };
    if (sameFigures(held.entry, entry)) return { ok: true, proposal, chart, already: true };
    const is = `${held.id}: ${held.entry.date}, ${held.entry.vendor ?? "no vendor"}, ${held.entry.lines.map((l) => `${l.account} ${l.amount}`).join(" / ")}`;
    return no(held.state === "PENDING_APPROVAL" ? `This document already has an entry waiting for the reviewer (${is}). If that one is wrong, the reviewer must reject it before another is drafted.` : `This document already has an entry that was approved or posted (${is}). A second one was not drafted. If it is wrong, tell the reviewer.`);
  };
  const found = await standing();
  if (found) return found;
  const proposed = await deps.door.propose(caller, { entry, idempotencyKey: r.idempotencyKey, ...(r.reportedBy !== undefined ? { reportedBy: r.reportedBy } : {}) });
  // Another call drafted it between the look and the save: the door let only one through.
  if (!proposed.ok) return (proposed.code === "IDEMPOTENCY_CONFLICT" ? await standing() : null) ?? no(proposed.message);
  await deps.store.markDocumentUsed(caller.firmId, document.documentId, proposed.value.id);
  const used = earlier?.usedBy;
  return { ok: true, proposal: proposed.value, chart, ...(used && used !== proposed.value.id ? { alreadyUsedFor: used } : {}) };
}

// Assumed by Claude:
// - One document makes one entry. A photo of two receipts is asked about, not drafted twice.
// - A refund or credit note is not drafted here: every amount is more than zero. The AI asks instead.
// - The AI's own confidence is a weak signal. It is checked because the approved rulebook asks for it (A2.6), and the score counts wrong drafts apart.
