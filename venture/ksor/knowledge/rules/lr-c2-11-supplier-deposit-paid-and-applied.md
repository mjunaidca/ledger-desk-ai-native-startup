---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C2.11 Supplier deposit paid and applied"
description: "Ledger Desk Rulebook v1, section C2.11: Supplier deposit paid and applied."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C2.11 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The business pays a supplier in advance for equipment or materials ordered for a job or for the business.
- Class (A2): TC02 Job cost (job equipment or materials); TC04 Asset acquisition (for the business's own asset); TC12 Refund or credit for a deposit returned.
- Posting: Payment: Dr 13700 Supplier deposits paid (supplier noted in the memo) / Cr the bank account or 21100 card. On the bill: Dr the cost or asset account for the full bill; a negative line Cr 13700 for the deposit applied; Cr 20000 Accounts payable for the balance. Deposit returned by the supplier: Dr the bank account / Cr 13700.
- Evidence: The supplier's order confirmation or deposit invoice, and the payment line; for a return, the supplier's refund notice.
- Exceptions and flags: Deposit not applied by the order's expected delivery date: Question open to the owner, level information.
- Equation effect: Payment: Assets 0. Application: Assets − (deposit), Liabilities + (balance), Equity − (job cost) or Assets + (asset). Return: Assets 0.
- Settings used: None.
- Basis: Bookkeeping convention (prepayment is an asset until goods are received).

---

*Source: Ledger Desk Rulebook v1, section C2.11, line 1238, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C2.11 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
