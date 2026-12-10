---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C2.2 Materials bought for stock"
description: "Ledger Desk Rulebook v1, section C2.2: Materials bought for stock."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C2.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: Materials bought with no job reference, for the van or shop stock.
- Class (A2): TC02 Job cost.
- Posting: S28 "held as stock": Dr 12100 Materials stock / Cr 20000 Accounts payable, 21100 card or the bank account. S28 "expensed when bought": Dr 51900 Stock materials not assigned to a job (no job required) / Cr the same. S28 blank: Dr 12100 Materials stock with a Question open to the owner, level blocks the close, asking for S28 to be set.
- Evidence: The supplier's bill or the receipt.
- Exceptions and flags: Items on the purchase that are tools or equipment the business keeps follow C2.4; shop consumables not for jobs follow C2.16 (64200). Supplier tax is included in cost unless S32 directs otherwise.
- Equation effect: Held as stock: Assets +, Liabilities + (or Assets 0 if paid from the bank), Equity 0. Expensed: Liabilities + or Assets −, Equity − (job cost).
- Settings used: S28, S32.
- Basis: ASC 330 (materials on hand are inventory until used).

---

*Source: Ledger Desk Rulebook v1, section C2.2, line 1145, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C2.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
