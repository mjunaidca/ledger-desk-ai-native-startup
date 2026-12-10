---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.4 Customer deposit applied to the invoice"
description: "Ledger Desk Rulebook v1, section C1.4: Customer deposit applied to the invoice."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: An invoice is issued for work on a Project that holds a deposit in 22100.
- Class (A2): TC01 Revenue.
- Posting: On the invoice, a negative line using the item "Deposit applied" (B1.4, mapped to 22100): Dr 22100 Customer deposits (customer and Project) for the deposit applied; Dr 11000 Accounts receivable for the balance due; Cr the revenue account for the full value of the work invoiced (C1.1).
- Evidence: The invoice, showing the deposit applied, and the deposit's original sales receipt.
- Exceptions and flags: The deposit applied must not exceed the deposit held on that Project. A deposit is applied only to an invoice on the same Project; applying it to another Project needs the owner's written instruction (Question open to the owner, level blocks the close, until received). Deposit not applied on the final invoice of the Project: Question open to the reviewer, level blocks the close.
- Equation effect: Assets + (balance due) or 0 (fully covered by the deposit), Liabilities − (deposit), Equity + (revenue).
- Settings used: None.
- Basis: ASC 606 (the contract liability is released when the work is performed and invoiced; the Part D measurement adjusts timing on open contract jobs).
- Tax boundary: When the deposit is income for tax is the accountant's question.

---

*Source: Ledger Desk Rulebook v1, section C1.4, line 942, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
