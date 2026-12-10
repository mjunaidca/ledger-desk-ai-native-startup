---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C2.6 Subcontractor bill"
description: "Ledger Desk Rulebook v1, section C2.6: Subcontractor bill."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C2.6 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A subcontractor's invoice for work on a job.
- Class (A2): TC02 Job cost.
- Posting: QBO bill to the subcontractor's supplier record: Dr 52100 Subcontractors (job's Project) for the full amount; where retainage is held, a negative line to 20100: Cr 20100 Retainage payable (subcontractor and Project) for the part held back; Cr 20000 Accounts payable (subcontractor) for the part due now.
- Evidence: The subcontractor's invoice (A4.7), the subcontract or written price, and the taxpayer identification form (Form W-9) and certificate of insurance on file.
- Exceptions and flags: Before the first payment to a new subcontractor the owner is asked for the Form W-9 and certificate of insurance. Form W-9 missing: the cost is recorded and a Question open to the owner, level needed before a filing, is opened. Certificate of insurance missing or expired: Question open to the owner, level information. No job reference: holding Project "Job not identified" with a Question open to the owner, level blocks the close. A person who is both on the payroll and billing as a subcontractor: Question open to the accountant, level needed before a filing. Payment tracking follows C5.7.
- Equation effect: Assets 0, Liabilities + (payable and retainage payable), Equity − (job cost).
- Settings used: S20.
- Basis: Bookkeeping convention (cost of fulfilling the contract recorded as incurred; retainage withheld remains a liability).
- Tax boundary: Whether the worker is an employee or a subcontractor, and who receives a 1099, are the accountant's decisions.

---

*Source: Ledger Desk Rulebook v1, section C2.6, line 1187, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C2.6 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
