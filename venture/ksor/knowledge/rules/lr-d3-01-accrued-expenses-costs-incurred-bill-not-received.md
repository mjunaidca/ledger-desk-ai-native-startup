---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.1 Accrued expenses (costs incurred, bill not received)"
description: "Ledger Desk Rulebook v1, section D3.1: Accrued expenses (costs incurred, bill not received)."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Recurring. Reverses: yes. Estimate: only where the amount comes from the owner's written estimate.
- Trigger: At the month end, goods or services were received, or work was done by a supplier or subcontractor, in the month, and the bill is not in the books, for an amount at or above S17 per supplier and Project or account.
- Class (A2): TC02 Job cost (job cost lines and their 25100 line); TC03 Overhead expense (overhead lines and their 25100 line); TC04 Asset acquisition (an item the business keeps, above S16 or any cost where S16 is blank, delivered before its bill arrives, and its 25100 line); TC08 Payroll (a workers' compensation line and its 23600 line).
- Posting: Dr the account the Part C rule for the cost names (51100 to 58100 on the job's Project, 60100 to 69400, or the fixed asset account 15100 to 15900 named under C2.4) / Cr 25100 Accrued expenses (supplier named in the memo). One line per supplier and Project or account. Workers' compensation billed by the insurer after the period: Dr 61500 Workers' compensation: overhead / Cr 23600 Workers' compensation payable, from the insurer's document only. 20000 Accounts payable is never used for an accrual (A1.2.4). An accrued fixed asset is added to the fixed asset register on the accrual and is not depreciated until the accountant's schedule includes it (D3.4).
- Workpaper: The accrual schedule: supplier, Project or account, document or owner's estimate, amount, and the bill that later replaced it.
- Evidence: A document showing the amount: delivery ticket, purchase order, quote, signed subcontract progress claim, or a statement from the supplier; or the owner's written estimate stating supplier, work, Project and amount (C2.8).
- Exceptions and flags: The AI never estimates an amount. No document and no owner estimate: no accrual; the item is listed with a Question open to the owner, level blocks the close where the Project is measured under D3.7, otherwise information. Utilities, phone and similar regular bills are accrued only from a document. When the bill arrives in the next month it is entered under C2.8 in full; the reversal (D3.0.5) removes the accrual. An accrued fixed asset whose bill differs from the accrual: the register is updated from the bill.
- Equation effect: Cost lines: Assets 0, Liabilities +, Equity − (expense). Fixed asset line: Assets +, Liabilities +, Equity 0. Reversal: the exact opposite.
- Settings used: S15, S16, S17.
- Basis: Bookkeeping convention under the accrual basis (costs recorded in the period incurred, 0.2.1); ASC 360 for an item the business keeps; costs on measured jobs feed D3.7 under ASC 606.
- Tax boundary: Whether an accrued cost is deductible in the year is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section D3.1, line 1866, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
