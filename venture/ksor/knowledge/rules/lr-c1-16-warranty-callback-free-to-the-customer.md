---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.16 Warranty callback, free to the customer"
description: "Ledger Desk Rulebook v1, section C1.16: Warranty callback, free to the customer."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.16 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The client returns to a completed job to correct work or replace a part at no charge to the customer.
- Class (A2): TC02 Job cost (parts and materials); TC08 Payroll (labor, through C2.17).
- Posting: Parts and materials: Dr 56100 Warranty callback materials and parts (original job's Project) / Cr 20000 Accounts payable (supplier), 21100 card, the bank account, or 12100 Materials stock (parts from stock, C2.3). Labor: allocated to 56200 Warranty callback labor (original job's Project) under C2.17. Dated on the callback date, in the open month.
- Evidence: The callback work order naming the original job, the supplier bill or receipt for parts, and timesheet hours.
- Exceptions and flags: Original job not identified: post to the holding Project "Job not identified" with a Question open to the owner, level blocks the close. Original job done before the books start date (S05): a Project is created for it under B1.2.2 naming, and the callback posts there. A part covered by its maker follows C1.18. If the accountant requires a warranty provision (S31), costs are still recorded here; Part D adjusts the provision to the accountant's figure. Warranty cost by job is in the month end report (Part D).
- Equation effect: Assets − or Liabilities +, Equity − (job cost).
- Settings used: S05, S28, S31.
- Basis: ASC 460 (standard product and workmanship warranties; costs recorded as incurred unless the accountant supplies a provision) `[VERIFY paragraph]`.

---

*Source: Ledger Desk Rulebook v1, section C1.16, line 1067, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.16 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
