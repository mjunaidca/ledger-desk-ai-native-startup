---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.10 Maintenance visit done"
description: "Ledger Desk Rulebook v1, section C1.10: Maintenance visit done."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.10 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A visit under a maintenance plan is completed (completed work order in the field service app).
- Class (A2): TC01 Revenue.
- Posting: Journal entry on the visit date: Dr 22300 Maintenance plans: visits owed / Cr 40300 Maintenance plan revenue (plan Project), for the plan price divided by the number of visits, to the cent; the last visit takes any rounding remainder.
- Evidence: The completed work order for the visit and the plan agreement.
- Exceptions and flags: Installment plan where the release would take the plan's 22300 balance below zero: release only up to the balance; the unreleased part of the visit is listed for Part D, which records it in 11300 Contract assets: underbillings at month end where the agreement obliges the customer to pay the installments (B2.1 note on 11300). Repairs found on the visit and billed separately follow C1.1 on the standing service Project. Labor and parts for the visit are charged to the plan Project (C2.1, C2.3, C2.17).
- Equation effect: Assets 0, Liabilities −, Equity + (revenue).
- Settings used: None.
- Basis: ASC 606 (revenue recognized as each visit, the performance obligation, is satisfied) `[VERIFY allocation where the plan has other items]`.

---

*Source: Ledger Desk Rulebook v1, section C1.10, line 1006, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.10 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
