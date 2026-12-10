---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.10 Transfer between own accounts"
description: "Ledger Desk Rulebook v1, section C4.10: Transfer between own accounts."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.10 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: Money moves between two accounts both in S10, including paying the business card, funding payroll checking or petty cash, and drawing on or repaying principal of a line of credit.
- Class (A2): TC09 Transfer between own accounts.
- Posting: QBO transfer or credit card payment: Dr the receiving account (10100 to 10400, 21100, 26100) / Cr the sending account. One entry, matched to both feed lines.
- Evidence: The bank or card statement lines (A4.7).
- Exceptions and flags: Either account not in S10: 14900 Pending: ask owner. One side not yet on the other feed at month end: recorded on the sending date; listed as in transit at reconciliation (Part D). Interest on a line of credit: C4.8.
- Equation effect: Assets 0 (bank to bank); Assets −, Liabilities − (card payment or line repaid); Assets +, Liabilities + (line drawn).
- Settings used: S10.
- Basis: Bookkeeping convention.

---

*Source: Ledger Desk Rulebook v1, section C4.10, line 1517, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.10 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
