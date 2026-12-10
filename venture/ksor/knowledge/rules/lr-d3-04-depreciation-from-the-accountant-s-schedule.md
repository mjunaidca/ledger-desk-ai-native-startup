---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.4 Depreciation from the accountant's schedule"
description: "Ledger Desk Rulebook v1, section D3.4: Depreciation from the accountant's schedule."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Recurring. Reverses: no.
- Trigger: Each month end, where the accountant has supplied a written depreciation schedule for the fiscal year.
- Class (A2): TC03 Overhead expense (every line).
- Posting: Dr 68100 Depreciation expense / Cr 16100 Accumulated depreciation: vehicles, 16200 Accumulated depreciation: tools, machinery and equipment, 16300 Accumulated depreciation: computers and office equipment, 16400 Accumulated depreciation: furniture and fixtures, 16600 Accumulated depreciation: buildings. Leasehold improvements: Dr 68200 Amortization expense / Cr 16500 Accumulated amortization: leasehold improvements. One line per category, at the monthly amount on the schedule.
- Workpaper: The accountant's schedule, filed in the close file, and the fixed asset register.
- Evidence: The accountant's written schedule stating the monthly amount for each category.
- Exceptions and flags: The AI never calculates depreciation (0.4.4, D0.5). The schedule gives an annual amount only: one twelfth is posted each month only under a standing instruction from the accountant (0.6) saying so; until then, nothing is posted and a Question open to the accountant, level needed before a filing, is opened. No schedule: no entry; Question open to the accountant, level needed before a filing; the report pack states that depreciation is not recorded. An asset added in the year and not on the schedule, or held in 15900 Assets not yet in service, is not depreciated until the accountant updates the schedule; a catch up figure the accountant gives is posted in the open month. 15700 Land is never depreciated. The schedule is a tax basis schedule (for example with bonus or expensing elections) rather than a book schedule: posted as given, and the report pack states that depreciation follows the accountant's tax basis schedule and may differ from useful life depreciation under US GAAP.
- Equation effect: Assets − (accumulated depreciation, a contra asset, increases), Liabilities 0, Equity − (expense).
- Settings used: None.
- Basis: ASC 360 (property and equipment depreciated over useful life) `[VERIFY ASC 360-10-35 paragraph]`; 0.4.4 (posting the accountant's figure is bookkeeping).
- Tax boundary: Depreciation method, lives, elections and any tax depreciation are the accountant's decisions.

---

*Source: Ledger Desk Rulebook v1, section D3.4, line 1906, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
