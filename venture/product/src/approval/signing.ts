// The signing page in its parts (the founder, 19 December 2026, on staging): "a table of balances to sign (code,
// account, books, document, difference), a separate 'handed over, not signed' box (breaks + open questions), the AI's
// note collapsed and NOT cut off, then the button." src/approval/describe.ts fills these from the month's records;
// the page (web/screens/approve) draws them. Types only are imported, so the page can use them as they are.
import type { OpenItem } from "./outcomes";

/** One row of the signing page's tables. The words are the workpaper's own; only where they sit changed. */
export interface BalanceRow {
  /** The balance's code (R01 to R27): what the signature names. */
  recon: string;
  /** The account's code; empty for a register that is not an account (R27), which is shown by its name. */
  account: string;
  /** The account's name; "name not found" when the books do not name it; null when the names were not read. */
  name: string | null;
  books: string;
  /** The document's balance; null when there is no document. */
  document: string | null;
  difference: string;
  /** Each reconciling item as "amount (memo)". */
  items: string[];
  /** Why it is not part of this signature; null for a balance that is. */
  why: string | null;
}

export interface Signing {
  /** The balances this signature covers, and only those. */
  toSign: BalanceRow[];
  /** Not signed, handed over with the month: the balances with why, the open questions, and other open items. */
  handedOver: { balances: BalanceRow[]; questions: string[]; notes: string[] };
  /** Step 26: each open item the reviewer writes an outcome for before signing, as the month itself counts them. */
  openItems: OpenItem[];
  alreadySigned: string[];
  /** The AI preparer's own words, whole and never cut; null when none are on record. */
  said: string | null;
  drafted: string;
}

/** How a page's text lines name the AI's note, so the page can fold it and not list it twice (19 December 2026). */
export const SAID_HEADING = "What the AI preparer said (its words, not checked)";
export const NO_SAID = "The AI preparer's words are not in the month's record.";
export const isSaidLine = (line: string): boolean => line.startsWith(`${SAID_HEADING}: `) || line === NO_SAID;

// Assumed by Claude:
// - "Code" is the balance's code (R01) and "account" is the account's code and name, so both readings of the
//   founder's "code, account" are on the page.
