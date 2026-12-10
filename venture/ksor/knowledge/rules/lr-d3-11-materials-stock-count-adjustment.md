---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.11 Materials stock count adjustment"
description: "Ledger Desk Rulebook v1, section D3.11: Materials stock count adjustment."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.11 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Non recurring (at each count). Reverses: no.
- Trigger: The owner supplies a signed count of materials stock at a date, and 12100 Materials stock is open (S28 "held as stock" or blank). A count is required at each fiscal year end whatever S35 says; other counts follow S35, and any other signed count the owner supplies is posted.
- Class (A2): TC02 Job cost (every line).
- Posting: Count value less the 12100 balance at the count date: shortage, Dr 51700 Materials stock count adjustments (no job required) / Cr 12100 Materials stock; surplus, the reverse. Dated the count date.
- Workpaper: The count valuation: each item, quantity counted, cost per unit from the most recent supplier bill (C2.3), value; total; 12100 balance; difference.
- Evidence: The count sheets signed by the person who counted and by the owner, and the supplier bills used for costs.
- Exceptions and flags: Item with no supplier bill in the books: Question open to the reviewer, level blocks the close; valued at nil until answered. Difference above S15: Question open to the owner, level information, for the reason. Items damaged or obsolete: valued at the figure the accountant gives in writing; meanwhile at cost with a Question open to the accountant, level needed before a filing. A count due under S35 and not supplied: Question open to the owner, level blocks the close at the fiscal year end, otherwise information. The AI never counts or estimates quantities.
- Equation effect: Shortage: Assets −, Equity − (job cost). Surplus: Assets +, Equity + (job cost reduced).
- Settings used: S15, S28, S35.
- Basis: ASC 330 (inventory at cost, reduced to net realizable value where lower; most recent bill price approximates first in first out) `[VERIFY ASC 330-10-35 paragraph]`.
- Tax boundary: Inventory method for tax is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section D3.11, line 2019, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.11 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
