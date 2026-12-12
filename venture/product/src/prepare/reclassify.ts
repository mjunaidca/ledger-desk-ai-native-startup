// Preparing the month, first piece: a line filed in the wrong account (rulebook D3.16).
// Two jobs, both through the door. Finding: list the lines that sit in an account the firm marked
// as a holding account, which the rulebook says must be empty at the close (B3), and ask a person
// about each. Proposing: on a person's answer and a document, propose the journal D3.16 describes.
// The worker never picks the right account itself (A4.4.4), and this file holds no rule: which
// accounts are holding accounts and which are corrected through a form are the firm's settings
// for the client, and D3.16 must be in the admitted rulebook or the door refuses.
import { fromCents, toCents } from "../dsor/money";
import type { DoorStore } from "../dsor/store";
import type { AccountBalance, Caller, DocumentInput, Door, EntryInput, LedgerLine, Proposal } from "../dsor/types";

export interface MisfiledLine {
  lineId: string;
  date: string;
  account: string;
  amount: string;
  memo: string;
}

export interface ReclassifyDeps {
  door: Door;
  store: DoorStore;
  rulebookVersion: string;
}

export const RECLASSIFICATION_RULE = "D3.16";
const memoStart = (lineId: string) => `Reclassify line ${lineId}: `;

/** The month's lines that sit in one of this client's holding accounts, and a question for a person about each. */
export async function findMisfiled(deps: Pick<ReclassifyDeps, "door" | "store">, caller: Caller, req: { clientId: string; month: string }): Promise<{ lines: MisfiledLine[]; questions: string[] }> {
  const holding = (await deps.store.client(caller.firmId, req.clientId))?.holdingAccounts ?? [];
  if (holding.length === 0) return { lines: [], questions: [] };
  // The door checks the caller's assignment to this client before anything is read.
  const read = await deps.door.read(caller, { clientId: req.clientId, month: req.month, what: "ledger_lines" });
  if (!read.ok) return { lines: [], questions: read.code === "RESOURCE_NOT_FOUND" || read.code === "AUTHORIZATION_DENIED" ? [] : [`The month's ledger lines could not be read, so holding accounts were not checked: ${read.message}`] };
  const lines = (read.value.data as LedgerLine[]).filter((l) => holding.includes(l.account)).map((l) => ({ lineId: l.id, date: l.date, account: l.account, amount: l.amount, memo: l.memo }));
  return {
    lines,
    questions: lines.map((l) => `Line ${l.lineId} of ${l.date} for ${l.amount} ("${l.memo}") sits in holding account ${l.account}, which must be empty before the month can close. Which account does it belong to, and which document shows it?`),
  };
}

export interface ReclassifyResult {
  status: "proposed" | "question";
  proposal?: Proposal;
  questions: string[];
  documentId?: string;
}

/**
 * Proposes moving one line to the account a person named, with the document that shows it.
 * The entry is the exact opposite of the line in the wrong account and the same amount in the
 * right one, on the line's own date. It waits for the reviewer; nothing is posted here.
 */
