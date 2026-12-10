---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "B2.2 Liabilities (2xxxx)"
description: "Ledger Desk Rulebook v1, section B2.2: Liabilities (2xxxx)."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section B2.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
| Number | Name | QBO account type | QBO detail type | Class | Normal balance | Notes |
|---|---|---|---|---|---|---|
| 20000 | Accounts payable | Accounts payable (A/P) | Accounts payable (A/P) | TC02, TC03, TC04, TC06, TC12 | Credit | Changed only through the forms listed in A1.2.4, including a bank deposit or credit card credit naming the supplier that receives a supplier's refund of a supplier credit already recorded |
| 20100 | Retainage payable | Other Current Liabilities | Other current liabilities | TC02 | Credit | By subcontractor and Project |
| 21100 | Business credit card [issuer, last four] | Credit Card | Credit card | Cash side | Credit | One per card account in S10 |
| 22100 | Customer deposits | Other Current Liabilities | Other current liabilities | TC01, TC12 | Credit | By customer and Project. Source name kept; a contract liability under ASC 606. Debited when a deposit is refunded (TC12) |
| 22200 | Contract liabilities: overbillings | Other Current Liabilities | Other current liabilities | TC01 | Credit | Billings in excess of costs and estimated earnings on jobs open at month end (ASC 606); Part D |
| 22300 | Maintenance plans: visits owed | Other Current Liabilities | Other current liabilities | TC01, TC12 | Credit | By plan Project. Source name kept; a contract liability under ASC 606. Debited when a plan price is refunded (TC12, A3.2). No non current account exists: the part of a plan running past twelve months is presented by the accountant in the year end statements and recorded as a figure in the year end pack, with no entry |
| 23100 | Payroll liabilities: employee withholdings | Other Current Liabilities | Payroll tax payable | TC08 | Credit | From the provider's report (S13) |
| 23200 | Payroll liabilities: employer payroll taxes | Other Current Liabilities | Payroll tax payable | TC08 | Credit | From the provider's report |
| 23300 | Payroll liabilities: benefits and other deductions | Other Current Liabilities | Other current liabilities | TC08 | Credit | Benefit premiums and garnishments withheld |
| 23400 | Accrued wages | Other Current Liabilities | Other current liabilities | TC08 | Credit | Wages earned and unpaid at month end; Part D (ASC 710) |
| 23500 | Accrued employer payroll taxes | Other Current Liabilities | Other current liabilities | TC08 | Credit | Accrued wages times the ratio of employer payroll taxes to gross wages on the provider's most recent report, under the 0.4.6 carve out; reversed the next month; Part D |
| 23600 | Workers' compensation payable | Other Current Liabilities | Insurance payable | TC08 | Credit | Only if premiums are billed after the period |
| 23900 | Payroll clearing | Other Current Liabilities | Payroll clearing | TC08 | Either | The provider's report posts here in full; each bank line of the run matches to it; zero once every line is matched |
| 24100 | Sales tax payable [agency] | Other Current Liabilities | Sales tax payable | TC10, TC11 | Credit | One per agency; QBO automated sales tax creates these, numbered 24110, 24120 and on under B4. A difference between a return filed and the balance for a period (including a timely filing allowance kept) stays here until the accountant's written direction, then is cleared by a sales tax adjustment to the account the direction names, as an accountant directed line (A3.2.2; C5.6) |
| 24900 | Income taxes payable | Other Current Liabilities | Other current liabilities | TC11 | Credit | Only if S01 is corporation; accountant's figure only (0.4.4) |
| 25100 | Accrued expenses | Other Current Liabilities | Other current liabilities | TC02, TC03, TC04 | Credit | Costs incurred, bill not received, at or above S17, including an item the business keeps delivered before its bill arrives; Part D |
| 25200 | Accrued interest | Other Current Liabilities | Other current liabilities | TC06 | Credit | Only an amount the lender's statement or the accountant's schedule states; Part D |
| 25300 | Due to owner [name] | Other Current Liabilities | Other current liabilities | TC07 | Credit | One per owner in S02. Source name kept. Business bills the owner paid personally, until repaid; for a corporation, also money the owner put in beyond 11800, until the accountant directs (0.5.8) |
| 25400 | Employee reimbursements due | Other Current Liabilities | Other current liabilities | TC08 | Credit | By employee. Source name kept |
| 25500 | Holding: insurance payouts and tax refunds, accountant to classify | Other Current Liabilities | Other current liabilities | TC11, TC13 | Credit | Source name kept. Holds insurance payouts, tax refunds and any other recovery not from a customer contract. Cleared only on the accountant's written direction, to any Part B account the direction names (A3.2.2). Not used to hold sales tax return differences, which stay in 24100 (A3.2.2 item 3) |
| 25600 | Warranty provision | Other Current Liabilities | Other current liabilities | TC02 | Credit | Only if S31 requires it; accountant's figure only (ASC 460) |
| 25700 | Provision for losses on contracts | Other Current Liabilities | Other current liabilities | TC02 | Credit | Expected loss on a contract whose estimated total cost exceeds its price; posted only from the accountant's figure, by Project in the memo (ASC 605-35 `[VERIFY]` loss provision paragraphs) |
| 26100 | Line of credit [lender, last four] | Other Current Liabilities | Line of credit | TC06 | Credit | One per line in S10 |
| 26200 | Current portion of long term debt | Other Current Liabilities | Loan payable | TC06 | Credit | Year end reclassification from the accountant's figure only |
| 26300 | Lease liabilities: current portion | Other Current Liabilities | Other current liabilities | TC06 | Credit | From the accountant's lease schedule only (ASC 842) |
| 27100 | Vehicle loan [lender, last four] | Long Term Liabilities | Notes payable | TC06 | Credit | One per loan in S10; agrees to the lender's statement at each close |
| 27200 | Equipment loan [lender, last four] | Long Term Liabilities | Notes payable | TC06 | Credit | As 27100 |
| 27300 | Other notes payable [lender, last four] | Long Term Liabilities | Notes payable | TC06 | Credit | As 27100 (including government backed loans) |
| 27400 | Loans from owner [name] | Long Term Liabilities | Shareholder notes payable, or other long term liabilities | TC07 | Credit | Only on the accountant's written direction for a documented loan; otherwise owner money in follows S01 and 0.5.8 |
| 27500 | Lease liabilities: non current portion | Long Term Liabilities | Other long term liabilities | TC06 | Credit | From the accountant's lease schedule only (ASC 842) |

B2.2.1 **Accrued paid time off.** No account exists and nothing is accrued monthly. If the accountant requires a year end figure for paid time off earned and not taken, Ledger Desk proposes an account under 0.7 (ASC 710 `[VERIFY]` compensated absences).

---

*Source: Ledger Desk Rulebook v1, section B2.2, line 636, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section B2.2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
