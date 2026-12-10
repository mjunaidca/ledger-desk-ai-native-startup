---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "A3 Classification"
description: "Ledger Desk Rulebook v1, section A3: Classification."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section A3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
#### A3.1 Statement placement principles

A3.1.1 **Current or non current.** An asset is current if it will be turned into cash, used or consumed within twelve months of the balance sheet date; a liability is current if it is due within twelve months. Everything else is non current. Basis: ASC 210 `[VERIFY paragraph]`. During the year the ledger holds each loan in one account; the accountant supplies the current portion at year end and it is reclassified to 26200 Current portion of long term debt. For 22300 Maintenance plans: visits owed and 11100 Retainage receivable, no non current account exists; any part beyond twelve months is presented by the accountant in the year end statements and recorded as a figure in the year end pack, with no entry (Part B).

A3.1.2 **Job cost or overhead.** A cost is job cost (5xxxx, cost of revenue) if it is caused by doing customer work, and overhead (6xxxx) if the business would incur it with no customer work. Job cost lines carry a Project except the "no job required" accounts in Part B. Overhead lines never carry a Project, except the 69100 Credit loss expense line of a B1.4 bad debt item on a customer form, under PT5 (A1.3).

A3.1.3 **Operating or other.** Revenue (4xxxx), job cost (5xxxx) and overhead (6xxxx) are operating. Interest, gains and losses on disposals, recoveries, financing charges and a corporation's income tax are other (7xxxx). Gains and losses on disposal of fixed assets are kept in 70200 for these management books `[VERIFY]` whether ASC 360 requires them within operating income where an operating income subtotal is shown; if so, the accountant presents them there in the year end statements.

#### A3.2 Class to account mapping

A line of a given class may use only the ranges listed for it. The cash side of any class (bank 10xxx, card 21xxx, 14000 Undeposited Funds, 14100 processor clearing) is allowed for every class.

| Class | Statement | Section and current or non current | Job or overhead | Operating or other | Part B ranges allowed |
|---|---|---|---|---|---|
| TC01 Revenue | Income statement and balance sheet | Revenue; receivables, contract assets and contract liabilities (current) | Job (Project required on 4xxxx) | Operating | 40100 to 40700, 49200; 11000, 11100, 11300; 14000, 14100, 14200; 22100, 22200, 22300 |
| TC02 Job cost | Income statement and balance sheet | Cost of revenue; stock, supplier deposits, payables, accruals and provisions (current) | Job, except "no job required" accounts | Operating | 51100 to 58100; 12100; 13700; 20000, 20100; 25100, 25600, 25700 |
| TC03 Overhead expense | Income statement and balance sheet | Operating expenses; prepaid expenses and security deposits; accruals; accumulated depreciation; allowance for credit losses | Overhead | Operating | 60100 to 69400; 13100 to 13900 except 13700; 18100; 16100 to 16600; 11200; 20000; 25100 |
| TC04 Asset acquisition | Balance sheet | Fixed assets (non current); supplier deposits (current); payables and accruals (current) | Neither | Not applicable | 15100 to 15900; 13700; 20000; 25100 |
| TC05 Asset disposal | Balance sheet and income statement | Fixed assets and accumulated depreciation (non current); gain or loss (other) | Neither | Other | 15100 to 15900; 16100 to 16600; 70200; 11000 |
| TC06 Financing | Balance sheet and income statement | Loans, lines of credit and lease liabilities (current and non current); right of use assets (non current); payables (current); interest and finance charges (other) | Neither | Other | 17100, 17200; 20000; 25200; 26100 to 26300; 27100 to 27500; 71100 to 71300 |
| TC07 Owner | Balance sheet | Equity; Due to owner (current); Due from owner (current); owner loans (non current) | Neither | Not applicable | 30100 to 32300; 11800; 25300; 27400 (never 14900: the S01 and S03 blank cases are TC14 under A2.3 step 5) |
| TC08 Payroll | Income statement and balance sheet | Field labor (cost of revenue); office and unassigned labor (operating expenses); payroll liabilities (current); employee advances (current) | Job for 53xxx and 56200; overhead for 61xxx | Operating | 53100 to 53300; 56200; 61100 to 61700; 11500; 23100 to 23900; 25400 |
| TC09 Transfer between own accounts | Balance sheet | Cash and card (current) | Neither | Not applicable | 10100 to 10400; 21100; 26100 |
| TC10 Tax collected | Balance sheet | Sales tax payable (current) | Neither | Not applicable | 24100 |
| TC11 Tax paid | Balance sheet and income statement | Sales tax payable, income taxes payable, holding (current); income tax expense (other) | Neither | Other for 79100 | 24100, 24900; 25500; 79100 (and, for a 24100 difference cleared on the accountant's written direction, the directed line under A3.2.2) |
| TC12 Refund or credit | Income statement and balance sheet | Contra revenue; contra cost; reduction of overhead; stock, prepaid items, supplier deposits, security deposits and fixed assets reduced; receivables and payables (current); customer deposits and maintenance plan contract liabilities reduced (current) | Follows the original line's job; none for overhead and balance sheet lines | Operating | 49100; the original job cost account (51100 to 58100); 51800; 12100; 13100 to 13900 (including 13700); 15100 to 15900; 18100; 60100 to 69400; 11000; 11400; 20000; 22100; 22300 |
| TC13 Other income and recoveries | Income statement and balance sheet | Other income; holding (current) | Neither | Other | 70100, 70300; 25500 |
| TC14 Unknown | Balance sheet | Pending (current) | Neither | Not applicable | 14900 only |
| TC15 Opening balances | Balance sheet | Any balance sheet account | Neither | Not applicable | Any 1xxxx, 2xxxx or 3xxxx account (33000 only under B2.3); 39100 for differences |

A3.2.1 **GAAP anchors for the mapping** (detail in Parts C and D): revenue, contract assets and contract liabilities, ASC 606; inventory, ASC 330; prepaid and accrued items, bookkeeping convention under the accrual basis; property and equipment and disposals, ASC 360; leases, ASC 842; debt, ASC 470; credit losses, ASC 326; warranty provisions, ASC 460; losses on contracts, ASC 605-35; compensation accruals, ASC 710. `[VERIFY]` for paragraph level references, which Parts C and D cite only where confident.

A3.2.2 **Accountant directed lines.** An accountant directed line is the line opposite the cleared balance in an entry of one of these three kinds:
1. an entry that clears 25500 Holding: insurance payouts and tax refunds, accountant to classify;
2. an entry that clears 39100 Opening differences: accountant to classify;
3. an entry that clears a difference left in 24100 Sales tax payable for one agency and one return period under the Part C sales tax payment rule (C5.6), such as a timely filing allowance kept or any other difference between the return filed and the 24100 balance for that period. The entry is made in the form C5.6 names (a sales tax adjustment for that agency and period, with the directed account as its adjustment account), and its 24100 line may not exceed the difference recorded in the Question open to the accountant for that agency and period.

The directed line may use any Part B account the accountant's written direction names (for example 70300, 24100, 24900, a fixed asset or a cost account, 33000 Retained Earnings for a 39100 difference, or an overhead or other income account for a 24100 difference). That line meets PT4 only when the written direction is attached as its evidence. The AI never chooses the account, and a direction naming an account not in Part B or the extension log follows B4.1.1. A direction that does not name an account, or names one for a different agency, period or amount, is not applied; the Question open stays open at its level.

---

*Source: Ledger Desk Rulebook v1, section A3, line 355, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section A3 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
