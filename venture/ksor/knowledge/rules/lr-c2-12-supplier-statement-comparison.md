---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C2.12 Supplier statement comparison"
description: "Ledger Desk Rulebook v1, section C2.12: Supplier statement comparison."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C2.12 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: Each month end, for each supplier in S12.
- Class (A2): None (no entry); each correcting entry takes its own class.
- Posting: None. The supplier's statement is compared, item by item, with the supplier's open bills, credits and payments in QBO. Each difference is corrected by the rule for the item (C2.8 missing bill, C2.9 unrecorded payment, C2.13 credit).
- Evidence: The supplier's statement, kept with the month's close.
- Exceptions and flags: A difference not explained by timing: Question open to the owner, level blocks the close where above S15, otherwise information. No statement received: Question open to the owner, level information.
- Equation effect: Assets 0, Liabilities 0, Equity 0 (no entry).
- Settings used: S12, S15.
- Basis: Bookkeeping convention (control over completeness of payables).

---

*Source: Ledger Desk Rulebook v1, section C2.12, line 1248, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C2.12 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
