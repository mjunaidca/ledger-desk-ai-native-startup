---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.12 Allowance for credit losses"
description: "Ledger Desk Rulebook v1, section D3.12: Allowance for credit losses."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.12 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Non recurring (when the accountant gives a figure; asked for at least at each fiscal year end). Reverses: no.
- Trigger: The accountant gives in writing the allowance for credit losses required at a date, after receiving the receivables listing of invoices past S25 (R10).
- Class (A2): TC03 Overhead expense (every line).
- Posting: Required allowance minus the 11200 balance: if more is needed, Dr 69100 Credit loss expense / Cr 11200 Allowance for credit losses; if less, the reverse. This journal's 69100 line names no Project (A1.3 PT5; the PT5 exception covers only lines created by a B1.4 bad debt item on a customer form).
- Workpaper: The receivables aging, the past S25 listing, the accountant's figure, the opening 11200 balance.
- Evidence: The accountant's written figure.
- Exceptions and flags: The AI never sets an allowance or judges collectability. No figure: no entry; the listing goes to the accountant at each close with a Question open to the accountant, level needed before a filing, where any invoice is past S25.
- Equation effect: Increase: Assets − (contra asset up), Equity − (expense). Decrease: the opposite.
- Settings used: S25.
- Basis: ASC 326 (current expected credit losses on receivables) `[VERIFY ASC 326-20 paragraph]`.
- Tax boundary: Bad debt deductions are the accountant's decisions.

---

*Source: Ledger Desk Rulebook v1, section D3.12, line 2032, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.12 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
