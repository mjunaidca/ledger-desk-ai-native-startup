---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.3 Customer deposit received"
description: "Ledger Desk Rulebook v1, section C1.3: Customer deposit received."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: Money received from a customer before the work it pays for is done (deposit on an accepted estimate, prepayment for service work not yet done).
- Class (A2): TC01 Revenue.
- Posting: QBO sales receipt using the item "Customer deposit" (B1.4, mapped to 22100): Dr 14000 Undeposited Funds, 14100 Processor clearing [processor] or the bank account / Cr 22100 Customer deposits (customer and Project). A deposit request that has not been paid is not posted; it is noted on the Project.
- Evidence: The signed estimate or contract and the payment evidence (check image, processor report line or remittance).
- Exceptions and flags: Deposit with no job identified: Cr 22100 on the holding Project "Job not identified" with a Question open to the owner, level blocks the close. A deposit is never recorded as revenue on receipt. A deposit taken on a contract the customer has not signed or accepted in writing: No document.
- Equation effect: Assets +, Liabilities + (contract liability), Equity 0.
- Settings used: S23 (where the deposit is a check or cash).
- Basis: ASC 606 (consideration received before performance is a contract liability; the source name "Customer deposits" is kept).
- Tax boundary: When a deposit is income for tax is the accountant's question. Unapplied deposits are listed by job at each month end (Part D) for the accountant.

---

*Source: Ledger Desk Rulebook v1, section C1.3, line 931, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
