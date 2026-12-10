---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D4.4 Report pack"
description: "Ledger Desk Rulebook v1, section D4.4: Report pack."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D4.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
The report pack for each month holds:
1. Income statement for the month and year to date, accrual basis, with prior month and same month prior year; the cash basis report view as well where S06 asks for it, with the statement that it is a QBO report view and no entry supports it (0.2.2).
2. Balance sheet at the month end with the prior month end.
3. Job profitability by Project for Projects completed in the month, and the contract measurement schedule for open Projects (D3.7) showing contract price, estimated cost, cost to date, progress, earned revenue, billings, the contract asset or liability, and any provision for losses on the contract (D3.22). Job profit for a Project is its 4xxxx revenue lines less its 5xxxx job cost lines. A 69100 Credit loss expense line carried on the Project under the PT5 exception (A1.3) is overhead (A3.1.2) and is not deducted; it is shown in a separate column as credit loss written off, less any recovered, on that Project. Where QBO's project profitability report includes 69100 lines in the Project's profit `[VERIFY]`, the AI preparer prepares the job profit figure from the 4xxxx and 5xxxx lines instead and states this in the pack, so that the owner knows why the pack may differ from the QBO project report.
4. Receivables aging and payables aging; invoices past S25.
5. Listings carried from Part C: unapplied customer deposits by job (C1.3); retainage receivable and payable by job with release condition and date (C1.7, C2.6); plans with visits owed (C1.11); warranty cost by job (C1.16); total personal charges on business accounts (C3.3); Due to owner and Due from owner by owner; supplier credits unused for S24 days (C2.15), with any supplier credit marked "refunded, link pending" under C2.13 shown in a separate list with the refund it pairs with and not put to the owner as unused; on that separate list, a pair still under the C2.13 Question open to the reviewer is marked as such, and a pair the reviewer has recorded in writing as matched and to stay open in QBO (C2.13, record (b)) shows the date of that record (C2.15); manufacturer warranty credits in 11400 Supplier credits expected: warranty, with those not received S24 days after the date of written approval marked (C1.18); undeposited items (C4.1).
6. Open flags by level (D4.3), the accountant question list, and where S09 is "none", the written notice under 0.4.3.
7. Close journals posted, and journals not posted with the reason (including missing accountant figures, whether depreciation is recorded, and whether it follows a tax basis schedule, D3.4).
8. Corrections to locked months above S15 (D3.17).
9. Reconciliation summary: each R01 to R27 with pass or fail.
10. The reviewer's signed close record (D4.5) and the rulebook version in force.
11. In December and January, the 1099 tracking list (C5.7).

---

*Source: Ledger Desk Rulebook v1, section D4.4, line 2196, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D4.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
