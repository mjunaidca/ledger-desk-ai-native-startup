---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C3.7 Payroll run from the provider"
description: "Ledger Desk Rulebook v1, section C3.7: Payroll run from the provider."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C3.7 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The provider's payroll report for a pay date (S13 provider).
- Class (A2): TC08 Payroll (TC07 Owner for any line C3.2 directs).
- Posting: One journal entry per pay date from the report, never from the bank lines, using the S13 mapping: Dr gross wages (field wages split by C2.17 to 53100, 56200 and 61100; 61200 Office and administrative wages; 61300 Owner wages, corporation only); Dr employer payroll taxes shown on the report, and workers' compensation the provider collects with the run (C2.17, S29: 53200, 53300, 61400, 61500); Dr 61600 Employee benefits (employer share); Dr 61700 Payroll service fees; Dr 25400 Employee reimbursements due for reimbursements paid in the run / Cr 23100 Payroll liabilities: employee withholdings; Cr 23200 Payroll liabilities: employer payroll taxes; Cr 23300 Payroll liabilities: benefits and other deductions; Cr 11500 Employee advances for advances recovered; Cr 23900 Payroll clearing for net pay, the provider's fee and any workers' compensation premium the provider collects with the run, all to be debited from the bank (C3.8).
- Evidence: The provider's payroll report (A4.7).
- Exceptions and flags: The AI never calculates payroll tax and never changes the report. A report line not in the S13 mapping: Question open to the reviewer, level blocks the close; the run is not posted. Workers' compensation the report shows but the provider does not collect (premium billed by the insurer): not posted from the run; the S13 mapping states which of the two applies to each report line. The insurer's bill is entered under C2.8 or C2.16 (13100 Prepaid insurance where it covers future months, released by Part D to 61500), and a premium billed after the period is accrued by Part D (D3.1) to 23600 Workers' compensation payable from the insurer's document only. S13 blank: no payroll posted, Question open to the owner, level blocks the close. A sole proprietor or partner shown on the payroll report: posted to 30200 or 31200 [partner] with a Question open to the accountant, level blocks the close. Entries a payroll app posts itself are tested like any other (A2.1.1) and corrected to this mapping. Wages earned and unpaid at month end: Part D (23400, 23500).
- Equation effect: Liabilities + (payroll liabilities and clearing), Equity − (wages, taxes, workers' compensation, benefits, fees); Assets − (advances recovered) and Liabilities − (reimbursements) where present.
- Settings used: S01, S13, S29, S30.
- Basis: ASC 710 (compensation expense recorded as earned) `[VERIFY]`; bookkeeping convention for the clearing account.
- Tax boundary: Payroll tax amounts, worker classification and owner pay are the accountant's and provider's matters.

---

*Source: Ledger Desk Rulebook v1, section C3.7, line 1379, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C3.7 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
