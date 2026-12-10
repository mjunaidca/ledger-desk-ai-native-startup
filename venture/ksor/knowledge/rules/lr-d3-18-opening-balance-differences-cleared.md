---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.18 Opening balance differences cleared"
description: "Ledger Desk Rulebook v1, section D3.18: Opening balance differences cleared."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.18 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Non recurring. Reverses: no.
- Trigger: The accountant gives a written direction classifying an amount in 39100 Opening differences: accountant to classify.
- Class (A2): TC15 Opening balances (39100 line, A2.3 step 3); the other line is an accountant directed line under A3.2.2 item 2.
- Posting: Dr or Cr 39100 / Cr or Dr the account the direction names, dated the day before S05 if that month is open, otherwise the first day of the earliest open month with the A1.4.2 note. Where the direction names 33000 Retained Earnings, the line is posted to 33000 under exception (2) of its Part B note.
- Workpaper: The 39100 item list with each item's direction.
- Evidence: The accountant's written direction, attached to the entry as the evidence the A3.2.2 line requires.
- Exceptions and flags: The direction names an account not in Part B or the extension log: B4.1.1 and C0.7. A direction that names no account, or names one for a different item or amount, is not applied and the item's Question open to the accountant stays open (A3.2.2). 39100 must reach 0.00 before the first fiscal year end close; any item left is listed with its Question open to the accountant, level blocks the close (C4.15).
- Equation effect: To another equity account: Assets 0, Liabilities 0, Equity 0. To an asset or liability: Assets + or −, or Liabilities + or −, with Equity the matching change.
- Settings used: S05.
- Basis: Bookkeeping convention (books continue from the accountant's last finished year).
- Tax boundary: Classification is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section D3.18, line 2108, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.18 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
