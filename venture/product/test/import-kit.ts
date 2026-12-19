// Step 26: Copperleaf's October package (synthetic, venture/evidence/rehearsals/copperleaf/README.md) for the import's
// tests, and the books a fake adapter needs to read it the way our own ledger would after the load.
import type { BooksSeed } from "../src/dsor/adapters";
import type { CheckedImport, ImportFile } from "../src/import/package";
import bank from "../../evidence/rehearsals/copperleaf/october-2026/bank-statement.csv?raw";
import card from "../../evidence/rehearsals/copperleaf/october-2026/card-statement.csv?raw";
import chart from "../../evidence/rehearsals/copperleaf/october-2026/chart-of-accounts.csv?raw";
import ledger from "../../evidence/rehearsals/copperleaf/october-2026/ledger.csv?raw";
import loan from "../../evidence/rehearsals/copperleaf/october-2026/loan-statement.csv?raw";
import opening from "../../evidence/rehearsals/copperleaf/october-2026/opening-balances-2026-09-30.csv?raw";
import payablesAging from "../../evidence/rehearsals/copperleaf/october-2026/payables-aging.csv?raw";
import payables from "../../evidence/rehearsals/copperleaf/october-2026/payables.csv?raw";
import payroll from "../../evidence/rehearsals/copperleaf/october-2026/payroll-liabilities.csv?raw";
import pending from "../../evidence/rehearsals/copperleaf/october-2026/pending-ask-owner.csv?raw";
import processor from "../../evidence/rehearsals/copperleaf/october-2026/processor-statement.csv?raw";
import receivablesAging from "../../evidence/rehearsals/copperleaf/october-2026/receivables-aging.csv?raw";
import receivables from "../../evidence/rehearsals/copperleaf/october-2026/receivables.csv?raw";
import salesTax from "../../evidence/rehearsals/copperleaf/october-2026/sales-tax-liability.csv?raw";
import statements from "../../evidence/rehearsals/copperleaf/october-2026/statements.csv?raw";
import trial from "../../evidence/rehearsals/copperleaf/october-2026/trial-balance.csv?raw";
import undeposited from "../../evidence/rehearsals/copperleaf/october-2026/undeposited-items.csv?raw";


export const COPPERLEAF: ImportFile[] = [
  ["bank-statement.csv", bank], ["card-statement.csv", card], ["chart-of-accounts.csv", chart], ["ledger.csv", ledger],
  ["loan-statement.csv", loan], ["opening-balances-2026-09-30.csv", opening], ["payables-aging.csv", payablesAging],
  ["payables.csv", payables], ["payroll-liabilities.csv", payroll], ["pending-ask-owner.csv", pending],
  ["processor-statement.csv", processor], ["receivables-aging.csv", receivablesAging], ["receivables.csv", receivables],
  ["sales-tax-liability.csv", salesTax], ["statements.csv", statements], ["trial-balance.csv", trial], ["undeposited-items.csv", undeposited],
].map(([name, text]) => ({ name: name!, text: text! }));

/** The books after the package is loaded, as the fake adapter reads them: closing balances, the month's lines, the lists. */
export function booksFrom(c: CheckedImport, firmId: string, clientId: string): BooksSeed {
  const end = `${c.month}-${String(new Date(Date.UTC(Number(c.month.slice(0, 4)), Number(c.month.slice(5, 7)), 0)).getUTCDate()).padStart(2, "0")}`;
  const balances = new Map<string, bigint>();
  for (const e of c.rows.entries) for (const l of e.lines) balances.set(l.account, (balances.get(l.account) ?? 0n) + BigInt(Math.round(Number(l.amount) * 100)));
  const cents = (n: bigint) => `${n < 0n ? "-" : ""}${(n < 0n ? -n : n) / 100n}.${String((n < 0n ? -n : n) % 100n).padStart(2, "0")}`;
  const age = (date: string) => Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${date}T00:00:00Z`)) / 86_400_000);
  return {
    books: { firmId, clientId },
    month: c.month,
    currency: "USD",
    accounts: c.rows.accounts.map((a) => ({ account: a.code, name: a.name, balance: cents(balances.get(a.code) ?? 0n), currency: "USD" })),
    lines: c.rows.entries.filter((e) => e.month === c.month).flatMap((e) => e.lines.map((l) => ({ id: l.ref!, date: e.date, account: l.account, amount: l.amount, memo: l.memo ?? "", ...(l.cleared === null ? {} : { cleared: l.cleared }) }))),
    receivables: c.rows.openItems.filter((o) => o.kind === "receivable").map((o) => ({ party: o.party, amount: o.amount, ageDays: age(o.date) })),
    payables: c.rows.openItems.filter((o) => o.kind === "payable").map((o) => ({ party: o.party, amount: o.amount, ageDays: age(o.date) })),
  };
}
