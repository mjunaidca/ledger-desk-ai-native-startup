---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.9 Maintenance plan month end check and installment plan visits"
description: "Ledger Desk Rulebook v1, section D3.9: Maintenance plan month end check and installment plan visits."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.9 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Recurring. Reverses: yes for the 11300 lines; no for releases.
- Trigger: Each month end, for every plan Project with visits owed or with visits completed in the month.
- Class (A2): TC01 Revenue (every line).
- Posting: (a) A visit completed in the month and not released under C1.10: Dr 22300 Maintenance plans: visits owed / Cr 40300 Maintenance plan revenue (plan Project), dated the visit date, at the C1.10 amount (not reversed). (b) A plan past its end date with a balance: C1.11 release (not reversed). (c) An installment plan where a completed visit could not be released in full because the 22300 balance was too low (C1.10), and the plan agreement obliges the customer to pay the remaining installments: Dr 11300 Contract assets: underbillings / Cr 40300 Maintenance plan revenue (plan Project) for the unreleased part, reversed in the next month (11300 note in Part B).
- Workpaper: The plan register (R14).
- Evidence: Completed visit work orders and the plan agreement.
- Exceptions and flags: Installment plan whose agreement lets the customer cancel without paying the remaining installments: no 11300 entry; the unreleased part is listed with a Question open to the accountant, level information. Plans with other benefits besides visits: C1.9 flag to the accountant applies. A plan refunded in the month is recorded under C1.11 (class TC12, A3.2), not by a close journal; R14 checks the refund on the plan register. The plans with visits owed listing goes in the report pack (D4.4).
- Equation effect: (a) and (b): Assets 0, Liabilities −, Equity + (revenue). (c): Assets +, Liabilities 0, Equity + (revenue); reversal the exact opposite.
- Settings used: None.
- Basis: ASC 606 (revenue as each visit is performed; a right to consideration conditional on future installments is a contract asset; unused visits released at plan end, not as breakage in proportion to visits used) `[VERIFY breakage paragraphs]`.
- Tax boundary: Sales tax on plans follows S32; income timing for tax is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section D3.9, line 1993, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.9 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
