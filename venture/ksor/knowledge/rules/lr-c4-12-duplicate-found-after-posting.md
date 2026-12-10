---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.12 Duplicate found after posting"
description: "Ledger Desk Rulebook v1, section C4.12: Duplicate found after posting."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.12 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: Two entries in the books record the same event.
- Class (A2): The class of the duplicated entry.
- Posting: The entry kept is the one with evidence and a matched feed line. Open month and not reconciled: the other is voided in QBO with a memo naming the entry kept. Reconciled, or in a locked month: a reversing entry in the open month (A1.4.3), on the reviewer's written instruction.
- Evidence: Both entries and the evidence for the one kept.
- Exceptions and flags: Question open to the reviewer, level blocks the close, until the reversal is posted. A duplicate created by a connected app is reported to Ledger Desk with the app named. A duplicate in a fiscal year the accountant has finalized: A1.4.4.
- Equation effect: The exact reverse of the duplicate entry's effect.
- Settings used: None.
- Basis: Bookkeeping convention; ASC 250 for corrections in issued statements (A1.4.4).

---

*Source: Ledger Desk Rulebook v1, section C4.12, line 1537, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.12 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
