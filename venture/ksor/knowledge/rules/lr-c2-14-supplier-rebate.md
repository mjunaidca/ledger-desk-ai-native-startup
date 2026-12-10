---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C2.14 Supplier rebate"
description: "Ledger Desk Rulebook v1, section C2.14: Supplier rebate."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C2.14 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A supplier or manufacturer pays or credits a rebate (volume, promotional, or for a specific equipment sale).
- Class (A2): TC12 Refund or credit.
- Posting: Rebate tied to a job: Cr the job cost account of the related purchase on that job's Project. Rebate tied to no job: Cr 51800 Supplier rebates not tied to a job (no job required). Debit side: 20000 Accounts payable (supplier credit), or the bank account (check deposited on a bank deposit form line, not through 14000).
- Evidence: The rebate statement or remittance.
- Exceptions and flags: Never revenue. Rebate whose basis is not stated: recorded to 51800 with a Question open to the owner, level information. A rebate the customer assigned to the client follows C1.19, not this rule.
- Equation effect: Assets + or Liabilities −, Equity + (cost reduced).
- Settings used: None.
- Basis: ASC 705-20 `[VERIFY]`.

---

*Source: Ledger Desk Rulebook v1, section C2.14, line 1271, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C2.14 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
