---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.10 Warranty provision (only if S31 requires it)"
description: "Ledger Desk Rulebook v1, section D3.10: Warranty provision (only if S31 requires it)."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.10 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Recurring where S31 requires a provision, at the frequency the accountant's figure is given. Reverses: no.
- Trigger: S31 states that a warranty provision is required, and the accountant has given in writing either the provision balance required at a date, or a method stated as a fixed rate times the month's balance of named Part B revenue accounts.
- Class (A2): TC02 Job cost (every line).
- Posting: Required balance minus the 25600 balance before this entry: if positive, Dr 56300 Warranty provision expense (no job required) / Cr 25600 Warranty provision; if negative, the reverse.
- Workpaper: Provision calculation: required balance (the accountant's figure, or the accountant's rate times the named accounts' balances), opening 25600, the entry.
- Evidence: The accountant's written figure or method (S31).
- Exceptions and flags: S31 blank or "not required": no entry; warranty callback costs stay as incurred under C1.16. Actual callback costs keep posting to 56100 and 56200 on the original job's Project (C1.16); because the provision is adjusted to the required balance each time, total warranty cost equals costs incurred plus the change in the provision, and no cost is counted twice. A method that is not a fixed rate on named accounts: Question open to the accountant, level information, and only a balance figure is posted.
- Equation effect: Increase: Assets 0, Liabilities +, Equity − (job cost). Decrease: Liabilities −, Equity +.
- Settings used: S31.
- Basis: ASC 460 (standard warranties: accrue expected cost) `[VERIFY ASC 460-10 paragraph]`.
- Tax boundary: Deductibility of warranty costs and reserves is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section D3.10, line 2006, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.10 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