export async function proposeReclassification(
  deps: ReclassifyDeps,
  caller: Caller,
  req: { clientId: string; month: string; lineId: string; toAccount: string; reason: string; document?: DocumentInput },
): Promise<ReclassifyResult> {
  const question = (...questions: string[]): ReclassifyResult => ({ status: "question", questions });
  // The answer and its evidence come first: without both there is nothing to act on.
  if (!req.reason.trim()) return question(`What did the person say about line ${req.lineId}? A reclassification needs their answer.`);
  if (!req.document) return question(`Which document or written answer shows where line ${req.lineId} belongs? Nothing is reclassified without one.`);

  const read = await deps.door.read(caller, { clientId: req.clientId, month: req.month, what: "ledger_lines" });
  if (!read.ok) return question(read.message);
  const line = (read.value.data as LedgerLine[]).find((l) => l.id === req.lineId);
  if (!line) return question(`There is no line ${req.lineId} in ${req.month} for this client. Which line do you mean?`);
  if (line.account === req.toAccount) return question(`Line ${req.lineId} is already in account ${req.toAccount}.`);

  const client = await deps.store.client(caller.firmId, req.clientId);
  if (client?.holdingAccounts.includes(req.toAccount)) return question(`Account ${req.toAccount} is itself a holding account. Which account does line ${req.lineId} really belong to?`);
  // Receivables and payables are the client's control accounts; the firm lists any others corrected through a form.
  const formOnly = new Set([client?.mappingCheckAccounts[1], client?.mappingCheckAccounts[2], ...(client?.formOnlyAccounts ?? [])]);
  const viaForm = [line.account, req.toAccount].find((a) => formOnly.has(a));
  if (viaForm) return question(`Account ${viaForm} is corrected through its form, not by a journal entry (rulebook D3.16). Please correct the original transaction in the books.`);

  const chart = await deps.door.read(caller, { clientId: req.clientId, month: req.month, what: "trial_balance" });
  if (!chart.ok) return question(chart.message);
  const currency = (chart.value.data as AccountBalance[]).find((a) => a.account === req.toAccount)?.currency;
  if (!currency) return question(`Account ${req.toAccount} is not on this client's trial balance, so it cannot be confirmed as one of its accounts. Which account should line ${req.lineId} go to?`);

  // One line is reclassified once. The same answer again gives back the entry already waiting.
  const month = await deps.door.month(caller, { clientId: req.clientId, month: req.month });
  if (!month.ok) return question(month.message);
  const cents = toCents(line.amount);
  const lines = [{ account: line.account, amount: fromCents(-cents) }, { account: req.toAccount, amount: fromCents(cents) }];
  const earlier = month.value.proposals.find((p) => p.entry.ruleId === RECLASSIFICATION_RULE && p.entry.memo.startsWith(memoStart(req.lineId)) && p.state !== "REJECTED" && p.state !== "EXPIRED");
  if (earlier) {
    if (JSON.stringify(earlier.entry.lines) === JSON.stringify(lines)) return { status: "proposed", proposal: earlier, questions: [] };
    return question(`Line ${req.lineId} already has a reclassification waiting, to account ${earlier.entry.lines[1]?.account}. The reviewer must reject that one before another is proposed.`);
  }

  const attached = await deps.door.attachDocument(caller, { clientId: req.clientId, doc: req.document });
  if (!attached.ok) return question(attached.message);
  const documentId = attached.value.documentId;
  const entry: EntryInput = {
    clientId: req.clientId,
    month: req.month,
    date: line.date,
    memo: `${memoStart(req.lineId)}${req.reason.trim()}`,
    currency,
    lines,
    ruleId: RECLASSIFICATION_RULE,
    rulebookVersion: deps.rulebookVersion,
    evidenceIds: [documentId],
    // The door lets one entry about this line wait at a time, whoever asks and however close together.
    subject: `reclassify:${req.month}:${req.lineId}`,
  };
  const proposed = await deps.door.propose(caller, { entry, idempotencyKey: `reclassify:${req.month}:${req.lineId}` });
  if (!proposed.ok) {
    if (proposed.code !== "IDEMPOTENCY_CONFLICT") return { status: "question", questions: [proposed.message], documentId };
    // Someone else's entry for this line got there first. The same move is that entry; a different one must wait.
    const now = await deps.door.month(caller, { clientId: req.clientId, month: req.month });
    const held = now.ok ? now.value.proposals.find((p) => p.entry.subject === entry.subject && p.state !== "REJECTED" && p.state !== "EXPIRED") : undefined;
    if (held && JSON.stringify(held.entry.lines) === JSON.stringify(lines)) return { status: "proposed", proposal: held, questions: [] };
    return { status: "question", questions: [`Line ${req.lineId} already has a reclassification waiting. The reviewer must reject that one before another is proposed.`], documentId };
  }
  await deps.store.markDocumentUsed(caller.firmId, documentId, proposed.value.id);
  return { status: "proposed", proposal: proposed.value, questions: [], documentId };
}
