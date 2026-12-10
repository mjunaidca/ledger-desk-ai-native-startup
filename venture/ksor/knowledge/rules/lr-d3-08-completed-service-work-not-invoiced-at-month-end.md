---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.8 Completed service work not invoiced at month end"
description: "Ledger Desk Rulebook v1, section D3.8: Completed service work not invoiced at month end."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.8 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Recurring. Reverses: yes. Estimate: yes.
- Trigger: A completed work order dated in the month, on a standing service Project or for a counter sale, is not invoiced by the month end, and the total of such work orders is at or above S17.
- Class (A2): TC01 Revenue (every line).
- Posting: Dr 11300 Contract assets: underbillings (customer's standing service Project) / Cr 40200 Service and repair revenue or 40500 Equipment and parts sales without installation (same Project), at the price on the completed work order, excluding any tax (11300 note in Part B).
- Workpaper: The list of completed work orders not invoiced, with work order number, date, customer and price.
- Evidence: The completed work orders from the field service app showing the price.
- Exceptions and flags: A work order with no price: not accrued; listed with a Question open to the owner, level information. The invoice is issued by the client under C1.1 in the next month; the reversal removes the accrual. A work order still not invoiced after the S41 period (default: not invoiced by the last day of the month after the month the work was completed): Question open to the owner, level information. The accountant may present this part of 11300 as a receivable at year end `[VERIFY]`.
- Equation effect: Assets +, Liabilities 0, Equity + (revenue). Reversal: the exact opposite.
- Settings used: S17, S41.
- Basis: ASC 606 (revenue when the service is performed, independent of the invoice date) `[VERIFY]`.
- Tax boundary: When revenue is income for tax, and any sales tax on the work, are the accountant's decisions.

---

*Source: Ledger Desk Rulebook v1, section D3.8, line 1980, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.8 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
