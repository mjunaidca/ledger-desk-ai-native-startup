// Who may see pay (step 21). One place, used by every tool that shows figures or words from the books, so a
// viewer who is refused in one cannot read it through another (Codex review, 15 December 2026).
import type { FirmRole } from "../auth/roles";
import { sumCents, fromCents } from "../dsor/money";
import type { AccountBalance } from "../dsor/types";

/** Pay, withholdings and what goes with them: the accounts of class TC08 in rulebook B2. */
export const isPay = (account: string) => /^(23\d{3}|25400|53\d{3}|56200|61[1-7]\d{2})$/.test(account);

/**
 * These roles get totals: no entry, no line and no name behind a figure. A role we do not know gets no more.
 * Step 24 (founder's decision, 18 December 2026): roles are a list. Totals only, unless one of the person's roles
 * sees more: a viewer who is also a preparer sees the lines.
 */
export const totalsOnly = (roles: readonly FirmRole[] | null | undefined) => !roles?.some((r) => r !== "viewer" && r !== "client");

/** The chart with every pay account as one line. */
export function withoutPay(accounts: AccountBalance[]): AccountBalance[] {
  const pay = accounts.filter((a) => isPay(a.account));
  const rest = accounts.filter((a) => !isPay(a.account));
  const groups = [
    { name: "Pay and payroll costs, in total", of: pay.filter((a) => !a.account.startsWith("2")) },
    { name: "Owed for pay and payroll taxes, in total", of: pay.filter((a) => a.account.startsWith("2")) },
  ];
  return [...rest, ...groups.filter((g) => g.of.length).map((g) => ({ account: "(pay)", name: g.name, balance: fromCents(sumCents(g.of.map((a) => a.balance))), currency: g.of[0]!.currency }))];
}

// Assumed by Claude:
// - A viewer sees no pay below one total, as in ask_books. Which accounts count is read from the approved chart (class TC08); the expert has not checked this list.
