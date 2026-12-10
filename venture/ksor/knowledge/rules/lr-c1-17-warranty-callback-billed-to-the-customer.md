---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C1.17 Warranty callback billed to the customer"
description: "Ledger Desk Rulebook v1, section C1.17: Warranty callback billed to the customer."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C1.17 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The client returns to a completed job and the customer pays for all or part of the work (outside warranty, or a part of the work not covered).
- Class (A2): TC01 Revenue; TC02 Job cost; TC08 Payroll.
- Posting: The billed part is service work: invoice under C1.1 to 40200 Service and repair revenue on the customer's standing service Project, and its costs to 51100 Job materials and equipment installed and to labor (C2.17) on the same Project. Any part not billed follows C1.16 on the original job's Project.
- Evidence: The callback work order stating what is billed and what is free, and the invoice.
- Exceptions and flags: Work order does not say which part is billed and which is free: Question open to the owner, level blocks the close; costs go to the original job's Project on 56100 and 56200 meanwhile.
- Equation effect: As C1.1 and C2.1.
- Settings used: S32.
- Basis: ASC 606; bookkeeping convention for job costing.

---

*Source: Ledger Desk Rulebook v1, section C1.17, line 1077, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C1.17 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
