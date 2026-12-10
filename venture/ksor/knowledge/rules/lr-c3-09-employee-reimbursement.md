---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C3.9 Employee reimbursement"
description: "Ledger Desk Rulebook v1, section C3.9: Employee reimbursement."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C3.9 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: An employee claims back a business cost paid from personal money.
- Class (A2): The class of what was bought for the cost line; TC08 Payroll for the 25400 line.
- Posting: Claim: journal entry Dr the cost account (Project if job cost) / Cr 25400 Employee reimbursements due [employee]. Payment: through the payroll run (C3.7, Dr 25400) or by check or transfer: Dr 25400 / Cr the bank account.
- Evidence: The employee's claim with receipts, approved in writing by the owner.
- Exceptions and flags: Items that might be personal or are not approved are not recorded; Question open to the owner, level information. Mileage claims: C5.3. A payment to an employee outside payroll with no claim: TC14 Unknown (A2.3 step 4).
- Equation effect: Claim: Liabilities +, Equity − (expense). Payment: Assets −, Liabilities −.
- Settings used: S13.
- Basis: Bookkeeping convention.
- Tax boundary: Whether a reimbursement is taxable pay is the accountant's and provider's matter.

---

*Source: Ledger Desk Rulebook v1, section C3.9, line 1401, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C3.9 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
