---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.15 Loan and line of credit interest accrual"
description: "Ledger Desk Rulebook v1, section D3.15: Loan and line of credit interest accrual."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.15 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Recurring. Reverses: yes.
- Trigger: At the month end, interest has run on a loan or line of credit in S10 from the last payment or statement date to the month end, the lender's statement or the accountant's schedule states that amount, and it is at or above S17 for the loan.
- Class (A2): TC06 Financing (every line).
- Posting: Dr 71100 Interest expense / Cr 25200 Accrued interest (lender named in the memo).
- Workpaper: The interest accrual schedule: loan, period, amount, source document.
- Evidence: The lender's statement showing interest accrued to the month end, or the accountant's amortization schedule.
- Exceptions and flags: The AI never computes interest from a rate or a day count. No stated amount: no accrual; listed for the accountant at the fiscal year end. The next payment is split under C4.8 in full; the reversal removes the accrual.
- Equation effect: Assets 0, Liabilities +, Equity − (interest). Reversal: the exact opposite.
- Settings used: S10, S17.
- Basis: ASC 835 (interest accrues over time) `[VERIFY ASC 835-30 paragraph]`; bookkeeping convention under the accrual basis.
- Tax boundary: Interest deductibility is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section D3.15, line 2070, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.15 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
