---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.5 Processor payout and deductions"
description: "Ledger Desk Rulebook v1, section C4.5: Processor payout and deductions."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A processor payout reaches the bank, or the processor's report for the period is received.
- Class (A2): TC01 Revenue for the payout and reserve lines; TC03 Overhead expense for fees; TC06 Financing for financing fees and loan repayments.
- Posting: Payout: Dr the bank account / Cr 14100 Processor clearing [processor], at the amount the bank received. From the processor's report only: fees Dr 60300 Card processing fees; financing fee Dr 71300 Processor financing fees; loan repayment Dr the processor loan account in S10 (27300); reserve withheld Dr 14200 Processor reserves held [processor]; each against Cr 14100. Reserve released: Dr 14100 / Cr 14200.
- Evidence: The processor's report (A4.7).
- Exceptions and flags: A deduction is never assumed: until the report names it, the difference stays in 14100. Each month end, 14100 must equal payments not yet paid out; any other balance is listed with its age, and an amount the report does not explain is a Question open to the owner, level blocks the close. Fees above the normal fee in S14 are recorded as the report states, with a Question open to the owner, level information. S14 blank: no fee assumed. Chargebacks: C4.6.
- Equation effect: Payout: Assets 0. Fees: Assets −, Equity − (expense). Loan repayment: Assets −, Liabilities −. Reserve: Assets 0.
- Settings used: S10, S14.
- Basis: Bookkeeping convention; A2.5.3 (gross recording).

---

*Source: Ledger Desk Rulebook v1, section C4.5, line 1467, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
