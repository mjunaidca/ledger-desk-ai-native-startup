---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.22 Provision for losses on contracts"
description: "Ledger Desk Rulebook v1, section D3.22: Provision for losses on contracts."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.22 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Recurring (test at every close for each Project measured under D3.7 and each Project with a 25700 balance); a journal only when the accountant gives a figure. Reverses: no.
- Trigger: (a) The D3.7 workpaper shows E exceeding P on a Project; or (b) a Project holds a 25700 balance; and in either case the accountant gives in writing the provision for losses required for that Project at the month end.
- Class (A2): TC02 Job cost (every line).
- Posting: For each Project, the accountant's required provision minus that Project's 25700 balance before this entry: if positive, Dr 57100 Contract loss provision expense (no job required; the memo names the Project) / Cr 25700 Provision for losses on contracts (the memo names the Project); if negative, the reverse. One line pair per Project.
- Workpaper: The loss provision schedule by Project: P, E and the D3.7 measurement sent to the accountant, the accountant's required provision, the opening 25700 balance for the Project, the entry.
- Evidence: The accountant's written figure for each Project.
- Exceptions and flags: The AI never computes a provision; E minus P is used only to decide the flag level. E exceeds P and no figure received: no entry; Question open to the accountant, level blocks the close where E minus P exceeds S15, otherwise information. A Project with a 25700 balance whose final invoice is issued in the month, or whose latest E no longer exceeds P: Question open to the accountant for the required provision, level blocks the close where the 25700 balance for the Project exceeds S15, otherwise information; the balance stays until the accountant's figure arrives. A figure the accountant gives as a total, not by Project: Question open to the accountant, level information, and the total is posted against the Project the accountant names, or not posted if none is named.
- Equation effect: Increase: Assets 0, Liabilities +, Equity − (job cost). Decrease: Liabilities −, Equity + (job cost reduced).
- Settings used: S15, S19.
- Basis: ASC 605-35 (provision for the entire expected loss on a contract when it becomes evident) `[VERIFY ASC 605-35 loss provision paragraphs]`; 0.4.4 (posting the accountant's figure is bookkeeping).
- Tax boundary: Deductibility of a loss provision is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section D3.22, line 1967, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.22 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
