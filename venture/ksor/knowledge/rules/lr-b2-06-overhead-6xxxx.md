---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "B2.6 Overhead (6xxxx)"
description: "Ledger Desk Rulebook v1, section B2.6: Overhead (6xxxx)."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section B2.6 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
| Number | Name | QBO account type | QBO detail type | Class | Normal balance | Notes |
|---|---|---|---|---|---|---|
| 60100 | Advertising and marketing | Expenses | Advertising/promotional | TC03 | Debit | |
| 60200 | Bank charges | Expenses | Bank charges | TC03, TC12 | Debit | Includes the bank's charge for a returned customer check. Card rewards and cash back credits on a business card or account are credited here (TC12) |
| 60300 | Card processing fees | Expenses | Bank charges | TC03 | Debit | From the processor's report; includes chargeback fees |
| 60400 | Software and subscriptions | Expenses | Office/general administrative expenses | TC03 | Debit | |
| 60500 | Licenses and dues | Expenses | Dues and subscriptions | TC03 | Debit | Contractor and business licenses |
| 60600 | Business insurance | Expenses | Insurance | TC03 | Debit | General liability and other business cover; vehicle cover is 62300 |
| 61100 | Unassigned labor | Expenses | Payroll expenses | TC08 | Debit | Source name kept (source: "unassigned labour", an overhead; US spelling). Field hours with no job, including field employees' paid time off and holiday pay |
| 61200 | Office and administrative wages | Expenses | Payroll expenses | TC08 | Debit | |
| 61300 | Owner wages | Expenses | Payroll expenses | TC08 | Debit | Only if corporation; from the payroll report; never charged to jobs |
| 61400 | Employer payroll taxes: overhead | Expenses | Payroll expenses | TC08 | Debit | All employer taxes not moved to 53200 |
| 61500 | Workers' compensation: overhead | Expenses | Payroll expenses | TC08 | Debit | All workers' compensation not moved to 53300, including insurer billed premiums released from prepaid |
| 61600 | Employee benefits | Expenses | Payroll expenses | TC08 | Debit | |
| 61700 | Payroll service fees | Expenses | Payroll expenses | TC08 | Debit | Provider fee from its report |
| 62100 | Vehicle fuel | Expenses | Auto | TC03 | Debit | |
| 62200 | Vehicle repairs and maintenance | Expenses | Auto | TC03 | Debit | |
| 62300 | Vehicle insurance | Expenses | Insurance | TC03 | Debit | |
| 62400 | Vehicle registration, tolls and parking | Expenses | Auto | TC03 | Debit | |
| 62500 | Vehicle lease payments | Expenses | Auto | TC03 | Debit | Until the accountant's ASC 842 schedule directs otherwise |
| 63100 | Rent | Expenses | Rent or lease of buildings | TC03 | Debit | As 62500 for ASC 842 |
| 63200 | Utilities | Expenses | Utilities | TC03 | Debit | |
| 63300 | Building repairs and maintenance | Expenses | Repair and maintenance | TC03 | Debit | |
| 63400 | Telephone and internet | Expenses | Utilities | TC03 | Debit | Mixed use per S33 and S34 |
| 64100 | Small tools expense | Expenses | Supplies and materials | TC03 | Debit | Source name kept. Tools and small equipment the business keeps, each at or under S16 |
| 64200 | Shop supplies | Expenses | Supplies and materials | TC03 | Debit | Consumables not for a job |
| 65100 | Accounting and tax preparation fees | Expenses | Legal and professional fees | TC03 | Debit | |
| 65200 | Legal fees | Expenses | Legal and professional fees | TC03 | Debit | |
| 65300 | Bookkeeping fees | Expenses | Legal and professional fees | TC03 | Debit | |
| 66100 | Travel | Expenses | Travel | TC03 | Debit | Includes mileage reimbursements to owners and employees for personal vehicles, only at amounts stated by a written policy the accountant has accepted; the AI never applies a mileage rate. The reviewer may approve a sub account "66100 Travel mileage reimbursement" under B4 |
| 66200 | Meals | Expenses | Travel meals | TC03 | Debit | Sub accounts only by standing instruction from the accountant |
| 67100 | Training and certifications | Expenses | Other business expenses | TC03 | Debit | |
| 67200 | Uniforms and safety gear | Expenses | Other business expenses | TC03 | Debit | |
| 68100 | Depreciation expense | Expenses | Other business expenses `[VERIFY]` | TC03 | Debit | Accountant's schedule only (0.4.4) |
| 68200 | Amortization expense | Expenses | Other business expenses `[VERIFY]` | TC03 | Debit | Accountant's schedule only |
| 69100 | Credit loss expense | Expenses | Bad debts | TC03 | Debit | Accountant's figure only (ASC 326); debited through the item "Bad debt written off" and credited through the item "Bad debt recovered" (B1.4.2). The only 6xxxx account whose line may carry a Project, and only when created by one of these two items on a customer form (A1.3 PT5) |
| 69200 | Office supplies and postage | Expenses | Office/general administrative expenses | TC03 | Debit | |
| 69300 | Business taxes and licenses | Expenses | Taxes paid | TC03 | Debit | Property and other business level taxes billed to the business; never income, sales or payroll tax |
| 69400 | Penalties and fines | Expenses | Other business expenses | TC03 | Debit | Each with a Question open to the accountant, level information |

---

*Source: Ledger Desk Rulebook v1, section B2.6, line 727, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section B2.6 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
