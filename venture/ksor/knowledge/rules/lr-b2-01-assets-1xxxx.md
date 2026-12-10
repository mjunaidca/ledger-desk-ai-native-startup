---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "B2.1 Assets (1xxxx)"
description: "Ledger Desk Rulebook v1, section B2.1: Assets (1xxxx)."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section B2.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
| Number | Name | QBO account type | QBO detail type | Class | Normal balance | Notes |
|---|---|---|---|---|---|---|
| 10100 | Operating checking [bank, last four] | Bank | Checking | Cash side | Debit | One account per bank account in S10 |
| 10200 | Payroll checking [bank, last four] | Bank | Checking | Cash side | Debit | Only if the client has a separate payroll account |
| 10300 | Savings [bank, last four] | Bank | Savings | Cash side | Debit | Only if held |
| 10400 | Petty cash | Bank | Cash on hand | Cash side | Debit | Only if cash is kept on the premises |
| 11000 | Accounts receivable | Accounts receivable (A/R) | Accounts receivable (A/R) | TC01, TC12 | Debit | Changed only through the forms listed in A1.2.4 |
| 11100 | Retainage receivable | Other Current Assets | Retainage | TC01 | Debit | By customer and Project, with release condition and date. The accountant decides year end presentation as receivable or contract asset `[VERIFY]` (retainage conditional on completion is generally a contract asset under ASC 606). No non current account exists: any part due after twelve months is presented by the accountant and recorded as a figure in the year end pack, with no entry |
| 11200 | Allowance for credit losses | Other Current Assets | Allowance for bad debts | TC03 | Credit | Contra asset; posted only from the accountant's figure (ASC 326), including through the items "Bad debt written off against allowance" and "Bad debt recovered against allowance" (B1.4) |
| 11300 | Contract assets: underbillings | Other Current Assets | Other current assets | TC01 | Debit | Costs and estimated earnings in excess of billings on jobs open at month end (ASC 606); also completed service work not invoiced at month end, and maintenance plan visits performed beyond installments paid where the agreement obliges the customer to pay (Part D). Reversed the next month. The accountant may present the completed work part as a receivable at year end `[VERIFY]` |
| 11400 | Supplier credits expected: warranty | Other Current Assets | Other current assets | TC12 | Debit | Source name kept (source: "supplier credit expected"). Manufacturer warranty credits for parts or labor covered by their maker; recorded when the maker or distributor approves the claim in writing, never on submission; cleared when the credit or money arrives; listed at the close after S24 days (C1.18) |
| 11500 | Employee advances | Other Current Assets | Employee cash advances | TC08 | Debit | By employee; listed after S40 (C3.10) |
| 11800 | Due from owner | Other Current Assets | Loans to stockholders, or other current assets | TC07 | Debit | Only if S03 names it (corporation). Money the owner puts in reduces it first (0.5.8) |
| 12100 | Materials stock | Other Current Assets | Inventory | TC02 | Debit | Only if S28 is "held as stock", or S28 is blank (A2.3 step 12). A manual account, not a QBO inventory item account; issues to jobs and count adjustments per Parts C and D; counts per S35 (ASC 330) |
| 13100 | Prepaid insurance | Other Current Assets | Prepaid expenses | TC03 | Debit | At or above S17 |
| 13200 | Prepaid licenses and permits | Other Current Assets | Prepaid expenses | TC03 | Debit | Business licenses covering future months; job permits are 55100 |
| 13300 | Prepaid software and subscriptions | Other Current Assets | Prepaid expenses | TC03 | Debit | At or above S17 |
| 13700 | Supplier deposits paid | Other Current Assets | Other current assets | TC02, TC04 | Debit | Deposits on equipment ordered for a job or for the business, by supplier |
| 13900 | Other prepaid expenses | Other Current Assets | Prepaid expenses | TC03 | Debit | Each item named in the memo; at or above S17 |
| 14000 | Undeposited Funds | Other Current Assets | Undeposited funds | TC01 | Debit | QBO system account; checks and cash received, not yet banked; age limit S23 |
| 14100 | Processor clearing [processor] | Other Current Assets | Other current assets | TC01 | Debit | One per processor in S14; returns to zero when payouts match payments less fees |
| 14200 | Processor reserves held [processor] | Other Current Assets | Other current assets | TC01 | Debit | Amounts the processor withholds as reserve, per its report; a reserve held beyond twelve months is listed for presentation under A3.1.1 (0.5.10) |
| 14900 | Pending: ask owner | Other Current Assets | Other current assets | TC14 | Either | Source name kept. The only holding account for unknown items, for money in and money out; may carry a credit balance; listed item by item at every close |
| 15100 | Vehicles | Fixed Assets | Vehicles | TC04, TC05 | Debit | Each vehicle on the fixed asset register (ASC 360) |
| 15200 | Tools, machinery and equipment | Fixed Assets | Machinery and equipment | TC04, TC05 | Debit | Above S16 |
| 15300 | Computers and office equipment | Fixed Assets | Machinery and equipment | TC04, TC05 | Debit | Above S16 |
| 15400 | Furniture and fixtures | Fixed Assets | Furniture and fixtures | TC04, TC05 | Debit | Above S16 |
| 15500 | Leasehold improvements | Fixed Assets | Leasehold improvements | TC04, TC05 | Debit | |
| 15600 | Buildings | Fixed Assets | Buildings | TC04, TC05 | Debit | Only if owned |
| 15700 | Land | Fixed Assets | Land | TC04, TC05 | Debit | Only if owned; never depreciated |
| 15900 | Assets not yet in service | Fixed Assets | Other fixed assets | TC04, TC05 | Debit | Cost of an asset bought but not yet in use; moved to its category when in service; credited on disposal if scrapped, lost or sold before service (TC05) |
| 16100 | Accumulated depreciation: vehicles | Fixed Assets | Accumulated depreciation | TC03, TC05 | Credit | From the accountant's schedule only (0.4.4) |
| 16200 | Accumulated depreciation: tools, machinery and equipment | Fixed Assets | Accumulated depreciation | TC03, TC05 | Credit | As 16100 |
| 16300 | Accumulated depreciation: computers and office equipment | Fixed Assets | Accumulated depreciation | TC03, TC05 | Credit | As 16100 |
| 16400 | Accumulated depreciation: furniture and fixtures | Fixed Assets | Accumulated depreciation | TC03, TC05 | Credit | As 16100 |
| 16500 | Accumulated amortization: leasehold improvements | Fixed Assets | Accumulated depreciation | TC03, TC05 | Credit | As 16100 |
| 16600 | Accumulated depreciation: buildings | Fixed Assets | Accumulated depreciation | TC03, TC05 | Credit | Only if 15600 is open |
| 17100 | Right of use assets: operating leases | Other Assets | Other long term assets | TC06 | Debit | From the accountant's lease schedule only (ASC 842); lease payments go to 62500 or 63100 until the schedule exists |
| 17200 | Right of use assets: finance leases | Other Assets | Other long term assets | TC06 | Debit | As 17100 |
| 18100 | Security deposits paid | Other Assets | Security deposits | TC03, TC12 | Debit | Rent and utility deposits paid (TC03); credited when a deposit is returned (TC12, A3.2) |

---

*Source: Ledger Desk Rulebook v1, section B2.1, line 593, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section B2.1 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
