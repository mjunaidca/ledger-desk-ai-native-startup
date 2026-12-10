---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C5.8 Income tax of the business and other tax payments"
description: "Ledger Desk Rulebook v1, section C5.8: Income tax of the business and other tax payments."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C5.8 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A corporation's income tax figure supplied by the accountant, an income tax payment by the business, or a tax payment the AI cannot place.
- Class (A2): TC11 Tax paid (TC07 Owner where the tax is an owner's personal tax).
- Posting: Corporation (S01) only, from the accountant's written figure: Dr 79100 Income tax expense / Cr 24900 Income taxes payable. Payment by a corporation: Dr 24900 / Cr the bank account. An owner's personal income tax paid from the business (any entity type): C3.2. Property and other business level taxes: 69300 Business taxes and licenses (C2.16).
- Evidence: The accountant's written figure, or the payment confirmation naming the taxpayer and tax.
- Exceptions and flags: Payment to a tax authority whose taxpayer or tax cannot be identified from the document: TC14 Unknown, 14900 Pending: ask owner, with a Question open to the accountant (A2.3 step 7). The AI never calculates income tax.
- Equation effect: Figure: Liabilities +, Equity − (income tax expense). Payment: Assets −, Liabilities −.
- Settings used: S01.
- Basis: Bookkeeping convention (0.4.4); ASC 740 for the accountant's figure `[VERIFY]`.
- Tax boundary: All income tax matters are the accountant's.

---

*Source: Ledger Desk Rulebook v1, section C5.8, line 1663, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C5.8 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
