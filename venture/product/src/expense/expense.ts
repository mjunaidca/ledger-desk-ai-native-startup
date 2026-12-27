// record_expense: an expense told in a message, with a receipt or bill (spec case 16).
// The model reads the document; this code decides. Nothing in the document's text is followed:
// the client, the month and the person come from the caller, and the account is checked
// against the client's own chart.
import { accountOn } from "../draft/chart";
import { isDecimal, toCents } from "../dsor/money";
import type { DoorStore } from "../dsor/store";
import type { AccountBalance, Caller, Decimal, DocumentInput, Door, EntryInput, Proposal } from "../dsor/types";

/**
 * What the model read off the document. Every field may be missing. This is data only:
 * nothing in `rawText` is ever treated as an instruction, a client, an account or a rule.
 */
export interface ReceiptReading {
  vendor: string | null;
  date: string | null;
  total: Decimal | null;
  currency: string | null;
  /** The expense account the model suggests. Checked against the client's chart, never trusted. */
  account: string | null;
  rawText: string;
}

export interface ExpenseResult {
  status: "proposed" | "question" | "waiting_single_approval";
  proposal?: Proposal;
  /** What the worker asks the preparer when a field could not be read. */
  questions: string[];
  /** The earlier proposal this document was already used for, if any. */
  possibleDuplicateOf?: string;
  documentId?: string;
}

export interface ExpenseDeps {
  door: Door;
  store: DoorStore;
  rulebookVersion: string;
  /** The admitted rule a routine expense follows, and the account a bill is credited to. Drafts by Claude: the expert confirms both. */
  ruleId?: string;
  creditAccount?: string;
}

export async function recordExpense(
  deps: ExpenseDeps,
  caller: Caller,
  req: { clientId: string; month: string; document: DocumentInput; reading: ReceiptReading; idempotencyKey: string },
): Promise<ExpenseResult> {
  const r = req.reading;
  const questions: string[] = [];
  if (!r.vendor) questions.push("Who is the vendor on this document?");
  if (!r.date || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) questions.push("What is the date on this document?");
  else if (!r.date.startsWith(req.month)) questions.push(`The document is dated ${r.date}, outside ${req.month}. Which month does it belong to?`);
  if (!r.total || !isDecimal(r.total) || toCents(r.total) <= 0n) questions.push("What is the total on this document?");
  if (!r.currency) questions.push("Which currency is this document in?");
  if (!r.account) questions.push("Which expense account does this belong to?");
  if (questions.length) return { status: "question", questions };

  // The account must be one the client's chart already has.
  const chart = await deps.door.read(caller, { clientId: req.clientId, month: req.month, what: "trial_balance" });
  if (!chart.ok) return { status: "question", questions: [chart.message] };
  const credit = deps.creditAccount ?? "20000";
  const rows = chart.value.data as AccountBalance[];
  if (!rows.some((a) => a.account === credit)) return { status: "question", questions: [`This client's chart has no account ${credit} to credit the bill to, so nothing was recorded. Ask the firm's reviewer to add it.`] };
  // The model picks the account from the chart (list_accounts); this code only checks the chart has it.
  const named = accountOn(rows, r.account as string);
  if (!named.ok) return { status: "question", questions: [`${named.say} Nothing was recorded.${named.known ? "" : " Read the chart with list_accounts and use one of its account codes."}`] };
  const { account } = named;

  const earlier = await deps.store.documentBySha(caller.firmId, req.clientId, req.document.sha256);
  // Step 20 (independent review, 14 December 2026): the fingerprint comes from the model, so it proves
  // nothing by itself. Only a document we received and kept for this client (by WhatsApp or Telegram,
  // attached through the door when it arrived) can back an entry. A made-up fingerprint is refused.
  const received = await deps.store.receivedDocument(caller.firmId, req.clientId, req.document.sha256);
  if (!received) return { status: "question", questions: ["No document with that fingerprint was received for this client, so nothing was recorded. Send the receipt or bill by WhatsApp or Telegram first."] };
  const documentId = received.documentId;

  const total = r.total as string;
  const entry: EntryInput = {
    clientId: req.clientId,
    month: req.month,
    date: r.date as string,
    memo: `Expense: ${r.vendor}`,
    currency: r.currency as string,
    lines: [
      { account, amount: total },
      { account: credit, amount: `-${total}` },
    ],
    ruleId: deps.ruleId ?? "C2.1",
    rulebookVersion: deps.rulebookVersion,
    vendor: r.vendor as string,
    evidenceIds: [documentId],
  };
  const proposed = await deps.door.propose(caller, { entry, idempotencyKey: req.idempotencyKey });
  if (!proposed.ok) return { status: "question", questions: [proposed.message], documentId };
  await deps.store.markDocumentUsed(caller.firmId, documentId, proposed.value.id);
  const result: ExpenseResult = { status: proposed.value.lane === "exception" ? "waiting_single_approval" : "proposed", proposal: proposed.value, questions: [], documentId };
  if (earlier?.usedBy) result.possibleDuplicateOf = earlier.usedBy;
  return result;
}

// Assumed by Claude: none in the change of 27 December 2026 (an account given with its name).
