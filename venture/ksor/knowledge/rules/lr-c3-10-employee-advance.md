---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C3.10 Employee advance"
description: "Ledger Desk Rulebook v1, section C3.10: Employee advance."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C3.10 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: The business pays an employee money in advance of wages, approved in writing by the owner.
- Class (A2): TC08 Payroll.
- Posting: Dr 11500 Employee advances [employee] / Cr the bank account. Recovered through payroll deductions in C3.7 (Cr 11500), or repaid by the employee directly: Dr the bank account / Cr 11500.
- Evidence: The owner's written approval and the bank line.
- Exceptions and flags: Advance without written approval: Question open to the owner, level blocks the close. Advance unrecovered S40 pay periods after its date, or for an employee who has left: Question open to the owner and the accountant, level needed before a filing.
- Equation effect: Assets 0 (advance up, cash down); recovery: Assets − (advance down) within the payroll run, or Assets 0 when repaid directly.
- Settings used: S13, S40.
- Basis: Bookkeeping convention.
- Tax boundary: Whether an unrecovered advance is pay is the accountant's decision.

---

*Source: Ledger Desk Rulebook v1, section C3.10, line 1412, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C3.10 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
