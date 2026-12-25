// For tests: what the AI gives draft_entry for a plain one-cost expense. A reading with a gap becomes a question,
// as the tool asks of the AI. Replaced record_expense's arguments on 14 December 2026 (step 21).
export interface Reading { vendor: string | null; date: string | null; total: string | null; currency: string | null; account: string | null }

export function draftArgs(on: { clientId: string; month: string }, sha256: string, r: Reading) {
  const missing = Object.entries(r).find(([, v]) => v === null)?.[0];
  return {
    ...on,
    sha256,
    entry: missing
      ? null
      : { vendor: r.vendor, date: r.date, total: r.total, currency: r.currency, costs: [{ account: r.account, amount: r.total }], paidFrom: "20000", ruleId: "C2.1", reason: "a made-up expense", openQuestion: null, confidence: 0.97 },
    question: missing ? { seen: "a made-up receipt", ask: `What is the ${missing} on this document?`, suggestion: null } : null,
  };
}

// Assumed by Claude:
// - Payables and rule C2.1 are used because record_expense always used them, so the older tests keep their meaning.

/** Step 45: the same reading for propose_entries, which finishes a document in our own chat. */
export function proposeArgs(on: { clientId: string; month: string }, sha256: string, r: Reading) {
  const { entry, question } = draftArgs(on, sha256, r);
  return {
    ...on,
    sha256,
    entries: entry && [{ date: entry.date, vendor: entry.vendor, lines: [{ account: r.account, side: "debit", amount: r.total }, { account: entry.paidFrom, side: "credit", amount: r.total }], ruleId: entry.ruleId, reason: entry.reason, working: null, openQuestion: null, confidence: 0.99 }],
    question,
  };
}
