---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.11 Bank and card feed matching"
description: "Ledger Desk Rulebook v1, section C4.11: Bank and card feed matching."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.11 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: Every bank or card feed line, and every entry a connected app creates.
- Class (A2): The class of the entry matched (A2.3 step 1).
- Posting: No new entry where a match is found: the feed line is matched to the existing entry (receive payment, bill payment, deposit, transfer, check). Match on check, invoice or bill number; failing that, same amount and same party within S22 days; an uncleared check stays open for matching with no window.
- Evidence: The feed line and the existing entry's evidence.
- Exceptions and flags: Two or more possible matches: nothing posted; Question open to the reviewer, level blocks the close; the reviewer asks the owner only if the documents cannot decide (A2.3 step 1). A feed line is never added as new where an open entry could match it.
- Equation effect: Assets 0, Liabilities 0, Equity 0 (no new entry).
- Settings used: S22.
- Basis: Bookkeeping convention (one event, recorded once).

---

*Source: Ledger Desk Rulebook v1, section C4.11, line 1527, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.11 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
