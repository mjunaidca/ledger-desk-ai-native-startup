---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.4 Card payment through a processor"
description: "Ledger Desk Rulebook v1, section C4.4: Card payment through a processor."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A customer pays by card or payment app through a processor in S14.
- Class (A2): TC01 Revenue.
- Posting: Receive payment for the full amount, against its invoice, into 14100 Processor clearing [processor]: Dr 14100 / Cr 11000 Accounts receivable (or a sales receipt crediting 22100, 22300 or the revenue account).
- Evidence: The processor report line (A4.7).
- Exceptions and flags: Never recorded net of fees (A2.5.3). A processor not in S14: Question open to the owner, level blocks the close; the payment is held in the document queue. Payments synced by a connected app are tested like any other (A2.1.1).
- Equation effect: Assets 0 (clearing up, receivable down), or Assets + with Liabilities + or Equity + (sales receipt).
- Settings used: S14.
- Basis: Bookkeeping convention; ASC 606 (revenue at the gross amount the customer pays).

---

*Source: Ledger Desk Rulebook v1, section C4.4, line 1457, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
