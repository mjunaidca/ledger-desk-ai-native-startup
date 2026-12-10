---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C2.1 Job costs bought for a named job"
description: "Ledger Desk Rulebook v1, section C2.1: Job costs bought for a named job."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C2.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A supplier bill, card or counter receipt, or bank payment for materials, equipment installed at a customer's premises, freight, job equipment rental, permits or job site disposal, where the document names a job (job number, customer, site address or purchase order).
- Class (A2): TC02 Job cost.
- Posting: Dr the job cost account on the job's Project: 51100 Job materials and equipment installed, 51200 Freight and delivery on job materials, 54100 Equipment rental for jobs, 55100 Permits and inspection fees, or 58100 Job site disposal fees / Cr 20000 Accounts payable (supplier bill, C2.8), 21100 card, or the bank account. Tax the supplier charges is included in the cost line unless S32 directs otherwise.
- Evidence: The supplier's bill or the receipt (A4.7).
- Exceptions and flags: No receipt: recorded under A4.8 with a No document flag. Job reference that matches no Project: Question open to the owner, level blocks the close, on the holding Project "Job not identified". Materials with no job reference follow C2.2. Equipment installed at a customer's premises is always job cost, never a fixed asset. A document with lines for more than one job or for overhead is split by line (A2.1.3).
- Equation effect: Assets 0, Liabilities + (bill or card), Equity − (job cost); or Assets − (paid from the bank), Liabilities 0, Equity − (job cost).
- Settings used: S28, S32.
- Basis: Bookkeeping convention (costs of fulfilling a contract recorded as cost of revenue as incurred) `[VERIFY ASC 340-40 for any cost the accountant wishes deferred]`.
- Tax boundary: Supplier tax and use tax follow S32 (C5.5).

---

*Source: Ledger Desk Rulebook v1, section C2.1, line 1134, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C2.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
