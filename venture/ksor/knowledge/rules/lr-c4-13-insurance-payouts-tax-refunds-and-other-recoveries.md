---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.13 Insurance payouts, tax refunds and other recoveries"
description: "Ledger Desk Rulebook v1, section C4.13: Insurance payouts, tax refunds and other recoveries."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.13 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: Money received from an insurer, a tax authority, or another payer that is not a customer contract.
- Class (A2): TC13 Other income and recoveries (insurer, other recovery); TC11 Tax paid (tax authority refund).
- Posting: Receipt: QBO bank deposit with a line to 25500 (or the bank feed line added to it): Dr the bank account / Cr 25500 Holding: insurance payouts and tax refunds, accountant to classify. Clearing, on the accountant's written direction, as an accountant directed line under A3.2.2 item 1: Dr 25500 / Cr the Part B account the direction names (for example 70300 Insurance recoveries, 24100, 24900, a fixed asset or a cost account). Form for the clearing: where the direction names 24100 Sales tax payable [agency], a sales tax adjustment for that agency in the QBO sales tax center that increases the agency's liability, with 25500 as the adjustment account (Dr 25500 / Cr 24100) `[VERIFY]` the adjustment names and the account types it accepts in the client's edition; a journal entry is used for 24100 only where the client's edition permits a journal line to the agency's liability account; where neither can be done, a Question open to the reviewer, level blocks the close, and nothing is posted. Every other clearing: journal entry.
- Evidence: The insurer's or authority's notice and the bank line; for the clearing entry, the accountant's written direction attached to it (A4.7).
- Exceptions and flags: Question open to the accountant, level needed before a filing. Never revenue at receipt (A2.5.4). The AI never chooses the clearing account; a direction naming an account not in Part B or the extension log follows C0.7. Interest earned: C4.14.
- Equation effect: Assets +, Liabilities +, Equity 0; on direction, Liabilities − with Equity + or Assets −, or Liabilities 0 (25500 down, 24100 up).
- Settings used: None.
- Basis: Bookkeeping convention; ASC 450 (gain contingencies) and ASC 610 for involuntary conversions `[VERIFY]`.
- Tax boundary: Classification is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section C4.13, line 1547, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.13 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
