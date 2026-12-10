---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "D3.7 Revenue on contract jobs spanning months: contract assets and contract liabilities (over and under billings)"
description: "Ledger Desk Rulebook v1, section D3.7: Revenue on contract jobs spanning months: contract assets and contract liabilities (over and under billings)."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section D3.7 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
- Recurrence: Recurring. Reverses: yes. Estimate: yes.
- Trigger: Each month end, for each contract Project (B1.2.2) that is open at the month end (work started, final invoice not issued) and whose contract price is at or above S19, or, where S19 is blank, whose costs to date exceed S15. Standing service Projects, maintenance plan Projects and the holding Project are never measured here.
- Class (A2): TC01 Revenue (every line).
- Posting: For each measured Project, from the measurement below: if earned revenue to date exceeds billings to date, Dr 11300 Contract assets: underbillings / Cr the Project's revenue account (40100 Installation and replacement revenue or 40400 New construction and commercial contract revenue), for the difference. If billings to date exceed earned revenue to date, Dr the Project's revenue account / Cr 22200 Contract liabilities: overbillings, for the difference. Every line names the Project. Each Project is measured and posted on its own; Projects are never netted against each other.
- Measurement (workpaper, one line per Project), over time, cost to cost input method:
  1. P, contract price: the signed contract plus signed and priced change orders (C1.12), excluding sales tax.
  2. E, estimated total cost: the owner's written estimate of total cost to complete the Project, given at this month end.
  3. C, cost to date: all 5xxxx postings on the Project to the month end, after D3.1 and D3.2. Lines on "no job required" accounts (including 57100 Contract loss provision expense, which names the Project only in its memo) are not part of C.
  4. U, uninstalled equipment: the cost, included in C, of equipment made specifically for or bought for the Project, delivered and not yet installed, as listed by the owner at this month end `[VERIFY ASC 606-10-55-21]`.
  5. Progress: (C − U) divided by (E − U), rounded to four decimal places, never above 1.
  6. Earned revenue to date: U plus Progress times (P − U), to the cent.
  7. Billings to date: revenue lines invoiced on the Project to the month end (including retainage held, C1.7) less 49200 Discounts given and 49100 Returns and allowances on the Project, excluding all D3.7 journals.
  8. Difference: earned revenue to date less billings to date.
- Workpaper: The contract measurement schedule (steps 1 to 8 per Project), with the owner's job status pack attached.
- Evidence: The signed contract and change orders; the owner's written estimate of total cost and uninstalled equipment list for the month; the Project cost report.
- Exceptions and flags: The AI never estimates E or U. E not received: no entry for that Project; Question open to the owner, level blocks the close. C exceeds E: no entry for that Project; Question open to the owner, level blocks the close, for a revised estimate. E exceeds P (a loss expected on the contract): the measurement is posted, and D3.22 applies. Unsigned or unpriced change orders are excluded from P (C1.12). Customer deposits on the Project (22100) are not billings and stay in 22100; the accountant may present them net of 11300 at year end. Final invoice issued in the month: the Project is not measured and the prior reversal leaves no balance.
- Equation effect: Underbilling: Assets +, Liabilities 0, Equity + (revenue). Overbilling: Assets 0, Liabilities +, Equity − (revenue reduced). Reversal: the exact opposite.
- Settings used: S15, S19.
- Basis: ASC 606 (performance obligation satisfied over time where the customer controls the work as it is installed at its premises, 606-10-25-27 `[VERIFY]`; input method measuring progress by costs incurred, 606-10-55-20 and 55-21 `[VERIFY]`; contract asset and contract liability presented per contract, 606-10-45-1 to 45-3 `[VERIFY]`).
- Tax boundary: The tax accounting method for long term contracts, and any exemption from it, is the accountant's decision; this measurement is for the books only.

---

*Source: Ledger Desk Rulebook v1, section D3.7, line 1945, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section D3.7 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
