---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C2.9 Supplier bill paid"
description: "Ledger Desk Rulebook v1, section C2.9: Supplier bill paid."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C2.9 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A bank, card or check payment to a supplier with an open bill.
- Class (A2): The class of the bill being paid (A2.3 step 1).
- Posting: QBO bill payment applied to the bill: Dr 20000 Accounts payable (supplier) / Cr the bank account or 21100 card.
- Evidence: The bank or card line, and the bill.
- Exceptions and flags: A payment is never recorded as a second expense. A payment that matches no single open bill of that supplier: C2.10. Early payment discount taken: recorded by a supplier credit under C2.13 to the account of the bill line.
- Equation effect: Assets −, Liabilities −, Equity 0 (paid from the bank); or Assets 0, Liabilities 0 (paid by card: payable down, card up).
- Settings used: S22.
- Basis: Bookkeeping convention.

---

*Source: Ledger Desk Rulebook v1, section C2.9, line 1218, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C2.9 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
