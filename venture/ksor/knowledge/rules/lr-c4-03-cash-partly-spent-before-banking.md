---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.3 Cash partly spent before banking"
description: "Ledger Desk Rulebook v1, section C4.3: Cash partly spent before banking."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: Cash received and recorded in 14000 is banked short, because part was spent or kept.
- Class (A2): TC01 Revenue for the deposit; the class of the use for the cleared part.
- Posting: The receipt stays recorded in full (C4.1). The banked part is deposited under C4.2; the part not banked stays in 14000 with a Question open to the owner, level blocks the close. On the owner's written answer, the part not banked is cleared by a QBO bank deposit selecting the item with a cash back line `[VERIFY QBO cash back with a zero or reduced deposit]`: to the business cost account (with receipt), the owner withdrawal account (C3.2), or 10400 Petty cash.
- Evidence: The cash receipt, the deposit slip, receipts for any spending and the owner's written answer.
- Exceptions and flags: No answer: the amount stays in 14000 and ages under A4.5.
- Equation effect: Deposit: Assets 0. Clearance: Assets − and Equity − (expense or owner withdrawal), or Assets 0 (petty cash).
- Settings used: S21, S23.
- Basis: Bookkeeping convention (gross recording; cash control).

---

*Source: Ledger Desk Rulebook v1, section C4.3, line 1447, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
