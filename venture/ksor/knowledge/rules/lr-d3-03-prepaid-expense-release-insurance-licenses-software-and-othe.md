---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.3 Prepaid expense release (insurance, licenses, software and other prepaid items)"
description: "Ledger Desk Rulebook v1, section D3.3: Prepaid expense release (insurance, licenses, software and other prepaid items)."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Recurring. Reverses: no.
- Trigger: Each month end, for every item on the prepaid register with a balance.
- Class (A2): TC03 Overhead expense (13100 to 13900 lines and 6xxxx lines); TC08 Payroll for a 61500 line.
- Posting: Dr the expense account named on the register for the item: 60600 Business insurance or 62300 Vehicle insurance (from 13100 Prepaid insurance, by policy), 61500 Workers' compensation: overhead (from 13100, for a workers' compensation premium billed by the insurer; never split to 53300), 60500 Licenses and dues (from 13200 Prepaid licenses and permits), 60400 Software and subscriptions (from 13300 Prepaid software and subscriptions), or the 6xxxx account named in the memo (from 13900 Other prepaid expenses) / Cr the prepaid account.
- Workpaper: The prepaid register: item, supplier, document, prepaid account, expense account, total cost, coverage start and end dates, term in months as stated on the document, monthly amount, released to date, balance. The AI preparer adds each item when C2.16 or C4.7 records it.
- Amount: Total cost divided by the term in months stated on the document, to the cent, released for each month starting with the month in which coverage starts; the last month releases the remaining balance.
- Exceptions and flags: Coverage cancelled or refunded: the refund follows C2.13 and the remaining balance is released in the month of cancellation. A premium audit or additional premium: recorded under C2.16 from the insurer's document. An item with no stated term: Question open to the owner, level blocks the close, and no release.
- Equation effect: Assets −, Liabilities 0, Equity − (expense).
- Settings used: S17.
- Basis: Bookkeeping convention under the accrual basis (cost recognized over the period that benefits).
- Tax boundary: When a prepaid cost is deductible is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section D3.3, line 1893, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
