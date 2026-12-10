---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "B4.2 Pattern per class"
description: "Ledger Desk Rulebook v1, section B4.2: Pattern per class."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section B4.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
| Class | Extensions allowed | Kind | Qualifier | Never |
|---|---|---|---|---|
| Cash side (bank, card, line of credit) | One account per real account listed in S10 | Separate | Institution and last four digits | Opened before the owner confirms the account is the business's and the reviewer sees a statement |
| TC01 Revenue | Sub accounts of 40100 to 40500 by line of work | Sub account | A line of work the client sells (for example "commercial refrigeration") | By customer, job or period; jobs are Projects |
| TC01 Revenue (balance sheet) | 14100 and 14200 per processor | Separate | Processor name | Per payout or per customer |
| TC02 Job cost | Sub accounts of 51100 to 58100 by cost type | Sub account | A cost type (for example "ductwork", "refrigerant") | By job, supplier or subcontractor name; jobs are Projects and suppliers are supplier records |
| TC03 Overhead expense | Sub accounts of 60100 to 69400 by nature of expense | Sub account | A nature of expense (for example 62100 Vehicle fuel [vehicle], or 66100 Travel mileage reimbursement) | By supplier; "miscellaneous" or "general" |
| TC03 Prepaid | Sub accounts of 13100 to 13900 | Sub account | The policy or contract | By period |
| TC04 Asset acquisition | Sub accounts of 15100 to 15900 by asset category, each with a matching accumulated depreciation sub account in 16xxx at the same position | Sub account | Asset category; individual assets are kept on the fixed asset register, not as accounts | One account per individual asset |
| TC05 Asset disposal | None | | | Any |
| TC06 Financing | One account per loan, line or lease in S10 | Separate | Lender and last four digits | Combining two loans in one account |
| TC07 Owner | One set of owner accounts per owner or partner in S02 (25300, 30xxx, 31xxx, 27400) | Separate | Owner's name | Accounts for anyone not in S02 |
| TC08 Payroll | Sub accounts of 23100 to 23600 mirroring the lines of the provider's payroll report (S13) | Sub account | The report line name | Per employee |
| TC09 Transfer between own accounts | None (uses cash side accounts) | | | Any |
| TC10, TC11 Tax | 24100 per sales tax agency, as QBO automated sales tax creates them | Separate | Agency name | Any tax account chosen by the AI |
| TC12 Refund or credit | None (uses the original purchase or sale account in the A3.2 range, or 49100, 51800, 11400, 60200) | | | Any |
| TC13 Other income | None | | | Any |
| TC14 Unknown | None; 14900 is the only one | | | Any |
| TC15 Opening balances | None; 39100 is the only one | | | Any |

B4.3 **Items.** No QBO item is added outside B1.4 except a client sales item mapped under B1.4.3. Adding a standard item is a rule change under 0.7.

---

*Source: Ledger Desk Rulebook v1, section B4.2, line 820, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section B4.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
