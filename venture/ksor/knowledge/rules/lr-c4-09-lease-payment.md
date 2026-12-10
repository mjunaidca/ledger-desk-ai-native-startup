---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C4.9 Lease payment"
description: "Ledger Desk Rulebook v1, section C4.9: Lease payment."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C4.9 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A payment to a lessor in S10 for a vehicle, equipment or premises lease.
- Class (A2): TC03 Overhead expense (before the accountant's schedule); TC06 Financing and TC03 by line (after).
- Posting: Before the accountant's ASC 842 schedule exists: Dr 62500 Vehicle lease payments or 63100 Rent / Cr the bank account. After: each payment to the accounts and amounts the schedule names for it, from 26300 Lease liabilities: current portion, 27500 Lease liabilities: non current portion, 71100 Interest expense, 62500 and 63100. Short term rental of job equipment: C2.1 (54100).
- Evidence: The lease agreement and the lessor's invoice or statement; after the schedule, the schedule.
- Exceptions and flags: A new lease: Question open to the accountant, level needed before a filing, for the schedule (B2.1 note on 17100). The AI never builds a lease schedule.
- Equation effect: Before: Assets −, Equity − (expense). After: Assets −, Liabilities − (and Equity − for any interest or cost line).
- Settings used: S10.
- Basis: ASC 842 (leases; the right of use asset and lease liability entries are posted by Part D from the accountant's schedule).

---

*Source: Ledger Desk Rulebook v1, section C4.9, line 1507, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C4.9 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
