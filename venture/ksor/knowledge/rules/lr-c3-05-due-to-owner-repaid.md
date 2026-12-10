---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C3.5 Due to owner repaid"
description: "Ledger Desk Rulebook v1, section C3.5: Due to owner repaid."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C3.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The business pays an owner an amount it owes under 25300.
- Class (A2): TC07 Owner.
- Posting: Dr 25300 Due to owner [name] / Cr the bank account.
- Evidence: The bank line and the 25300 balance.
- Exceptions and flags: Never a second expense and never a draw. Payment above the 25300 balance: the excess follows C3.2 with a Question open to the owner, level blocks the close.
- Equation effect: Assets −, Liabilities −, Equity 0.
- Settings used: S02.
- Basis: Bookkeeping convention.

---

*Source: Ledger Desk Rulebook v1, section C3.5, line 1358, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C3.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
