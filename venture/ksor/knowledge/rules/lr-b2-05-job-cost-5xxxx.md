---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "B2.5 Job cost (5xxxx)"
description: "Ledger Desk Rulebook v1, section B2.5: Job cost (5xxxx)."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section B2.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
| Number | Name | QBO account type | QBO detail type | Class | Normal balance | Notes |
|---|---|---|---|---|---|---|
| 51100 | Job materials and equipment installed | Cost of Goods Sold | Supplies and materials | TC02 | Debit | Supplier tax included in cost (S32) |
| 51200 | Freight and delivery on job materials | Cost of Goods Sold | Shipping, freight and delivery | TC02 | Debit | |
| 51700 | Materials stock count adjustments | Cost of Goods Sold | Supplies and materials | TC02 | Debit | No job required. Only if 12100 is open; after a count (Part D, S35) |
| 51800 | Supplier rebates not tied to a job | Cost of Goods Sold | Supplies and materials | TC12 | Credit | No job required. Contra cost; never revenue |
| 51900 | Stock materials not assigned to a job | Cost of Goods Sold | Supplies and materials | TC02 | Debit | No job required. Only if S28 is "expensed when bought" |
| 52100 | Subcontractors | Cost of Goods Sold | Other costs of services | TC02 | Debit | Supplier record is the subcontractor; full amount including any retainage held |
| 53100 | Direct labor wages | Cost of Goods Sold | Cost of labor | TC08 | Debit | By timesheet hours at the rate paid; overtime per S30 |
| 53200 | Direct labor employer payroll taxes | Cost of Goods Sold | Cost of labor | TC08 | Debit | Only if S29 is "follow wages" |
| 53300 | Direct labor workers' compensation | Cost of Goods Sold | Cost of labor | TC08 | Debit | Only if S29 is "follow wages" |
| 54100 | Equipment rental for jobs | Cost of Goods Sold | Equipment rental | TC02 | Debit | |
| 55100 | Permits and inspection fees | Cost of Goods Sold | Other costs of services | TC02 | Debit | Job permits only |
| 56100 | Warranty callback materials and parts | Cost of Goods Sold | Supplies and materials | TC02, TC12 | Debit | Original job's Project; separate accounts rather than QBO Tags, so warranty cost shows on every form and by job |
| 56200 | Warranty callback labor | Cost of Goods Sold | Cost of labor | TC08, TC12 | Debit | Original job's Project |
| 56300 | Warranty provision expense | Cost of Goods Sold | Other costs of services | TC02 | Debit | No job required. Only if S31 requires it |
| 57100 | Contract loss provision expense | Cost of Goods Sold | Other costs of services | TC02 | Debit | No job required; the memo names the Project. Posted only from the accountant's figure, with 25700 (ASC 605-35 `[VERIFY]`) |
| 58100 | Job site disposal fees | Cost of Goods Sold | Other costs of services | TC02 | Debit | Dumpsters, refrigerant recovery and old equipment disposal for a job |

---

*Source: Ledger Desk Rulebook v1, section B2.5, line 706, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section B2.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
