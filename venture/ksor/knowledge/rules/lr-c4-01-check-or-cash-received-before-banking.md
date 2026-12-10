---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.1 Check or cash received before banking"
description: "Ledger Desk Rulebook v1, section C4.1: Check or cash received before banking."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A customer check or cash is received.
- Class (A2): TC01 Revenue.
- Posting: That day: receive payment against its invoice (C1.2), or sales receipt (C1.1, C1.3, C1.9), into 14000 Undeposited Funds: Dr 14000 / Cr 11000 Accounts receivable, 22100, 22300 or the revenue account.
- Evidence: The check image or cash receipt.
- Exceptions and flags: Items in 14000 older than S23 working days: Question open to the owner, level blocks the close.
- Equation effect: Assets 0 (payment) or Assets + (sales receipt) with Liabilities + or Equity + (revenue).
- Settings used: S23.
- Basis: Bookkeeping convention.

---

*Source: Ledger Desk Rulebook v1, section C4.1, line 1427, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
