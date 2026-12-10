---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "B2.4 Revenue (4xxxx)"
description: "Ledger Desk Rulebook v1, section B2.4: Revenue (4xxxx)."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section B2.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
| Number | Name | QBO account type | QBO detail type | Class | Normal balance | Notes |
|---|---|---|---|---|---|---|
| 40100 | Installation and replacement revenue | Income | Service/fee income | TC01 | Credit | Project per contract |
| 40200 | Service and repair revenue | Income | Service/fee income | TC01 | Credit | Standing service Project per customer |
| 40300 | Maintenance plan revenue | Income | Service/fee income | TC01 | Credit | Released from 22300 per visit; plan Project |
| 40400 | New construction and commercial contract revenue | Income | Service/fee income | TC01 | Credit | Project per contract |
| 40500 | Equipment and parts sales without installation | Income | Sales of product income | TC01 | Credit | Counter sales; Project is the customer's standing service Project |
| 40600 | Forfeited deposits and cancellation revenue | Income | Other primary income | TC01 | Credit | Deposit kept on a cancelled job, on the cancellation date; original Project |
| 40700 | Fees charged to customers | Income | Other primary income | TC01 | Credit | Returned check fees and late fees only when the owner says they are charged |
| 49100 | Returns and allowances | Income | Discounts/refunds given | TC12 | Debit | Source name kept. Contra revenue: refunds and allowances for work or goods invoiced, posted only through the item "Refund or allowance" on a credit memo linked to the original invoice and on its Project, each line's taxable mark copied from the original invoice line (B1.4; B1.4.4; C1.13) |
| 49200 | Discounts given | Income | Discounts/refunds given | TC01 | Debit | Contra revenue; the account QBO posts invoice level discounts to (B1.1.3); also the fee a consumer financing company deducts (item "Financing fee", B1.4) `[VERIFY]` ASC 606 reduction of transaction price |

B2.4.1 QBO's system account "Unapplied Cash Payment Income" must show nothing; any amount means a customer payment is not applied to an invoice and is corrected under Part C.

---

*Source: Ledger Desk Rulebook v1, section B2.4, line 690, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section B2.4 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
