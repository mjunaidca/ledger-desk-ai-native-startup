---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.2 Accrued wages and employer payroll taxes"
description: "Ledger Desk Rulebook v1, section D3.2: Accrued wages and employer payroll taxes."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Recurring. Reverses: yes. Estimate: yes.
- Trigger: At the month end, employees worked days in the month that are paid on a pay date in the next month.
- Class (A2): TC08 Payroll (every line).
- Posting: Wages: Dr 53100 Direct labor wages (each job's Project, by timesheet), 56200 Warranty callback labor (original job's Project), 61100 Unassigned labor, 61200 Office and administrative wages, 61300 Owner wages (corporation only; never charged to jobs, C2.17) / Cr 23400 Accrued wages. Employer payroll taxes: Dr 53200 Direct labor employer payroll taxes (same Projects, where S29 is "follow wages") and 61400 Employer payroll taxes: overhead / Cr 23500 Accrued employer payroll taxes.
- Workpaper: The wage accrual schedule by employee: hours or days worked in the month after the last pay period end, from timesheets or the field service app, the rate paid, the split to Projects and accounts under C2.17 and S30, and the employer tax ratio.
- Evidence: Timesheets for the days accrued; the provider's payroll report for the run that pays those days where it has been processed by the close, otherwise the last processed run (rates and the employer tax ratio).
- Amount: Wages: each employee's hours in the accrued days times the rate on the payroll report; for a salaried employee, the salary for the pay period times working days accrued divided by working days in the pay period. Employer payroll taxes: accrued wages times the ratio of employer payroll taxes to gross wages on that same payroll report (0.4.6). Workers' compensation is not accrued here; where billed by the insurer after the period it is accrued under D3.1 only from the insurer's document.
- Exceptions and flags: The AI never calculates a payroll tax from a tax rate, wage base or cap; it applies only the ratio shown on the provider's report (0.4.6). Timesheets missing: field wages accrued to 53100 on the holding Project "Job not identified" with a Question open to the owner, level blocks the close (C2.17). Total accrued below S17: no entry, listed. Paid time off earned and not taken is not accrued (B2.2.1; D3.21.2).
- Equation effect: Assets 0, Liabilities +, Equity − (wages and employer taxes). Reversal: the exact opposite.
- Settings used: S13, S17, S29, S30.
- Basis: ASC 710 (compensation recorded as earned) `[VERIFY paragraph]`; job costing by C2.17; 0.4.6.
- Tax boundary: Payroll tax amounts are the provider's and the accountant's; the ratio is a bookkeeping estimate under 0.4.6, reversed when the real run is posted.

---

*Source: Ledger Desk Rulebook v1, section D3.2, line 1879, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
