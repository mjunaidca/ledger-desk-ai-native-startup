---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.19 Pending items cleared"
description: "Ledger Desk Rulebook v1, section D3.19: Pending items cleared."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.19 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Non recurring (whenever an answer is received). Reverses: no.
- Trigger: A written answer resolves a Pending flag (A4.4.1).
- Class (A2): TC14 Unknown (14900 line); the other line takes the class the answer gives under A2.3 (for an owner event held under A2.3 step 5, TC07 Owner once S01, or for a corporation S03, is set).
- Posting: Dr the right account (Project if job cost, party where required) / Cr 14900 Pending: ask owner, or the reverse for a credit item, dated in the earliest open month under A1.4.
- Workpaper: The flag register entry with the answer.
- Evidence: The written answer (email or message) kept as evidence.
- Exceptions and flags: The amount moved equals the flag amount; a part answer clears only the part. An answer that creates a repeating treatment becomes a standing instruction (0.6). Where the right posting runs through a control account (11000, 20000) it is made through the form under the Part C rule (for example C2.10), not a journal. A Pending flag held under A2.3 step 5 (an owner event where S01 is blank, exception (i), or money a corporation owner takes out where S03 is blank, exception (ii)) is answered by the accountant's written value for S01 or S03, recorded in the client settings register under 0.5.6; the amount then moves from 14900 to the account C3.1 or C3.2 gives for the event, naming the owner (PT6). Until that value is recorded, the flag stays open and C3.2's Question open to the accountant stays listed. A TC07 line is never posted to 14900 (A2.3 step 5).
- Equation effect: Net change, by the account the answer gives for the other line. Debit item cleared (Dr the right account / Cr 14900): to an asset, Assets 0, Liabilities 0, Equity 0; to a liability, Assets −, Liabilities −, Equity 0; to an expense or owner withdrawal, Assets −, Liabilities 0, Equity − (expense or owner withdrawal). Credit item cleared (Dr 14900 / Cr the right account): to an asset, Assets 0, Liabilities 0, Equity 0; to a liability, Assets +, Liabilities +, Equity 0; to revenue, an expense reduced or an owner contribution, Assets +, Liabilities 0, Equity + (revenue, expense reduced or owner contribution).
- Settings used: S01, S03, S21, S27.
- Basis: A4.4.1; A2.3 step 5.

---

*Source: Ledger Desk Rulebook v1, section D3.19, line 2121, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.19 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
