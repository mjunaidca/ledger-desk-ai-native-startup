---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C5.4 Sales tax on customer invoices"
description: "Ledger Desk Rulebook v1, section C5.4: Sales tax on customer invoices."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C5.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A customer invoice or sales receipt with a tax line, or a contract with no S32 instruction.
- Class (A2): TC10 Tax collected.
- Posting: Cr 24100 Sales tax payable [agency] for each tax line exactly as shown on the invoice (QBO automated sales tax agencies numbered under B4). Never revenue.
- Evidence: The invoice.
- Exceptions and flags: The AI never sets a customer or item taxable or exempt and never adds, removes or changes a tax line. A contract type or jurisdiction with no S32 instruction: recorded as issued with a Question open to the accountant, level needed before a filing. A customer claiming exemption: the exemption certificate is evidence; missing: Question open to the owner, level needed before a filing. Tax on a refund or allowance credit memo: C1.13 (the line copies the original invoice line's taxable mark under B1.4.4).
- Equation effect: Assets + (with the invoice), Liabilities +, Equity 0 for the tax line.
- Settings used: S32.
- Basis: Bookkeeping convention (tax collected for an authority is a liability, never revenue).
- Tax boundary: All sales tax treatment is the accountant's (S32).

---

*Source: Ledger Desk Rulebook v1, section C5.4, line 1619, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C5.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
