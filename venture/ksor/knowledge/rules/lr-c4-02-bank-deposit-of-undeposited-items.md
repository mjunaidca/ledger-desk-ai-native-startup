---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.2 Bank deposit of undeposited items"
description: "Ledger Desk Rulebook v1, section C4.2: Bank deposit of undeposited items."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A deposit line on the bank feed.
- Class (A2): TC01 Revenue (the class of the items deposited).
- Posting: QBO bank deposit selecting the items in 14000 that make up the deposit: Dr the bank account / Cr 14000 Undeposited Funds. The selected items must equal the bank line to the cent. Other items on the same deposit slip (for example a supplier refund check) are added as lines to their own account under their own rule.
- Evidence: The deposit slip or bank deposit detail (A4.7).
- Exceptions and flags: Never recorded as new income. No combination of items equals the deposit: nothing posted; Question open to the reviewer, level blocks the close. Items on the slip not in 14000: identify under C1.2 first; unidentified: 14900 Pending: ask owner.
- Equation effect: Assets 0.
- Settings used: S22.
- Basis: Bookkeeping convention.

---

*Source: Ledger Desk Rulebook v1, section C4.2, line 1437, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
