---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C2.17 Labor charged to jobs"
description: "Ledger Desk Rulebook v1, section C2.17: Labor charged to jobs."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C2.17 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: Each payroll run (C3.7), for field employees' pay.
- Class (A2): TC08 Payroll.
- Posting: Within the payroll run entry, field employees' gross wages are split by timesheet hours for the pay period, at the rate each hour was paid: Dr 53100 Direct labor wages (each job's Project); Dr 56200 Warranty callback labor (original job's Project) for callback hours; Dr 61100 Unassigned labor for hours with no job and for paid time off and holiday pay. Overtime premium per S30: stays on the job worked, or is spread across all jobs worked in the period by hours. Employer payroll taxes, and workers' compensation posted from the run (C3.7), per S29: "follow wages" splits them in the same proportion to 53200 Direct labor employer payroll taxes and 53300 Direct labor workers' compensation (same Projects) and the rest to 61400 Employer payroll taxes: overhead and 61500 Workers' compensation: overhead; "wages only" puts them all to 61400 and 61500.
- Evidence: Timesheets or field service app time records for the pay period, and the provider's payroll report.
- Exceptions and flags: Jobs plus unassigned labor must equal field gross wages on the payroll report to the cent; any difference stops the posting. Timesheets missing: field wages are posted to 53100 on the holding Project "Job not identified" with a Question open to the owner, level blocks the close; reallocated by journal entry when received. Never guess a job. Owner wages in a corporation always go to 61300 Owner wages and are never charged to jobs, even where the owner works in the field.
- Equation effect: Within C3.7. A later reallocation between Projects or accounts: Assets 0, Liabilities 0, Equity 0.
- Settings used: S13, S29, S30.
- Basis: Bookkeeping convention (direct labor and its burden charged to the job that caused it).

---

*Source: Ledger Desk Rulebook v1, section C2.17, line 1302, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C2.17 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
