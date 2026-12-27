// A tax account's balance is what the books say, never what the client owes: that is the client's own accountant's
// question (founder's rule: the accountant does the tax). Found on staging, 27 December 2026: asked how much sales tax a
// client owes, an AI app read the balance of the sales tax account from explain_balance and gave it as the tax owed.
// So the answer itself says what the figure is, wherever a tool gives such a balance.

/** By the approved chart's number (rulebook B2: 24 is sales tax), or by its name where a client's chart has numbers of its own. A cost in 5 to 7 is no balance owed. */
const isTax = (a: { account: string; name?: string }) => /^24\d{3}$/.test(a.account) || (/\btax(es)?\b/i.test(a.name ?? "") && !/^[5-7]\d{4}$/.test(a.account));

/** The line for the person, or null when none of these accounts is a tax account. */
export function taxLine(accounts: ReadonlyArray<{ account: string; name?: string }>): string | null {
  const codes = [...new Set(accounts.filter(isTax).map((a) => a.account))];
  if (!codes.length) return null;
  return `Account${codes.length > 1 ? "s" : ""} ${codes.join(", ")}: this is the balance in the books, not the tax the client owes. That question goes to the client's own accountant.`;
}

/** For the AI, beside such a balance: what to say when the question was the tax itself. */
export const TAX_IS_NOT_OURS = "If the person asked how much tax is owed, due or payable, give no amount at all, not this balance either: say that the client's own accountant answers that. Give the balance only to someone who asked whether it agrees.";

// Assumed by Claude:
// - Payroll liabilities (23) count only when the account's own name says tax. The expert has not been asked about them.
// - A name in another language than English is known only by its number.
