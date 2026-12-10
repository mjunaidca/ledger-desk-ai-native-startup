---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C2.3 Materials issued from stock to a job"
description: "Ledger Desk Rulebook v1, section C2.3: Materials issued from stock to a job."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C2.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A job ticket or field service app record shows stock materials used on a job, and 12100 Materials stock is open.
- Class (A2): TC02 Job cost.
- Posting: Journal entry dated the job ticket date: Dr 51100 Job materials and equipment installed (job's Project; 56100 on the original job's Project for a warranty callback) / Cr 12100 Materials stock, at the cost on the most recent supplier bill for each item.
- Evidence: The job ticket or field service app materials record listing item and quantity, and the supplier bill used for the cost.
- Exceptions and flags: No issue record: no entry; the materials stay in stock until used or counted. Item with no supplier bill in the books: Question open to the reviewer, level blocks the close. Where S28 is "expensed when bought", no issue entry is made. Counts are taken as S35 sets; differences found at a count go to 51700 Materials stock count adjustments under Part D.
- Equation effect: Assets −, Liabilities 0, Equity − (job cost).
- Settings used: S28, S35.
- Basis: ASC 330 (cost flow assumption; the most recent bill price approximates first in first out, and count differences correct any drift).

---

*Source: Ledger Desk Rulebook v1, section C2.3, line 1155, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C2.3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
