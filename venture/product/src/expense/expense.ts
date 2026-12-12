// record_expense: an expense told in a message, with a receipt or bill (spec case 16).
// Step 18, stage 3 (tests first): a stub. Nothing here works yet.
import { NotBuiltYet } from "../contract";
import type { DoorStore } from "../dsor/store";
import type { Caller, Decimal, DocumentInput, Door, Proposal } from "../dsor/types";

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
}

export async function recordExpense(
  _deps: ExpenseDeps,
  _caller: Caller,
  _req: { clientId: string; month: string; document: DocumentInput; reading: ReceiptReading; idempotencyKey: string },
): Promise<ExpenseResult> {
  throw new NotBuiltYet("recordExpense");
}
