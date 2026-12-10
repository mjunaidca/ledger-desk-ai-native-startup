---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "0.5 Client settings register (source: setup sheet)"
description: "Ledger Desk Rulebook v1, section 0.5: Client settings register (source: setup sheet)."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section 0.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
0.5.1 **What it is.** One register per client holds every per client value any rule uses. It succeeds the source's setup sheet, and the source name is kept for the document: the **setup sheet** is the form on which the owner, the accountant and Ledger Desk give their values in writing, at take on and whenever a value changes; the client settings register is the record of the values in force. A rule may use a threshold, window, method or list only by citing a setting ID below; a rule that uses an unregistered value is not in force.

0.5.2 **How values are recorded.** Each value records: setting ID, value, who gave it, the date given, the document (email, signed setup sheet, accountant letter), and the date it takes effect. The AI preparer reads the register and never writes to it. The reviewer records changes.

0.5.3 **Who sets.** Each setting has one setter. A value from anyone else is not recorded.

0.5.4 **Default.** For a setting whose setter is Ledger Desk, the default is in force until changed. For a setting whose setter is the owner or the accountant, the default (if any) is a proposal shown on the setup sheet; it is not in force until the setter confirms it in writing, and until then the "When blank" column applies.

0.5.5 **When blank.** A blank setting is never guessed. The "When blank" column states exactly what the rule does instead.

0.5.6 **Change.** A changed value takes effect from the first day of the earliest open month after it is recorded, never for a locked month.

