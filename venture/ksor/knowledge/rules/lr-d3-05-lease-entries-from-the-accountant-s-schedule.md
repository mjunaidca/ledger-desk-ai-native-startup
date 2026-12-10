---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.5 Lease entries from the accountant's schedule"
description: "Ledger Desk Rulebook v1, section D3.5: Lease entries from the accountant's schedule."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Recurring once a schedule exists. Reverses: no.
- Trigger: The accountant supplies a written ASC 842 schedule for a lease (initial recognition), and each month end after that.
- Class (A2): TC06 Financing (17100, 17200, 26300, 27500, 71100 lines); TC03 Overhead expense (62500, 63100, 68200 lines).
- Posting: Initial recognition: Dr 17100 Right of use assets: operating leases or 17200 Right of use assets: finance leases / Cr 26300 Lease liabilities: current portion and 27500 Lease liabilities: non current portion, at the amounts on the schedule. Each month: the lines and amounts the schedule names for the month, from 17100, 17200, 26300, 27500, 62500 Vehicle lease payments, 63100 Rent, 68200 Amortization expense and 71100 Interest expense. Payments to the lessor continue under C4.9.
- Workpaper: The accountant's lease schedule.
- Evidence: The accountant's written schedule and the lease agreement.
- Exceptions and flags: The AI never builds or changes a lease schedule (C4.9). A schedule line naming an account outside this list: Question open to the reviewer, level blocks the close; that line is not posted (C0.7). A lease modified or ended: Question open to the accountant, level needed before a filing, for a revised schedule.
- Equation effect: Initial: Assets +, Liabilities +, Equity 0. Monthly: as the schedule's lines give, typically Assets − (right of use asset), Liabilities − (lease liability), Equity − (lease cost or amortization and interest), and PT11 must hold.
- Settings used: S10.
- Basis: ASC 842 (lessee accounting) `[VERIFY ASC 842-20 paragraphs]`.
- Tax boundary: Tax treatment of leases is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section D3.5, line 1919, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
