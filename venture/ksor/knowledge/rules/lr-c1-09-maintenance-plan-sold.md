---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.9 Maintenance plan sold"
description: "Ledger Desk Rulebook v1, section C1.9: Maintenance plan sold."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.9 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A customer buys a maintenance plan for a fixed number of visits, paid in advance or by installments.
- Class (A2): TC01 Revenue.
- Posting: QBO sales receipt for each amount received, using the item "Maintenance plan" (B1.4, mapped to 22300): Dr 14000 Undeposited Funds, 14100 Processor clearing [processor] or the bank account / Cr 22300 Maintenance plans: visits owed (plan Project). The plan Project records the plan price, number of visits, start and end dates, and whether the agreement obliges the customer to pay the installments.
- Evidence: The plan agreement (price, visits, term, payment terms) and payment evidence.
- Exceptions and flags: Plan agreement missing: No document; visits and price are taken only from the agreement, never assumed. A plan that includes items other than visits (for example a repair discount or priority service) is recorded on the same basis, with a Question open to the accountant, level information, on whether part of the price belongs to those items.
- Equation effect: Assets +, Liabilities + (contract liability), Equity 0.
- Settings used: S23 (check or cash).
- Basis: ASC 606 (consideration received before performance is a contract liability; source name kept).
- Tax boundary: Sales tax on plans is the accountant's instruction (S32).

---

*Source: Ledger Desk Rulebook v1, section C1.9, line 995, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.9 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
