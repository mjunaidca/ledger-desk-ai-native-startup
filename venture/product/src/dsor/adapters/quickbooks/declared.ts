// Step 45: what the QuickBooks Online adapter can and cannot do, as data, in the terms of a DSoR connector (DSoR
// specification, section 35). A test holds each line that code can show to the adapter's behaviour.
import { PROVIDER } from "./connection";

export const LANDS_WITHIN_MS = 180_000;
/** A write is never sent later than this after the door asked, however slow the reads before it were. */
export const SEND_WITHIN_MS = 90_000;

export const QUICKBOOKS_DECLARES = {
  connector: PROVIDER,
  contractVersion: "1.0.0",
  /** Intuit's `requestid`: the same one again returns the first answer and makes nothing new. */
  downstreamIdempotencyKey: true,
  /** By DocNumber, which we make from the key, checked against the whole key in the entry's note. */
  outcomeLookup: true,
  outcomeKnownAfterMs: LANDS_WITHIN_MS,
  operations: { read: ["trial_balance", "ledger_lines", "aging"], write: ["post_journal_entry"] },
  limits: { perSecondPerCompany: 10, perMinutePerCompany: 500 },
  cannot: [
    "Look for the same cost and post in one step. The books are read again just before the post, but a person typing in QuickBooks in that moment is not stopped.",
    "Tell a deleted or renumbered entry from one that never landed. An unknown outcome that can't be found stays unknown until a reviewer looks in QuickBooks and says what became of it.",
    "Say who changed an entry of ours, or why. If its date, accounts or amounts differ from what was approved when an unknown outcome is settled, it stays unknown until a person puts it right in QuickBooks. A changed memo or vendor is not noticed.",
    "Work on a chart of accounts without account numbers, or with the same number twice. The rulebook names accounts by number.",
    "Work on books kept in more than one currency.",
    "Add a vendor. An entry to accounts payable needs a vendor that QuickBooks already has.",
    "Keep our documents. They stay in Ledger Desk's own store, and QuickBooks is sent nothing about them.",
    "Change or delete an entry. A correction is a new entry that reverses the first.",
  ],
} as const;

// Assumed by Claude: three minutes is long enough for a sent entry to show in a lookup, since Intuit ends a request itself
// after 45 seconds. Ninety seconds leaves the slowest send well inside it. Only the sandbox can confirm either.
