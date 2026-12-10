---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C3.3 Personal bill on a business account"
description: "Ledger Desk Rulebook v1, section C3.3: Personal bill on a business account."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C3.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A charge on a business bank account or card that is for an owner personally.
- Class (A2): TC07 Owner (supplier on S11, or confirmed personal in writing); TC14 Unknown (might be personal under A2.4, supplier not on S11).
- Posting: Supplier on S11 or confirmed personal: Dr the owner withdrawal account under C3.2 by S01 (30200, 31200 [partner], or the S03 account) / Cr 21100 card or the bank account; no expense. Might be personal and not on S11: Dr 14900 Pending: ask owner / Cr 21100 or the bank account, with a Pending flag and a Question open to the owner. On the owner's written answer: personal, journal entry Dr the withdrawal account / Cr 14900; business, Dr the right account (Project if job cost) / Cr 14900; part of each, split.
- Evidence: The receipt or the card line, and the owner's written answer.
- Exceptions and flags: An owner who repays the business for a specific personal charge: Dr the bank account / Cr the same withdrawal account debited. S03 blank in a corporation: C3.2. The month end report shows total personal charges (Part D).
- Equation effect: Liabilities + (card) or Assets −, Equity − (owner withdrawal); pending: Assets + (14900) with Liabilities + (card) or Assets 0 (bank).
- Settings used: S01, S02, S03, S11.
- Basis: Bookkeeping convention (entity concept: personal costs are not business expenses).

---

*Source: Ledger Desk Rulebook v1, section C3.3, line 1338, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C3.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
