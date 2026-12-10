---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "C3.8 Payroll bank lines and payroll liability payments"
description: "Ledger Desk Rulebook v1, section C3.8: Payroll bank lines and payroll liability payments."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section C3.8 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Trigger: A bank debit by the S13 provider (net pay, tax impound, fee, workers' compensation premium collected with the run), or a payment of a payroll liability to a tax agency, benefit provider or garnishment payee.
- Class (A2): TC08 Payroll; TC03 Overhead expense for a penalty line; TC06 Financing for an interest line.
- Posting: Net pay, fee and workers' compensation premium debits: Dr 23900 Payroll clearing / Cr the bank account (10100 or 10200). Tax impound or tax payment: Dr 23100 and 23200 for the amounts the provider's report or the agency notice shows / Cr the bank account. Benefit and deduction remittances: Dr 23300 (and 61600 for any employer share not in the run) / Cr the bank account. Penalty from a tax agency: Dr 69400 Penalties and fines; interest from a tax agency: Dr 71200 Late fees and finance charges.
- Evidence: The bank line and the provider's report or remittance; the agency notice for any penalty or interest.
- Exceptions and flags: The bank lines for each run must add up to the report; 23900 is zero once a run is matched. A difference: Question open to the reviewer, level blocks the close. Penalty or interest: Question open to the accountant, level information. A refund or credit from a payroll tax agency: C4.13.
- Equation effect: Assets −, Liabilities −, Equity 0 (Equity − for any penalty, interest or employer share).
- Settings used: S13.
- Basis: Bookkeeping convention.
- Tax boundary: Payroll tax amounts are the provider's and accountant's; the AI records only what the report and notices show.

---

*Source: Ledger Desk Rulebook v1, section C3.8, line 1390, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section C3.8 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