| ID | Setting | Used by | Who sets | Default | When blank |
|---|---|---|---|---|---|
| **Client structure** | | | | | |
| S01 | Entity type for the books: sole proprietor (including a single member LLC not taxed as a corporation), partnership (including a multi member LLC taxed as a partnership), or corporation | A2 step 5; B2 equity; Part C owner rules | Accountant | None | Equity accounts (B2.3) are not opened; every event A2.3 step 5 reaches as an owner event is classed TC14 Unknown and posted to 14900 Pending: ask owner with a Pending flag (A2.3 step 5); the first month cannot close |
| S02 | Owners register: each owner or partner, their personal bank and card accounts known to the business, and their owner accounts in B2.3 and 25300 Due to owner | A2 steps 4 and 5; Part C owner rules | Owner | None | No counterparty is recognized as an owner; such events go to 14900 Pending: ask owner |
| S03 | Corporation only: the account for money an owner takes out other than wages (for example 32300 Distributions to shareholders or 11800 Due from owner). Money an owner puts in follows 0.5.8 | A2 step 5; Part C owner rules | Accountant | None | Each such amount is classed TC14 Unknown and posted to 14900 Pending: ask owner with a Pending flag (A2.3 step 5), and the Part C owner rule opens a Question open to the accountant, level blocks the close |
| S04 | Fiscal year end | 0.2.4; A1.4.6; Part D year end steps | Accountant | None | Monthly closes proceed; no year end step runs; Question open to the accountant, level needed before a filing |
| S05 | Books start date (take on date) | TC15; Part C opening balances | Accountant, confirmed by the reviewer | The day after the accountant's last finished year end | No entry is posted; take on cannot begin |
| S06 | Report view the accountant needs: accrual, cash, or both | 0.2.2; Part D report pack | Accountant | Both | Both views are produced |
| S07 | QBO plan and features: Plus or Advanced; account numbers on; Projects on; Classes per B1.3 | B1 | Ledger Desk | Plus, account numbers on, Projects on, Classes off | The client is not taken on |
| **People** | | | | | |
| S08 | Human reviewer for the client (a named Ledger Desk person, never the preparer, never an AI) | 0.3; Part D | Ledger Desk | None | No month can close |
| S09 | Owner's accountant: firm or person and contact, or "none" | 0.4 | Owner | None | Treated as "none" under 0.4.3, and the owner is asked at each close |
| **Accounts and parties** | | | | | |
| S10 | Business accounts register: every bank, card, loan, line of credit, lease, processor and payroll account the business owns, with institution and last four digits | A2 steps 2 and 6; B4 | Owner, confirmed from statements by the reviewer | None | A movement to or from an account not listed is not a transfer; it goes to 14900 Pending: ask owner |
| S11 | Personal supplier list: suppliers whose charges on business accounts are always personal | A2 step 5 | Owner | None (empty list) | No supplier is treated as personal without asking; every possibly personal charge (A2.4) goes to 14900 Pending: ask owner |
| S12 | Main suppliers whose statements are compared with the books monthly | Part C supplier rules; Part D | Ledger Desk | Every supplier with an open payables balance above S15 at month end, plus the five largest suppliers by spend in the last twelve months | Default applies |
| S13 | Payroll provider and the mapping of each line of its payroll report to Part B accounts | A2 step 4; Part C payroll | Owner names the provider; Ledger Desk sets the mapping; reviewer approves | None | No payroll is posted; Question open, level blocks the close |
| S14 | Card processors and the normal fee for each (percentage and fixed amount per transaction, from the processor agreement) | Part C card processing | Owner | None | No fee is assumed; every deduction from a payout waits for the processor's report |
| **Thresholds** | | | | | |
| S15 | Materiality amount for review, listing and carry decisions | A4.5; Part D | Ledger Desk, agreed with the reviewer | $1,000 | Default applies |
| S16 | Small items limit: an item the business keeps, costing at or under this amount, is small tools expense (64100), not a fixed asset | A2 step 11; Part C equipment | Accountant | None | Every item the business keeps for use over more than one year is a fixed asset whatever its cost, with a Question open to the accountant, level needed before a filing |
| S17 | Prepaid and accrual limit: a single cost covering future months, or a cost incurred but not billed, at or above this amount is recorded as a prepaid expense or accrual | A3; Part D | Ledger Desk, agreed with the accountant | $500 | Default applies |
| S18 | AI confidence threshold | A2.6; Part D | Ledger Desk | 0.95 | Default applies |
| S19 | Over and under billing threshold: the job size from which a job open at month end is measured for contract assets and liabilities | Part D revenue recognition | Accountant, agreed with the reviewer | None | Every job open at month end with costs to date above S15 is measured |
| S20 | Subcontractor listing threshold for the accountant's year end subcontractor list | Part C subcontractors | Accountant | None | Every subcontractor is listed with totals |
| **Time windows** | | | | | |
| S21 | Carry window: working days after a blocking item is asked before it may be carried | A4.5 | Ledger Desk | 5 working days | Default applies |
| S22 | Duplicate match window | A2 step 1 | Ledger Desk | 5 calendar days | Default applies |
| S23 | Undeposited funds age limit | Part C cash and checks | Ledger Desk | 10 working days | Default applies |
| S24 | Credit age for listing: the age at which each of these is listed at the close: (a) a supplier credit not yet applied; (b) a manufacturer warranty credit approved in writing and not yet received, held in 11400 Supplier credits expected: warranty | Part C supplier credit rules and C1.18; Part D (R25 and the report pack listings) | Ledger Desk | 90 days (source), counted from the credit date for (a) and from the date of written approval for (b) | Default applies |
| S25 | Receivable age at which an invoice is listed for the accountant's credit loss review | Part D | Ledger Desk | 90 days past due | Default applies |
| S26 | Close target | Part D | Ledger Desk | Tenth working day after month end | Default applies |
| S27 | Carry limit: consecutive closes an item may be carried before reviewer escalation | A4.5 | Ledger Desk | 2 closes | Default applies |
| S37 | Owner input deadline: the working day after the month end by which the owner returns the month end items and answers requested at close step K01; it must be earlier than S26 | Part D close calendar (D1.1.3; K04; D1.3.1) | Ledger Desk | Working day 3 | Default applies |
| S38 | Accountant input deadline: the working day after the month end by which the accountant supplies the figures requested at close step K01; it must be earlier than S26 | Part D close calendar (D1.1.3; K05; D1.3.2) | Ledger Desk | Working day 5 | Default applies |
| S39 | Supplier billing history window: a supplier is treated as billing the business on account if a bill from it was entered in this period before the payment date, or its account terms are known | Part C payment to a supplier with no bill (C2.10) | Ledger Desk | Twelve months | Default applies |
| S40 | Employee advance recovery window: the number of pay periods (on the S13 provider's pay schedule) after an advance's date by which it is expected to be recovered; an advance unrecovered after it is listed | Part C employee advance (C3.10) | Ledger Desk | Three pay periods | Default applies |
| S41 | Uninvoiced completed work age: a completed work order accrued at month end that is still not invoiced after this period is listed with a Question open to the owner | Part D completed service work not invoiced (D3.8) | Ledger Desk | One full month: not invoiced by the last day of the month after the month the work was completed | Default applies |
| S42 | Reconciling item age for review: a reconciling item older than this at the reconciliation date is listed for the reviewer | Part D review (D4.2.3 item 2) | Ledger Desk | One month, counted from the item's date to the statement end date | Default applies |
| **Cost methods** | | | | | |
| S28 | Stock method for materials bought without a job: held as stock (12100) or expensed when bought (51900) | A2 step 12; Part C materials | Owner, agreed with the accountant | None | Materials bought without a job go to 12100 Materials stock with a Question open to the owner, level blocks the close |
| S29 | Labor burden method: employer payroll taxes and workers' compensation follow wages to jobs in the same proportion, or wages only go to jobs | Part C labor to jobs | Owner | Follow wages in the same proportion | Default applies (source standard) |
| S30 | Overtime premium: stays on the job worked, or is spread across all jobs worked in the pay period by hours | Part C labor to jobs | Owner | Stays on the job worked | Default applies (source standard) |
| S31 | Warranty provision: whether the accountant requires a warranty provision, and the figure or method the accountant supplies | Part D | Accountant | None | No provision is posted; warranty costs are recorded as incurred |
| S35 | Stock count frequency for 12100 Materials stock | Part D stock count | Owner | Fiscal year end, plus any count the owner supplies | A count at each fiscal year end only; any other signed count the owner supplies is posted |
| **Tax boundary instructions (recorded, never decided by Ledger Desk)** | | | | | |
| S32 | Sales tax standing instruction for each type of contract and jurisdiction, including, where the accountant gives it, how a part credit of a taxed invoice line on a refund or allowance credit memo is taxed | Part C sales tax; C1.13 (part credit of a taxed line on a refund or allowance credit memo) | Accountant | None | Tax a supplier charges is part of the cost of what was bought; a tax line on a customer invoice goes to 24100 Sales tax payable; Question open to the accountant, level needed before a filing. For a part credit under C1.13: the credit memo is saved with the tax QBO computes and a Question open to the accountant, level needed before a filing |
| S33 | Business use share of each mixed use item (vehicle, phone, similar), given in writing, a vehicle's from a mileage log, reviewed each year | Part C mixed use | Owner | None | Recorded in full as a business cost with a Question open to the owner, level needed before a filing |
| S34 | Mixed use recording method: split each bill by S33, or record in full for the accountant to adjust at year end | Part C mixed use | Accountant | None | Recorded in full with a Question open to the accountant, level needed before a filing |
| **Records** | | | | | |
| S36 | Record retention period: how long evidence, close files, the client settings register, standing instructions, flag records and the change log are kept after the end of the fiscal year they relate to | Part D retention | Ledger Desk, agreed with the accountant | Seven years after the fiscal year end `[VERIFY]` that this is at least as long as the US federal assessment periods relevant to the client; the accountant may require longer in writing | Default applies |

0.5.7 **Source setup lines absorbed.** Each line of the source's setup sheet is carried into the register: "Cash or accrual basis" is S06 (report view only; the ledger is always accrual). "Business type" is S01. "Owner accounts" is S02 and S03. "Small items limit" is S16. "Sales tax instructions" is S32. "1099 level" is S20. "Vehicle method" is a tax matter under 0.4.1; the books record actual vehicle costs and S33 and S34 govern any split. Labor burden is S29. "Personal suppliers" is S11. "Normal card fee" is S14. "Who reviews each month" is S08.

0.5.8 **Money an owner puts into a corporation.** Where S01 is corporation, money an owner puts into the business is credited to 11800 Due from owner up to that owner's debit balance where S03 names 11800. Any rest is credited to 25300 Due to owner [name] with a Question open to the accountant, level needed before a filing, asking the accountant to direct 32200 Additional paid in capital, 27400 Loans from owner [name] or 25300. 25300 is the interim account because it is a liability and does not overstate equity. If this event proves frequent, Ledger Desk may propose a dedicated accountant setting under 0.7.

0.5.9 **Setting numbering.** S35 and S36 were added after S34 in Round 1. S37 to S42 were added at the Gate 1 review (review-report-1.md, FIX 5 to FIX 8) to register windows that Parts C and D already used, each with the value those parts stated. IDs are never renumbered, so the table groups settings by topic and not by number.

0.5.10 **Definitions that are not settings.** The twelve month boundary between current and non current (A3.1.1) is a definition under US GAAP, not a client parameter. A rule that lists or presents an amount held or due beyond twelve months (for example a processor reserve, or the parts of 22300 and 11100 beyond twelve months) cites A3.1.1, not a setting.

---

*Source: Ledger Desk Rulebook v1, section 0.5, line 97, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section 0.5 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
