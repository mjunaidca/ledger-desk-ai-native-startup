# Ledger Desk Rulebook

**DRAFT — not adopted until signed off**

Version: v1. Assembled 2026-12-09 from layer-a-foundation.md, layer-b-chart-of-accounts.md, layer-c-transaction-rules.md and layer-d-close-controls.md of run Rulebook-Review-1. Review: review-report-1.md Round 5 PASS. Source rulebook SHA256 5423ef5f43f43a76acc452559e727cc5d7cce355835fea868fb2e2e39c8b67e4. Rule text is as drafted; the coordinator changed none. Each part's closing source tables are kept at the end of that part, as the rules refer to them.

Scope: US GAAP accrual ledger, US heating and air conditioning contractors, QuickBooks Online. No US tax positions, no IFRS.

## Table of contents

- **Part 0 Scope, roles and client settings**
- **Part A Foundation**
  - Source substance carried into Parts 0 and A
- **Part B Standard chart of accounts**
  - B0 How to read this chart
  - B1 QBO setup that the chart depends on
  - B2 Standard base chart
  - B3 QBO system and automatic accounts
  - B4 Extension rule
  - Source substance carried into Part B
- **Part C Transaction rules**
  - C0 How Part C is applied
  - C1 Revenue
  - C2 Costs
  - C3 Owner and payroll
  - C4 Cash and bank
  - C5 Mixed use and tax boundary items
  - Source coverage (for the reviewer's coverage map)
  - Not carried forward
- **Part D Month end close and controls**
  - D0 How Part D is applied
  - D1 Close calendar
  - D2 Reconciliations
  - D3 General journal catalogue
  - D4 Review and lock
  - D5 Controls
  - Source substance carried into Part D

---


# Part 0 Scope, roles and client settings

### 0.1 Purpose and who the rules serve

0.1.1 Ledger Desk keeps the books of US heating and air conditioning contractors with 5 to 20 staff on QuickBooks Online (QBO). An AI preparer applies this rulebook word for word. A human reviewer checks every month. The owner's accountant makes every US tax decision.

0.1.2 The rulebook has five parts. Part 0 (scope, roles, settings). Part A (foundation: equation, categorization, classification, flags and evidence). Part B (chart of accounts). Part C (transaction rules). Part D (month end close and controls). A rule in a later part may narrow a rule in an earlier part only where it says so expressly; it may never contradict Part 0 or Part A.

0.1.3 Every rule in Parts C and D has a trigger, a class from A2, a posting using Part B account numbers only, evidence, exceptions and flags, an equation effect, the settings used, a basis and, where relevant, a tax boundary note. A rule missing any of these is not in force.

### 0.2 Accounting basis

0.2.1 **US GAAP, accrual, for every client.** There is one ledger per client and it is always kept on the accrual basis. Revenue is recorded when earned and costs when incurred, whether or not cash has moved.

0.2.2 **Cash basis is a report view only.** Where setting S06 asks for it, the cash basis view is produced by switching the accounting method on the QBO report. No entry is ever posted to create, adjust or support a cash view. The source's separate "cash books" treatments are not carried forward. QBO's cash basis view is a mechanical conversion; whether it is fit for any tax purpose is the accountant's decision.

0.2.3 **Not IFRS.** No IFRS treatment, term or presentation is used.

0.2.4 **Period.** The accounting period is the calendar month. The fiscal year end is setting S04. A month is **open** until locked under Part D and **locked** after.

0.2.5 **Working day.** Monday to Friday, excluding US federal public holidays.

0.2.6 **Currency.** US dollars, to the cent.

### 0.3 Roles

| Role | Who | Does | Never does |
|---|---|---|---|
| AI preparer | The Ledger Desk AI | Proposes and posts entries that pass the posting test (A1.3) and the confidence test (A2.6); opens and updates flags; prepares reconciliations, close journals and the report pack | Approves its own work; closes or locks a month; moves the QBO closing date; changes a setting, a standing instruction, an account, a QBO item or this rulebook; decides a tax question; holds authority to make payments from any client account; holds administrator rights in the client's QBO (Part D) |
| Human reviewer | A Ledger Desk person named in S08 | Reviews each month under Part D; approves the close and lock; operates the QBO closing date, including the fiscal year end reopening in A1.4.6; approves account extensions (B4); decides duplicate and carry questions put to the reviewer; gives the AI preparer written instructions for corrections | Reviews a month in which they posted or edited any entry; posts entries in a month they review (corrections are posted by the AI preparer on the reviewer's written instruction, which is kept as evidence) |
| Owner | The client's owner or partners named in S02 | Answers Pending items and owner questions; supplies documents; sets owner settings in writing; confirms personal items and business shares | Edits the ledger directly during an open month without telling Ledger Desk (any such entry found is listed as a Question open, level blocks the close) |
| Owner's accountant | The firm or person in S09 | Makes every tax decision; sets accountant settings in writing; supplies depreciation, lease, tax and year end figures; classifies holding and opening difference balances; confirms opening balances with the reviewer | Is relied on for anything not given in writing |
| Ledger Desk | The service | Keeps the client settings register (0.5) and standing instructions register (0.6) per client; assigns the reviewer; custodian of this rulebook | Changes a rule outside 0.7 |
| Rulebook approver | A qualified accountant acting in the reviewer role for the rulebook (recorded by role, never by name) | Approves the wording of every rule and every change under 0.7 | Approves a change they drafted |

0.3.1 **Segregation.** The person who reviews a month must not be the preparer of any entry in that month. An AI is never the reviewer. If only one human is available, the month cannot close until a second human reviews.

### 0.4 Tax boundary

0.4.1 No rule makes a US tax decision. These are tax matters and belong only to the owner's accountant: 1099 reporting and who receives a 1099; whether a worker is an employee or a subcontractor; sales tax treatment of any contract, item or customer; pay and money taken out by a corporation's owner; payments to partners for their work; the vehicle method and business use percentages for tax; the tax accounting method; depreciation and any tax election; when a deposit or retainage is income for tax; whether any cost is deductible; income tax of the owner or the business; payroll tax amounts.

0.4.2 **Procedure when a rule meets a tax matter.**
1. Record the event in the account the Part C rule names for it (its normal account), never in a tax driven account chosen by the AI.
2. Open a Question open flag (A4) addressed to the accountant, with the level the rule states, the amount, and the source document attached.
3. Send it to the accountant in the next weekly list (A4.6).
4. When the accountant answers in writing, apply the answer to the event and, if the answer covers future events of the same kind, record it as a standing instruction (0.6).

0.4.3 **No accountant.** If S09 is "none", the question stays open at its level, and the owner is told in writing at each close that it is unanswered and needs an accountant.

0.4.4 **Posting a figure the accountant supplies in writing** (for example depreciation, a lease schedule, a corporation's income tax expense) is bookkeeping, not a tax decision. The AI posts the figure as given and never recalculates it.

0.4.5 Ledger Desk never files a tax return or form and never calculates a tax amount.

0.4.6 **Employer payroll tax accrual (the only carve out from 0.4.5).** At month end, accrued employer payroll taxes on accrued wages are measured by applying to the accrued wages the ratio of employer payroll taxes to gross wages shown on the payroll provider's own most recent report (Part D). This is an accrual estimate taken from the provider's figures, not a tax calculation. The AI never applies a tax rate, wage base or cap of its own. The accrual is reversed on the first day of the next month and replaced by the provider's actual figures. Known limit: wage base caps (for example unemployment taxes early in the year) make the ratio inexact; the amount is small and reverses within a month.

### 0.5 Client settings register (source: setup sheet)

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

### 0.6 Standing instructions register

0.6.1 An answer from the accountant or the owner that applies to future events of the same kind is recorded as a standing instruction: ID (SI01, SI02 and so on), date, given by, the question, the answer word for word, its scope (party, event type, account, job type, amount range), effective date, and annual review date.

0.6.2 The AI preparer applies a standing instruction only to an event that matches every element of its scope. An event that differs in any element opens a new Question open.

0.6.3 A standing instruction never overrides Part 0 or Part A. If it would, the reviewer escalates it under 0.7.

### 0.7 How a rule is changed

0.7.1 Only Ledger Desk may propose a change. The proposal states the rule, the new wording word for word, the reason, and the effect on Part B and the client settings register.

0.7.2 The rulebook approver approves or rejects the wording. No change takes effect without written approval.

0.7.3 Every approved change gets a new rulebook version number and an effective date, which is always the first day of a month. A change never applies to a locked month and never applies mid month.

0.7.4 The AI preparer applies only the version in force for the month being prepared. Superseded versions are kept unchanged.

0.7.5 A rule, setting or account that does not exist is never made up on the spot. If no rule fits an event, the event goes to the flag system (A4) and the gap is reported to Ledger Desk for a change under this section.

### 0.8 Conventions used in every rule

0.8.1 "Must" and "never" are absolute. "May" grants a permission only to the role named.

0.8.2 Account references always give the Part B number and name, for example 22100 Customer deposits.

0.8.3 **Equation effect notation.** Each of Assets, Liabilities and Equity is shown with "+" (increase), "−" (the minus sign, decrease) or "0" (no net change), followed by the reason for any Equity change in brackets, for example: Assets +, Liabilities 0, Equity + (revenue). The plus and minus are mathematical signs, not punctuation. In a Part C rule or a Part D journal, a component not shown in the equation effect is 0; the entry record always states all three.

0.8.4 **Spelling.** US spelling throughout. The brief's heading "Categorisation" is written "Categorization" (A2).

---

# Part A Foundation

### A1 The accounting equation

#### A1.1 The equation

A1.1.1 At every moment, for every client:

**Assets = Liabilities + Equity**

A1.1.2 Equity is made up of: owner contributions (capital, contributions or stock, by entity type), plus retained earnings at the start of the fiscal year, plus revenue for the period, minus expenses for the period, minus owner withdrawals (draws or distributions). Revenue increases equity; expenses decrease it. Revenue and expense accounts (4xxxx to 7xxxx) are therefore equity accounts measured for the period, and QBO moves their net total into 33000 Retained Earnings at each fiscal year end.

A1.1.3 Every event changes at least two accounts so that the equation still holds. An entry that would leave the equation out of balance is never saved.

#### A1.2 Double entry

A1.2.1 Every entry has total debits equal to total credits.

A1.2.2 Debits increase assets and expenses and decrease liabilities, equity and revenue. Credits do the opposite. Each Part B account states its normal balance.

A1.2.3 A QBO form posts a double entry automatically. The forms are: invoice, bill, supplier credit, expense, check, bank deposit, credit card credit, receive payment, bill payment, sales receipt, credit memo, refund receipt, transfer, journal entry, and, in the QBO sales tax center, the sales tax payment (record payment) and the sales tax adjustment `[VERIFY]` the sales tax center form names in the client's edition. The posting test applies to the double entry the form will create, not only to what is typed on the form.

A1.2.4 **Control accounts are posted only through their forms.**
1. 11000 Accounts receivable is changed only by: invoices; credit memos; receive payment; a check or expense whose payee is the customer, with one line to 11000, used only to pay out money owed to a customer from a credit memo or credit balance and linked to that credit by receive payment `[VERIFY]` that the client's QBO edition links a check or expense to a customer credit this way; or a journal entry line that names the customer. A refund receipt posts through items to the item's account and never changes 11000.
2. 20000 Accounts payable is changed only by: bills; supplier credits; bill payments; a bank deposit (into a bank account) or a credit card credit (on a 21100 card) whose line to 20000 names the supplier, used only to receive money a supplier pays out against a supplier credit already recorded, and linked to that supplier credit by a bill payment of zero that applies the one against the other `[VERIFY]` that the client's QBO edition accepts a 20000 line naming the supplier on a bank deposit and on a credit card credit, and links it to a supplier credit this way; or a journal entry line that names the supplier. A supplier refund that does not pay out a supplier credit already recorded never changes 20000; it is credited to the account of the original purchase line (C2.13). Where the link cannot be made, the Part C supplier refund rule (C2.13) states the path.
3. 14000 Undeposited Funds is changed only by receive payment, sales receipts and bank deposits.
This keeps the customer and supplier lists equal to the ledger.

A1.2.5 **QBO items.** A line on an invoice, sales receipt, credit memo or refund receipt posts to the single account its QBO product or service item is mapped to. The AI preparer uses only the items in the standard item list (B1.4) and the client's sales items mapped under B1.4, and never creates, edits or remaps an item. The posting test (A1.3) is applied to the account the item is mapped to.

#### A1.3 Posting test

Every entry must pass all of these tests before it is saved. If any test fails, the entry is not saved and the action in the last column applies.

| Test | Pass condition | If it fails |
|---|---|---|
| PT1 Balances | Total debits equal total credits to the cent | Do not save; correct the entry |
| PT2 Account exists | Every line uses an active account that is in Part B or in the client's approved extension log (B4) | Do not save; open a Question open to the reviewer, level blocks the close; never create an account |
| PT3 One class per line | Every line carries exactly one class from A2.2, assigned by the decision order (A2.3) | Do not save; run the decision order again; if no class fits, class TC14 Unknown |
| PT4 Account matches class | Every line's account is in a range A3 allows for that line's class, or the line is an accountant directed line under A3.2.2 | Do not save; reclassify within the allowed range or treat as TC14 Unknown |
| PT5 Job or overhead | Every 4xxxx and 5xxxx line names a QBO Project (B1.2), except accounts Part B marks "no job required"; every 6xxxx and 7xxxx line names no Project, with one exception: a 69100 Credit loss expense line created by a B1.4 bad debt item ("Bad debt written off" or "Bad debt recovered") on a customer credit memo or invoice may carry the Project that holds the receivable, so that the form applies to that Project's invoices. Overhead reports ignore Projects on 6xxxx lines `[VERIFY]` that QBO tags the item's 69100 line with the form's Project | Do not save; if the job is not known, use the holding project "Job not identified" (B1.2.5) and open a Question open to the owner, level blocks the close; never guess a job |
| PT6 Party | Every line on 11000, 20000, 22100, 11100 or 20100 names the customer or supplier; every line on 25300 or B2.3 equity accounts names the owner | Do not save; identify the party or treat as TC14 Unknown |
| PT7 Evidence | Evidence required by A4.7 is attached or linked, or a No document flag is opened | Save only with the flag opened |
| PT8 Period | The entry date is in an open month (A1.4) | Apply A1.4 |
| PT9 Not a duplicate | The match test (A2.3 step 1) found no existing entry for the same event | Do not save; match to the existing entry instead |
| PT10 Confidence | The AI's confidence (A2.6) is at or above S18 | Apply A2.6 |
| PT11 Equation effect stated | The entry record states its equation effect under 0.8.3, and the increase in Assets equals the increase in Liabilities plus the increase in Equity (each taken with its sign) | Do not save; restate the effect |

#### A1.4 Periods, dates and corrections

A1.4.1 Every entry is dated on the date of the event it records (document date for bills and invoices, transaction date for bank and card lines).

A1.4.2 If that date falls in a locked month, the entry is posted on the first day of the earliest open month with a memo note stating the original date and the locked month it belongs to. A locked month is never reopened by the AI preparer. The only reopening allowed is the reviewer controlled procedure in A1.4.6.

A1.4.3 A correction of an entry in a locked month is a new entry in the earliest open month that reverses the wrong lines and posts the right ones, with the note required by A1.4.2 and a reference to the entry corrected. The original entry is never edited or deleted.

A1.4.4 If the correction belongs to a fiscal year the accountant has finalized, it is posted only on the accountant's written direction, with a Question open to the accountant, level needed before a filing, meanwhile. Basis: ASC 250 governs error corrections in issued financial statements; monthly management books follow A1.4.3 and the accountant decides the year end treatment.

A1.4.5 Only the reviewer locks a month and only the reviewer moves the QBO closing date (set with a password), under Part D and A1.4.6.

A1.4.6 **Accountant's fiscal year end entries after the year end month is locked.** The accountant's written year end adjusting entries are posted dated the fiscal year end date (S04), not in the earliest open month, by this procedure and no other:
1. The reviewer records in the close file the reason and the accountant's document.
2. The reviewer moves the QBO closing date back to the day before the fiscal year end date.
3. The AI preparer posts only the accountant's entries, each dated the fiscal year end date, as given (0.4.4).
4. The reviewer checks each entry against the accountant's document.
5. The reviewer restores the closing date the same day.
6. Any other entry found posted while the closing date was moved back is reversed under A1.4.3.
Every step is logged in the close file with time and person (Part D). This procedure is used only for entries the accountant supplies in writing for a fiscal year end; every other late entry follows A1.4.2.

### A2 Categorization

#### A2.1 Events that are categorized

A2.1.1 The decision order runs on every event that may create or change an entry: a bank feed line, a card feed line, a customer invoice, estimate accepted or deposit request, a supplier bill or receipt, a payroll report, a processor report, a lender statement, a document from the owner or the accountant, and any entry created in QBO by a connected app (for example the client's field service or payroll software). Entries created by connected apps are tested like any other; they are not trusted because an app made them.

A2.1.2 Close journals are categorized by the Part D catalogue, which names the class of each journal.

A2.1.3 A document covering more than one kind of item (for example a supplier bill with job materials and an office item) is split into lines and the decision order runs on each line. Each line ends with exactly one class.

A2.1.4 **The class follows what the money was for, not who paid.** A business cost paid personally by the owner is classed by what was bought (job cost or overhead); the credit side is 25300 Due to owner.

#### A2.2 Transaction classes (closed list)

| Code | Class | Meaning |
|---|---|---|
| TC01 | Revenue | The customer cycle: estimates accepted with deposits, invoices, deposits, retainage, customer payments, processor payouts of customer payments, maintenance plans, over and under billings |
| TC02 | Job cost | Costs of doing the work: materials, subcontractors, field labor allocation, equipment rental, permits and warranty costs for jobs, materials bought for stock, and the accountant's provision for losses on contracts |
| TC03 | Overhead expense | Costs of running the business not tied to a job, including prepaid and accrued overhead, depreciation, and credit losses |
| TC04 | Asset acquisition | Buying or paying a deposit on an item the business keeps for its own use for more than one year, above S16, including such an item delivered before its bill arrives |
| TC05 | Asset disposal | Sale, trade in, scrapping, loss or theft of a fixed asset |
| TC06 | Financing | Loan and line of credit proceeds and repayments, interest, lender fees, late fees and finance charges (including on supplier bills), lease liabilities, processor financing |
| TC07 | Owner | Money between the business and an owner personally: contributions, draws, distributions, personal bills paid by the business, repayment of Due to owner, owner loans |
| TC08 | Payroll | Payroll runs from the provider's report, payroll liabilities and their payment, labor allocation to jobs, employee advances and reimbursements |
| TC09 | Transfer between own accounts | Money between two accounts both listed in S10, including paying the business credit card |
| TC10 | Tax collected | A tax line on a customer invoice or sales receipt |
| TC11 | Tax paid | Payment of a tax liability to a tax authority, a refund from a tax authority, and a corporation's income tax figures supplied by the accountant |
| TC12 | Refund or credit | Money or credit that reverses all or part of an earlier sale or purchase: refunds to customers (including a maintenance plan refund), supplier refunds, credits and rebates, manufacturer warranty credits, the return of a rent or utility security deposit paid, and card rewards and cash back credits on a business card or account |
| TC13 | Other income and recoveries | Receipts not from a customer contract: interest earned, insurance payouts, other recoveries |
| TC14 | Unknown | Anything that fits no other class, or that the AI cannot class with confidence at or above S18, or an owner event whose account cannot be named because S01, or for a corporation S03, is blank (A2.3 step 5) |
| TC15 | Opening balances | Take on entries at the books start date (S05), and clearing of 39100 Opening differences on the accountant's written direction |

#### A2.3 Decision order

The AI preparer runs these steps in order on each event or line. The **first** step whose test is met assigns the class and the run stops. No later step may override an earlier one.

| Step | Test | Class or action |
|---|---|---|
| 1 Match | Is there already an entry for this event? Match on check number, invoice number or bill number; failing that, same amount and same party within S22 days. An uncleared check stays open for matching until it clears, with no window | One match: match to it; no new entry; class is that entry's class. Two or more possible matches: post nothing, open a Question open to the reviewer, level blocks the close; the reviewer asks the owner only if the documents cannot decide. No match: go to step 2 |
| 2 Own accounts | Are both sides accounts listed in S10? | TC09 Transfer between own accounts |
| 3 Take on | Is the event part of the take on at S05, or the clearing of 39100 on the accountant's written direction? | TC15 Opening balances |
| 4 Payroll | Is the event a payroll report or bank line from the S13 provider, a payroll liability payment, or an employee advance or reimbursement? | TC08 Payroll. A payment to a person on the payroll made outside the provider and not supported by a reimbursement claim: TC14 Unknown, posted to 14900 Pending: ask owner, unless the person is an owner in S02. A payment to an owner in S02 made outside the provider is not classed at this step and goes to step 5; where the payment record itself calls it wages, the Part C owner rule opens a Question open to the accountant, level blocks the close |
| 5 Owner | Is the counterparty an owner or an owner's personal account in S02; or the supplier on S11; or a personal tax of an owner; or a repayment of 25300 Due to owner? | TC07 Owner (money in to a corporation follows 0.5.8). Two exceptions, each classed TC14 Unknown and posted to 14900 Pending: ask owner with a Pending flag: (i) S01 is blank; (ii) S01 is corporation, the event is money an owner takes out that would be posted to the S03 account, and S03 is blank (the Part C owner rule adds a Question open to the accountant, level blocks the close). A TC07 line is never posted to 14900. A charge that might be personal (A2.4) from a supplier not on S11: TC14 Unknown with a Question open to the owner |
| 6 Financing | Is the counterparty a lender, lessor or line of credit in S10; a processor deduction the processor report names as loan repayment or financing; or a late fee or finance charge line on a supplier bill or statement? | TC06 Financing |
| 7 Tax | Is it a tax line on a customer invoice or sales receipt? | TC10 Tax collected |
| | Is the counterparty a tax authority (payment or refund)? | TC11 Tax paid. If the tax liability it settles cannot be identified from the document: TC14 Unknown with a Question open to the accountant |
| 8 Refund or credit | Does the event reverse all or part of an identified earlier sale or purchase, or is it a card reward or cash back credit on a business card or account listed in S10? | TC12 Refund or credit. A card reward or cash back credit is credited to 60200 Bank charges |
| 9 Revenue | Does the event arise from a customer contract (estimate accepted with deposit, invoice, deposit, customer payment, processor payout, maintenance plan)? | TC01 Revenue |
| 10 Disposal | Is it the sale, trade in, scrapping, loss or theft of a fixed asset on the fixed asset register? | TC05 Asset disposal |
| 11 Acquisition | Is it an item the business keeps for its own use for more than one year, with cost above S16 (or any cost if S16 is blank), or a deposit paid on such an item? Equipment installed at a customer's premises is never an acquisition | TC04 Asset acquisition |
| 12 Job cost | Does the document name a job (job number, customer, site address or purchase order), or is it materials bought for stock? | TC02 Job cost. Materials with no job reference follow S28. Any other job type cost with no job reference: TC02 on the holding project "Job not identified" (B1.2.5) with a Question open to the owner, level blocks the close |
| 13 Overhead | Is it a cost of running the business not tied to a job? | TC03 Overhead expense |
| 14 Other income | Is it a receipt not from a customer contract (interest earned, insurance payout, other recovery)? | TC13 Other income and recoveries. Interest earned goes to 70100; insurance payouts and other recoveries go to 25500 (A2.5.4) |
| 15 Unknown | None of the above | TC14 Unknown: posted to 14900 Pending: ask owner with a Pending flag |

#### A2.4 "Might be personal"

A charge might be personal if any of these is true: the merchant is a grocery store, consumer retailer, entertainment or streaming service, personal care, healthcare, school, or clothing seller (other than uniforms or safety gear); the document names a person other than the business or its employees; the delivery address is neither a business address nor a job address; the charge is for dining on a day that is not a working day.

#### A2.5 What never happens

A2.5.1 Nothing is ever forced into a class to avoid a flag.

A2.5.2 An Unknown item is never posted to revenue, expense, or any QBO automatic holding account (Uncategorized Income, Uncategorized Expense, Uncategorized Asset, Ask My Accountant, Opening Balance Equity). 14900 Pending: ask owner is the only holding account for unknown items.

A2.5.3 A net amount is never recorded when the gross is knowable (for example a processor payout is never recorded as revenue net of fees).

A2.5.4 Owner money in, loan proceeds, customer deposits and supplier refunds are never revenue. Insurance payouts, tax refunds and other recoveries not from a customer contract go to 25500 Holding: insurance payouts and tax refunds, accountant to classify, and leave it only on the accountant's written direction (A3.2.2).

#### A2.6 Confidence test

A2.6.1 For each proposed entry the AI states its confidence, from 0 to 1, that the whole entry is right: class, accounts, job, party, amounts and date.

A2.6.2 At or above S18: the entry may be saved if it passes the posting test.

A2.6.3 Below S18:
1. If the event is a bank or card line, the line is posted to 14900 Pending: ask owner with a Pending flag, so the bank reconciles, and the AI's proposed treatment is written in the flag.
2. If the event is a document with no cash movement yet (a bill, an invoice, a deposit request), it is not posted; it is held in the Ledger Desk document queue with a Question open to the reviewer, level blocks the close.
3. The reviewer or owner answer is applied, and a repeating answer becomes a standing instruction (0.6).

A2.6.4 S18 is tested against outcomes under Part D; any change to it follows 0.5.6.

### A3 Classification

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

### A4 Flags and evidence

#### A4.1 Flag types

| Flag | Meaning | How the entry is recorded | Default level |
|---|---|---|---|
| Pending | We do not know what the money is for, or (A2.3 step 5) we know it is owner money but its account cannot be named because S01, or for a corporation S03, is blank | The amount sits in 14900 Pending: ask owner, never in revenue or expense | Blocks the close (always) |
| Question open | We know what it is and record it normally, but something is unanswered (a document, a tax point, a split, a job, a duplicate) | In its normal account | Set by the rule that opens it |
| No document | We know what it is but the evidence A4.7 requires is missing | In its normal account (A4.8) | Information |

A4.1.1 A Question open names its addressee: owner, accountant or reviewer.

#### A4.2 Levels

| Level | Meaning | Effect |
|---|---|---|
| Blocks the close | The month cannot be locked while it is open, unless carried under A4.5 | Listed first at the close with amount |
| Needed before a filing | Must be answered before a tax return, sales tax return, payroll return or information return the accountant or provider prepares | Listed to the accountant at each close and before each filing date known to Ledger Desk |
| Information | Recorded for the record and the owner's report | Listed at the close |

A4.2.1 The reviewer may raise a flag's level and never lower a Pending flag below blocks the close.

#### A4.3 Flag record

Every flag holds: flag ID; type; level; addressee; entry reference; date and amount; party; the question in plain words; the AI's proposed treatment if any; date asked; dates reminded; carry count; answer, who gave it and date; the closing entry reference; and any standing instruction created (0.6).

#### A4.4 Clearing a flag

A4.4.1 **Pending** clears only by an entry that moves the amount from 14900 Pending: ask owner to the right account, dated in the earliest open month under A1.4, after the answer is received in writing (email or message kept as evidence).

A4.4.2 **Question open** clears when the answer is applied and, if the answer changes the recording, a correcting entry is posted under A1.4.

A4.4.3 **No document** clears when the document is attached.

A4.4.4 The AI preparer never clears a flag on its own reasoning; every clearance cites an answer or a document.

#### A4.5 Aging and carrying

A4.5.1 Each flag ages from the date asked.

A4.5.2 A blocking flag unanswered S21 working days after it was asked may be **carried**: the month may close with it open, and it is shown with its amount on the owner's report.

A4.5.3 A flag carried at S27 consecutive closes is escalated to the reviewer, who records in writing either a further carry with reason or a direct call to the owner.

A4.5.4 A Pending flag may not be carried if the total of all Pending items at month end exceeds S15, and no Pending item may be carried past the fiscal year end close.

#### A4.6 Listing schedule

A4.6.1 Weekly: all open owner questions, Pending items and No document items go to the owner in one list.

A4.6.2 Weekly: all open accountant questions go to the accountant in one list with source documents.

A4.6.3 At each close: every open flag, by level, with amount, age and carry count.

#### A4.7 Evidence required for every entry

| Event | Evidence required |
|---|---|
| Customer invoice, deposit request, change order | The QBO invoice, plus the signed estimate, contract or change order for the job |
| Customer payment | Check image, remittance, processor report line, or cash receipt |
| Bank deposit | Deposit slip or bank deposit detail matching the items |
| Supplier bill | The supplier's bill |
| Card or counter purchase | The receipt |
| Subcontractor bill | The subcontractor's invoice |
| Payroll run | The provider's payroll report |
| Processor payout and fees | The processor's report |
| Loan or lease payment | The lender's statement or the accountant's schedule |
| Bank fees, interest charged or earned by the bank, card rewards and cash back credits, transfers between own accounts | The bank or card statement line only |
| Owner money in or out | The bank line, plus the owner's written confirmation where A2.3 step 5 required a question |
| Sales tax payment or sales tax adjustment in the QBO sales tax center (C5.0, C5.5, C5.6, C4.13) | Payment: the return filed and the bank line. Penalty or interest adjustment: the agency's notice, or the return filed where it shows the penalty or interest. Use tax adjustment: the accountant's written figure (0.4.4). Adjustment that clears 25500 or a 24100 difference: the accountant's written direction (next row) |
| Close journal | The schedule or workpaper Part D names (for example the accountant's depreciation schedule) |
| Opening balance | The statement or the accountant's closing trial balance (TC15) |
| Accountant directed line (A3.2.2), including a 24100 difference cleared under C5.6 | The accountant's written direction |

A4.7.1 Evidence is attached to the QBO transaction or linked to it by a retrievable reference in the Ledger Desk document store.

#### A4.8 Recording with no document

A4.8.1 If the evidence is missing, the event is recorded from the bank or card line in the supplier's usual account, and a No document flag is opened.

A4.8.2 **Supplier's usual account** means the account used on that supplier's most recent entry in a month the reviewer has closed. If the supplier has no such entry, the line is TC14 Unknown and goes to 14900 Pending: ask owner.

---

## Source substance carried into Parts 0 and A

| Source | Substance | Where in this rebuild |
|---|---|---|
| 0a Flags | Three flags; Pending in one balance sheet account; three levels; carry after five working days; locked month corrections in the open month | A4.1 to A4.5; S21; A1.4 |
| 0b Setup sheet | Per client answers with an owner per line; blank never guessed | 0.5 (S01 to S42); 0.5.7 |
| 11 Questions for the accountant | Tax matters list; record normally; question with level; save answer for later payments; no accountant case | 0.4; 0.6 |
| 12 Evidence | Every entry linked to a document; exemptions; no document path; weekly listing | A4.6 to A4.8 |
| 17 One event, recorded once (matching and transfer parts) | Match before recording; transfers; owner money, loans, deposits and refunds are not income; insurance and tax refunds held | A2.3 steps 1 and 2; A2.5.4 |
| 10 Closing (reviewer independence, lock) | A person, not an AI and not the preparer, reviews | 0.3.1; A1.4.5 and A1.4.6 (detail in Part D) |

### Source component names

Source component names are kept where the concept survives (reviewer FIX 14, review-report-1.md).

| Source name | Where kept |
|---|---|
| Setup sheet (rule 0b) | Kept as the name of the signed document on which setting values are given (0.5.1, 0.5.2, 0.5.4). The record of the values in force is named "client settings register" because the rulebook brief requires that heading; the 0.5 heading states "(source: setup sheet)" |
| Pending: ask owner (rule 0a) | 14900 and the Pending flag (A4.1) |
| Small tools expense (rule 3) | S16 wording; 64100 Small tools expense (Part B) |
| Supplier credit expected (rule 9) | 11400 Supplier credits expected: warranty (Part B); S24 (b) |
| Returns and allowances (rule 13) | 49100 Returns and allowances (Part B) |
| Unassigned labour (rule 20) | 61100 Unassigned labor (Part B; US spelling) |

Not carried forward: no source component name is dropped.

---

# Part B Standard chart of accounts


## B0 How to read this chart

B0.1 **Numbering.** Five digits. 1xxxx assets, 2xxxx liabilities, 3xxxx equity, 4xxxx revenue, 5xxxx job cost (cost of revenue), 6xxxx overhead, 7xxxx other income and expense. Base accounts end in 00. Extensions follow B4.

B0.2 **QBO account type and detail type.** The QBO account type is exact. Detail types are written in plain words; at setup, select the QBO label that matches, ignoring punctuation and any suffix QBO adds to cost of goods sold detail types. `[VERIFY]` each detail type label against the client's QBO edition at setup; a label that does not exist is a Question open to the reviewer, never a substitute chosen by the AI.

B0.3 **Class column.** The transaction class (A2.2) whose lines normally post to the account. The cash side accounts (bank, card, Undeposited Funds, processor clearing) serve every class.

B0.4 **"No job required."** Revenue and job cost accounts need a QBO Project on every line (A1.3 PT5) except where the notes say "no job required".

B0.5 **"Only if."** An account marked "only if" is opened only when the stated setting or condition is met; otherwise it is never opened.

B0.6 **No catch all accounts.** There is no "Miscellaneous", "Other expense", "Sundry" or "Suspense" account. 14900 Pending: ask owner is the only holding account for unknown items (A2.5.2).

B0.7 **Source names.** Where a source component survives, its source name is kept as the account name (see "Source component names" at the end of this part).

---

## B1 QBO setup that the chart depends on

### B1.1 Plan and settings

B1.1.1 The client must be on QBO Plus or Advanced (Projects need one of these). This is setting S07; a client on any other plan is not taken on.

B1.1.2 Account numbers are switched on. The closing date with a password is set by the reviewer only (A1.4.5). Undeposited Funds is in use (14000).

B1.1.3 **Invoice discount account.** At setup Ledger Desk sets the account to which QBO posts invoice level discounts to 49200 Discounts given. Where the client's QBO edition lets the discount account be chosen in its company settings, 49200 is chosen there; where the edition posts discounts to its own system discount account, that account is numbered 49200 and named Discounts given. `[VERIFY]` where the client's edition holds this setting. If neither can be done, invoice level discounts are not used and a Question open to the reviewer, level blocks the close, is opened; no discount is entered until it is settled. The B3.2 check at each close covers this setting.

### B1.2 Job costing: QBO Projects

B1.2.1 **A job is a QBO Project.** Job costing uses QBO Projects, created under the customer. QBO Classes and Tags are not used for job costing.

B1.2.2 **One Project per contract.** Each installation, replacement, new construction or commercial contract is its own Project, named: job number, then work type, then site street, for example "J1042 Replacement 18 Oak Street". The job number is the one in the client's field service or estimating system; if the client has none, Ledger Desk issues the next number in sequence.

B1.2.3 **Service and repair.** All service and repair calls for one customer go to one standing Project per customer, named "Service [customer name]".

B1.2.4 **Maintenance plans.** Each maintenance plan sold is its own Project, named "Plan [customer name] [start date]".

B1.2.5 **Holding project.** Each client has one Project named "Job not identified" under a customer record named "Ledger Desk holding". It receives job cost lines whose job is unknown, each with a Question open to the owner, level blocks the close. Its balance must be zero at the close or carried under A4.5.

B1.2.6 Warranty callbacks post to the **original job's** Project (Part C), using accounts 56100 and 56200.

### B1.3 Classes and locations

B1.3.1 QBO Classes are **off** by default. The revenue accounts (40100 to 40700) already separate lines of work, and a second tag adds error without adding information for a business of 5 to 20 staff.

B1.3.2 Classes may be switched on only by a change to S07 approved by the reviewer, with a class list fixed in the client settings register; when on, every 4xxxx, 5xxxx and 6xxxx line must carry a class.

B1.3.3 QBO Locations are not used.

### B1.4 Standard item list

B1.4.1 **Why items are fixed.** QBO invoices, sales receipts, credit memos and refund receipts post only through product or service items, and each item posts to the one account it is mapped to (A1.2.5). The items below are created at setup by Ledger Desk, mapped exactly as shown, and approved by the reviewer. The AI preparer never creates, edits or remaps an item. `[VERIFY]` that the client's QBO edition lets an item map to a bank, other current asset, liability and equity account; where it does not, the mapping is a Question open to the reviewer, level blocks the close, and no substitute is chosen by the AI.

| Item | Mapped account | Used for |
|---|---|---|
| Customer deposit | 22100 Customer deposits | Deposit received on an accepted estimate or contract; deposit refunded |
| Deposit applied | 22100 Customer deposits | Negative line on the invoice applying a deposit |
| Retainage held | 11100 Retainage receivable | Negative line on a progress invoice for the part held back |
| Retainage billed | 11100 Retainage receivable | Invoice releasing retainage, with no revenue line |
| Maintenance plan | 22300 Maintenance plans: visits owed | Plan price received or refunded |
| Refund or allowance | 49100 Returns and allowances | Credit memo line for a refund or allowance for work or goods invoiced, issued on the original invoice's Project and linked to that invoice (C1.13). The only item used for a refund or allowance for work. Each line's taxable mark copies the original invoice line it credits (B1.4.4) |
| Returned check [bank, last four] | The bank account the check was deposited to | Invoice reopening a receivable for a customer check returned unpaid; one item per bank account in S10 |
| Chargeback [processor] | 14100 Processor clearing [processor] | Invoice reopening a receivable for a card chargeback; one item per processor in S14 |
| Financing fee | 49200 Discounts given | Credit memo for the fee or discount a consumer financing company deducts |
| Asset sale | 70200 Gain or loss on disposal of fixed assets | Invoice for the sale of a fixed asset |
| Bad debt written off | 69100 Credit loss expense | Credit memo writing off a customer balance where the accountant's written direction (Part C, C1.20) does not apply it against the allowance |
| Bad debt written off against allowance | 11200 Allowance for credit losses | Credit memo writing off a customer balance where the accountant's written direction (C1.20) applies it against the allowance |
| Bad debt recovered | 69100 Credit loss expense | Invoice reinstating a balance written off with "Bad debt written off", before the customer's payment is received against it (C1.21) |
| Bad debt recovered against allowance | 11200 Allowance for credit losses | Invoice reinstating a balance written off with "Bad debt written off against allowance", before the customer's payment is received against it (C1.21) |
| Opening balance | 39000 Opening Balance Equity | Open customer invoices entered at take on (TC15); 39000 is then cleared under B3.1 |

B1.4.2 **Bad debt written off and recovered.** Each write off item and each recovery item posts to one account only, so there are two of each. The accountant's written direction under C1.20 decides which write off item is used; the AI never chooses between them. A payment received on a balance that was written off is recorded by first reinstating the receivable with the recovery item that matches the write off item used (crediting the account debited at write off), then receiving the payment against that invoice (C1.21). Revenue is never credited. Each write off and recovery is issued on the Project that holds the receivable; the 69100 line it creates may carry that Project under A1.3 PT5.

B1.4.3 **The client's own sales items.** Every other sales item in the client's product and service list is mapped to one account in 40100 to 40700 (or its B4 sub account) by line of work. Where an item also has a purchase side, it is mapped to an account in 51100 to 58100. A client sales item is never used on a credit memo for a refund or allowance for work; that credit memo uses the item "Refund or allowance" only, so the original revenue account is never debited directly. The reviewer checks the item list at setup and at each close; an item mapped to any other account is a Question open to the reviewer, level blocks the close, and is not used until corrected by Ledger Desk.

B1.4.4 **Tax mark on a "Refund or allowance" line.** There is one "Refund or allowance" item, not a taxable and a not taxable pair. Its taxable or not taxable mark is set on each credit memo line, and the line copies the mark of the original invoice line it credits; the AI never chooses the mark on any other basis, and QBO computes the tax. Copying the mark repeats the decision already made on the original invoice under S32 and is not a new tax decision (0.4.1). The tests on the tax figure for a full or part credit, and the flags, are in C1.13. `[VERIFY]` that the client's QBO edition lets a credit memo line be marked taxable or not taxable line by line under automated sales tax; where it does not, every refund or allowance credit memo on a taxed invoice waits for the accountant's written tax figure, with a Question open to the accountant, level blocks the close (C1.13), and no item is added to work around it.

---

## B2 Standard base chart

### B2.1 Assets (1xxxx)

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

### B2.2 Liabilities (2xxxx)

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

### B2.3 Equity (3xxxx), opened by entity type (S01)

| Number | Name | QBO account type | QBO detail type | Class | Normal balance | Notes |
|---|---|---|---|---|---|---|
| 30100 | Owner's capital | Equity | Owner's equity | TC07 | Credit | Only if sole proprietor |
| 30200 | Owner's draw | Equity | Owner's equity | TC07 | Debit | Only if sole proprietor. Source name kept |
| 30300 | Owner's contributions | Equity | Owner's equity | TC07 | Credit | Only if sole proprietor |
| 31100 | Partner capital [name] | Equity | Partner's equity | TC07 | Credit | Only if partnership; one per partner in S02 |
| 31200 | Partner draws [name] | Equity | Partner distributions | TC07 | Debit | Only if partnership; one per partner. A partner's fixed payment for work sits here with a Question open until the accountant directs (0.4) |
| 31300 | Partner contributions [name] | Equity | Partner contributions | TC07 | Credit | Only if partnership; one per partner |
| 32100 | Common stock | Equity | Common stock | TC07 | Credit | Only if corporation |
| 32200 | Additional paid in capital | Equity | Paid in capital or surplus | TC07 | Credit | Only if corporation |
| 32300 | Distributions to shareholders | Equity | Owner's equity `[VERIFY]` | TC07 | Debit | Only if corporation and S03 names it |
| 33000 | Retained Earnings | Equity | Retained earnings | None (system); TC15 for the two exceptions | Credit | QBO system account; receives the year's net income automatically. Never posted to by the AI, with two exceptions only: (1) the take on entry (Part C) entering opening retained earnings from the accountant's closing trial balance; (2) clearing a 39100 difference that the accountant's written direction assigns to retained earnings (A3.2.2) |
| 39000 | Opening Balance Equity | Equity | Opening balance equity | None (system) | Zero | QBO system account; must be zero after take on; any balance is moved to 39100 |
| 39100 | Opening differences: accountant to classify | Equity | Owner's equity `[VERIFY]` | TC15 | Either | Source name kept. Each difference with a Question open to the accountant, level blocks the close; the reviewer confirms opening balances before the first close; cleared only on the accountant's written direction (A3.2.2) |

### B2.4 Revenue (4xxxx)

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

### B2.5 Job cost (5xxxx)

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

### B2.6 Overhead (6xxxx)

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

### B2.7 Other income and expense (7xxxx)

| Number | Name | QBO account type | QBO detail type | Class | Normal balance | Notes |
|---|---|---|---|---|---|---|
| 70100 | Interest income | Other Income | Interest earned | TC13 | Credit | Bank line is evidence |
| 70200 | Gain or loss on disposal of fixed assets | Other Income | Other miscellaneous income | TC05 | Either | Kept in other income and expense for these management books (A3.1.3); `[VERIFY]` ASC 360 presentation within operating income, which the accountant applies at year end if required |
| 70300 | Insurance recoveries | Other Income | Other miscellaneous income | TC13 | Credit | Only after the accountant classifies a 25500 amount as income |
| 71100 | Interest expense | Other Expense | Other miscellaneous expense `[VERIFY]` | TC06 | Debit | Split from each loan payment by the lender's statement |
| 71200 | Late fees and finance charges | Other Expense | Other miscellaneous expense `[VERIFY]` | TC06 | Debit | Each late fee on its own line, including on supplier bills; also a lender's fee deducted from loan proceeds, as incurred, with the accountant free to reclassify `[VERIFY]` ASC 835-30 debt issuance cost presentation |
| 71300 | Processor financing fees | Other Expense | Other miscellaneous expense `[VERIFY]` | TC06 | Debit | When the processor's report names a financing fee |
| 79100 | Income tax expense | Other Expense | Other miscellaneous expense `[VERIFY]` | TC11 | Debit | Only if corporation; accountant's figure only (0.4.4) |

---

## B3 QBO system and automatic accounts

B3.1 QBO creates some accounts itself. Each is handled as follows.

| QBO account | Treatment |
|---|---|
| Undeposited Funds | Used as 14000 |
| Retained Earnings | Used as 33000; posted to only under the two exceptions in its B2.3 note |
| Opening Balance Equity | Numbered 39000; zero after take on; any balance moved to 39100 |
| QBO discount account (invoice level discounts) | Set to, or numbered and named as, 49200 Discounts given under B1.1.3 |
| Uncategorized Income, Uncategorized Expense, Uncategorized Asset, Ask My Accountant | Never used. Made inactive where QBO allows. Any balance found blocks the close until moved to the right account or 14900 Pending: ask owner |
| Unapplied Cash Payment Income, Unapplied Cash Bill Payment Expense | Must show nothing; any amount is an unapplied payment, corrected by applying it |
| Sales tax agency accounts (automated sales tax) | Numbered 241x0 under B4 |
| Accounts created by payroll or other connected apps | Each is mapped to its Part B account under S13 and made inactive; until mapped, a Question open to the reviewer, level blocks the close |

B3.2 At each close, the chart is compared with Part B plus the client's approved extension log, the item list with B1.4, and the QBO invoice discount account with B1.1.3. Any other active account with a balance, any item mapped outside B1.4, or a discount account other than 49200 Discounts given, blocks the close.

---

## B4 Extension rule

### B4.1 Rules for every extension

B4.1.1 **Only the reviewer approves** an extension, and only within the pattern for its class below. The AI preparer never creates an account; when it needs one it opens a Question open to the reviewer, level blocks the close, and posts nothing to that line meanwhile (a cash line goes to 14900 Pending: ask owner).

B4.1.2 **Numbering.** An extension is numbered by adding 10 to the base account or the last extension in its block: 10100, then 10110, 10120 and on to 10190. A base account has at most nine extensions. More than nine needs a rule change under 0.7.

B4.1.3 **Two kinds of extension.**
1. **Separate account** for each real account or party the pattern names (a second bank account, card, loan, line of credit, lease, processor, sales tax agency, or owner): a stand alone QBO account of the same type as the base, for example 10110 Operating checking [bank, last four].
2. **Sub account** for a finer split of the base account's nature (a line of work, a cost type, a nature of expense, an asset category, a payroll report line): a QBO sub account of the base account. Once a base account has a sub account, nothing posts to the base account itself.

B4.1.4 **Naming.** The base name, then a qualifier: "[base account name] [qualifier]". The qualifier is one of the kinds the class pattern allows, and never a job, a customer, a period, or a word such as "other", "miscellaneous" or "general".

B4.1.5 **Log.** Every extension is recorded in the client's extension log with number, name, base account, kind (separate or sub account), class, approver, date and reason. An account not in Part B or the log fails the posting test (A1.3 PT2).

B4.1.6 **Bar.** No account may be created outside these patterns, and no new base account may be created, except by a rule change under 0.7.

### B4.2 Pattern per class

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

## Source substance carried into Part B

| Source | Account or structure |
|---|---|
| 0a Pending: ask owner | 14900 |
| 1 Customer deposits | 22100 |
| 2 Retainage | 11100, 20100 |
| 3 Equipment, materials, small tools expense | 12100, 15xxx, 16xxx, 51100, 51900, 64100, S16, S28, S35 |
| 4 Subcontractors | 52100 |
| 5, 6 Owner's draw, owner accounts | 30200, 31200, 32300, 11800, S01 to S03, 0.5.8 |
| 7 Sales tax payable | 24100 |
| 9 Warranty, supplier credit expected | 56100, 56200, 11400 |
| 13 Returns and allowances | 49100; item "Refund or allowance" (B1.4, B1.4.4) |
| 14 Supplier credits and rebates | 20000 (supplier credits), 51800 |
| 15 Loans, interest, late fees | 27100 to 27300, 71100, 71200 |
| 16 Processor clearing, fees | 14100, 14200, 60300, 71300 |
| 17 Holding account for insurance payouts and tax refunds | 25500 |
| 18 Due to owner, Employee reimbursements due | 25300, 25400 |
| 19 Payroll liabilities | 23100 to 23900 |
| 20 Unassigned labor | 61100 |
| 21 Opening differences: accountant to classify | 39100 |
| 22 Maintenance plans: visits owed | 22300 |
| 24 Undeposited funds | 14000 |
| 25 Bank charge, fee to the customer | 60200, 40700 |

### Source component names

| Source name | Account | Change at the Gate 1 FIX round |
|---|---|---|
| Small tools expense (rule 3) | 64100 Small tools expense | Restored from "Small tools and equipment" |
| Supplier credit expected (rule 9) | 11400 Supplier credits expected: warranty | Restored from "Manufacturer warranty credits receivable"; the qualifier "warranty" separates it from supplier credits held on 20000 |
| Returns and allowances (rule 13) | 49100 Returns and allowances | Restored from "Refunds and allowances to customers" |
| Unassigned labour (rule 20) | 61100 Unassigned labor | Restored from "Unassigned field labor"; US spelling |
| Pending: ask owner; Customer deposits; Due to owner; Employee reimbursements due; Owner's draw; Maintenance plans: visits owed; Opening differences: accountant to classify; Holding: insurance payouts and tax refunds, accountant to classify | 14900; 22100; 25300; 25400; 30200; 22300; 39100; 25500 | Unchanged |

Not carried forward: no source component name is dropped.

---

# Part C Transaction rules


## C0 How Part C is applied

C0.1 **Order.** The decision order (A2.3) assigns the class. Part C then says how an event of that class is posted. A Part C rule never changes the class the decision order gave; where a rule names a different class for a line, that is because the document has been split into lines under A2.1.3 and each line was classed on its own.

C0.2 **Lines and classes.** "Class" in each rule gives the class of each line. Where a rule names more than one class, each line carries the class shown against its account. The cash side (10100 to 10400, 21100, 14000, 14100) serves every class (A3.2).

C0.3 **Dates.** Every entry is dated under A1.4. "In the open month" means under A1.4.2 where the event date falls in a locked month. The accountant's fiscal year end entries follow A1.4.6 and Part D, never a Part C rule.

C0.4 **QBO forms and items.** Each rule names the QBO form to use. Control accounts move only through the forms in A1.2.4. Where a rule uses a QBO product or service item, it is an item in the standard item list (B1.4), named in full, and its line posts to the account B1.4 maps it to (A1.2.5). The AI preparer never creates, edits or remaps an item; an item missing or mapped differently from B1.4 is a Question open to the reviewer, level blocks the close, and the form is not saved.

C0.5 **Projects.** "Project" means the QBO Project under B1.2. "Original job" means the Project of the contract on which the work was first done. "Job not identified" is the holding Project in B1.2.5.

C0.6 **Flags.** Flag types and levels are those in A4. Every flag a rule opens names its type, addressee and level in full.

C0.7 **No account, no posting.** If a rule would need an account that Part B and the client's extension log do not hold, B4.1.1 applies: a Question open to the reviewer, level blocks the close, nothing posted to that line, and a cash line goes to 14900 Pending: ask owner.

C0.8 **Recording, not paying.** Part C records payments the business has made. The AI preparer never initiates, approves or releases a payment and holds no QBO administrator rights (0.3).

---

## C1 Revenue

### C1.1 Customer invoice or sales receipt for work done or goods sold
- Trigger: The client issues an invoice (progress, stage, final or service) or takes payment at the time of sale (sales receipt), in QBO or through a connected field service app.
- Class (A2): TC01 Revenue for the receivable, revenue and discount lines; TC10 Tax collected for any tax line.
- Posting: Invoice: Dr 11000 Accounts receivable (customer) / Cr the revenue account for the line of work: 40100 Installation and replacement revenue, 40200 Service and repair revenue, 40400 New construction and commercial contract revenue, or 40500 Equipment and parts sales without installation (each line on the job's Project; service and counter sales on the customer's standing service Project), through the client's sales items mapped under B1.4.3; Dr 49200 Discounts given for any discount shown on the invoice (same Project; QBO posts the invoice level discount to 49200 under B1.1.3); Cr 24100 Sales tax payable [agency] for a tax line exactly as shown on the invoice. Sales receipt: as the invoice, with Dr 14000 Undeposited Funds (cash or check), Dr 14100 Processor clearing [processor] (card) or Dr the bank account (direct transfer) in place of 11000.
- Evidence: The QBO invoice or sales receipt, plus the signed estimate, contract or change order for a contract job (A4.7). For service work, the completed work order from the field service app.
- Exceptions and flags: No signed estimate, contract or change order for a contract job: No document. Job or customer not identifiable: the invoice is not posted; Question open to the owner, level blocks the close (A2.6.3 applies if confidence is below S18). An invoice amount that differs from the signed contract or change order with no explanation: Question open to the owner, level blocks the close. A sales item mapped outside B1.4.3: the invoice is not saved; Question open to the reviewer, level blocks the close. The QBO invoice discount account is not 49200 Discounts given: B1.1.3 applies and no discount is entered until it is settled. The AI never adds, removes or changes a tax line (C5.4). Work done and not yet invoiced at month end, and billings that run ahead of or behind the work on a measured job, are handled by Part D (contract assets 11300 and contract liabilities 22200), never by changing an invoice.
- Equation effect: Assets +, Liabilities + (only where there is a tax line, otherwise 0), Equity + (revenue, less any discount).
- Settings used: S07, S18, S32.
- Basis: ASC 606 (revenue from contracts with customers; the invoice records the billing and the receivable; revenue for open contract jobs is trued up to performance in Part D).
- Tax boundary: Whether and how a sale is taxed is the accountant's decision (S32, C5.4). When revenue is income for tax is the accountant's decision.

### C1.2 Customer payment received
- Trigger: A customer pays an invoice by check, cash, card, bank transfer or a payment app.
- Class (A2): TC01 Revenue.
- Posting: QBO receive payment applied to the invoice it pays: Dr 14000 Undeposited Funds (check or cash, C4.1), Dr 14100 Processor clearing [processor] (card or processor app, C4.4), or Dr the bank account (bank transfer received directly) / Cr 11000 Accounts receivable (customer).
- Evidence: Check image, remittance, processor report line or cash receipt (A4.7).
- Exceptions and flags: Payment that names no invoice and matches no single open invoice of that customer by amount: post the receive payment as an unapplied credit to the customer (Cr 11000) and open a Question open to the owner, level blocks the close; never apply it to an invoice by guess. Payment above the invoice: apply to the invoice; the excess stays as a customer credit with a Question open to the owner, level information (refund under C1.14 or apply to a later invoice on the owner's word). Payment below the invoice: apply as paid; the remainder stays open; Question open to the owner, level information, if the customer's remittance says the shortfall is disputed. QBO "Unapplied Cash Payment Income" must show nothing (B2.4.1). Payment from a customer financing company or a rebate payer: C1.19. Payment on a balance written off: C1.21.
- Equation effect: Assets 0 (cash side up, receivable down), Liabilities 0, Equity 0.
- Settings used: S14, S23.
- Basis: ASC 606 (settlement of a receivable); bookkeeping convention for the QBO form.

### C1.3 Customer deposit received
- Trigger: Money received from a customer before the work it pays for is done (deposit on an accepted estimate, prepayment for service work not yet done).
- Class (A2): TC01 Revenue.
- Posting: QBO sales receipt using the item "Customer deposit" (B1.4, mapped to 22100): Dr 14000 Undeposited Funds, 14100 Processor clearing [processor] or the bank account / Cr 22100 Customer deposits (customer and Project). A deposit request that has not been paid is not posted; it is noted on the Project.
- Evidence: The signed estimate or contract and the payment evidence (check image, processor report line or remittance).
- Exceptions and flags: Deposit with no job identified: Cr 22100 on the holding Project "Job not identified" with a Question open to the owner, level blocks the close. A deposit is never recorded as revenue on receipt. A deposit taken on a contract the customer has not signed or accepted in writing: No document.
- Equation effect: Assets +, Liabilities + (contract liability), Equity 0.
- Settings used: S23 (where the deposit is a check or cash).
- Basis: ASC 606 (consideration received before performance is a contract liability; the source name "Customer deposits" is kept).
- Tax boundary: When a deposit is income for tax is the accountant's question. Unapplied deposits are listed by job at each month end (Part D) for the accountant.

### C1.4 Customer deposit applied to the invoice
- Trigger: An invoice is issued for work on a Project that holds a deposit in 22100.
- Class (A2): TC01 Revenue.
- Posting: On the invoice, a negative line using the item "Deposit applied" (B1.4, mapped to 22100): Dr 22100 Customer deposits (customer and Project) for the deposit applied; Dr 11000 Accounts receivable for the balance due; Cr the revenue account for the full value of the work invoiced (C1.1).
- Evidence: The invoice, showing the deposit applied, and the deposit's original sales receipt.
- Exceptions and flags: The deposit applied must not exceed the deposit held on that Project. A deposit is applied only to an invoice on the same Project; applying it to another Project needs the owner's written instruction (Question open to the owner, level blocks the close, until received). Deposit not applied on the final invoice of the Project: Question open to the reviewer, level blocks the close.
- Equation effect: Assets + (balance due) or 0 (fully covered by the deposit), Liabilities − (deposit), Equity + (revenue).
- Settings used: None.
- Basis: ASC 606 (the contract liability is released when the work is performed and invoiced; the Part D measurement adjusts timing on open contract jobs).
- Tax boundary: When the deposit is income for tax is the accountant's question.

### C1.5 Customer deposit refunded
- Trigger: The client returns all or part of a deposit held in 22100.
- Class (A2): TC12 Refund or credit (22100 is in the TC12 range, A3.2).
- Posting: One form only: a QBO refund receipt to the customer, on the Project that holds the deposit, using the item "Customer deposit" (B1.4, mapped to 22100), with the account the money leaves as its payment account: Dr 22100 Customer deposits (customer and Project) / Cr the bank account (refund by check or bank transfer; for a check, the check number is entered on the refund receipt and no separate check form is entered), 21100 card (refund paid by the business card), or 14100 Processor clearing [processor] (refund to the customer's card through the processor). A check, expense or credit memo is not used for a deposit refund. Where the client's edition does not accept 14100, or the 21100 card, as the account a refund receipt is paid from `[VERIFY]`: a journal entry dated the refund date, Dr 22100 Customer deposits (customer and Project named on the line) / Cr 14100 Processor clearing [processor] or 21100 card, whichever the money left.
- Evidence: The refund check image, bank or card line, or processor refund line, and the owner's written instruction to refund.
- Exceptions and flags: Refund above the deposit held: the excess is a refund for work under C1.13, with a Question open to the owner, level blocks the close, to confirm. A refund changes no revenue. Part refunded and part kept on a cancelled job: the kept part follows C1.6. The item "Customer deposit" missing or mapped other than to 22100: C0.4.
- Equation effect: Refund from the bank account or 14100: Assets − (bank or processor clearing), Liabilities − (deposit), Equity 0. Refund on the card: Assets 0, Liabilities 0 (21100 up, 22100 down), Equity 0.
- Settings used: None.
- Basis: ASC 606 (refund of consideration received before performance).

### C1.6 Customer deposit kept on a cancelled job
- Trigger: A job is cancelled and the client keeps all or part of the deposit under the contract.
- Class (A2): TC01 Revenue.
- Posting: Journal entry dated the cancellation date: Dr 22100 Customer deposits (customer and Project) / Cr 40600 Forfeited deposits and cancellation revenue (original Project).
- Evidence: The owner's written confirmation of the cancellation and its date, and the contract terms allowing the deposit to be kept.
- Exceptions and flags: No written confirmation of cancellation: no entry; the deposit stays in 22100 with a Question open to the owner, level information. Costs already incurred on the cancelled Project stay on it.
- Equation effect: Assets 0, Liabilities −, Equity + (revenue).
- Settings used: None.
- Basis: ASC 606 (consideration kept when the contract ends and no further performance is owed) `[VERIFY paragraph]`.
- Tax boundary: When a kept deposit is income for tax is the accountant's question.

### C1.7 Customer invoice with retainage held back
- Trigger: A stage or progress invoice on a contract where the customer holds back part of each payment until a release condition is met.
- Class (A2): TC01 Revenue (TC10 for any tax line).
- Posting: On the invoice: Cr the revenue account for the full stage value (40100 or 40400, Project); a negative line using the item "Retainage held" (B1.4, mapped to 11100): Dr 11100 Retainage receivable (customer and Project) for the part held back; Dr 11000 Accounts receivable for the part due now.
- Evidence: The invoice and the contract clause stating the retainage percentage, release condition and expected release date.
- Exceptions and flags: Retainage percentage on the invoice differs from the contract: Question open to the owner, level blocks the close. The release condition and expected date are recorded on the Project; retainage receivable is listed by job with its condition and date at each month end (Part D). No non current account exists: any part due after twelve months is presented by the accountant at year end and recorded as a figure in the year end pack, with no entry (B2.1 note on 11100).
- Equation effect: Assets +, Liabilities + (only where there is a tax line), Equity + (revenue).
- Settings used: None.
- Basis: ASC 606 (the full stage is revenue when the work is performed; retainage conditional on completion may be presented as a contract asset, a presentation decision left to the accountant at year end) `[VERIFY]`.
- Tax boundary: When retainage is income for tax is the accountant's question.

### C1.8 Customer retainage released and billed
- Trigger: The release condition for retainage held on a Project is met and the client bills it.
- Class (A2): TC01 Revenue.
- Posting: Invoice using the item "Retainage billed" (B1.4, mapped to 11100): Dr 11000 Accounts receivable / Cr 11100 Retainage receivable (customer and Project). No revenue line.
- Evidence: The invoice and evidence the release condition was met (final inspection, completion certificate or the customer's written release).
- Exceptions and flags: Amount billed differs from the retainage held on the Project: Question open to the owner, level blocks the close. Retainage held past its expected release date: listed at the close with a Question open to the owner, level information.
- Equation effect: Assets 0, Liabilities 0, Equity 0.
- Settings used: None.
- Basis: ASC 606 (a conditional right becomes an unconditional receivable).

### C1.9 Maintenance plan sold
- Trigger: A customer buys a maintenance plan for a fixed number of visits, paid in advance or by installments.
- Class (A2): TC01 Revenue.
- Posting: QBO sales receipt for each amount received, using the item "Maintenance plan" (B1.4, mapped to 22300): Dr 14000 Undeposited Funds, 14100 Processor clearing [processor] or the bank account / Cr 22300 Maintenance plans: visits owed (plan Project). The plan Project records the plan price, number of visits, start and end dates, and whether the agreement obliges the customer to pay the installments.
- Evidence: The plan agreement (price, visits, term, payment terms) and payment evidence.
- Exceptions and flags: Plan agreement missing: No document; visits and price are taken only from the agreement, never assumed. A plan that includes items other than visits (for example a repair discount or priority service) is recorded on the same basis, with a Question open to the accountant, level information, on whether part of the price belongs to those items.
- Equation effect: Assets +, Liabilities + (contract liability), Equity 0.
- Settings used: S23 (check or cash).
- Basis: ASC 606 (consideration received before performance is a contract liability; source name kept).
- Tax boundary: Sales tax on plans is the accountant's instruction (S32).

### C1.10 Maintenance visit done
- Trigger: A visit under a maintenance plan is completed (completed work order in the field service app).
- Class (A2): TC01 Revenue.
- Posting: Journal entry on the visit date: Dr 22300 Maintenance plans: visits owed / Cr 40300 Maintenance plan revenue (plan Project), for the plan price divided by the number of visits, to the cent; the last visit takes any rounding remainder.
- Evidence: The completed work order for the visit and the plan agreement.
- Exceptions and flags: Installment plan where the release would take the plan's 22300 balance below zero: release only up to the balance; the unreleased part of the visit is listed for Part D, which records it in 11300 Contract assets: underbillings at month end where the agreement obliges the customer to pay the installments (B2.1 note on 11300). Repairs found on the visit and billed separately follow C1.1 on the standing service Project. Labor and parts for the visit are charged to the plan Project (C2.1, C2.3, C2.17).
- Equation effect: Assets 0, Liabilities −, Equity + (revenue).
- Settings used: None.
- Basis: ASC 606 (revenue recognized as each visit, the performance obligation, is satisfied) `[VERIFY allocation where the plan has other items]`.

### C1.11 Maintenance plan ends, is cancelled or refunded
- Trigger: A plan reaches its end date with visits unused, or is cancelled with or without a refund.
- Class (A2): TC01 Revenue for the release to revenue; TC12 Refund or credit for any refund.
- Posting: Visits unused at the end date, or on a cancellation with no refund: journal entry Dr 22300 Maintenance plans: visits owed / Cr 40300 Maintenance plan revenue (plan Project) for the remaining balance. Refund: one form only, a QBO refund receipt to the customer on the plan Project, using the item "Maintenance plan" (B1.4, mapped to 22300), with the account the money leaves as its payment account: Dr 22300 / Cr the bank account (refund by check or bank transfer; for a check, the check number is entered on the refund receipt and no separate check form is entered), 21100 card (refund paid by the business card), or 14100 Processor clearing [processor] (refund to the customer's card through the processor). Where the client's edition does not accept 14100, or the 21100 card, as the account a refund receipt is paid from `[VERIFY]`: a journal entry dated the refund date, Dr 22300 Maintenance plans: visits owed (customer and plan Project named on the line) / Cr 14100 Processor clearing [processor] or 21100 card, whichever the money left. The 22300 line of a refund is a TC12 line; 22300 is in the TC12 range (A3.2).
- Evidence: The plan agreement (end date, refund terms) and, for a cancellation or refund, the owner's written instruction; for a refund, the check image, bank or card line, or processor refund line.
- Exceptions and flags: Refund above the plan's 22300 balance: the excess is a refund for work under C1.13, with a Question open to the owner, level blocks the close. The item "Maintenance plan" missing or mapped other than to 22300: C0.4. Plans with visits owed are listed at each month end (Part D). No non current account exists: the part of a plan running past twelve months from the balance sheet date is presented by the accountant at year end and recorded as a figure in the year end pack, with no entry (B2.2 note on 22300).
- Equation effect: Release: Assets 0, Liabilities −, Equity + (revenue). Refund from the bank account or 14100: Assets −, Liabilities − (22300), Equity 0. Refund on the card: Assets 0, Liabilities 0 (21100 up, 22300 down), Equity 0.
- Settings used: None.
- Basis: ASC 606 (release of unused visits when the customer's right lapses; recognizing breakage earlier in proportion to visits used is not applied) `[VERIFY breakage paragraphs]`.

### C1.12 Change order
- Trigger: The customer and client agree a change to a contract's scope or price.
- Class (A2): TC01 Revenue.
- Posting: No entry when the change order is signed. The contract value recorded on the Project is updated from the signed change order. The change is billed by invoice on the same Project and revenue account under C1.1.
- Evidence: The signed change order (scope and price).
- Exceptions and flags: Work on a change not yet signed or not yet priced: costs are charged to the Project as incurred; no revenue is billed for it; Question open to the owner, level blocks the close where the Project is measured under Part D (S19), otherwise level information. A change billed with no signed change order: No document.
- Equation effect: Assets 0, Liabilities 0, Equity 0 (no entry at signing).
- Settings used: S15, S19.
- Basis: ASC 606 (contract modifications change the transaction price used in measuring progress) `[VERIFY paragraph]`.

### C1.13 Refund or allowance to a customer for work
- Trigger: The client refunds money or allows a credit for work or goods invoiced (complaint, price reduction, goods returned).
- Class (A2): TC12 Refund or credit for the 49100 line and the 11000 lines; TC10 Tax collected for any tax share.
- Posting: Credit: QBO credit memo to the customer, dated in the open month, on the original invoice's Project and linked to the original invoice, using only the item "Refund or allowance" (B1.4, mapped to 49100); a client sales item is never used on it (B1.4.3): Dr 49100 Returns and allowances (original Project) / Cr 11000 Accounts receivable (customer). Where the original invoice is still open, the credit memo is applied to it. Tax share (B1.4.4): each credit memo line copies the taxable or not taxable mark of the original invoice line it credits, and the tax is the figure QBO's sales tax setting computes on the credit memo: Dr 24100 Sales tax payable [agency]. `[VERIFY]` that the client's edition lets a credit memo line be marked taxable or not taxable line by line under automated sales tax; where it does not, a credit memo crediting a taxed invoice waits for the accountant's written tax figure, with a Question open to the accountant, level blocks the close, and no item is added to work around it (B1.4.4). Money returned: a QBO check (from the bank account) or expense (paid from 21100 card) whose payee is the customer, with one line Dr 11000 Accounts receivable (customer) / Cr the bank account or 21100 card, then a receive payment of zero that applies the credit memo against that check or expense (A1.2.4 item 1) `[VERIFY]` the linking in the client's edition. Money returned to the customer's card through a processor: an expense paid from 14100 Processor clearing [processor] with the same 11000 line, linked the same way; where the edition does not accept 14100 as the payment account of an expense `[VERIFY]`, a journal entry Dr 11000 Accounts receivable (customer named on the line) / Cr 14100, linked the same way. A refund receipt is not used under this rule, because it posts through items and never changes 11000 (A1.2.4 item 1).
- Evidence: The owner's written approval of the refund or allowance, the original invoice, the credit memo and the refund payment evidence.
- Exceptions and flags: A refund is never an expense and is never posted to the original revenue account directly. The item "Refund or allowance" missing or mapped other than to 49100: C0.4. Tax share: the AI never overrides a tax figure QBO computes, never sets a line's taxable mark on any basis other than the original invoice line it credits (B1.4.4), and never marks a line taxable that the original invoice did not tax. Full credit of a taxed invoice line: the tax on the credit memo must equal the tax on that line of the original invoice; if it does not, the credit memo is not saved and a Question open to the reviewer, level blocks the close. Part credit of a taxed invoice line: where S32 states how a part credit of a taxed line is taxed, the credit memo follows that instruction; where S32 does not, it is saved with the tax QBO computes, with a Question open to the accountant, level needed before a filing (S32, "When blank"). Refund with no identifiable original invoice: Question open to the owner, level blocks the close; posted to 14900 Pending: ask owner if money has left the bank. Money returned above the customer's credit: C1.14.
- Equation effect: Credit memo applied to an open invoice: Assets − (receivable reduced), Liabilities − (tax share) or 0, Equity − (contra revenue). Credit memo on a paid invoice, then money returned: Assets − (cash; the check or expense clears the customer credit the credit memo created), Liabilities − (tax share) or 0, Equity − (contra revenue).
- Settings used: S32.
- Basis: ASC 606 (refunds and price concessions reduce revenue).
- Tax boundary: The sales tax effect of a refund follows the accountant's instruction (S32); the AI copies only the taxable mark of the original invoice line (B1.4.4), which repeats the decision already made on that invoice and is not a new tax decision, and never decides a tax share on a part credit.

### C1.14 Refund of a customer overpayment or credit balance
- Trigger: The client returns money a customer paid in excess of invoices (a credit balance on the customer).
- Class (A2): TC12 Refund or credit.
- Posting: A QBO check (from the bank account) or expense (paid from 21100 card) whose payee is the customer, with one line Dr 11000 Accounts receivable (customer) / Cr the bank account or 21100 card, then a receive payment of zero that applies the customer's credit (the unapplied payment or credit memo) against that check or expense (A1.2.4 item 1) `[VERIFY]` the linking in the client's edition. Refund to the customer's card through a processor: as C1.13 (expense paid from 14100 Processor clearing [processor], or the journal entry naming the customer where the edition does not accept 14100). A refund receipt is not used.
- Evidence: The refund payment evidence and the owner's written instruction.
- Exceptions and flags: Refund above the customer's credit balance: Question open to the owner, level blocks the close. No revenue changes. A deposit refund follows C1.5.
- Equation effect: Assets − (cash down), Liabilities 0, Equity 0; the customer's credit balance on 11000 is cleared.
- Settings used: None.
- Basis: Bookkeeping convention (return of money not owed to the business).

### C1.15 Bounced customer check
- Trigger: The bank returns a customer check unpaid.
- Class (A2): TC01 Revenue for the reopened receivable; TC03 Overhead expense for the bank's charge.
- Posting: On the bank's return date, in the open month: a new invoice to the customer using the item "Returned check [bank, last four]" (B1.4) for the bank account the check was deposited to `[VERIFY QBO bounced check function as an alternative]`: Dr 11000 Accounts receivable (customer, original Project) / Cr the bank account. Bank's charge: Dr 60200 Bank charges / Cr the bank account. Fee charged to the customer, only under a standing instruction (0.6) from the owner that such fees are charged: Dr 11000 / Cr 40700 Fees charged to customers (original Project).
- Evidence: The bank's returned item notice and the bank statement line.
- Exceptions and flags: The original receive payment and deposit are never deleted or edited. Revenue does not change. Question open to the owner, level information, to collect. A check returned after its month is locked is recorded in the open month (A1.4.2). No "Returned check" item exists for that bank account: C0.4.
- Equation effect: Reopen: Assets 0 (receivable up, cash down), Liabilities 0, Equity 0. Bank charge: Assets −, Equity − (expense). Customer fee: Assets +, Equity + (revenue).
- Settings used: S10 (customer fee by standing instruction under 0.6).
- Basis: Bookkeeping convention; ASC 606 (revenue already earned is unaffected by failed collection).

### C1.16 Warranty callback, free to the customer
- Trigger: The client returns to a completed job to correct work or replace a part at no charge to the customer.
- Class (A2): TC02 Job cost (parts and materials); TC08 Payroll (labor, through C2.17).
- Posting: Parts and materials: Dr 56100 Warranty callback materials and parts (original job's Project) / Cr 20000 Accounts payable (supplier), 21100 card, the bank account, or 12100 Materials stock (parts from stock, C2.3). Labor: allocated to 56200 Warranty callback labor (original job's Project) under C2.17. Dated on the callback date, in the open month.
- Evidence: The callback work order naming the original job, the supplier bill or receipt for parts, and timesheet hours.
- Exceptions and flags: Original job not identified: post to the holding Project "Job not identified" with a Question open to the owner, level blocks the close. Original job done before the books start date (S05): a Project is created for it under B1.2.2 naming, and the callback posts there. A part covered by its maker follows C1.18. If the accountant requires a warranty provision (S31), costs are still recorded here; Part D adjusts the provision to the accountant's figure. Warranty cost by job is in the month end report (Part D).
- Equation effect: Assets − or Liabilities +, Equity − (job cost).
- Settings used: S05, S28, S31.
- Basis: ASC 460 (standard product and workmanship warranties; costs recorded as incurred unless the accountant supplies a provision) `[VERIFY paragraph]`.

### C1.17 Warranty callback billed to the customer
- Trigger: The client returns to a completed job and the customer pays for all or part of the work (outside warranty, or a part of the work not covered).
- Class (A2): TC01 Revenue; TC02 Job cost; TC08 Payroll.
- Posting: The billed part is service work: invoice under C1.1 to 40200 Service and repair revenue on the customer's standing service Project, and its costs to 51100 Job materials and equipment installed and to labor (C2.17) on the same Project. Any part not billed follows C1.16 on the original job's Project.
- Evidence: The callback work order stating what is billed and what is free, and the invoice.
- Exceptions and flags: Work order does not say which part is billed and which is free: Question open to the owner, level blocks the close; costs go to the original job's Project on 56100 and 56200 meanwhile.
- Equation effect: As C1.1 and C2.1.
- Settings used: S32.
- Basis: ASC 606; bookkeeping convention for job costing.

### C1.18 Manufacturer warranty credit
- Trigger: A part used on a job or callback is covered by its maker, and the maker or the distributor approves a credit or refund for the part or a labor allowance.
- Class (A2): TC12 Refund or credit.
- Posting: On written approval of the claim, never on submission: journal entry Dr 11400 Supplier credits expected: warranty / Cr 56100 Warranty callback materials and parts (part) or 56200 Warranty callback labor (labor allowance), on the original job's Project; for a defective part on a job still in progress, credit the cost account the part was charged to (51100) on that Project. When the credit arrives: as a supplier credit, Dr 20000 Accounts payable (supplier) / Cr 11400; as money, Dr the bank account / Cr 11400. Any difference between the amount approved and the amount received goes to the account credited on approval, same Project.
- Evidence: The maker's or distributor's written claim approval, and the supplier credit or remittance.
- Exceptions and flags: A replacement part supplied at no charge is not posted; the work order notes it. A claim submitted and not yet approved is not posted; it is noted on the Project. Credits approved and not received S24 days after the date of written approval are listed at the close with a Question open to the owner, level information. Never revenue.
- Equation effect: Approval: Assets +, Equity + (job cost reduced). Receipt as credit: Assets −, Liabilities −. Receipt as money: Assets 0.
- Settings used: S24.
- Basis: ASC 705-20 (consideration received from a vendor reduces cost) `[VERIFY]`.

### C1.19 Customer financing and rebates paid by a third party
- Trigger: A customer pays all or part of an invoice through a consumer financing company arranged by the client, or assigns to the client a utility or manufacturer rebate that the rebate payer will pay to the client.
- Class (A2): TC01 Revenue.
- Posting: The invoice is for the full price to the customer (C1.1). Financing company payment, in this order, both dated the funding date: first, a credit memo to the customer on the invoice's Project using the item "Financing fee" (B1.4, mapped to 49200), for the fee or discount the funding statement shows, applied to the invoice: Dr 49200 Discounts given (Project) / Cr 11000 Accounts receivable (customer); then receive payment against the invoice for the net amount the funding statement shows: Dr the bank account (funds transferred) or Dr 14000 Undeposited Funds (check, C4.1) / Cr 11000 Accounts receivable (customer). The net amount must equal the bank line or the check to the cent. Rebate assigned: the rebate amount stays in 11000 under the customer and is cleared by receive payment when the rebate payer pays.
- Evidence: The financing company's funding statement (gross, fee, net) and the rebate assignment signed by the customer.
- Exceptions and flags: Net amount on the funding statement differs from the bank line or check: nothing posted; Question open to the owner, level blocks the close. Funding statement missing: No document; the amount received is applied to the invoice by receive payment and the rest of the invoice stays open until the statement shows the fee; the fee is never assumed and the net amount is never recorded as revenue (A2.5.3). Rebate refused or short paid by the payer: Question open to the owner, level blocks the close (the owner decides whether to bill the customer or allow the difference; an allowance follows C1.13).
- Equation effect: Fee credit memo: Assets − (receivable reduced), Liabilities 0, Equity − (contra revenue). Payment: Assets 0 (bank or undeposited funds up, receivable down).
- Settings used: S23 (where the financing company pays by check).
- Basis: ASC 606 (fees paid to a third party financing the customer's purchase treated as a reduction of the transaction price) `[VERIFY]`.
- Tax boundary: Sales tax on the rebated amount is the accountant's instruction (S32).

### C1.20 Customer balance not collectable
- Trigger: The owner states in writing that collection of a customer balance has stopped.
- Class (A2): TC01 Revenue for the receivable line; TC03 Overhead expense for the write off line.
- Posting: Credit memo on the Project that holds the receivable, using the write off item the accountant's written direction names; the AI never chooses between the two items (B1.4.2). Where the direction applies the write off against the allowance: "Bad debt written off against allowance" (B1.4, mapped to 11200): Dr 11200 Allowance for credit losses. Where it does not: "Bad debt written off" (B1.4, mapped to 69100): Dr 69100 Credit loss expense. In both cases / Cr 11000 Accounts receivable (customer), for the full balance including any tax share. The 69100 line carries the Project of the receivable under the PT5 exception (A1.3). The Project on that line does not make it a job cost: job profit in the report pack is 4xxxx revenue less 5xxxx job cost, and any 69100 on the Project is shown in a separate column and not deducted (Part D, D4.4 item 3).
- Evidence: The owner's written statement and the accountant's written direction on which item (and so which account) to use.
- Exceptions and flags: The AI never writes off a balance on its own judgment or because of age; receivables past S25 are listed for the accountant's credit loss review (Part D). Until the accountant directs the item: Question open to the accountant, level blocks the close, and no entry. Tax share included in the write off: Question open to the accountant, level needed before a filing. A later payment on the balance: C1.21.
- Equation effect: Allowance: Assets 0 (receivable and contra asset both fall), Liabilities 0, Equity 0. Expense: Assets −, Equity − (expense).
- Settings used: S25.
- Basis: ASC 326 (credit losses; write off against the allowance where one exists).
- Tax boundary: Bad debt deduction and recovery of sales tax on bad debts are the accountant's decisions.

### C1.21 Payment received on a balance written off
- Trigger: A customer pays all or part of a balance written off under C1.20.
- Class (A2): TC01 Revenue for the receivable and payment lines; TC03 Overhead expense for the line crediting 69100 or 11200.
- Posting: Dated the payment date. First, an invoice on the Project the balance was written off from, using the recovery item that must match the write off item used on the C1.20 credit memo (B1.4.2): "Bad debt recovered against allowance" (B1.4, mapped to 11200) where the write off used "Bad debt written off against allowance"; "Bad debt recovered" (B1.4, mapped to 69100) where the write off used "Bad debt written off": Dr 11000 Accounts receivable (customer) / Cr 11200 Allowance for credit losses or Cr 69100 Credit loss expense, for the amount received, never more than the amount written off. The 69100 line carries the Project of the receivable under the PT5 exception (A1.3); as in C1.20, it is shown in the separate credit loss column of the job profit figures and not added to job profit (Part D, D4.4 item 3). Then receive payment against that invoice under C1.2: Dr 14000 Undeposited Funds, 14100 Processor clearing [processor] or the bank account / Cr 11000. Revenue is never credited (B1.4.2).
- Evidence: The payment evidence (A4.7), the C1.20 credit memo, and the customer's remittance or the owner's written confirmation that the payment is for the written off balance.
- Exceptions and flags: Payment above the amount written off: the excess follows C1.2 as a customer credit. Payment that cannot be linked to a written off balance: C1.2. A payment through a collection agency that deducts a fee: no Part B account exists for the fee; C0.7 applies and the receipt goes to 14900 Pending: ask owner. Write off that included a tax share: Question open to the accountant, level needed before a filing; the AI does not change 24100. Write off in a fiscal year the accountant has finalized: posted in the open month as a new event (not a correction under A1.4.4), with a Question open to the accountant, level information.
- Equation effect: Reinstatement against 69100: Assets +, Liabilities 0, Equity + (credit loss expense reduced). Reinstatement against 11200: Assets 0 (receivable up, allowance up), Liabilities 0, Equity 0. Payment: Assets 0.
- Settings used: S14, S23.
- Basis: ASC 326 (recoveries of amounts previously written off) `[VERIFY paragraph]`.
- Tax boundary: The tax treatment of a recovered bad debt, including any sales tax relief claimed earlier, is the accountant's decision.

---

## C2 Costs

### C2.1 Job costs bought for a named job
- Trigger: A supplier bill, card or counter receipt, or bank payment for materials, equipment installed at a customer's premises, freight, job equipment rental, permits or job site disposal, where the document names a job (job number, customer, site address or purchase order).
- Class (A2): TC02 Job cost.
- Posting: Dr the job cost account on the job's Project: 51100 Job materials and equipment installed, 51200 Freight and delivery on job materials, 54100 Equipment rental for jobs, 55100 Permits and inspection fees, or 58100 Job site disposal fees / Cr 20000 Accounts payable (supplier bill, C2.8), 21100 card, or the bank account. Tax the supplier charges is included in the cost line unless S32 directs otherwise.
- Evidence: The supplier's bill or the receipt (A4.7).
- Exceptions and flags: No receipt: recorded under A4.8 with a No document flag. Job reference that matches no Project: Question open to the owner, level blocks the close, on the holding Project "Job not identified". Materials with no job reference follow C2.2. Equipment installed at a customer's premises is always job cost, never a fixed asset. A document with lines for more than one job or for overhead is split by line (A2.1.3).
- Equation effect: Assets 0, Liabilities + (bill or card), Equity − (job cost); or Assets − (paid from the bank), Liabilities 0, Equity − (job cost).
- Settings used: S28, S32.
- Basis: Bookkeeping convention (costs of fulfilling a contract recorded as cost of revenue as incurred) `[VERIFY ASC 340-40 for any cost the accountant wishes deferred]`.
- Tax boundary: Supplier tax and use tax follow S32 (C5.5).

### C2.2 Materials bought for stock
- Trigger: Materials bought with no job reference, for the van or shop stock.
- Class (A2): TC02 Job cost.
- Posting: S28 "held as stock": Dr 12100 Materials stock / Cr 20000 Accounts payable, 21100 card or the bank account. S28 "expensed when bought": Dr 51900 Stock materials not assigned to a job (no job required) / Cr the same. S28 blank: Dr 12100 Materials stock with a Question open to the owner, level blocks the close, asking for S28 to be set.
- Evidence: The supplier's bill or the receipt.
- Exceptions and flags: Items on the purchase that are tools or equipment the business keeps follow C2.4; shop consumables not for jobs follow C2.16 (64200). Supplier tax is included in cost unless S32 directs otherwise.
- Equation effect: Held as stock: Assets +, Liabilities + (or Assets 0 if paid from the bank), Equity 0. Expensed: Liabilities + or Assets −, Equity − (job cost).
- Settings used: S28, S32.
- Basis: ASC 330 (materials on hand are inventory until used).

### C2.3 Materials issued from stock to a job
- Trigger: A job ticket or field service app record shows stock materials used on a job, and 12100 Materials stock is open.
- Class (A2): TC02 Job cost.
- Posting: Journal entry dated the job ticket date: Dr 51100 Job materials and equipment installed (job's Project; 56100 on the original job's Project for a warranty callback) / Cr 12100 Materials stock, at the cost on the most recent supplier bill for each item.
- Evidence: The job ticket or field service app materials record listing item and quantity, and the supplier bill used for the cost.
- Exceptions and flags: No issue record: no entry; the materials stay in stock until used or counted. Item with no supplier bill in the books: Question open to the reviewer, level blocks the close. Where S28 is "expensed when bought", no issue entry is made. Counts are taken as S35 sets; differences found at a count go to 51700 Materials stock count adjustments under Part D.
- Equation effect: Assets −, Liabilities 0, Equity − (job cost).
- Settings used: S28, S35.
- Basis: ASC 330 (cost flow assumption; the most recent bill price approximates first in first out, and count differences correct any drift).

### C2.4 Equipment and small items the business keeps
- Trigger: The business buys, or pays a deposit on, a vehicle, tool, machine, computer, furniture or improvement it keeps for its own use for more than one year.
- Class (A2): TC04 Asset acquisition (cost above S16, or any cost where S16 is blank); TC03 Overhead expense (at or under S16); TC06 Financing for a loan line.
- Posting: Above S16: Dr 15100 Vehicles, 15200 Tools, machinery and equipment, 15300 Computers and office equipment, 15400 Furniture and fixtures, 15500 Leasehold improvements, 15600 Buildings or 15700 Land, or 15900 Assets not yet in service until it is in use / Cr 20000 Accounts payable, 21100 card, the bank account, or the loan (C4.7). Cost includes the price, tax charged, delivery and setup; it excludes interest and loan fees. At or under S16: Dr 64100 Small tools expense / Cr the same. Deposit before delivery: Dr 13700 Supplier deposits paid / Cr the bank account, applied on the bill under C2.11.
- Evidence: The supplier's bill or receipt; for a vehicle, the purchase agreement and title. The fixed asset register is updated with description, serial number or VIN, date in service, cost, supplier and funding.
- Exceptions and flags: S16 blank: recorded as a fixed asset with a Question open to the accountant, level needed before a filing. A repair that may instead be an improvement extending the asset's life: recorded as a repair (62200 or 63300) with a Question open to the accountant, level needed before a filing. 15600 and 15700 are opened only if the business owns property. An item delivered and in use at month end with no bill yet: accrued by Part D to 25100 Accrued expenses (TC04) from a document showing the amount. The AI never records depreciation; Part D posts the accountant's figure (0.4.4). Asset moved from 15900 when in use: journal entry Dr the category account / Cr 15900.
- Equation effect: Assets + and Liabilities + (bill, card or loan), or Assets 0 (paid from the bank); Equity 0. Small items: Equity − (expense).
- Settings used: S16, S32.
- Basis: ASC 360 (property and equipment at cost, including costs to bring it to use) `[VERIFY ASC 835-20 where interest capitalization could apply]`.
- Tax boundary: The small items limit, depreciation method and any expensing election are the accountant's decisions.

### C2.5 Fixed asset sold, traded in, scrapped, lost or stolen
- Trigger: An asset on the fixed asset register, including one held in 15900 Assets not yet in service, leaves the business.
- Class (A2): TC05 Asset disposal (TC04 for a replacement asset line and its 20000 line; TC06 for any loan line).
- Posting: Proceeds: Dr the bank account, or Dr 11000 Accounts receivable through an invoice to the buyer's customer record (no Project) using the item "Asset sale" (B1.4, mapped to 70200) / Cr 70200 Gain or loss on disposal of fixed assets. Removal, on the disposal date: journal entry Dr the matching accumulated depreciation account (16100 to 16600) for the amount on the accountant's most recent schedule, where the asset's category has one (15700 Land and 15900 Assets not yet in service have none); Dr 70200 for the balance / Cr the asset account (15100 to 15900) for its cost. Trade in: Dr the new asset account at the full price / Cr 70200 for the trade in allowance; Cr the bank account, 20000 or the loan for the rest; then the removal entry for the old asset.
- Evidence: Bill of sale, trade in agreement, scrapping or police report, and the accountant's most recent depreciation schedule.
- Exceptions and flags: For an asset in service in 15100 to 15600: Question open to the accountant, level needed before a filing, for depreciation from the last schedule to the disposal date (posted by Part D from the accountant's figure). A loan secured on the asset and paid off from the proceeds follows C4.8. Insurance money for a lost or stolen asset follows C4.13. Proceeds are never revenue.
- Equation effect: Proceeds: Assets +, Equity + (gain). Removal: Assets − (net book value), Equity − (loss). Net: Assets + or −, Equity + or − (gain or loss).
- Settings used: None.
- Basis: ASC 360 (derecognition; gain or loss on disposal). 70200 is kept in other income and expense for these management books (A3.1.3) `[VERIFY]` whether ASC 360 places it within operating income; if so, the accountant presents it there at year end.
- Tax boundary: Tax gain, recapture and trade in treatment are the accountant's decisions.

### C2.6 Subcontractor bill
- Trigger: A subcontractor's invoice for work on a job.
- Class (A2): TC02 Job cost.
- Posting: QBO bill to the subcontractor's supplier record: Dr 52100 Subcontractors (job's Project) for the full amount; where retainage is held, a negative line to 20100: Cr 20100 Retainage payable (subcontractor and Project) for the part held back; Cr 20000 Accounts payable (subcontractor) for the part due now.
- Evidence: The subcontractor's invoice (A4.7), the subcontract or written price, and the taxpayer identification form (Form W-9) and certificate of insurance on file.
- Exceptions and flags: Before the first payment to a new subcontractor the owner is asked for the Form W-9 and certificate of insurance. Form W-9 missing: the cost is recorded and a Question open to the owner, level needed before a filing, is opened. Certificate of insurance missing or expired: Question open to the owner, level information. No job reference: holding Project "Job not identified" with a Question open to the owner, level blocks the close. A person who is both on the payroll and billing as a subcontractor: Question open to the accountant, level needed before a filing. Payment tracking follows C5.7.
- Equation effect: Assets 0, Liabilities + (payable and retainage payable), Equity − (job cost).
- Settings used: S20.
- Basis: Bookkeeping convention (cost of fulfilling the contract recorded as incurred; retainage withheld remains a liability).
- Tax boundary: Whether the worker is an employee or a subcontractor, and who receives a 1099, are the accountant's decisions.

### C2.7 Subcontractor retainage released
- Trigger: The release condition on retainage held from a subcontractor is met and the owner approves payment.
- Class (A2): TC02 Job cost.
- Posting: QBO bill to the subcontractor with a line to 20100: Dr 20100 Retainage payable (subcontractor and Project) / Cr 20000 Accounts payable (subcontractor). Payment follows C2.9.
- Evidence: The subcontractor's retainage invoice and the owner's written approval.
- Exceptions and flags: Amount differs from the retainage held on the Project: Question open to the owner, level blocks the close.
- Equation effect: Assets 0, Liabilities 0, Equity 0.
- Settings used: None.
- Basis: Bookkeeping convention.

### C2.8 Supplier bill entered
- Trigger: A supplier's bill is received.
- Class (A2): Each line by the decision order: TC02, TC03 or TC04; TC06 for a finance charge or late fee line (A2.3 step 6). The 20000 line takes the class of the line it pays.
- Posting: QBO bill, entered once, when received, dated the bill date: Dr the account for each line (C2.1, C2.2, C2.4, C2.16; a finance charge or late fee on 71200 Late fees and finance charges) / Cr 20000 Accounts payable (supplier). Each job line on its Project.
- Evidence: The supplier's bill.
- Exceptions and flags: The match test (A2.3 step 1) runs on the bill number and supplier before entry; a bill already in the books is not entered again. Bill date in a locked month: entered in the open month with the note under A1.4.2. Goods or services received, or work done by a supplier or subcontractor, with no bill at month end: listed, never estimated by the AI; Part D (D3.1) accrues to 25100 Accrued expenses, where at or above S17, only from a document showing the amount (delivery ticket, purchase order, quote, signed subcontract progress claim or supplier statement) or from the owner's written estimate stating supplier, work, Project and amount. This includes an item the business keeps delivered before its bill (TC04). When the bill arrives it is entered here in full; the Part D reversal removes the accrual.
- Equation effect: Liabilities +, Equity − (expense) or Assets + (stock, asset, prepaid).
- Settings used: S17, S22.
- Basis: Bookkeeping convention (accrual basis: costs recorded when incurred).

### C2.9 Supplier bill paid
- Trigger: A bank, card or check payment to a supplier with an open bill.
- Class (A2): The class of the bill being paid (A2.3 step 1).
- Posting: QBO bill payment applied to the bill: Dr 20000 Accounts payable (supplier) / Cr the bank account or 21100 card.
- Evidence: The bank or card line, and the bill.
- Exceptions and flags: A payment is never recorded as a second expense. A payment that matches no single open bill of that supplier: C2.10. Early payment discount taken: recorded by a supplier credit under C2.13 to the account of the bill line.
- Equation effect: Assets −, Liabilities −, Equity 0 (paid from the bank); or Assets 0, Liabilities 0 (paid by card: payable down, card up).
- Settings used: S22.
- Basis: Bookkeeping convention.

### C2.10 Payment to a supplier with no bill in the books
- Trigger: A bank or card payment to a supplier for which no matching bill has been entered.
- Class (A2): TC14 Unknown where the supplier bills the business on account; otherwise the class of what was bought. On clearance, the 14900 line is TC14 and the 20000 line takes the class of the bill.
- Posting: Supplier that bills on account (a bill from them entered within S39 before the payment date, or account terms known): Dr 14900 Pending: ask owner / Cr the bank account or 21100 card, with a Pending flag asking for the bill. When the bill arrives, it is entered under C2.8 and cleared by journal entry: Dr 20000 Accounts payable (supplier) / Cr 14900. Counter or card purchase from a supplier with no account: recorded from the receipt under C2.1, C2.2, C2.4 or C2.16, or under A4.8 if there is no receipt.
- Evidence: The bank or card line; then the bill.
- Exceptions and flags: Pending flag, level blocks the close (A4.1).
- Equation effect: Pending: Assets 0 (pending up, cash down), or Assets + and Liabilities + (card). Clearance: Assets −, Liabilities −.
- Settings used: S21, S27, S39.
- Basis: Bookkeeping convention.

### C2.11 Supplier deposit paid and applied
- Trigger: The business pays a supplier in advance for equipment or materials ordered for a job or for the business.
- Class (A2): TC02 Job cost (job equipment or materials); TC04 Asset acquisition (for the business's own asset); TC12 Refund or credit for a deposit returned.
- Posting: Payment: Dr 13700 Supplier deposits paid (supplier noted in the memo) / Cr the bank account or 21100 card. On the bill: Dr the cost or asset account for the full bill; a negative line Cr 13700 for the deposit applied; Cr 20000 Accounts payable for the balance. Deposit returned by the supplier: Dr the bank account / Cr 13700.
- Evidence: The supplier's order confirmation or deposit invoice, and the payment line; for a return, the supplier's refund notice.
- Exceptions and flags: Deposit not applied by the order's expected delivery date: Question open to the owner, level information.
- Equation effect: Payment: Assets 0. Application: Assets − (deposit), Liabilities + (balance), Equity − (job cost) or Assets + (asset). Return: Assets 0.
- Settings used: None.
- Basis: Bookkeeping convention (prepayment is an asset until goods are received).

### C2.12 Supplier statement comparison
- Trigger: Each month end, for each supplier in S12.
- Class (A2): None (no entry); each correcting entry takes its own class.
- Posting: None. The supplier's statement is compared, item by item, with the supplier's open bills, credits and payments in QBO. Each difference is corrected by the rule for the item (C2.8 missing bill, C2.9 unrecorded payment, C2.13 credit).
- Evidence: The supplier's statement, kept with the month's close.
- Exceptions and flags: A difference not explained by timing: Question open to the owner, level blocks the close where above S15, otherwise information. No statement received: Question open to the owner, level information.
- Equation effect: Assets 0, Liabilities 0, Equity 0 (no entry).
- Settings used: S12, S15.
- Basis: Bookkeeping convention (control over completeness of payables).

### C2.13 Supplier return credit or refund
- Trigger: A supplier gives a credit or refund for returned goods, a price correction or an early payment discount.
- Class (A2): TC12 Refund or credit for every line other than a 14900 line, including a 20000 line (20000 is in the TC12 range, A3.2). TC14 Unknown for a line posted to 14900 Pending: ask owner under the exceptions below (the A3.2 TC14 range is 14900 only); a TC12 line is never posted to 14900.
- Posting: The original account must be in the TC12 range in A3.2: a job cost account (51100 to 58100), 12100 Materials stock, a prepaid account (13100 to 13900), 13700 Supplier deposits paid, a fixed asset account (15100 to 15900) or an overhead account (60100 to 69400). A restocking fee is netted: only the amount credited is posted, so the fee stays in the original cost. A credit on a fixed asset reduces its cost and the fixed asset register is updated; a credit on a prepaid item reduces the item on the prepaid register.
  1. Credit: QBO supplier credit: Dr 20000 Accounts payable (supplier) / Cr the account and Project of the original purchase line, including the tax charged on it. It is applied to an open bill of that supplier by bill payment, or stays open on the supplier until used or refunded.
  2. Money refunded, where no supplier credit for it is recorded: one form, a QBO bank deposit (into the bank account) or credit card credit (on the 21100 card), with one line to the account and Project of the original purchase line, including the tax charged on it: Dr the bank account or 21100 card / Cr that account and Project. This never changes 20000 (A1.2.4 item 2). A supplier refund check is never put into 14000 Undeposited Funds; where it is banked with customer items, it is a line on the same bank deposit (C4.2).
  3. Money refunded that pays out a supplier credit already recorded under item 1: one form, a QBO bank deposit (into the bank account) or credit card credit (on the 21100 card), with one line to 20000 naming the supplier: Dr the bank account or 21100 card / Cr 20000 Accounts payable (supplier), for the amount refunded, never more than the supplier credit open; then a bill payment of zero to the supplier that applies the open supplier credit against that line (A1.2.4 item 2) `[VERIFY]` that the client's edition accepts a 20000 line naming the supplier on a bank deposit and on a credit card credit, and links it to a supplier credit this way. Where the edition does not accept the 20000 line on that form: a journal entry dated the refund date, Dr the bank account or 21100 card / Cr 20000 Accounts payable (supplier named on the line), linked to the supplier credit by the same bill payment of zero. The original account is not credited again; the supplier credit already reduced it.
- Evidence: The supplier's credit note or refund notice and the original bill; for a refund, the bank or card line; under item 3, the supplier credit the refund pays out; under the "link pending" path, the reviewer's written instruction or written record that closed the Question.
- Exceptions and flags: Never revenue. Original purchase not identifiable: Question open to the owner, level blocks the close; the credit is held on the supplier record and not applied, and money already received is posted to 14900 Pending: ask owner (TC14) with a Pending flag to the owner, level blocks the close (A4.1). Original account outside the TC12 range: Question open to the reviewer, level blocks the close, and the credit is not applied. Refund above the supplier credit open under item 3: the 20000 line is limited to the open credit; the excess follows item 2 where the supplier's notice names the purchase it relates to, and otherwise goes to 14900 Pending: ask owner (TC14) with a Pending flag to the owner, level blocks the close (A4.1). Under item 3, where neither the form nor the journal entry line can be linked to the supplier credit: the journal entry is still posted (A1.2.4 item 2 allows a journal entry line naming the supplier), so the bank or card account and the supplier's balance are right; the supplier credit and the journal entry line both stay open on the supplier, marked in their memos "refunded, link pending" with the other's reference, and a Question open to the reviewer, level blocks the close, is opened. The reviewer never posts or applies anything in QBO (0.3; D3.0.7). The Question closes only on one of two written records by the reviewer: (a) a written instruction to the AI preparer naming the supplier credit and the line to apply it against; the AI preparer posts the application (D4.2.5), dated under A1.4, keeps the instruction as evidence, and removes "refunded, link pending" from both memos; where the instructed application still cannot be made in QBO, the AI preparer records that in writing on the Question, posts nothing else, and the Question stays open; or (b) a written record that the pair is matched and is to stay open in QBO; the AI preparer adds the date of that record to both memos, and the pair is listed at each month end under C2.15 with no further Question. Credits unused after S24 days are listed at the close (C2.15).
- Equation effect: Credit (item 1): Liabilities −, Equity + (cost reduced); or Liabilities − and Assets − (stock, prepaid, supplier deposit or asset reduced), Equity 0. Refund with no supplier credit recorded (item 2): Assets + (bank) or Liabilities − (card), Equity + (cost reduced); or Assets 0 (bank up, stock, prepaid, supplier deposit or asset down) or Liabilities − with Assets − (card), Equity 0. Refund paying out a recorded supplier credit (item 3): bank: Assets + (cash), Liabilities + (the supplier's debit balance on 20000 cleared), Equity 0; card: Liabilities 0 (21100 down, 20000 up), Equity 0. Money posted to 14900 under the exceptions: bank: Assets 0 (bank up, 14900 credited), Liabilities 0, Equity 0; card: Assets − (14900 credited), Liabilities − (21100 down), Equity 0. Application of a supplier credit by bill payment of zero: Assets 0, Liabilities 0, Equity 0.
- Settings used: S24.
- Basis: ASC 705-20 (consideration from a vendor reduces the cost of the purchase) `[VERIFY]`.

### C2.14 Supplier rebate
- Trigger: A supplier or manufacturer pays or credits a rebate (volume, promotional, or for a specific equipment sale).
- Class (A2): TC12 Refund or credit.
- Posting: Rebate tied to a job: Cr the job cost account of the related purchase on that job's Project. Rebate tied to no job: Cr 51800 Supplier rebates not tied to a job (no job required). Debit side: 20000 Accounts payable (supplier credit), or the bank account (check deposited on a bank deposit form line, not through 14000).
- Evidence: The rebate statement or remittance.
- Exceptions and flags: Never revenue. Rebate whose basis is not stated: recorded to 51800 with a Question open to the owner, level information. A rebate the customer assigned to the client follows C1.19, not this rule.
- Equation effect: Assets + or Liabilities −, Equity + (cost reduced).
- Settings used: None.
- Basis: ASC 705-20 `[VERIFY]`.

### C2.15 Unused supplier credits
- Trigger: Each month end.
- Class (A2): None (no entry).
- Posting: None. Supplier credits open S24 days or more are listed at the close with supplier, amount and age.
- Evidence: The QBO open supplier credits list.
- Exceptions and flags: Question open to the owner, level information, for each credit on the list (apply, request a refund, or confirm still usable). A supplier credit marked "refunded, link pending" under C2.13 is listed separately with the refund it pairs with and is not put to the owner. While the C2.13 Question open to the reviewer is open, the pair is dealt with under that Question. Where the reviewer has recorded in writing that the pair is matched and is to stay open in QBO (C2.13, record (b)), the pair stays on the separate list at each month end with the date of that record, and no Question is opened for it.
- Equation effect: Assets 0, Liabilities 0, Equity 0 (no entry).
- Settings used: S24.
- Basis: Bookkeeping convention.

### C2.16 Overhead costs, prepaid items and security deposits
- Trigger: A bill, receipt or bank or card line for a cost of running the business not tied to a job, or a security deposit paid or returned.
- Class (A2): TC03 Overhead expense; TC12 Refund or credit for a security deposit returned (18100 is in the TC12 range, A3.2).
- Posting: Dr the 6xxxx account for the nature of the cost (60100 to 69400) / Cr 20000 Accounts payable, 21100 card or the bank account. A single cost covering future months at or above S17: Dr 13100 Prepaid insurance, 13200 Prepaid licenses and permits, 13300 Prepaid software and subscriptions or 13900 Other prepaid expenses (item named in the memo) instead, and the item is added to the prepaid register; Part D releases it month by month. Rent or utility deposit paid: Dr 18100 Security deposits paid. Deposit returned: Dr the bank account / Cr 18100. Deposit kept by the landlord or utility to settle charges: Dr the 6xxxx account for the charge / Cr 18100, from the landlord's or utility's statement.
- Evidence: The bill or receipt (A4.7); for a deposit, the lease or utility agreement and the statement or refund notice.
- Exceptions and flags: A charge that might be personal (A2.4): A2.3 step 5 and C3.3. Penalties and fines (69400): Question open to the accountant, level information. Business taxes billed to the business (69300) never include income, sales or payroll tax. No receipt: A4.8. Deposit returned for less than 18100 holds with no statement explaining the difference: Question open to the owner, level blocks the close.
- Equation effect: Liabilities + or Assets −, Equity − (expense); prepaid or deposit paid: Assets + with Liabilities + or Assets 0, Equity 0; deposit returned: Assets 0.
- Settings used: S11, S17.
- Basis: Bookkeeping convention under the accrual basis (prepaid expenses deferred and released over the period covered).
- Tax boundary: Deductibility of any cost (meals, penalties, mixed use) is the accountant's decision.

### C2.17 Labor charged to jobs
- Trigger: Each payroll run (C3.7), for field employees' pay.
- Class (A2): TC08 Payroll.
- Posting: Within the payroll run entry, field employees' gross wages are split by timesheet hours for the pay period, at the rate each hour was paid: Dr 53100 Direct labor wages (each job's Project); Dr 56200 Warranty callback labor (original job's Project) for callback hours; Dr 61100 Unassigned labor for hours with no job and for paid time off and holiday pay. Overtime premium per S30: stays on the job worked, or is spread across all jobs worked in the period by hours. Employer payroll taxes, and workers' compensation posted from the run (C3.7), per S29: "follow wages" splits them in the same proportion to 53200 Direct labor employer payroll taxes and 53300 Direct labor workers' compensation (same Projects) and the rest to 61400 Employer payroll taxes: overhead and 61500 Workers' compensation: overhead; "wages only" puts them all to 61400 and 61500.
- Evidence: Timesheets or field service app time records for the pay period, and the provider's payroll report.
- Exceptions and flags: Jobs plus unassigned labor must equal field gross wages on the payroll report to the cent; any difference stops the posting. Timesheets missing: field wages are posted to 53100 on the holding Project "Job not identified" with a Question open to the owner, level blocks the close; reallocated by journal entry when received. Never guess a job. Owner wages in a corporation always go to 61300 Owner wages and are never charged to jobs, even where the owner works in the field.
- Equation effect: Within C3.7. A later reallocation between Projects or accounts: Assets 0, Liabilities 0, Equity 0.
- Settings used: S13, S29, S30.
- Basis: Bookkeeping convention (direct labor and its burden charged to the job that caused it).

---

## C3 Owner and payroll

### C3.1 Owner puts money into the business
- Trigger: Money received from an owner in S02 or from an owner's personal account in S02.
- Class (A2): TC07 Owner (A2.3 step 5; money in to a corporation follows 0.5.8). TC14 Unknown for a line posted to 14900: where S01 is blank (A2.3 step 5, exception (i)), or where the payer is not in S02 and no other step of A2.3 classes the receipt (A2.3 step 15). A TC07 line is never posted to 14900 (A2.3 step 5; A3.2 TC07 range).
- Posting: By S01: sole proprietor: Dr the bank account / Cr 30300 Owner's contributions. Partnership: Cr 31300 Partner contributions [partner]. Corporation, under 0.5.8: Cr 11800 Due from owner up to that owner's debit balance where S03 names 11800; any rest Cr 25300 Due to owner [name] with a Question open to the accountant, level needed before a filing, on whether it is paid in capital (32200 Additional paid in capital), a loan (27400 Loans from owner [name]) or a balance to be repaid (25300). A documented loan from an owner: Cr 27400 Loans from owner [name] only on the accountant's written direction.
- Evidence: The bank line and the owner's written confirmation that the money is the owner's (A4.7).
- Exceptions and flags: S01 blank, or the payer not in S02: Dr the bank account / Cr 14900 Pending: ask owner with a Pending flag (TC14), level blocks the close (A4.1). Owner money in is never revenue (A2.5.4). An owner repaying a specific personal charge: C3.3.
- Equation effect: Assets +, Equity + (owner contribution); or Assets +, Liabilities + (25300 or 27400); or Assets 0 (11800 reduced). Pending: Assets 0 (cash up, 14900 credited), Liabilities 0, Equity 0.
- Settings used: S01, S02, S03.
- Basis: Bookkeeping convention; ASC 505 (equity) `[VERIFY]`.
- Tax boundary: Whether money from a corporation's owner is capital or a loan is the accountant's decision.

### C3.2 Owner takes money out
- Trigger: Money paid to an owner or an owner's personal account in S02, or an owner's personal income tax paid from the business.
- Class (A2): TC07 Owner (A2.3 step 5). A payment to a corporation owner in S02 who is also on the payroll, made outside the provider, is not classed at A2.3 step 4 and reaches step 5 like any other owner payment. TC14 Unknown for a line posted to 14900: where S01 is blank (A2.3 step 5, exception (i)), or where S01 is corporation, the amount would be posted to the S03 account and S03 is blank (A2.3 step 5, exception (ii)). A TC07 line is never posted to 14900 (A2.3 step 5; A3.2 TC07 range).
- Posting: By S01: sole proprietor: Dr 30200 Owner's draw / Cr the bank account. Partnership: Dr 31200 Partner draws [partner]. A partner's fixed payment for work: Dr 31200 with a Question open to the accountant, level needed before a filing, until the accountant directs. Corporation: wages only through the payroll report (C3.7, 61300 Owner wages); any other amount: Dr the S03 account (32300 Distributions to shareholders or 11800 Due from owner); S03 blank: Dr 14900 Pending: ask owner with a Pending flag (TC14, A2.3 step 5, exception (ii)) and a Question open to the accountant, level blocks the close, asking for S03 to be set.
- Evidence: The bank line, and the owner's written confirmation where A2.3 step 5 required a question.
- Exceptions and flags: S01 blank: Dr 14900 Pending: ask owner with a Pending flag (TC14, A2.3 step 5, exception (i)), level blocks the close (A4.1). Repayment of Due to owner is not a draw (C3.5). A corporation owner paid what the payment record itself calls wages outside the payroll provider (A2.3 step 4): Question open to the accountant, level blocks the close; posted to the S03 account meanwhile, or, where S03 is blank, to 14900 Pending: ask owner with a Pending flag (TC14, A2.3 step 5, exception (ii)).
- Equation effect: Assets −, Equity − (owner withdrawal); or Assets 0 (11800 or 14900 up, cash down).
- Settings used: S01, S02, S03.
- Basis: Bookkeeping convention; ASC 505 `[VERIFY]`.
- Tax boundary: A corporation owner's pay and other money taken out, and payments to partners for their work, are the accountant's decisions.

### C3.3 Personal bill on a business account
- Trigger: A charge on a business bank account or card that is for an owner personally.
- Class (A2): TC07 Owner (supplier on S11, or confirmed personal in writing); TC14 Unknown (might be personal under A2.4, supplier not on S11).
- Posting: Supplier on S11 or confirmed personal: Dr the owner withdrawal account under C3.2 by S01 (30200, 31200 [partner], or the S03 account) / Cr 21100 card or the bank account; no expense. Might be personal and not on S11: Dr 14900 Pending: ask owner / Cr 21100 or the bank account, with a Pending flag and a Question open to the owner. On the owner's written answer: personal, journal entry Dr the withdrawal account / Cr 14900; business, Dr the right account (Project if job cost) / Cr 14900; part of each, split.
- Evidence: The receipt or the card line, and the owner's written answer.
- Exceptions and flags: An owner who repays the business for a specific personal charge: Dr the bank account / Cr the same withdrawal account debited. S03 blank in a corporation: C3.2. The month end report shows total personal charges (Part D).
- Equation effect: Liabilities + (card) or Assets −, Equity − (owner withdrawal); pending: Assets + (14900) with Liabilities + (card) or Assets 0 (bank).
- Settings used: S01, S02, S03, S11.
- Basis: Bookkeeping convention (entity concept: personal costs are not business expenses).

### C3.4 Business bill paid personally by the owner
- Trigger: The owner pays a business cost from personal money and gives the receipt.
- Class (A2): The class of what was bought for the cost line (A2.1.4); TC07 Owner for the 25300 line; the 20000 line takes the class of the bill.
- Posting: Journal entry dated the payment date: Dr the account the cost belongs in (job cost on its Project, overhead, or asset) / Cr 25300 Due to owner [name]. Where the supplier is a subcontractor or any supplier tracked under C5.7, or the business has a bill from that supplier: enter the bill under C2.6 or C2.8, then journal entry Dr 20000 Accounts payable (supplier) / Cr 25300 Due to owner [name], so the supplier's payment record is complete.
- Evidence: The receipt, and the owner's written claim listing the items.
- Exceptions and flags: No receipt: No document; the cost is still recorded if the owner's claim states supplier, date, amount and purpose; otherwise Question open to the owner, level blocks the close, and nothing posted. Personal items in the claim are not recorded. Payment to a subcontractor made personally: Question open to the accountant, level needed before a filing (1099 tracking).
- Equation effect: Liabilities +, Equity − (expense) or Assets + (asset).
- Settings used: S02.
- Basis: Bookkeeping convention (the cost belongs to the business; the business owes the owner).

### C3.5 Due to owner repaid
- Trigger: The business pays an owner an amount it owes under 25300.
- Class (A2): TC07 Owner.
- Posting: Dr 25300 Due to owner [name] / Cr the bank account.
- Evidence: The bank line and the 25300 balance.
- Exceptions and flags: Never a second expense and never a draw. Payment above the 25300 balance: the excess follows C3.2 with a Question open to the owner, level blocks the close.
- Equation effect: Assets −, Liabilities −, Equity 0.
- Settings used: S02.
- Basis: Bookkeeping convention.

### C3.6 Due to owner not to be repaid
- Trigger: The owner states in writing that an amount in 25300 will not be repaid.
- Class (A2): TC07 Owner.
- Posting: Journal entry: Dr 25300 Due to owner [name] / Cr 30300 Owner's contributions (sole proprietor) or 31300 Partner contributions [partner] (partnership). Corporation: no entry until the accountant directs 32200 Additional paid in capital or 27400 Loans from owner; Question open to the accountant, level needed before a filing.
- Evidence: The owner's written statement; for a corporation, the accountant's written direction.
- Exceptions and flags: S01 blank: no entry; the amount stays in 25300.
- Equation effect: Liabilities −, Equity + (owner contribution); a corporation loan: Liabilities 0 (current to non current).
- Settings used: S01, S02.
- Basis: Bookkeeping convention; ASC 505 `[VERIFY]`.
- Tax boundary: Corporation treatment is the accountant's decision.

### C3.7 Payroll run from the provider
- Trigger: The provider's payroll report for a pay date (S13 provider).
- Class (A2): TC08 Payroll (TC07 Owner for any line C3.2 directs).
- Posting: One journal entry per pay date from the report, never from the bank lines, using the S13 mapping: Dr gross wages (field wages split by C2.17 to 53100, 56200 and 61100; 61200 Office and administrative wages; 61300 Owner wages, corporation only); Dr employer payroll taxes shown on the report, and workers' compensation the provider collects with the run (C2.17, S29: 53200, 53300, 61400, 61500); Dr 61600 Employee benefits (employer share); Dr 61700 Payroll service fees; Dr 25400 Employee reimbursements due for reimbursements paid in the run / Cr 23100 Payroll liabilities: employee withholdings; Cr 23200 Payroll liabilities: employer payroll taxes; Cr 23300 Payroll liabilities: benefits and other deductions; Cr 11500 Employee advances for advances recovered; Cr 23900 Payroll clearing for net pay, the provider's fee and any workers' compensation premium the provider collects with the run, all to be debited from the bank (C3.8).
- Evidence: The provider's payroll report (A4.7).
- Exceptions and flags: The AI never calculates payroll tax and never changes the report. A report line not in the S13 mapping: Question open to the reviewer, level blocks the close; the run is not posted. Workers' compensation the report shows but the provider does not collect (premium billed by the insurer): not posted from the run; the S13 mapping states which of the two applies to each report line. The insurer's bill is entered under C2.8 or C2.16 (13100 Prepaid insurance where it covers future months, released by Part D to 61500), and a premium billed after the period is accrued by Part D (D3.1) to 23600 Workers' compensation payable from the insurer's document only. S13 blank: no payroll posted, Question open to the owner, level blocks the close. A sole proprietor or partner shown on the payroll report: posted to 30200 or 31200 [partner] with a Question open to the accountant, level blocks the close. Entries a payroll app posts itself are tested like any other (A2.1.1) and corrected to this mapping. Wages earned and unpaid at month end: Part D (23400, 23500).
- Equation effect: Liabilities + (payroll liabilities and clearing), Equity − (wages, taxes, workers' compensation, benefits, fees); Assets − (advances recovered) and Liabilities − (reimbursements) where present.
- Settings used: S01, S13, S29, S30.
- Basis: ASC 710 (compensation expense recorded as earned) `[VERIFY]`; bookkeeping convention for the clearing account.
- Tax boundary: Payroll tax amounts, worker classification and owner pay are the accountant's and provider's matters.

### C3.8 Payroll bank lines and payroll liability payments
- Trigger: A bank debit by the S13 provider (net pay, tax impound, fee, workers' compensation premium collected with the run), or a payment of a payroll liability to a tax agency, benefit provider or garnishment payee.
- Class (A2): TC08 Payroll; TC03 Overhead expense for a penalty line; TC06 Financing for an interest line.
- Posting: Net pay, fee and workers' compensation premium debits: Dr 23900 Payroll clearing / Cr the bank account (10100 or 10200). Tax impound or tax payment: Dr 23100 and 23200 for the amounts the provider's report or the agency notice shows / Cr the bank account. Benefit and deduction remittances: Dr 23300 (and 61600 for any employer share not in the run) / Cr the bank account. Penalty from a tax agency: Dr 69400 Penalties and fines; interest from a tax agency: Dr 71200 Late fees and finance charges.
- Evidence: The bank line and the provider's report or remittance; the agency notice for any penalty or interest.
- Exceptions and flags: The bank lines for each run must add up to the report; 23900 is zero once a run is matched. A difference: Question open to the reviewer, level blocks the close. Penalty or interest: Question open to the accountant, level information. A refund or credit from a payroll tax agency: C4.13.
- Equation effect: Assets −, Liabilities −, Equity 0 (Equity − for any penalty, interest or employer share).
- Settings used: S13.
- Basis: Bookkeeping convention.
- Tax boundary: Payroll tax amounts are the provider's and accountant's; the AI records only what the report and notices show.

### C3.9 Employee reimbursement
- Trigger: An employee claims back a business cost paid from personal money.
- Class (A2): The class of what was bought for the cost line; TC08 Payroll for the 25400 line.
- Posting: Claim: journal entry Dr the cost account (Project if job cost) / Cr 25400 Employee reimbursements due [employee]. Payment: through the payroll run (C3.7, Dr 25400) or by check or transfer: Dr 25400 / Cr the bank account.
- Evidence: The employee's claim with receipts, approved in writing by the owner.
- Exceptions and flags: Items that might be personal or are not approved are not recorded; Question open to the owner, level information. Mileage claims: C5.3. A payment to an employee outside payroll with no claim: TC14 Unknown (A2.3 step 4).
- Equation effect: Claim: Liabilities +, Equity − (expense). Payment: Assets −, Liabilities −.
- Settings used: S13.
- Basis: Bookkeeping convention.
- Tax boundary: Whether a reimbursement is taxable pay is the accountant's and provider's matter.

### C3.10 Employee advance
- Trigger: The business pays an employee money in advance of wages, approved in writing by the owner.
- Class (A2): TC08 Payroll.
- Posting: Dr 11500 Employee advances [employee] / Cr the bank account. Recovered through payroll deductions in C3.7 (Cr 11500), or repaid by the employee directly: Dr the bank account / Cr 11500.
- Evidence: The owner's written approval and the bank line.
- Exceptions and flags: Advance without written approval: Question open to the owner, level blocks the close. Advance unrecovered S40 pay periods after its date, or for an employee who has left: Question open to the owner and the accountant, level needed before a filing.
- Equation effect: Assets 0 (advance up, cash down); recovery: Assets − (advance down) within the payroll run, or Assets 0 when repaid directly.
- Settings used: S13, S40.
- Basis: Bookkeeping convention.
- Tax boundary: Whether an unrecovered advance is pay is the accountant's decision.

---

## C4 Cash and bank

### C4.1 Check or cash received before banking
- Trigger: A customer check or cash is received.
- Class (A2): TC01 Revenue.
- Posting: That day: receive payment against its invoice (C1.2), or sales receipt (C1.1, C1.3, C1.9), into 14000 Undeposited Funds: Dr 14000 / Cr 11000 Accounts receivable, 22100, 22300 or the revenue account.
- Evidence: The check image or cash receipt.
- Exceptions and flags: Items in 14000 older than S23 working days: Question open to the owner, level blocks the close.
- Equation effect: Assets 0 (payment) or Assets + (sales receipt) with Liabilities + or Equity + (revenue).
- Settings used: S23.
- Basis: Bookkeeping convention.

### C4.2 Bank deposit of undeposited items
- Trigger: A deposit line on the bank feed.
- Class (A2): TC01 Revenue (the class of the items deposited).
- Posting: QBO bank deposit selecting the items in 14000 that make up the deposit: Dr the bank account / Cr 14000 Undeposited Funds. The selected items must equal the bank line to the cent. Other items on the same deposit slip (for example a supplier refund check) are added as lines to their own account under their own rule.
- Evidence: The deposit slip or bank deposit detail (A4.7).
- Exceptions and flags: Never recorded as new income. No combination of items equals the deposit: nothing posted; Question open to the reviewer, level blocks the close. Items on the slip not in 14000: identify under C1.2 first; unidentified: 14900 Pending: ask owner.
- Equation effect: Assets 0.
- Settings used: S22.
- Basis: Bookkeeping convention.

### C4.3 Cash partly spent before banking
- Trigger: Cash received and recorded in 14000 is banked short, because part was spent or kept.
- Class (A2): TC01 Revenue for the deposit; the class of the use for the cleared part.
- Posting: The receipt stays recorded in full (C4.1). The banked part is deposited under C4.2; the part not banked stays in 14000 with a Question open to the owner, level blocks the close. On the owner's written answer, the part not banked is cleared by a QBO bank deposit selecting the item with a cash back line `[VERIFY QBO cash back with a zero or reduced deposit]`: to the business cost account (with receipt), the owner withdrawal account (C3.2), or 10400 Petty cash.
- Evidence: The cash receipt, the deposit slip, receipts for any spending and the owner's written answer.
- Exceptions and flags: No answer: the amount stays in 14000 and ages under A4.5.
- Equation effect: Deposit: Assets 0. Clearance: Assets − and Equity − (expense or owner withdrawal), or Assets 0 (petty cash).
- Settings used: S21, S23.
- Basis: Bookkeeping convention (gross recording; cash control).

### C4.4 Card payment through a processor
- Trigger: A customer pays by card or payment app through a processor in S14.
- Class (A2): TC01 Revenue.
- Posting: Receive payment for the full amount, against its invoice, into 14100 Processor clearing [processor]: Dr 14100 / Cr 11000 Accounts receivable (or a sales receipt crediting 22100, 22300 or the revenue account).
- Evidence: The processor report line (A4.7).
- Exceptions and flags: Never recorded net of fees (A2.5.3). A processor not in S14: Question open to the owner, level blocks the close; the payment is held in the document queue. Payments synced by a connected app are tested like any other (A2.1.1).
- Equation effect: Assets 0 (clearing up, receivable down), or Assets + with Liabilities + or Equity + (sales receipt).
- Settings used: S14.
- Basis: Bookkeeping convention; ASC 606 (revenue at the gross amount the customer pays).

### C4.5 Processor payout and deductions
- Trigger: A processor payout reaches the bank, or the processor's report for the period is received.
- Class (A2): TC01 Revenue for the payout and reserve lines; TC03 Overhead expense for fees; TC06 Financing for financing fees and loan repayments.
- Posting: Payout: Dr the bank account / Cr 14100 Processor clearing [processor], at the amount the bank received. From the processor's report only: fees Dr 60300 Card processing fees; financing fee Dr 71300 Processor financing fees; loan repayment Dr the processor loan account in S10 (27300); reserve withheld Dr 14200 Processor reserves held [processor]; each against Cr 14100. Reserve released: Dr 14100 / Cr 14200.
- Evidence: The processor's report (A4.7).
- Exceptions and flags: A deduction is never assumed: until the report names it, the difference stays in 14100. Each month end, 14100 must equal payments not yet paid out; any other balance is listed with its age, and an amount the report does not explain is a Question open to the owner, level blocks the close. Fees above the normal fee in S14 are recorded as the report states, with a Question open to the owner, level information. S14 blank: no fee assumed. Chargebacks: C4.6.
- Equation effect: Payout: Assets 0. Fees: Assets −, Equity − (expense). Loan repayment: Assets −, Liabilities −. Reserve: Assets 0.
- Settings used: S10, S14.
- Basis: Bookkeeping convention; A2.5.3 (gross recording).

### C4.6 Customer card chargeback
- Trigger: The processor's report shows a customer dispute that reverses a card payment.
- Class (A2): TC01 Revenue (receivable reopened); TC03 Overhead expense (chargeback fee).
- Posting: Invoice to the customer using the item "Chargeback [processor]" (B1.4, mapped to that processor's 14100): Dr 11000 Accounts receivable (customer, original Project) / Cr 14100 Processor clearing [processor]. Chargeback fee: Dr 60300 Card processing fees / Cr 14100. Dispute won: receive payment into 14100 against the reopened invoice.
- Evidence: The processor's dispute notice and report.
- Exceptions and flags: Revenue does not change. Question open to the owner, level information, on whether to contest. Dispute lost and the owner stops collection: C1.20. No "Chargeback" item exists for that processor: C0.4.
- Equation effect: Reopen: Assets 0. Fee: Assets −, Equity − (expense).
- Settings used: S14.
- Basis: Bookkeeping convention.

### C4.7 Loan or line of credit proceeds
- Trigger: Money received from, or paid to a seller by, a lender or line of credit in S10 (including processor loans, insurance premium financing and government backed loans).
- Class (A2): TC06 Financing (TC04 for an asset line; TC03 for a prepaid premium line).
- Posting: Dr the bank account, or Dr the asset account (C2.4) where the lender pays the seller, or Dr 13100 Prepaid insurance for financed premiums / Cr 27100 Vehicle loan, 27200 Equipment loan, 27300 Other notes payable or 26100 Line of credit, for the full principal. A lender fee deducted from the proceeds: Dr 71200 Late fees and finance charges, as incurred, with the accountant free to reclassify.
- Evidence: The loan agreement and the lender's statement or funding notice.
- Exceptions and flags: Lender not in S10: Dr the bank account / Cr 14900 Pending: ask owner, with a Question open to the owner, level blocks the close, until S10 is updated. Loan proceeds are never revenue (A2.5.4). An owner loan: C3.1. Loan forgiveness or a government grant: Question open to the accountant, level blocks the close; the loan stays in full until the accountant directs. A financed premium is added to the prepaid register (C2.16).
- Equation effect: Assets +, Liabilities +, Equity 0 (Equity − for any fee).
- Settings used: S10.
- Basis: ASC 470 (debt at principal); the lender's fee is expensed as incurred for these management books `[VERIFY]` ASC 835-30, which presents debt issuance costs as a reduction of the debt; the accountant may reclassify at year end.

### C4.8 Loan or line of credit payment
- Trigger: A payment to a lender or line of credit in S10.
- Class (A2): TC06 Financing.
- Posting: Split from the lender's statement or the accountant's schedule: Dr the loan or line account (principal), Dr 71100 Interest expense (interest), Dr 71200 Late fees and finance charges (each late fee on its own line) / Cr the bank account.
- Evidence: The lender's statement or the accountant's schedule (A4.7).
- Exceptions and flags: Never one expense. No statement or schedule: the whole payment is posted to the loan account with a Question open to the owner, level blocks the close, for the statement; the interest is reclassified when it arrives. At each close the balance agrees with the lender's statement (Part D). A payoff from asset sale proceeds: same split.
- Equation effect: Assets −, Liabilities − (principal), Equity − (interest and fees).
- Settings used: S10.
- Basis: ASC 470 (debt); ASC 835 (interest) `[VERIFY]`.

### C4.9 Lease payment
- Trigger: A payment to a lessor in S10 for a vehicle, equipment or premises lease.
- Class (A2): TC03 Overhead expense (before the accountant's schedule); TC06 Financing and TC03 by line (after).
- Posting: Before the accountant's ASC 842 schedule exists: Dr 62500 Vehicle lease payments or 63100 Rent / Cr the bank account. After: each payment to the accounts and amounts the schedule names for it, from 26300 Lease liabilities: current portion, 27500 Lease liabilities: non current portion, 71100 Interest expense, 62500 and 63100. Short term rental of job equipment: C2.1 (54100).
- Evidence: The lease agreement and the lessor's invoice or statement; after the schedule, the schedule.
- Exceptions and flags: A new lease: Question open to the accountant, level needed before a filing, for the schedule (B2.1 note on 17100). The AI never builds a lease schedule.
- Equation effect: Before: Assets −, Equity − (expense). After: Assets −, Liabilities − (and Equity − for any interest or cost line).
- Settings used: S10.
- Basis: ASC 842 (leases; the right of use asset and lease liability entries are posted by Part D from the accountant's schedule).

### C4.10 Transfer between own accounts
- Trigger: Money moves between two accounts both in S10, including paying the business card, funding payroll checking or petty cash, and drawing on or repaying principal of a line of credit.
- Class (A2): TC09 Transfer between own accounts.
- Posting: QBO transfer or credit card payment: Dr the receiving account (10100 to 10400, 21100, 26100) / Cr the sending account. One entry, matched to both feed lines.
- Evidence: The bank or card statement lines (A4.7).
- Exceptions and flags: Either account not in S10: 14900 Pending: ask owner. One side not yet on the other feed at month end: recorded on the sending date; listed as in transit at reconciliation (Part D). Interest on a line of credit: C4.8.
- Equation effect: Assets 0 (bank to bank); Assets −, Liabilities − (card payment or line repaid); Assets +, Liabilities + (line drawn).
- Settings used: S10.
- Basis: Bookkeeping convention.

### C4.11 Bank and card feed matching
- Trigger: Every bank or card feed line, and every entry a connected app creates.
- Class (A2): The class of the entry matched (A2.3 step 1).
- Posting: No new entry where a match is found: the feed line is matched to the existing entry (receive payment, bill payment, deposit, transfer, check). Match on check, invoice or bill number; failing that, same amount and same party within S22 days; an uncleared check stays open for matching with no window.
- Evidence: The feed line and the existing entry's evidence.
- Exceptions and flags: Two or more possible matches: nothing posted; Question open to the reviewer, level blocks the close; the reviewer asks the owner only if the documents cannot decide (A2.3 step 1). A feed line is never added as new where an open entry could match it.
- Equation effect: Assets 0, Liabilities 0, Equity 0 (no new entry).
- Settings used: S22.
- Basis: Bookkeeping convention (one event, recorded once).

### C4.12 Duplicate found after posting
- Trigger: Two entries in the books record the same event.
- Class (A2): The class of the duplicated entry.
- Posting: The entry kept is the one with evidence and a matched feed line. Open month and not reconciled: the other is voided in QBO with a memo naming the entry kept. Reconciled, or in a locked month: a reversing entry in the open month (A1.4.3), on the reviewer's written instruction.
- Evidence: Both entries and the evidence for the one kept.
- Exceptions and flags: Question open to the reviewer, level blocks the close, until the reversal is posted. A duplicate created by a connected app is reported to Ledger Desk with the app named. A duplicate in a fiscal year the accountant has finalized: A1.4.4.
- Equation effect: The exact reverse of the duplicate entry's effect.
- Settings used: None.
- Basis: Bookkeeping convention; ASC 250 for corrections in issued statements (A1.4.4).

### C4.13 Insurance payouts, tax refunds and other recoveries
- Trigger: Money received from an insurer, a tax authority, or another payer that is not a customer contract.
- Class (A2): TC13 Other income and recoveries (insurer, other recovery); TC11 Tax paid (tax authority refund).
- Posting: Receipt: QBO bank deposit with a line to 25500 (or the bank feed line added to it): Dr the bank account / Cr 25500 Holding: insurance payouts and tax refunds, accountant to classify. Clearing, on the accountant's written direction, as an accountant directed line under A3.2.2 item 1: Dr 25500 / Cr the Part B account the direction names (for example 70300 Insurance recoveries, 24100, 24900, a fixed asset or a cost account). Form for the clearing: where the direction names 24100 Sales tax payable [agency], a sales tax adjustment for that agency in the QBO sales tax center that increases the agency's liability, with 25500 as the adjustment account (Dr 25500 / Cr 24100) `[VERIFY]` the adjustment names and the account types it accepts in the client's edition; a journal entry is used for 24100 only where the client's edition permits a journal line to the agency's liability account; where neither can be done, a Question open to the reviewer, level blocks the close, and nothing is posted. Every other clearing: journal entry.
- Evidence: The insurer's or authority's notice and the bank line; for the clearing entry, the accountant's written direction attached to it (A4.7).
- Exceptions and flags: Question open to the accountant, level needed before a filing. Never revenue at receipt (A2.5.4). The AI never chooses the clearing account; a direction naming an account not in Part B or the extension log follows C0.7. Interest earned: C4.14.
- Equation effect: Assets +, Liabilities +, Equity 0; on direction, Liabilities − with Equity + or Assets −, or Liabilities 0 (25500 down, 24100 up).
- Settings used: None.
- Basis: Bookkeeping convention; ASC 450 (gain contingencies) and ASC 610 for involuntary conversions `[VERIFY]`.
- Tax boundary: Classification is the accountant's decision.

### C4.14 Interest earned, bank charges, card fees and card rewards
- Trigger: A bank or card statement line for interest earned, a bank or card fee, interest charged on a card or overdraft, or a card reward or cash back credit.
- Class (A2): TC13 Other income and recoveries (interest earned); TC03 Overhead expense (fees); TC06 Financing (interest and late fees charged); TC12 Refund or credit (card rewards and cash back, A2.3 step 8).
- Posting: Interest earned: Dr the bank account / Cr 70100 Interest income. Bank charges and card annual fees: Dr 60200 Bank charges / Cr the bank or card account. Interest charged on a card or overdraft: Dr 71100 Interest expense; card late fee: Dr 71200 Late fees and finance charges / Cr the card or bank account. Card reward or cash back credit on a business card or account in S10: Dr 21100 card or the bank account / Cr 60200 Bank charges.
- Evidence: The bank or card statement line only (A4.7).
- Exceptions and flags: A reward redeemed as goods or a gift card rather than a credit to the account: Question open to the owner, level information, and no entry until the owner states its use. A credit on a card that reverses a specific purchase is a supplier refund (C2.13), not a reward.
- Equation effect: Interest earned: Assets +, Equity + (other income). Fees and interest: Assets − or Liabilities +, Equity − (expense). Rewards: Assets + or Liabilities −, Equity + (bank charges reduced).
- Settings used: S10.
- Basis: Bookkeeping convention.

### C4.15 Opening balances at take on
- Trigger: Take on of a new client at the books start date S05.
- Class (A2): TC15 Opening balances.
- Posting: Dated the day before S05, each balance against 39000 Opening Balance Equity: bank, card and loan accounts at the statement balance, with each uncleared check and deposit entered individually; open customer invoices entered one by one with the item "Opening balance" (B1.4, mapped to 39000) and open supplier bills entered one by one with their line to 39000, so that no revenue or cost is created; customer deposits (22100) and retainage (11100, 20100) by customer and Project; maintenance plan balances (22300) by plan; all other balances (fixed assets, accumulated depreciation, payroll liabilities, sales tax payable, prepaid items, equity accounts) from the accountant's closing trial balance, including opening retained earnings to 33000 Retained Earnings under exception (1) of its B2.3 note. Each difference between a document and the trial balance: Dr or Cr 39100 Opening differences: accountant to classify. 39000 must be zero after take on.
- Evidence: Statements, customer and supplier lists that add up to the trial balance totals, deposits and retainage by job, and the accountant's closing trial balance (A4.7).
- Exceptions and flags: Each difference in 39100: Question open to the accountant, level blocks the close; cleared only by Part D on the accountant's written direction under A3.2.2 item 2 (including to 33000 under exception (2) of its B2.3 note), and 39100 must be zero before the first fiscal year end close. The reviewer confirms the opening balances in writing before the first close. Jobs open at S05: a schedule of contract price, billings and costs to date is kept as evidence for the Part D measurement; no 4xxxx or 5xxxx entry. S05 blank: no entry.
- Equation effect: Assets, Liabilities and Equity each + or − so that Assets equal Liabilities plus Equity at the take on date; 39000 nets to zero.
- Settings used: S01, S05, S10.
- Basis: Bookkeeping convention (books continue from the accountant's last finished year).

---

## C5 Mixed use and tax boundary items

Recording mechanics only. Every tax decision routes to the accountant under 0.4.2.

**C5.0 Sales tax forms.** QBO automated sales tax may restrict posting to the agency liability accounts (24100 and its B4 sub accounts) outside its sales tax center `[VERIFY]` in the client's edition. Part C therefore records every entry that changes 24100, other than a tax line on a customer form, through the sales tax center form each rule names (record payment or sales tax adjustment, both listed in A1.2.3; evidence per A4.7). A journal entry is the fallback only where the client's edition permits a journal line to the agency's liability account. Where neither can be done, a Question open to the reviewer, level blocks the close, is opened and nothing is posted to 24100. Ledger Desk never files a return; where QBO asks for a period's return to be marked as filed before a payment can be recorded `[VERIFY]`, the AI marks it only on the written confirmation of the accountant or owner that the return was filed, and only with the filed figures.

### C5.1 Vehicle costs
- Trigger: A cost of a business vehicle (fuel, repairs, insurance, registration, tolls, parking, lease) or of a vehicle used for both business and personal purposes.
- Class (A2): TC03 Overhead expense (business share); TC07 Owner (personal share, where split).
- Posting: Dr 62100 Vehicle fuel, 62200 Vehicle repairs and maintenance, 62300 Vehicle insurance, 62400 Vehicle registration, tolls and parking, or 62500 Vehicle lease payments / Cr the card, bank or 20000. Where S34 is "split each bill": the business share by S33 to these accounts and the personal share to the owner withdrawal account (C3.2). Where S34 is "record in full": the whole cost to these accounts. Vehicle purchase: C2.4.
- Evidence: The receipt or bill; the S33 share from the owner's written statement and, for a vehicle, the mileage log.
- Exceptions and flags: S33 or S34 blank: recorded in full with a Question open to the owner (S33) or the accountant (S34), level needed before a filing. S33 more than one year old: Question open to the owner, level needed before a filing. Personal use of a business vehicle by an employee: Question open to the accountant, level needed before a filing.
- Equation effect: Assets − or Liabilities +, Equity − (expense and, where split, owner withdrawal).
- Settings used: S01, S03, S33, S34.
- Basis: Bookkeeping convention (entity concept).
- Tax boundary: The vehicle method and business use percentage for tax are the accountant's decisions; the books record actual costs.

### C5.2 Phone and internet
- Trigger: A phone or internet bill for a line used for both business and personal purposes.
- Class (A2): TC03 Overhead expense; TC07 Owner (personal share, where split).
- Posting: Dr 63400 Telephone and internet (business share, or in full) / Cr the card, bank or 20000; personal share, where S34 is "split each bill", to the owner withdrawal account (C3.2).
- Evidence: The bill and the owner's written S33 share.
- Exceptions and flags: As C5.1.
- Equation effect: As C5.1.
- Settings used: S01, S03, S33, S34.
- Basis: Bookkeeping convention.
- Tax boundary: As C5.1.

### C5.3 Mileage on a personal vehicle
- Trigger: An owner or employee claims for business use of a personal vehicle.
- Class (A2): TC03 Overhead expense; TC07 Owner (25300) or TC08 Payroll (25400) for the amount due.
- Posting: Only for an amount stated by a written reimbursement policy the owner has given and the accountant has accepted: Dr 66100 Travel (or the sub account "66100 Travel mileage reimbursement" where the reviewer has approved it under B4) / Cr 25300 Due to owner [name] or 25400 Employee reimbursements due [employee].
- Evidence: The mileage log and the written policy.
- Exceptions and flags: The AI never calculates a mileage amount from a rate. No written policy: Question open to the accountant, level needed before a filing, and nothing posted.
- Equation effect: Liabilities +, Equity − (expense).
- Settings used: None.
- Basis: Bookkeeping convention.
- Tax boundary: Mileage rates and the vehicle method are the accountant's decisions.

### C5.4 Sales tax on customer invoices
- Trigger: A customer invoice or sales receipt with a tax line, or a contract with no S32 instruction.
- Class (A2): TC10 Tax collected.
- Posting: Cr 24100 Sales tax payable [agency] for each tax line exactly as shown on the invoice (QBO automated sales tax agencies numbered under B4). Never revenue.
- Evidence: The invoice.
- Exceptions and flags: The AI never sets a customer or item taxable or exempt and never adds, removes or changes a tax line. A contract type or jurisdiction with no S32 instruction: recorded as issued with a Question open to the accountant, level needed before a filing. A customer claiming exemption: the exemption certificate is evidence; missing: Question open to the owner, level needed before a filing. Tax on a refund or allowance credit memo: C1.13 (the line copies the original invoice line's taxable mark under B1.4.4).
- Equation effect: Assets + (with the invoice), Liabilities +, Equity 0 for the tax line.
- Settings used: S32.
- Basis: Bookkeeping convention (tax collected for an authority is a liability, never revenue).
- Tax boundary: All sales tax treatment is the accountant's (S32).

### C5.5 Sales tax charged by suppliers and use tax
- Trigger: A supplier bill or receipt showing tax, or a purchase on which no tax was charged.
- Class (A2): The class of the purchase line; TC11 Tax paid for a use tax line.
- Posting: Supplier tax: included in the cost of the line it relates to (C2.1, C2.2, C2.4, C2.16), unless S32 directs otherwise. Use tax: only an amount the accountant supplies in writing (0.4.4), recorded as a sales tax adjustment in the QBO sales tax center for the agency the accountant names, increasing that agency's liability, with the cost account the accountant names as the adjustment account: Dr that cost account / Cr 24100 Sales tax payable [agency] `[VERIFY]` the adjustment names and the account types it accepts in the client's edition. Where the named account requires a Project (A1.3 PT5) and the adjustment cannot carry one `[VERIFY]`, or where the edition has no such adjustment, the fallback in C5.0 applies (journal entry naming the Project where the edition permits; otherwise a Question open to the reviewer, level blocks the close, and nothing posted).
- Evidence: The bill or receipt; the accountant's written figure for use tax.
- Exceptions and flags: The AI never calculates use tax. Purchases with no tax charged are not flagged one by one; the accountant's S32 instruction governs any listing.
- Equation effect: Supplier tax: as the purchase. Use tax: Liabilities +, Equity − (cost).
- Settings used: S32.
- Basis: Bookkeeping convention (tax that is not recoverable is part of cost).
- Tax boundary: Resale exemptions, use tax and contractor tax status are the accountant's decisions.

### C5.6 Sales tax payment, return differences and refunds
- Trigger: A payment to a sales tax agency, or a refund or notice from one.
- Class (A2): TC11 Tax paid (including the 24100 line of a penalty or interest adjustment, and both lines of an entry clearing a 24100 difference: the 24100 line, and the accountant directed line opposite it, which the A3.2 TC11 range admits under A3.2.2 item 3); TC03 Overhead expense for a penalty line; TC06 Financing for an interest line.
- Posting: Payment: QBO sales tax center record payment for the agency and the return period, for the amount on the return filed (by the accountant or owner): Dr 24100 Sales tax payable [agency] / Cr the bank account `[VERIFY]` the form name in the client's edition. Penalty or interest charged with the return: a sales tax adjustment in the sales tax center for that agency and period that increases the liability, with 69400 Penalties and fines (penalty) or 71200 Late fees and finance charges (interest) as the adjustment account: Dr 69400 or 71200 / Cr 24100, paid within the same record payment. Penalty or interest the agency bills separately from a return: check or expense Dr 69400 or 71200 / Cr the bank account, with no 24100 line. Timely filing allowance kept, and any other difference between the return filed and the 24100 balance for the period: no entry; the difference stays in 24100 until the accountant's written direction, then a sales tax adjustment for that agency and period with the account the direction names as the adjustment account, as an accountant directed line under A3.2.2 item 3: Dr 24100 / Cr the directed account (allowance kept, or 24100 above the return), or Dr the directed account / Cr 24100 (24100 below the return). The 24100 line may not exceed the difference recorded in the Question open to the accountant for that agency and period. A direction that names no account, or names one for a different agency, period or amount, is not applied and the Question stays open at its level (A3.2.2); a direction naming an account not in Part B or the extension log follows C0.7 (B4.1.1). Refund: C4.13 (25500). Where the client's edition has no sales tax center form for the event: C5.0.
- Evidence: The return filed and the bank line, or the agency's notice; for a difference cleared, the accountant's written direction attached to the adjustment (A3.2.2; A4.7).
- Exceptions and flags: Ledger Desk never files a return (C5.0). Payment differs from the 24100 balance for the period: the difference stays in 24100 with a Question open to the accountant, level needed before a filing, recording the agency, period and amount; never moved to an expense or revenue account without the accountant's written direction. A timely filing allowance kept: same. The AI never chooses the directed account. Penalty or interest: Question open to the accountant, level information. Agency not identifiable: TC14 (A2.3 step 7).
- Equation effect: Payment: Assets −, Liabilities −, Equity 0. Penalty or interest: Liabilities + (adjustment) then Assets −, Liabilities − (payment), Equity −; or Assets −, Equity − (billed separately). Difference cleared: Liabilities + or −, Equity − or + (or, where the direction names a balance sheet account, Assets or Liabilities by the same amount, Equity 0).
- Settings used: S32.
- Basis: Bookkeeping convention.
- Tax boundary: The return and any difference are the accountant's; the AI records the cleared difference only to the account the accountant's written direction names.

### C5.7 1099 tracking and Form W-9 collection
- Trigger: Each supplier who performs services for the business (each subcontractor and every other service supplier) and each landlord, whatever the tax classification on its Form W-9; and every calendar year end.
- Class (A2): None (recording mechanics; no entry).
- Posting: None. The supplier record is marked in QBO for 1099 tracking `[VERIFY QBO label]`, with the Form W-9 attached and the tax classification recorded on the record exactly as the Form W-9 states it. The AI never decides from the classification, or from anything else, whether a form is due, and never leaves a supplier off the list because of its classification. Each payment is recorded by its method so that a calendar year total per supplier can be split into direct payments (check, bank transfer, cash) and card or payment app payments. Amounts paid personally by the owner (C3.4) are included and noted. The list of totals for every tracked supplier, showing each supplier's Form W-9 classification, goes to the accountant in December and again in January. S20 is applied to the subcontractor part of the list only as the accountant has set it (blank: every subcontractor listed with totals); every other tracked supplier is listed in full.
- Evidence: Form W-9, payment records, and the year end list.
- Exceptions and flags: Form W-9 missing: Question open to the owner, level needed before a filing. Form 1099-K and other information forms the business receives are passed to the accountant unchanged; no entry.
- Equation effect: Assets 0, Liabilities 0, Equity 0 (no entry).
- Settings used: S20.
- Basis: Bookkeeping convention.
- Tax boundary: Who receives a 1099, any exemption that turns on a supplier's classification, and every filing are the accountant's decisions; marking a record for tracking is not a decision that a form is due.

### C5.8 Income tax of the business and other tax payments
- Trigger: A corporation's income tax figure supplied by the accountant, an income tax payment by the business, or a tax payment the AI cannot place.
- Class (A2): TC11 Tax paid (TC07 Owner where the tax is an owner's personal tax).
- Posting: Corporation (S01) only, from the accountant's written figure: Dr 79100 Income tax expense / Cr 24900 Income taxes payable. Payment by a corporation: Dr 24900 / Cr the bank account. An owner's personal income tax paid from the business (any entity type): C3.2. Property and other business level taxes: 69300 Business taxes and licenses (C2.16).
- Evidence: The accountant's written figure, or the payment confirmation naming the taxpayer and tax.
- Exceptions and flags: Payment to a tax authority whose taxpayer or tax cannot be identified from the document: TC14 Unknown, 14900 Pending: ask owner, with a Question open to the accountant (A2.3 step 7). The AI never calculates income tax.
- Equation effect: Figure: Liabilities +, Equity − (income tax expense). Payment: Assets −, Liabilities −.
- Settings used: S01.
- Basis: Bookkeeping convention (0.4.4); ASC 740 for the accountant's figure `[VERIFY]`.
- Tax boundary: All income tax matters are the accountant's.

---

## Source coverage (for the reviewer's coverage map)

| Source rule | Substance | Where in Part C (or other part) |
|---|---|---|
| 0a Flags | Flag types, levels, carry | A4; used throughout Part C |
| 0b Setup sheet | Per client answers | Part 0 client settings register (source: setup sheet), S01 to S42; settings cited per rule |
| 1 Customer deposits | Liability, applied on invoice, refund, forfeiture, listing | C1.3, C1.4, C1.5, C1.6; listing in Part D |
| 2 Retainage | Full stage income, retainage receivable and payable | C1.7, C1.8, C2.6, C2.7 |
| 3 Equipment and materials | Job cost, stock method, fixed asset or small tools expense, cost includes tax delivery and setup, no depreciation | C2.1, C2.2, C2.3, C2.4, C2.5 |
| 4 Subcontractors | Job cost by subcontractor, Form W-9 and insurance, calendar totals split by method, list in December and January | C2.6, C2.7, C5.7 |
| 5 Personal bill on the business card | Draw or owner account; personal list; ask otherwise | C3.3 |
| 6 Owner takes money out | By entity type; partner payment; corporation wages and other; personal income tax | C3.2, C5.8 |
| 7 Sales tax | Standing instruction; supplier tax in cost; invoice tax payable | C5.0, C5.4, C5.5, C5.6 |
| 8 Mixed use | Owner share in writing; split or full; question until known | C5.1, C5.2 |
| 9 Warranty callback | Original job; supplier credit expected; report by job | C1.16, C1.17, C1.18 (11400 Supplier credits expected: warranty) |
| 10 Closing a month | Close conditions | Part D |
| 11 Questions for the accountant | Tax routing | 0.4; tax boundary lines throughout Part C |
| 12 Evidence | Documents and no document path | A4.7, A4.8; evidence line in each rule |
| 13 Refunds to customers | Returns and allowances as contra revenue, tax share, overpayment and deposit refunds | C1.13 (49100 Returns and allowances), C1.14, C1.5 |
| 14 Supplier refunds and credits | Same job and account, restocking fee, rebates, unused credits | C2.13, C2.14, C2.15 |
| 15 Loan payments | Split, asset at cost without interest, agree to statement | C4.7, C4.8, C2.4 |
| 16 Card processing fees | Gross through clearing, fees from report, deductions wait | C4.4, C4.5, C4.6 |
| 17 One event, recorded once | Matching, transfers, not income, holding account | C4.11, C4.12, C4.10, C4.13 |
| 18 Business bill paid personally | Due to owner, repayment, capital, employees | C3.4, C3.5, C3.6, C3.9 |
| 19 Payroll from a provider | From the report; liabilities; reimbursements; bank lines add up | C3.7, C3.8 |
| 20 Labor on jobs | Timesheet hours, overtime, unassigned labor, burden, never guess | C2.17 (61100 Unassigned labor) |
| 21 Opening balances | Start date, documents, differences, reviewer confirms | C4.15 |
| 22 Prepaid maintenance plans | Liability, per visit release, unused, refund, listing | C1.9, C1.10, C1.11 |
| 23 Supplier bills | Once, at its date, on its job, matching payment, no bill, statements | C2.8, C2.9, C2.10, C2.12 |
| 24 Cash and checks before banking | Undeposited funds, exact deposit, part spent, age | C4.1, C4.2, C4.3 |
| 25 Bounced customer check | New entry, reopen invoice, bank charge, fee only if charged | C1.15 |

**Gaps added for this trade (no source rule):** C1.12 change orders; C1.19 customer financing and assigned rebates; C1.20 customer balance not collectable; C1.21 payment received on a balance written off; C2.5 asset disposal and trade in; C2.11 supplier deposits; C2.16 overhead, prepaid items and security deposits; C3.10 employee advances; C4.6 chargebacks; C4.9 leases; C4.14 interest earned, bank charges and card rewards; C5.0 sales tax center forms; C5.3 mileage on a personal vehicle; C5.8 income tax figures.

## Not carried forward

| Source rule | Idea | Reason |
|---|---|---|
| 2 Retainage | "Cash books: retainage is not income until received" | The ledger is always accrual (0.2.1). A cash view is a QBO report setting only (0.2.2); no entry is posted for it. Whether QBO's cash view of retainage is fit for a tax purpose is the accountant's decision. |
| 25 Bounced customer check | "Cash books: the income reverses, and the accountant confirms how before the first one" | Same reason: no separate cash books are kept; the QBO cash basis report reflects the reopened receivable mechanically. |
| 9 Warranty callback | "tagged Warranty" (as a QBO tag) | Substance kept by separate accounts 56100 and 56200 on the original job's Project (B1.2.6, 56100 note); the tag mechanism is not used. |
| 12 Evidence | "Record from the bank line under the supplier's usual category" without a definition | Kept in substance but defined in A4.8.2; not restated in Part C. |
| 1, 5, 9, 22 | Month end listings (unapplied deposits by job, personal charges total, warranty cost by job, plans with visits owed) | Kept; moved to the Part D report pack rather than restated in each Part C rule. |

---

# Part D Month end close and controls


## D0 How Part D is applied

D0.1 **Scope.** Part D governs everything done for a month after its last day: the close calendar (D1), reconciliations (D2), close journals (D3), human review and lock (D4), and the controls over the whole rulebook (D5).

D0.2 **The month being closed.** "The month" means the calendar month being closed. "The next month" means the month after it. Every close journal is dated the last day of the month unless its rule says otherwise. Every close journal is posted only while the month is open (A1.4), except the accountant's fiscal year end entries under A1.4.6.

D0.3 **Same tests as every entry.** Every close journal passes the posting test (A1.3 PT1 to PT11) and the confidence test (A2.6). A close journal the AI rates below S18 is not posted; it is held in the Ledger Desk document queue with a Question open to the reviewer, level blocks the close (A2.6.3 step 2).

D0.4 **No balancing figures.** The AI preparer never posts an entry whose purpose is to make a reconciliation, a sub ledger or a schedule agree. Every amount in a close journal comes from a document or workpaper named in its rule. A difference that cannot be explained stays as a difference and is flagged under D2. No tolerance exists for small differences.

D0.5 **No tax and no recalculation.** Depreciation, lease figures, the allowance for credit losses, warranty provisions, provisions for losses on contracts, income tax and any year end adjustment are posted only as the accountant gives them in writing (0.4.4). The AI never recalculates or adjusts them. The employer payroll tax accrual in D3.2 is the only measured tax related amount, and only under 0.4.6.

---

## D1 Close calendar

### D1.1 Timing

D1.1.1 The close target is S26 (default: the tenth working day after the month end). Working days follow 0.2.5.

D1.1.2 Steps run in the order below. A step may start only when every step it depends on is complete for the items it needs. A step that is late does not let a later step skip its own conditions.

D1.1.3 Input deadlines are part of the request sent at step K01: owner documents by S37 (default: working day 3), accountant figures by S38 (default: working day 5).

### D1.2 Monthly steps

D1.2.1 **Working days.** K04 and K05 are fixed by S37 and S38. The working days of steps K07 to K14 are stated from "L", which is the later of (a) the working day after S37 and (b) S38. With the default settings (S37 working day 3, S38 working day 5), L is working day 5 and the working days shown in brackets apply. A step never starts before every step it depends on is complete (D1.1.2), whatever its working day. Where L plus 5 working days falls after S26, the close cannot meet its target on these settings: Ledger Desk is told when the setting is recorded under 0.5.6, and D1.3.3 applies to each month that misses S26.

| Step | Working day | Role | Action | Depends on | Output |
|---|---|---|---|---|---|
| K01 | Last working day of the month | AI preparer | Sends the owner the month end request list (A4.6): statements for any account not on a feed; the job status pack for every Project measured under D3.7 (estimated total cost, signed change orders, list of equipment delivered and not yet installed); completed work orders not yet invoiced; timesheets for days after the last pay period end; stock count sheets if a count is due (D3.11, S35); documents or written estimates for costs incurred and not billed (D3.1); answers to open owner questions. Sends the accountant the request for every figure due this month (D3.4, D3.5, D3.6, D3.10, D3.12, D3.15, D3.20, D3.22) and the open accountant questions. Both requests state the S37 or S38 deadline | Client settings register (0.5); flag list (A4) | Request lists, dated |
| K02 | 1 | AI preparer | Downloads all bank, card, loan and processor statements and feeds through the last day of the month; confirms that the reversing entries for the prior month's estimate journals (D3.0.5) are posted, dated the first day of the month | None | Statement set; reversal check |
| K03 | 1 to 3 | AI preparer | Completes Part C posting for every event dated in the month: every feed line matched, posted, or in 14900 Pending: ask owner with a flag; payroll runs and labor allocation (C3.7, C2.17); maintenance visits released (C1.10); supplier statement comparison (C2.12); unused credit listing (C2.15) | K02 | Feeds clear |
| K04 | By S37 (3) | Owner | Returns the K01 items and answers in writing | K01 | Owner pack |
| K05 | By S38 (5) | Owner's accountant | Supplies the K01 figures in writing | K01 | Accountant figures |
| K06 | From the end of K03 (3 to 4) | AI preparer | Prepares the reconciliations that do not depend on close journals: D2 R01 to R12 and R15 to R18 | K03 | Reconciliation workpapers |
| K07 | From the working day after S37 to L (4 to 5) | AI preparer | Posts the close journals in the order in D3.0.6; a journal that needs an owner item is posted once K04 is complete, and a journal that needs an accountant figure once K05 is complete | K04, K05 (for the journals that need them), K06 | Close journal register |
| K08 | L (5) | AI preparer | Prepares the reconciliations that depend on close journals: D2 R13, R14 and R19 to R27; reruns the posting test on every close journal | K07 | Reconciliation workpapers |
| K09 | L plus 1 (6) | AI preparer | Prepares the flag listing by level (A4.6.3) with proposed carries under A4.5, the draft report pack (D4.4) and the preparer's close checklist (D4.1); hands the close file to the reviewer | K08 | Close file |
| K10 | L plus 1 to L plus 3 (6 to 8) | Human reviewer (S08) | Performs the review under D4.2 and D4.3; gives the AI preparer written instructions for every correction | K09 | Review notes; written instructions |
| K11 | L plus 3 to L plus 4 (8 to 9) | AI preparer | Posts the corrections exactly as instructed, attaching the instruction as evidence; updates the workpapers and report pack | K10 | Corrected close file |
| K12 | L plus 4 (9) | Human reviewer | Rechecks each correction; records each carry decision under A4.5; signs the close record (D4.5) | K11 | Signed close record |
| K13 | L plus 4 to L plus 5 (9 to 10) | Human reviewer | Locks the month (D4.6); saves the close file read only | K12 | Month locked |
| K14 | L plus 5 (10) | AI preparer, on the signed close record only | Issues the report pack to the owner and the open accountant question list to the accountant (0.4.3 notice where S09 is "none") | K13 | Pack issued |

### D1.3 Late inputs

D1.3.1 **Owner items late.** A close journal that needs an owner item not received by S37 is not posted. A Question open to the owner is opened at the level the journal's rule states. The report pack states which journals were not posted and why.

D1.3.2 **Accountant figures late.** A journal that needs an accountant figure not received by S38 is not posted. A Question open to the accountant, level needed before a filing, is opened, and the report pack states the missing figure. The month may close without it unless the journal's rule says the question blocks the close.

D1.3.3 **Target missed.** If the month is not locked by S26, the reviewer records the reason and the expected lock date in the close file, and Ledger Desk is told. The target is never met by skipping a step.

### D1.4 Fiscal year end additions

D1.4.1 These steps are added to the close of the month that ends on S04. If S04 is blank, none of them runs and the Question open under S04 stays listed.

| Step | Role | Action |
|---|---|---|
| Y01 | Owner | A physical count of materials stock where 12100 is open (D3.11; required at each fiscal year end whatever S35 says) |
| Y02 | Owner | Written confirmation of each balance in 25300 Due to owner, 11800 Due from owner and 27400 Loans from owner |
| Y03 | AI preparer | No Pending item is carried past this close (A4.5.4); every 14900 item is resolved or the month does not lock |
| Y04 | AI preparer | Sends the accountant the year end pack: trial balance, fixed asset register with additions and disposals, prepaid register, contract asset and liability schedule, provision for losses on contracts by Project (D3.22), retainage and deposit listings by job, plans with visits owed and their end dates, the 1099 tracking list (C5.7), and all open accountant questions |
| Y05 | Owner's accountant | Supplies the year end adjusting entries and figures in writing (D3.20), including the parts of 22300 and 11100 beyond twelve months where any exist |
| Y06 | AI preparer and human reviewer | Posts and reviews the year end adjusting entries under D3.20 and D1.4.2, and posts the reversal of the current portion of long term debt entry under D3.0.5 |
| Y07 | AI preparer | Records in the year end pack, with no entry, the accountant's figures for the parts of 22300 Maintenance plans: visits owed and 11100 Retainage receivable beyond twelve months (A3.1.1; D3.20) |

D1.4.2 **Accountant's entries after the year end month is locked.** The year end month is reviewed and locked on the normal timetable. When the accountant's written adjusting entries arrive, they are posted dated the fiscal year end date under A1.4.6 and no other procedure. The close file log for the reopening records, for each step of A1.4.6: the time, the person, and for step 1 the reason and the accountant's document; for step 3 the list of entries posted; for step 4 the reviewer's check of each entry against the accountant's document; for step 5 the time the closing date was restored, which is the same day. Any other entry found posted while the closing date was moved back is reversed under A1.4.3 (A1.4.6 step 6) and reported to Ledger Desk. Every other late entry follows A1.4.2.

D1.4.3 QBO moves the net income of each fiscal year into 33000 Retained Earnings automatically. No closing entry for revenue and expense accounts is ever posted. Draws and contributions are closed to capital only by the accountant's written entry under D3.20.

---

## D2 Reconciliations

### D2.1 Rules for every reconciliation

D2.1.1 Every reconciliation is a workpaper in the close file that shows: the account and party or Project, the ledger balance at the last day of the month, the document compared with, its balance, each reconciling item with date, amount and age, and the difference.

D2.1.2 A reconciliation **passes** only when its pass condition below is met. A reconciliation that fails opens the flag stated and is listed at the close. The AI never posts a balancing amount (D0.4).

D2.1.3 The AI preparer prepares each reconciliation; the reviewer checks it under D4.2. Bank, card and loan reconciliations are also completed in QBO's reconcile function so that cleared items are marked.

D2.1.4 A reconciling item that is an error in the books is corrected by the Part C rule for the event, or by D3.16 or D3.17, before the reconciliation is finished.

### D2.2 Reconciliation list

| ID | Accounts | Compared with | Pass condition | If it fails |
|---|---|---|---|---|
| R01 | Each bank account 10100 to 10300 | The bank statement for the month | QBO reconciliation difference is 0.00. Reconciling items are only uncleared checks and payments, and deposits in transit, each listed with date and age | Question open to the reviewer, level blocks the close |
| R02 | 10400 Petty cash | A cash count signed by the owner at the month end | Count equals the ledger balance | Question open to the owner, level blocks the close where the difference exceeds S15, otherwise information |
| R03 | Each card account 21100 | The card statement; the feed to the month end | QBO reconciliation difference is 0.00 at the statement date; every feed line from the statement date to the month end is matched or posted | Question open to the reviewer, level blocks the close |
| R04 | Each loan and line of credit 26100, 27100 to 27300; 25200 Accrued interest | The lender's statement at or nearest the month end; the D3.15 workpaper | Principal per the ledger equals principal per the statement, after listing payments in transit; 25200 equals the D3.15 workpaper | Question open to the owner, level blocks the close (statement missing or difference unexplained) |
| R05 | 14100 Processor clearing, each processor | The processor's report: payments taken and not yet paid out at the month end | Balance equals payments not yet paid out, each listed with date and age; no amount the report does not explain (C4.5) | Question open to the owner, level blocks the close |
| R06 | 14200 Processor reserves held, each processor | The processor's reserve statement | Balance equals the reserve the processor reports holding | Question open to the owner, level blocks the close |
| R07 | 14000 Undeposited Funds | The QBO list of undeposited items | Every item is identified with its receipt and is younger than S23 working days | Question open to the owner, level blocks the close, for each older item (C4.1) |
| R08 | 23100, 23200, 23300 Payroll liabilities; 23900 Payroll clearing; 11500 Employee advances; 25400 Employee reimbursements due | The provider's payroll liability report; the payroll runs; written approvals | 23100 to 23300 equal amounts withheld or owed and not yet paid per the provider; 23900 is 0.00; 11500 and 25400 agree by employee to approvals less recoveries and payments | Question open to the reviewer, level blocks the close (C3.8) |
| R09 | 24100 Sales tax payable, each agency | QBO's sales tax liability report; the last return filed and its payment | Balance equals tax on customer forms for periods not yet filed (invoices and sales receipts, less tax on credit memos under C1.13 and B1.4.4), plus any filed amount not yet paid, plus any difference already held under C5.6 with its question | Difference stays in 24100; Question open to the accountant, level needed before a filing (C5.6). A difference is cleared only on the accountant's written direction, by the sales tax adjustment C5.6 names under A3.2.2 item 3, never by a close journal (D3.0.4) |
| R10 | 11000 Accounts receivable | QBO receivables aging at the month end | Aging total equals the 11000 balance; QBO "Unapplied Cash Payment Income" shows nothing (B2.4.1); each customer credit balance is listed; every invoice past S25 is listed for the accountant's credit loss review (D3.12) | Question open to the reviewer, level blocks the close (totals differ or payment unapplied) |
| R11 | 20000 Accounts payable | QBO payables aging; supplier statements for S12 suppliers (C2.12) | Aging total equals the 20000 balance; "Unapplied Cash Bill Payment Expense" shows nothing; each debit balance is listed; every S12 statement difference is explained by timing or corrected | Question open to the owner, level blocks the close where an unexplained difference exceeds S15, otherwise information (C2.12) |
| R12 | 22100 Customer deposits, by customer and Project | Each deposit's sales receipt, application on invoices, and refunds | Each Project's balance equals deposits received less deposits applied and refunded; no deposit remains on a Project whose final invoice is issued; no deposit remains on "Job not identified" unless carried | Question open to the reviewer, level blocks the close (C1.4); the unapplied deposits by job listing goes in the report pack (D4.4) |
| R13 | 11100 Retainage receivable and 20100 Retainage payable, by Project and party | The retainage schedule: each invoice or bill held back, release condition and expected date | Each Project's balance equals retainage held less retainage billed or released | Question open to the owner, level blocks the close; retainage past its expected release date listed with a Question open to the owner, level information (C1.8) |
| R14 | 22300 Maintenance plans: visits owed, by plan Project | The plan register: price, visits, payments, visits released, end date | Each plan's balance equals amounts received less visits released and refunds; no plan past its end date holds a balance (C1.11); every completed visit work order in the month is released | Question open to the reviewer, level blocks the close |
| R15 | 25300 Due to owner, 11800 Due from owner, 27400 Loans from owner, by owner | The log of owner claims (C3.4), owner money in (0.5.8), repayments and written statements; the loan document | Each owner's balance equals the log; at the fiscal year end, the owner's written confirmation (Y02) | Question open to the owner, level blocks the close |
| R16 | 14900 Pending: ask owner | The flag register | Every amount in 14900 is one open Pending flag with matching amount and date; the total equals the total of open Pending flags; carry limits in A4.5 are met | Question open to the reviewer, level blocks the close |
| R17 | 25500 Holding: insurance payouts and tax refunds, accountant to classify | The flag register | Every amount has an open Question to the accountant (C4.13) | Question open to the reviewer, level blocks the close |
| R18 | System and control checks: 39000 Opening Balance Equity; 39100 Opening differences; Uncategorized Income, Uncategorized Expense, Uncategorized Asset, Ask My Accountant; the holding Project "Job not identified"; the chart of accounts; the QBO product and service item list; the QBO invoice discount account | Part B; the standard item list (B1.4); the client's extension log (B4.1.5); the flag register | 39000 is 0.00; every 39100 item has an open accountant question; the QBO automatic holding accounts are 0.00; "Job not identified" is 0.00 or each item is carried (B1.2.5); no active account with a balance outside Part B and the extension log (B3.2); every B1.4 item exists and is mapped exactly as B1.4 shows, and every client sales item is mapped under B1.4.3; invoice level discounts post to 49200 Discounts given (B1.1.3, B3.2); QBO's exceptions to closing date report `[VERIFY QBO report name]` shows no change to a locked month since the last close, other than entries logged under A1.4.6 | Question open to the reviewer, level blocks the close |
| R19 | 11300 Contract assets: underbillings and 22200 Contract liabilities: overbillings, by Project | The D3.7, D3.8 and D3.9 workpapers | Each Project's balance equals the workpaper; no Project holds both a 11300 and a 22200 balance from D3.7 | Question open to the reviewer, level blocks the close |
| R20 | 13100 to 13900 Prepaid expenses | The prepaid register (D3.3) | Each item's balance equals cost less releases to date; no item past its end date holds a balance | Question open to the reviewer, level blocks the close |
| R21 | 15100 to 15900 Fixed assets; 16100 to 16600 Accumulated depreciation | The fixed asset register; the accountant's latest depreciation schedule | Cost by category equals the register (including items accrued under D3.1); accumulated depreciation equals the schedule plus depreciation posted since it; every addition and disposal in the month is on the register | Question open to the reviewer, level blocks the close (register); Question open to the accountant, level needed before a filing (schedule not updated for additions or disposals) |
| R22 | 17100, 17200 Right of use assets; 26300, 27500 Lease liabilities | The accountant's lease schedule (D3.5) | Each balance equals the schedule at the month end | Question open to the accountant, level needed before a filing |
| R23 | 12100 Materials stock (only if open) | The last count (D3.11) rolled forward: count value plus purchases to stock less issues to jobs | Ledger equals the roll forward | Question open to the reviewer, level blocks the close |
| R24 | 25100 Accrued expenses; 23400 Accrued wages; 23500 Accrued employer payroll taxes; 23600 Workers' compensation payable | The D3.1 and D3.2 workpapers | Each balance equals this month's workpaper; prior month amounts are fully reversed (D3.0.5) | Question open to the reviewer, level blocks the close |
| R25 | 13700 Supplier deposits paid; 11400 Supplier credits expected: warranty; 18100 Security deposits paid | Order confirmations; claim approvals; leases and utility agreements | Each item is listed by supplier or claim with date and age; deposits past expected delivery, and warranty credits not received S24 days after the date of written approval, are flagged (C2.11, C1.18) | Question open to the owner, level information |
| R26 | 11200 Allowance for credit losses; 25600 Warranty provision; 25700 Provision for losses on contracts, by Project; 24900 Income taxes payable | The accountant's latest written figure for each | Each balance equals the accountant's figure plus movements under its rule since that figure | Question open to the accountant, level needed before a filing (for 25700, the level in D3.22) |
| R27 | Close journal register | The general ledger | Every journal entry dated in the month that is not a Part C form is on the register with its D3 type, workpaper and reversal status; every reversal due is posted, including the reversal of a D3.20 current portion of long term debt entry (D3.0.5), so that 26200 Current portion of long term debt is 0.00 at every month end other than a fiscal year end | Question open to the reviewer, level blocks the close |

---

## D3 General journal catalogue

### D3.0 Rules for every close journal

D3.0.1 **Format.** Each journal type below uses the Part C rule format (0.1.3), plus three lines: **Recurrence** (recurring, posted or tested at every close; or non recurring, posted only when its trigger occurs), **Workpaper** (the schedule that supports the amount), and **Reverses** (whether the journal is reversed in the next month). Journal type numbers are never renumbered: D3.22 was added in Round 1 and is placed after D3.7, which it follows.

D3.0.2 **Classes.** The class line names the class of each line by account (A2.1.2). A journal whose lines carry different classes is allowed; each line passes PT3 and PT4 on its own, or is an accountant directed line under A3.2.2.

D3.0.3 **Reference and memo.** Each close journal is numbered "CL [year][month] [journal type] [sequence]", for example "CL 202611 D3.1 01". The memo states the journal type, the workpaper reference, the rulebook version in force (0.7.4) and "reversing" or "not reversing".

D3.0.4 **Parties and Projects.** A journal line on 11000 or 20000 names the customer or supplier (A1.2.4, PT6). Close journals do not post to 11000, 20000 or 14000 except where a rule below says so; those accounts move through their forms (A1.2.4). Close journals do not post to 24100 Sales tax payable or its sub accounts; any change to 24100 goes through the sales tax center form, or the journal fallback, that C5.0 names. This includes a difference left in 24100 for a return period: it is cleared only on the accountant's written direction, by the sales tax adjustment C5.6 names (A3.2.2 item 3), which is a Part C entry and not a close journal. Every 4xxxx and 5xxxx line names a Project unless Part B marks the account "no job required" (PT5).

D3.0.5 **Reversing journals.** A journal marked "Reverses: yes" is reversed in full by an entry dated the first day of the next month, using QBO's reverse function `[VERIFY QBO reverse function and the date it assigns in Plus and Advanced]`; where QBO does not assign that date, the AI preparer posts the reversal as its own journal dated the first day of the next month. The next month's measurement is then posted in full, not as a change. The current portion of long term debt entry under D3.20 is always reversed this way, whether or not the accountant's entry mentions a reversal; because it is dated the fiscal year end, its reversal is dated the first day of the next fiscal year. Where that date falls in a locked month (the accountant's entry arrived after that month was locked and was posted under A1.4.6), the reversal is posted under A1.4.2 on the first day of the earliest open month with the note, after the A1.4.6 reopening has ended; it is never posted during the reopening (A1.4.6 step 3).

D3.0.6 **Posting order.** D3.19 Pending cleared and D3.16 reclassifications; D3.1 accrued expenses; D3.2 accrued wages; D3.3 prepaid releases; D3.4 depreciation; D3.5 leases; D3.6 disposal depreciation; D3.11 stock count; D3.14 processor items; D3.15 interest; D3.10 warranty; D3.12 allowance; D3.8 completed work not invoiced; D3.9 maintenance plans; D3.7 contract measurement, because it uses the month's final job costs; D3.22 provision for losses on contracts last of all, because the accountant's figure is set against the D3.7 measurement; then D3.13, D3.17, D3.18 and D3.20 when their triggers occur.

D3.0.7 **Who posts.** The AI preparer posts every close journal. The reviewer never posts (0.3); a reviewer's correction is posted by the AI preparer on the reviewer's written instruction, kept as evidence.

D3.0.8 **Estimates.** Journals marked "estimate" below (D3.1 where based on an owner's written estimate, D3.2, D3.7, D3.8, D3.9) are posted by the AI preparer before review and reviewed line by line under D4.2.4 before the month is locked. A line the reviewer rejects is corrected by the AI preparer on the reviewer's written instruction.

---

### D3.1 Accrued expenses (costs incurred, bill not received)
- Recurrence: Recurring. Reverses: yes. Estimate: only where the amount comes from the owner's written estimate.
- Trigger: At the month end, goods or services were received, or work was done by a supplier or subcontractor, in the month, and the bill is not in the books, for an amount at or above S17 per supplier and Project or account.
- Class (A2): TC02 Job cost (job cost lines and their 25100 line); TC03 Overhead expense (overhead lines and their 25100 line); TC04 Asset acquisition (an item the business keeps, above S16 or any cost where S16 is blank, delivered before its bill arrives, and its 25100 line); TC08 Payroll (a workers' compensation line and its 23600 line).
- Posting: Dr the account the Part C rule for the cost names (51100 to 58100 on the job's Project, 60100 to 69400, or the fixed asset account 15100 to 15900 named under C2.4) / Cr 25100 Accrued expenses (supplier named in the memo). One line per supplier and Project or account. Workers' compensation billed by the insurer after the period: Dr 61500 Workers' compensation: overhead / Cr 23600 Workers' compensation payable, from the insurer's document only. 20000 Accounts payable is never used for an accrual (A1.2.4). An accrued fixed asset is added to the fixed asset register on the accrual and is not depreciated until the accountant's schedule includes it (D3.4).
- Workpaper: The accrual schedule: supplier, Project or account, document or owner's estimate, amount, and the bill that later replaced it.
- Evidence: A document showing the amount: delivery ticket, purchase order, quote, signed subcontract progress claim, or a statement from the supplier; or the owner's written estimate stating supplier, work, Project and amount (C2.8).
- Exceptions and flags: The AI never estimates an amount. No document and no owner estimate: no accrual; the item is listed with a Question open to the owner, level blocks the close where the Project is measured under D3.7, otherwise information. Utilities, phone and similar regular bills are accrued only from a document. When the bill arrives in the next month it is entered under C2.8 in full; the reversal (D3.0.5) removes the accrual. An accrued fixed asset whose bill differs from the accrual: the register is updated from the bill.
- Equation effect: Cost lines: Assets 0, Liabilities +, Equity − (expense). Fixed asset line: Assets +, Liabilities +, Equity 0. Reversal: the exact opposite.
- Settings used: S15, S16, S17.
- Basis: Bookkeeping convention under the accrual basis (costs recorded in the period incurred, 0.2.1); ASC 360 for an item the business keeps; costs on measured jobs feed D3.7 under ASC 606.
- Tax boundary: Whether an accrued cost is deductible in the year is the accountant's decision.

### D3.2 Accrued wages and employer payroll taxes
- Recurrence: Recurring. Reverses: yes. Estimate: yes.
- Trigger: At the month end, employees worked days in the month that are paid on a pay date in the next month.
- Class (A2): TC08 Payroll (every line).
- Posting: Wages: Dr 53100 Direct labor wages (each job's Project, by timesheet), 56200 Warranty callback labor (original job's Project), 61100 Unassigned labor, 61200 Office and administrative wages, 61300 Owner wages (corporation only; never charged to jobs, C2.17) / Cr 23400 Accrued wages. Employer payroll taxes: Dr 53200 Direct labor employer payroll taxes (same Projects, where S29 is "follow wages") and 61400 Employer payroll taxes: overhead / Cr 23500 Accrued employer payroll taxes.
- Workpaper: The wage accrual schedule by employee: hours or days worked in the month after the last pay period end, from timesheets or the field service app, the rate paid, the split to Projects and accounts under C2.17 and S30, and the employer tax ratio.
- Evidence: Timesheets for the days accrued; the provider's payroll report for the run that pays those days where it has been processed by the close, otherwise the last processed run (rates and the employer tax ratio).
- Amount: Wages: each employee's hours in the accrued days times the rate on the payroll report; for a salaried employee, the salary for the pay period times working days accrued divided by working days in the pay period. Employer payroll taxes: accrued wages times the ratio of employer payroll taxes to gross wages on that same payroll report (0.4.6). Workers' compensation is not accrued here; where billed by the insurer after the period it is accrued under D3.1 only from the insurer's document.
- Exceptions and flags: The AI never calculates a payroll tax from a tax rate, wage base or cap; it applies only the ratio shown on the provider's report (0.4.6). Timesheets missing: field wages accrued to 53100 on the holding Project "Job not identified" with a Question open to the owner, level blocks the close (C2.17). Total accrued below S17: no entry, listed. Paid time off earned and not taken is not accrued (B2.2.1; D3.21.2).
- Equation effect: Assets 0, Liabilities +, Equity − (wages and employer taxes). Reversal: the exact opposite.
- Settings used: S13, S17, S29, S30.
- Basis: ASC 710 (compensation recorded as earned) `[VERIFY paragraph]`; job costing by C2.17; 0.4.6.
- Tax boundary: Payroll tax amounts are the provider's and the accountant's; the ratio is a bookkeeping estimate under 0.4.6, reversed when the real run is posted.

### D3.3 Prepaid expense release (insurance, licenses, software and other prepaid items)
- Recurrence: Recurring. Reverses: no.
- Trigger: Each month end, for every item on the prepaid register with a balance.
- Class (A2): TC03 Overhead expense (13100 to 13900 lines and 6xxxx lines); TC08 Payroll for a 61500 line.
- Posting: Dr the expense account named on the register for the item: 60600 Business insurance or 62300 Vehicle insurance (from 13100 Prepaid insurance, by policy), 61500 Workers' compensation: overhead (from 13100, for a workers' compensation premium billed by the insurer; never split to 53300), 60500 Licenses and dues (from 13200 Prepaid licenses and permits), 60400 Software and subscriptions (from 13300 Prepaid software and subscriptions), or the 6xxxx account named in the memo (from 13900 Other prepaid expenses) / Cr the prepaid account.
- Workpaper: The prepaid register: item, supplier, document, prepaid account, expense account, total cost, coverage start and end dates, term in months as stated on the document, monthly amount, released to date, balance. The AI preparer adds each item when C2.16 or C4.7 records it.
- Amount: Total cost divided by the term in months stated on the document, to the cent, released for each month starting with the month in which coverage starts; the last month releases the remaining balance.
- Exceptions and flags: Coverage cancelled or refunded: the refund follows C2.13 and the remaining balance is released in the month of cancellation. A premium audit or additional premium: recorded under C2.16 from the insurer's document. An item with no stated term: Question open to the owner, level blocks the close, and no release.
- Equation effect: Assets −, Liabilities 0, Equity − (expense).
- Settings used: S17.
- Basis: Bookkeeping convention under the accrual basis (cost recognized over the period that benefits).
- Tax boundary: When a prepaid cost is deductible is the accountant's decision.

### D3.4 Depreciation from the accountant's schedule
- Recurrence: Recurring. Reverses: no.
- Trigger: Each month end, where the accountant has supplied a written depreciation schedule for the fiscal year.
- Class (A2): TC03 Overhead expense (every line).
- Posting: Dr 68100 Depreciation expense / Cr 16100 Accumulated depreciation: vehicles, 16200 Accumulated depreciation: tools, machinery and equipment, 16300 Accumulated depreciation: computers and office equipment, 16400 Accumulated depreciation: furniture and fixtures, 16600 Accumulated depreciation: buildings. Leasehold improvements: Dr 68200 Amortization expense / Cr 16500 Accumulated amortization: leasehold improvements. One line per category, at the monthly amount on the schedule.
- Workpaper: The accountant's schedule, filed in the close file, and the fixed asset register.
- Evidence: The accountant's written schedule stating the monthly amount for each category.
- Exceptions and flags: The AI never calculates depreciation (0.4.4, D0.5). The schedule gives an annual amount only: one twelfth is posted each month only under a standing instruction from the accountant (0.6) saying so; until then, nothing is posted and a Question open to the accountant, level needed before a filing, is opened. No schedule: no entry; Question open to the accountant, level needed before a filing; the report pack states that depreciation is not recorded. An asset added in the year and not on the schedule, or held in 15900 Assets not yet in service, is not depreciated until the accountant updates the schedule; a catch up figure the accountant gives is posted in the open month. 15700 Land is never depreciated. The schedule is a tax basis schedule (for example with bonus or expensing elections) rather than a book schedule: posted as given, and the report pack states that depreciation follows the accountant's tax basis schedule and may differ from useful life depreciation under US GAAP.
- Equation effect: Assets − (accumulated depreciation, a contra asset, increases), Liabilities 0, Equity − (expense).
- Settings used: None.
- Basis: ASC 360 (property and equipment depreciated over useful life) `[VERIFY ASC 360-10-35 paragraph]`; 0.4.4 (posting the accountant's figure is bookkeeping).
- Tax boundary: Depreciation method, lives, elections and any tax depreciation are the accountant's decisions.

### D3.5 Lease entries from the accountant's schedule
- Recurrence: Recurring once a schedule exists. Reverses: no.
- Trigger: The accountant supplies a written ASC 842 schedule for a lease (initial recognition), and each month end after that.
- Class (A2): TC06 Financing (17100, 17200, 26300, 27500, 71100 lines); TC03 Overhead expense (62500, 63100, 68200 lines).
- Posting: Initial recognition: Dr 17100 Right of use assets: operating leases or 17200 Right of use assets: finance leases / Cr 26300 Lease liabilities: current portion and 27500 Lease liabilities: non current portion, at the amounts on the schedule. Each month: the lines and amounts the schedule names for the month, from 17100, 17200, 26300, 27500, 62500 Vehicle lease payments, 63100 Rent, 68200 Amortization expense and 71100 Interest expense. Payments to the lessor continue under C4.9.
- Workpaper: The accountant's lease schedule.
- Evidence: The accountant's written schedule and the lease agreement.
- Exceptions and flags: The AI never builds or changes a lease schedule (C4.9). A schedule line naming an account outside this list: Question open to the reviewer, level blocks the close; that line is not posted (C0.7). A lease modified or ended: Question open to the accountant, level needed before a filing, for a revised schedule.
- Equation effect: Initial: Assets +, Liabilities +, Equity 0. Monthly: as the schedule's lines give, typically Assets − (right of use asset), Liabilities − (lease liability), Equity − (lease cost or amortization and interest), and PT11 must hold.
- Settings used: S10.
- Basis: ASC 842 (lessee accounting) `[VERIFY ASC 842-20 paragraphs]`.
- Tax boundary: Tax treatment of leases is the accountant's decision.

### D3.6 Fixed asset disposal: depreciation to the disposal date
- Recurrence: Non recurring. Reverses: no.
- Trigger: An asset in service in 15100 to 15600 was removed under C2.5 using the accumulated depreciation on the accountant's last schedule, and the accountant then supplies in writing the depreciation from that schedule to the disposal date. An asset in 15700 Land or 15900 Assets not yet in service carries no depreciation and never triggers this journal (C2.5).
- Class (A2): TC03 Overhead expense (68100 or 68200 line); TC05 Asset disposal (70200 line).
- Posting: Dr 68100 Depreciation expense (or 68200 Amortization expense for leasehold improvements) / Cr 70200 Gain or loss on disposal of fixed assets, for the accountant's figure. The asset and its accumulated depreciation have already left the books under C2.5, so the extra depreciation reduces the loss or increases the gain recorded there.
- Workpaper: C2.5 disposal entry; the accountant's figure.
- Evidence: The accountant's written figure, the bill of sale or disposal document, and the fixed asset register showing the asset removed.
- Exceptions and flags: The month end check confirms that every asset leaving the business in the month has a C2.5 entry and is off the register (R21); an asset found missing at a count or confirmation is a Question open to the owner, level blocks the close. Accountant's figure not received: the Question open to the accountant, level needed before a filing, opened under C2.5 stays open.
- Equation effect: Assets 0, Liabilities 0, Equity 0 (depreciation expense up, loss down or gain up by the same amount).
- Settings used: None.
- Basis: ASC 360 (depreciation to the date of disposal; gain or loss on derecognition) `[VERIFY paragraph]`. 70200 is kept in other income and expense for these management books (A3.1.3) `[VERIFY]` whether ASC 360 places it within operating income; if so, the accountant presents it there at year end.
- Tax boundary: Tax gain, recapture and trade in treatment are the accountant's decisions.

### D3.7 Revenue on contract jobs spanning months: contract assets and contract liabilities (over and under billings)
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

### D3.22 Provision for losses on contracts
- Recurrence: Recurring (test at every close for each Project measured under D3.7 and each Project with a 25700 balance); a journal only when the accountant gives a figure. Reverses: no.
- Trigger: (a) The D3.7 workpaper shows E exceeding P on a Project; or (b) a Project holds a 25700 balance; and in either case the accountant gives in writing the provision for losses required for that Project at the month end.
- Class (A2): TC02 Job cost (every line).
- Posting: For each Project, the accountant's required provision minus that Project's 25700 balance before this entry: if positive, Dr 57100 Contract loss provision expense (no job required; the memo names the Project) / Cr 25700 Provision for losses on contracts (the memo names the Project); if negative, the reverse. One line pair per Project.
- Workpaper: The loss provision schedule by Project: P, E and the D3.7 measurement sent to the accountant, the accountant's required provision, the opening 25700 balance for the Project, the entry.
- Evidence: The accountant's written figure for each Project.
- Exceptions and flags: The AI never computes a provision; E minus P is used only to decide the flag level. E exceeds P and no figure received: no entry; Question open to the accountant, level blocks the close where E minus P exceeds S15, otherwise information. A Project with a 25700 balance whose final invoice is issued in the month, or whose latest E no longer exceeds P: Question open to the accountant for the required provision, level blocks the close where the 25700 balance for the Project exceeds S15, otherwise information; the balance stays until the accountant's figure arrives. A figure the accountant gives as a total, not by Project: Question open to the accountant, level information, and the total is posted against the Project the accountant names, or not posted if none is named.
- Equation effect: Increase: Assets 0, Liabilities +, Equity − (job cost). Decrease: Liabilities −, Equity + (job cost reduced).
- Settings used: S15, S19.
- Basis: ASC 605-35 (provision for the entire expected loss on a contract when it becomes evident) `[VERIFY ASC 605-35 loss provision paragraphs]`; 0.4.4 (posting the accountant's figure is bookkeeping).
- Tax boundary: Deductibility of a loss provision is the accountant's decision.

### D3.8 Completed service work not invoiced at month end
- Recurrence: Recurring. Reverses: yes. Estimate: yes.
- Trigger: A completed work order dated in the month, on a standing service Project or for a counter sale, is not invoiced by the month end, and the total of such work orders is at or above S17.
- Class (A2): TC01 Revenue (every line).
- Posting: Dr 11300 Contract assets: underbillings (customer's standing service Project) / Cr 40200 Service and repair revenue or 40500 Equipment and parts sales without installation (same Project), at the price on the completed work order, excluding any tax (11300 note in Part B).
- Workpaper: The list of completed work orders not invoiced, with work order number, date, customer and price.
- Evidence: The completed work orders from the field service app showing the price.
- Exceptions and flags: A work order with no price: not accrued; listed with a Question open to the owner, level information. The invoice is issued by the client under C1.1 in the next month; the reversal removes the accrual. A work order still not invoiced after the S41 period (default: not invoiced by the last day of the month after the month the work was completed): Question open to the owner, level information. The accountant may present this part of 11300 as a receivable at year end `[VERIFY]`.
- Equation effect: Assets +, Liabilities 0, Equity + (revenue). Reversal: the exact opposite.
- Settings used: S17, S41.
- Basis: ASC 606 (revenue when the service is performed, independent of the invoice date) `[VERIFY]`.
- Tax boundary: When revenue is income for tax, and any sales tax on the work, are the accountant's decisions.

### D3.9 Maintenance plan month end check and installment plan visits
- Recurrence: Recurring. Reverses: yes for the 11300 lines; no for releases.
- Trigger: Each month end, for every plan Project with visits owed or with visits completed in the month.
- Class (A2): TC01 Revenue (every line).
- Posting: (a) A visit completed in the month and not released under C1.10: Dr 22300 Maintenance plans: visits owed / Cr 40300 Maintenance plan revenue (plan Project), dated the visit date, at the C1.10 amount (not reversed). (b) A plan past its end date with a balance: C1.11 release (not reversed). (c) An installment plan where a completed visit could not be released in full because the 22300 balance was too low (C1.10), and the plan agreement obliges the customer to pay the remaining installments: Dr 11300 Contract assets: underbillings / Cr 40300 Maintenance plan revenue (plan Project) for the unreleased part, reversed in the next month (11300 note in Part B).
- Workpaper: The plan register (R14).
- Evidence: Completed visit work orders and the plan agreement.
- Exceptions and flags: Installment plan whose agreement lets the customer cancel without paying the remaining installments: no 11300 entry; the unreleased part is listed with a Question open to the accountant, level information. Plans with other benefits besides visits: C1.9 flag to the accountant applies. A plan refunded in the month is recorded under C1.11 (class TC12, A3.2), not by a close journal; R14 checks the refund on the plan register. The plans with visits owed listing goes in the report pack (D4.4).
- Equation effect: (a) and (b): Assets 0, Liabilities −, Equity + (revenue). (c): Assets +, Liabilities 0, Equity + (revenue); reversal the exact opposite.
- Settings used: None.
- Basis: ASC 606 (revenue as each visit is performed; a right to consideration conditional on future installments is a contract asset; unused visits released at plan end, not as breakage in proportion to visits used) `[VERIFY breakage paragraphs]`.
- Tax boundary: Sales tax on plans follows S32; income timing for tax is the accountant's decision.

### D3.10 Warranty provision (only if S31 requires it)
- Recurrence: Recurring where S31 requires a provision, at the frequency the accountant's figure is given. Reverses: no.
- Trigger: S31 states that a warranty provision is required, and the accountant has given in writing either the provision balance required at a date, or a method stated as a fixed rate times the month's balance of named Part B revenue accounts.
- Class (A2): TC02 Job cost (every line).
- Posting: Required balance minus the 25600 balance before this entry: if positive, Dr 56300 Warranty provision expense (no job required) / Cr 25600 Warranty provision; if negative, the reverse.
- Workpaper: Provision calculation: required balance (the accountant's figure, or the accountant's rate times the named accounts' balances), opening 25600, the entry.
- Evidence: The accountant's written figure or method (S31).
- Exceptions and flags: S31 blank or "not required": no entry; warranty callback costs stay as incurred under C1.16. Actual callback costs keep posting to 56100 and 56200 on the original job's Project (C1.16); because the provision is adjusted to the required balance each time, total warranty cost equals costs incurred plus the change in the provision, and no cost is counted twice. A method that is not a fixed rate on named accounts: Question open to the accountant, level information, and only a balance figure is posted.
- Equation effect: Increase: Assets 0, Liabilities +, Equity − (job cost). Decrease: Liabilities −, Equity +.
- Settings used: S31.
- Basis: ASC 460 (standard warranties: accrue expected cost) `[VERIFY ASC 460-10 paragraph]`.
- Tax boundary: Deductibility of warranty costs and reserves is the accountant's decision.

### D3.11 Materials stock count adjustment
- Recurrence: Non recurring (at each count). Reverses: no.
- Trigger: The owner supplies a signed count of materials stock at a date, and 12100 Materials stock is open (S28 "held as stock" or blank). A count is required at each fiscal year end whatever S35 says; other counts follow S35, and any other signed count the owner supplies is posted.
- Class (A2): TC02 Job cost (every line).
- Posting: Count value less the 12100 balance at the count date: shortage, Dr 51700 Materials stock count adjustments (no job required) / Cr 12100 Materials stock; surplus, the reverse. Dated the count date.
- Workpaper: The count valuation: each item, quantity counted, cost per unit from the most recent supplier bill (C2.3), value; total; 12100 balance; difference.
- Evidence: The count sheets signed by the person who counted and by the owner, and the supplier bills used for costs.
- Exceptions and flags: Item with no supplier bill in the books: Question open to the reviewer, level blocks the close; valued at nil until answered. Difference above S15: Question open to the owner, level information, for the reason. Items damaged or obsolete: valued at the figure the accountant gives in writing; meanwhile at cost with a Question open to the accountant, level needed before a filing. A count due under S35 and not supplied: Question open to the owner, level blocks the close at the fiscal year end, otherwise information. The AI never counts or estimates quantities.
- Equation effect: Shortage: Assets −, Equity − (job cost). Surplus: Assets +, Equity + (job cost reduced).
- Settings used: S15, S28, S35.
- Basis: ASC 330 (inventory at cost, reduced to net realizable value where lower; most recent bill price approximates first in first out) `[VERIFY ASC 330-10-35 paragraph]`.
- Tax boundary: Inventory method for tax is the accountant's decision.

### D3.12 Allowance for credit losses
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

### D3.13 Write off of a customer balance, and later recovery
- Recurrence: Non recurring. Reverses: no.
- Trigger: The owner states in writing that collection has stopped, and the accountant directs in writing which item, and so which account, to use (C1.20).
- Class (A2): TC01 Revenue (11000 line); TC03 Overhead expense (11200 or 69100 line).
- Posting: As C1.20, by credit memo on the Project that holds the receivable, using the write off item the accountant's written direction names; the AI never chooses between the two items (B1.4.2). Where the direction applies the write off against the allowance: "Bad debt written off against allowance" (B1.4, mapped to 11200): Dr 11200 Allowance for credit losses. Where it does not: "Bad debt written off" (B1.4, mapped to 69100): Dr 69100 Credit loss expense. In both cases / Cr 11000 Accounts receivable (customer), for the full balance including any tax share. The 69100 line carries the Project of the receivable under the PT5 exception (A1.3); it remains overhead and is not deducted in job profitability (D4.4 item 3).
- Workpaper: The write off list: customer, Project, invoices, amounts, item used, owner's statement date, accountant's direction, and any later recovery under C1.21 with the recovery item used.
- Evidence: The owner's written statement and the accountant's written direction.
- Exceptions and flags: As C1.20. Until the accountant directs the item: Question open to the accountant, level blocks the close, and no entry. A payment later received on a written off balance: C1.21, reinstated on the same Project with the recovery item that must match the write off item used ("Bad debt recovered" where "Bad debt written off" was used; "Bad debt recovered against allowance" where "Bad debt written off against allowance" was used), then received; revenue never credited (B1.4.2). The write off list records the recovery. A recovery item that does not match the write off item on the list: not saved; Question open to the reviewer, level blocks the close.
- Equation effect: As C1.20; for a recovery, as C1.21.
- Settings used: S25.
- Basis: ASC 326 (write off when deemed uncollectible; recoveries of amounts previously written off) `[VERIFY ASC 326-20 paragraph]`.
- Tax boundary: As C1.20 and C1.21.

### D3.14 Processor reserves and chargebacks at month end
- Recurrence: Recurring (test); a journal only where the month's processor report shows an item not yet posted. Reverses: no.
- Trigger: Each month end, the processor's monthly statement is compared with 14100 and 14200 (R05, R06).
- Class (A2): TC01 Revenue (14100, 14200, 11000 lines); TC03 Overhead expense (60300 line); TC06 Financing (71300 and processor loan lines).
- Posting: Each item on the statement not yet posted is posted by its Part C rule, dated its date on the statement: reserve withheld, Dr 14200 Processor reserves held [processor] / Cr 14100 Processor clearing [processor]; reserve released, Dr 14100 / Cr 14200; fee, Dr 60300 Card processing fees / Cr 14100; financing fee, Dr 71300 Processor financing fees / Cr 14100; chargeback, the C4.6 invoice using the item "Chargeback [processor]" (B1.4, mapped to that processor's 14100): Dr 11000 / Cr 14100, and the fee Dr 60300 / Cr 14100.
- Workpaper: R05 and R06.
- Evidence: The processor's monthly statement and dispute notices.
- Exceptions and flags: An item the statement does not name: not posted; Question open to the owner, level blocks the close (C4.5). A reserve held more than twelve months, the current and non current boundary in A3.1.1 (0.5.10; not a setting): listed with a Question open to the accountant, level information, for presentation. No "Chargeback" item exists for that processor: C0.4.
- Equation effect: Reserve: Assets 0. Fee: Assets −, Equity − (expense). Chargeback: Assets 0 (receivable up, clearing down).
- Settings used: S14.
- Basis: Bookkeeping convention; A2.5.3 (gross recording); A3.1.1 for the twelve month boundary.

### D3.15 Loan and line of credit interest accrual
- Recurrence: Recurring. Reverses: yes.
- Trigger: At the month end, interest has run on a loan or line of credit in S10 from the last payment or statement date to the month end, the lender's statement or the accountant's schedule states that amount, and it is at or above S17 for the loan.
- Class (A2): TC06 Financing (every line).
- Posting: Dr 71100 Interest expense / Cr 25200 Accrued interest (lender named in the memo).
- Workpaper: The interest accrual schedule: loan, period, amount, source document.
- Evidence: The lender's statement showing interest accrued to the month end, or the accountant's amortization schedule.
- Exceptions and flags: The AI never computes interest from a rate or a day count. No stated amount: no accrual; listed for the accountant at the fiscal year end. The next payment is split under C4.8 in full; the reversal removes the accrual.
- Equation effect: Assets 0, Liabilities +, Equity − (interest). Reversal: the exact opposite.
- Settings used: S10, S17.
- Basis: ASC 835 (interest accrues over time) `[VERIFY ASC 835-30 paragraph]`; bookkeeping convention under the accrual basis.
- Tax boundary: Interest deductibility is the accountant's decision.

### D3.16 Reclassification within the open month
- Recurrence: Non recurring. Reverses: no.
- Trigger: An entry dated in an open month is in the wrong account, Project, party or class, found by a reconciliation, a flag answer, the reviewer, or labor reallocation once timesheets arrive (C2.17).
- Class (A2): Each line takes the class of its account under A3.2.
- Posting: Where the entry was made through a form that is not reconciled and not matched to a feed, it is edited in place with a memo stating the reason and the evidence. Otherwise a journal entry: Cr the wrong account (and Project or party) / Dr the right account (and Project or party), for the same amount and date as the original.
- Workpaper: The reclassification list: original entry, wrong line, right line, reason, authority.
- Evidence: The flag answer, document or reviewer's written instruction that shows the right treatment.
- Exceptions and flags: The AI never reclassifies on its own reasoning without an answer or document (A4.4.4). A reclassification into or out of 11000, 20000 or 14000 is made through the form, not a journal (A1.2.4). A reclassification into or out of 24100 is made through the sales tax center form, or the journal fallback, that C5.0 names (D3.0.4). A line on a form posting through a B1.4 item is corrected by changing the form, never by remapping the item (A1.2.5). An entry in a locked month: D3.17.
- Equation effect: As the lines give; within one element, Assets 0, Liabilities 0, Equity 0.
- Settings used: None.
- Basis: Bookkeeping convention.

### D3.17 Correction of an entry in a locked month
- Recurrence: Non recurring. Reverses: no.
- Trigger: An entry in a locked month is found to be wrong.
- Class (A2): Each line takes the class of the original line it reverses or the right line it posts.
- Posting: A new entry dated the first day of the earliest open month that reverses the wrong lines and posts the right ones, with a memo stating the original entry, its date, the locked month and the reason (A1.4.2, A1.4.3). The original is never edited or deleted. Lines on 11000, 20000, 14000 or 24100 are made through their forms under D3.0.4.
- Workpaper: The correction log: original entry, error, correction, authority, effect on the locked month's reported figures.
- Evidence: The reviewer's written instruction, and the document showing the right treatment.
- Exceptions and flags: Correction belonging to a fiscal year the accountant has finalized: posted only on the accountant's written direction, with a Question open to the accountant, level needed before a filing, meanwhile (A1.4.4). The accountant's own fiscal year end entries are not corrections; they follow A1.4.6 and D1.4.2. A correction above S15: shown in the report pack with the locked month's figures it changes.
- Equation effect: The exact reverse of the wrong lines plus the effect of the right lines.
- Settings used: S15.
- Basis: A1.4.3; ASC 250 for errors in issued financial statements, decided by the accountant `[VERIFY ASC 250-10 paragraph]`.
- Tax boundary: Whether a correction affects a return already filed is the accountant's decision.

### D3.18 Opening balance differences cleared
- Recurrence: Non recurring. Reverses: no.
- Trigger: The accountant gives a written direction classifying an amount in 39100 Opening differences: accountant to classify.
- Class (A2): TC15 Opening balances (39100 line, A2.3 step 3); the other line is an accountant directed line under A3.2.2 item 2.
- Posting: Dr or Cr 39100 / Cr or Dr the account the direction names, dated the day before S05 if that month is open, otherwise the first day of the earliest open month with the A1.4.2 note. Where the direction names 33000 Retained Earnings, the line is posted to 33000 under exception (2) of its Part B note.
- Workpaper: The 39100 item list with each item's direction.
- Evidence: The accountant's written direction, attached to the entry as the evidence the A3.2.2 line requires.
- Exceptions and flags: The direction names an account not in Part B or the extension log: B4.1.1 and C0.7. A direction that names no account, or names one for a different item or amount, is not applied and the item's Question open to the accountant stays open (A3.2.2). 39100 must reach 0.00 before the first fiscal year end close; any item left is listed with its Question open to the accountant, level blocks the close (C4.15).
- Equation effect: To another equity account: Assets 0, Liabilities 0, Equity 0. To an asset or liability: Assets + or −, or Liabilities + or −, with Equity the matching change.
- Settings used: S05.
- Basis: Bookkeeping convention (books continue from the accountant's last finished year).
- Tax boundary: Classification is the accountant's decision.

### D3.19 Pending items cleared
- Recurrence: Non recurring (whenever an answer is received). Reverses: no.
- Trigger: A written answer resolves a Pending flag (A4.4.1).
- Class (A2): TC14 Unknown (14900 line); the other line takes the class the answer gives under A2.3 (for an owner event held under A2.3 step 5, TC07 Owner once S01, or for a corporation S03, is set).
- Posting: Dr the right account (Project if job cost, party where required) / Cr 14900 Pending: ask owner, or the reverse for a credit item, dated in the earliest open month under A1.4.
- Workpaper: The flag register entry with the answer.
- Evidence: The written answer (email or message) kept as evidence.
- Exceptions and flags: The amount moved equals the flag amount; a part answer clears only the part. An answer that creates a repeating treatment becomes a standing instruction (0.6). Where the right posting runs through a control account (11000, 20000) it is made through the form under the Part C rule (for example C2.10), not a journal. A Pending flag held under A2.3 step 5 (an owner event where S01 is blank, exception (i), or money a corporation owner takes out where S03 is blank, exception (ii)) is answered by the accountant's written value for S01 or S03, recorded in the client settings register under 0.5.6; the amount then moves from 14900 to the account C3.1 or C3.2 gives for the event, naming the owner (PT6). Until that value is recorded, the flag stays open and C3.2's Question open to the accountant stays listed. A TC07 line is never posted to 14900 (A2.3 step 5).
- Equation effect: Net change, by the account the answer gives for the other line. Debit item cleared (Dr the right account / Cr 14900): to an asset, Assets 0, Liabilities 0, Equity 0; to a liability, Assets −, Liabilities −, Equity 0; to an expense or owner withdrawal, Assets −, Liabilities 0, Equity − (expense or owner withdrawal). Credit item cleared (Dr 14900 / Cr the right account): to an asset, Assets 0, Liabilities 0, Equity 0; to a liability, Assets +, Liabilities +, Equity 0; to revenue, an expense reduced or an owner contribution, Assets +, Liabilities 0, Equity + (revenue, expense reduced or owner contribution).
- Settings used: S01, S03, S21, S27.
- Basis: A4.4.1; A2.3 step 5.

### D3.20 Accountant's adjusting entries and year end figures
- Recurrence: Non recurring (at each fiscal year end, and whenever the accountant gives an adjusting entry). Reverses: only where the accountant says so, and always for the current portion of long term debt (D3.0.5).
- Trigger: The accountant gives in writing an adjusting entry or year end figure, including: a corporation's income tax figure (C5.8); the current portion of long term debt; the parts of 22300 and 11100 beyond twelve months; retainage presentation; the closing of draws and contributions to capital; any other entry the accountant prepares.
- Class (A2): Each line takes the class of its account under A3.2 (for example TC11 for 79100 and 24900; TC06 for 26200 and 27100 to 27300; TC07 for 30100 to 32300).
- Posting: Each entry exactly as the accountant gives it, dated as the accountant states, under A1.4.6 and D1.4.2 where that date is the fiscal year end in a locked month. Current portion of long term debt: Dr 27100, 27200 or 27300 / Cr 26200 Current portion of long term debt, at the accountant's figure, dated the fiscal year end; its reversal (Dr 26200 / Cr the same loan account, same amount) is posted by the AI preparer under D3.0.5, dated the first day of the next fiscal year, or under A1.4.2 in the earliest open month where that date is locked, whether or not the accountant's entry mentions it. Draws closed to capital (sole proprietor): Dr 30100 Owner's capital / Cr 30200 Owner's draw, and the partnership and contribution equivalents, only on the accountant's entry.
- Workpaper: The accountant's adjusting entry list, each entry ticked as posted, and the current portion reversal ticked with its date and reference.
- Evidence: The accountant's written entries; for the current portion reversal, the accountant's entry it reverses.
- Exceptions and flags: An entry naming an account not in Part B or the extension log: C0.7; that line is not posted and the whole entry waits. An entry that does not balance: not posted; Question open to the accountant, level blocks the close. The parts of 22300 and 11100 beyond twelve months, and retainage presentation: no non current account exists and no entry is posted; the accountant's figure is recorded in the year end pack as a presentation item (A3.1.1; Y07). An accountant entry dated in a locked month other than the fiscal year end: posted under A1.4.2 in the earliest open month with the note. An accountant entry with a line on 24100: that line is made through the sales tax center form C5.0 names (D3.0.4); a 24100 return difference follows C5.6 and A3.2.2 item 3. An accountant's current portion entry that states in writing that it is not to be reversed, or that later loan payments are to be posted against 26200: neither the entry nor any reversal is posted; Question open to the accountant, level needed before a filing, because loan payments post to 27100 to 27300 (C4.7, C4.8) and R04 compares those accounts with the lender's statement.
- Equation effect: As the accountant's entry gives; PT11 must hold. Current portion entry and its reversal: Assets 0, Liabilities 0 (one liability account down, the other up by the same amount), Equity 0.
- Settings used: S01, S04.
- Basis: 0.4.4 (posting the accountant's figures is bookkeeping); A1.4.2 and A1.4.6 for dates; ASC 210 and ASC 470 for current and non current presentation `[VERIFY paragraphs]`.
- Tax boundary: Every figure is the accountant's; the AI checks only that it balances and uses Part B accounts.

### D3.21 Journals considered and not used
D3.21.1 **Closing entries.** QBO closes revenue and expense accounts to 33000 automatically (D1.4.3); no closing entry is posted.
D3.21.2 **Accrued paid time off.** Not posted monthly; no account exists (B2.2.1). If the accountant requires a year end figure, Ledger Desk proposes an account under 0.7 and nothing is posted until it exists.
D3.21.3 **Cash basis adjustments.** Never posted (0.2.2).
D3.21.4 **Sales tax and payroll tax true ups.** No true up journal is posted, and the AI never computes a true up. A sales tax difference stays in 24100 with the Question open to the accountant under C5.6 until the accountant's written direction, and is then cleared by the sales tax adjustment C5.6 names (A3.2.2 item 3), which is a Part C entry and not a close journal (D3.0.4). A payroll tax difference stays in 23100 to 23300 with a question to the accountant (C3.8).
D3.21.5 **Balancing entries for small differences.** Never posted (D0.4).

---

## D4 Review and lock

### D4.1 Preparer's close checklist (AI preparer, step K09)

The AI preparer confirms each line with a reference; any line not met is listed as an exception, never ticked.
1. Every feed is clear (K03).
2. Every reconciliation R01 to R27 is prepared; each pass or fail is stated.
3. Every recurring close journal (D3.1 to D3.5, D3.7 to D3.10, D3.14, D3.15, D3.22) is posted or its reason for not posting is stated; every non recurring journal triggered in the month is posted.
4. Every prior month reversal is posted (D3.0.5), including, in the first open month after a D3.20 current portion of long term debt entry, the reversal of that entry.
5. The close journal register agrees with the ledger (R27).
6. Every journal has its workpaper and evidence attached.
7. The flag listing by level is complete with amount, age and carry count (A4.6.3), and proposed carries meet A4.5.
8. The report pack is drafted (D4.4).
9. The AI's own entries in the month are listed with confidence scores; none below S18 is posted.

### D4.2 Human review (step K10)

D4.2.1 **Who.** The reviewer named in S08: a person, never an AI, and never anyone who posted or edited any entry dated in the month (0.3.1). The reviewer confirms this from the QBO audit log for the month before starting. If S08 is blank or no independent person is available, the month does not close.

D4.2.2 **Statements.** The reviewer reads the income statement and balance sheet for the month, on the accrual basis, against: the prior month; the same month of the prior year where the books hold it; and the owner's written budget where the owner has given one. Every line whose change from the prior month exceeds S15 has a written explanation in the close file from the workpapers or the AI's analysis, which the reviewer accepts or rejects. The reviewer may ask about any other line.

D4.2.3 **Specific checks.**
1. Gross margin for the month and by line of work against the prior month; any Project completed in the month with a negative margin, the margin measured as in D4.4 item 3 (revenue less job cost, before any 69100 line on the Project).
2. Each reconciliation that failed, and each reconciling item older than S42 (default: one month, counted from the item's date to the statement end date).
3. 14900 Pending: ask owner, item by item; 25500; 39100; "Job not identified".
4. Payroll expense for the month against the payroll reports; labor to jobs against field wages (C2.17).
5. Sales tax payable movement against tax on invoices and sales receipts less tax on credit memos (C1.13, B1.4.4); each 24100 difference cleared in the month against the accountant's written direction attached to it (C5.6, A3.2.2 item 3).
6. Any entry in the month by a user other than the AI preparer (owner, accountant, connected app), from the QBO audit log.
7. Any change to a locked month since the last close (R18), and the log of any A1.4.6 reopening.
8. Every Project measured under D3.7 where E exceeds P, and the D3.22 provision for it.

D4.2.4 **Close journals.** The reviewer checks each close journal against its workpaper and evidence; every estimate journal (D3.0.8) line by line, with the owner's job status pack for D3.7.

D4.2.5 **Corrections and other written instructions.** The reviewer gives the AI preparer a written instruction for each correction; the AI preparer posts it (D3.0.7) and the reviewer rechecks it (K12). The same applies where a Part C rule closes a Question open to the reviewer by the reviewer's written instruction to the AI preparer, such as the application of a supplier credit marked "refunded, link pending" against the refund it pairs with (C2.13, record (a)): the AI preparer posts it, keeps the instruction as evidence, and the reviewer rechecks it at K12 of the close of the month in which it is dated. The reviewer never posts or applies anything in QBO (0.3).

### D4.3 Flag listing by level

D4.3.1 At each close the flag listing shows every open flag in three sections, in this order: blocks the close; needed before a filing; information. Each flag shows ID, type, addressee, amount, date asked, age in working days, carry count and the AI's proposed treatment.

D4.3.2 The month may be locked only when no flag at level blocks the close is open, except flags carried under A4.5 by the reviewer's written decision. A Pending flag is carried only within A4.5.4.

### D4.4 Report pack

The report pack for each month holds:
1. Income statement for the month and year to date, accrual basis, with prior month and same month prior year; the cash basis report view as well where S06 asks for it, with the statement that it is a QBO report view and no entry supports it (0.2.2).
2. Balance sheet at the month end with the prior month end.
3. Job profitability by Project for Projects completed in the month, and the contract measurement schedule for open Projects (D3.7) showing contract price, estimated cost, cost to date, progress, earned revenue, billings, the contract asset or liability, and any provision for losses on the contract (D3.22). Job profit for a Project is its 4xxxx revenue lines less its 5xxxx job cost lines. A 69100 Credit loss expense line carried on the Project under the PT5 exception (A1.3) is overhead (A3.1.2) and is not deducted; it is shown in a separate column as credit loss written off, less any recovered, on that Project. Where QBO's project profitability report includes 69100 lines in the Project's profit `[VERIFY]`, the AI preparer prepares the job profit figure from the 4xxxx and 5xxxx lines instead and states this in the pack, so that the owner knows why the pack may differ from the QBO project report.
4. Receivables aging and payables aging; invoices past S25.
5. Listings carried from Part C: unapplied customer deposits by job (C1.3); retainage receivable and payable by job with release condition and date (C1.7, C2.6); plans with visits owed (C1.11); warranty cost by job (C1.16); total personal charges on business accounts (C3.3); Due to owner and Due from owner by owner; supplier credits unused for S24 days (C2.15), with any supplier credit marked "refunded, link pending" under C2.13 shown in a separate list with the refund it pairs with and not put to the owner as unused; on that separate list, a pair still under the C2.13 Question open to the reviewer is marked as such, and a pair the reviewer has recorded in writing as matched and to stay open in QBO (C2.13, record (b)) shows the date of that record (C2.15); manufacturer warranty credits in 11400 Supplier credits expected: warranty, with those not received S24 days after the date of written approval marked (C1.18); undeposited items (C4.1).
6. Open flags by level (D4.3), the accountant question list, and where S09 is "none", the written notice under 0.4.3.
7. Close journals posted, and journals not posted with the reason (including missing accountant figures, whether depreciation is recorded, and whether it follows a tax basis schedule, D3.4).
8. Corrections to locked months above S15 (D3.17).
9. Reconciliation summary: each R01 to R27 with pass or fail.
10. The reviewer's signed close record (D4.5) and the rulebook version in force.
11. In December and January, the 1099 tracking list (C5.7).

### D4.5 Close record

The reviewer signs a close record stating: client; month; rulebook version; that the reviewer posted and edited no entry in the month; reconciliations reviewed; close journals reviewed; flags carried with reasons; date and time of lock. The record is kept in the close file.

### D4.6 Lock

D4.6.1 Only the reviewer locks the month, by setting QBO's closing date to the last day of the month with the closing date password (A1.4.5).

D4.6.2 The close file (workpapers, statements, evidence links, register, flag listing, report pack, close record) is saved read only in the Ledger Desk document store on the day of lock.

D4.6.3 A locked month is never reopened, except by the reviewer for the accountant's fiscal year end entries under A1.4.6 and D1.4.2.

---

## D5 Controls

### D5.1 Materiality

D5.1.1 **S15 materiality** decides: which statement movements the reviewer must see explained (D4.2.2); which supplier statement differences block the close (C2.12, R11); the cap on carrying Pending items (A4.5.4); the flag level for an expected loss on a contract and for a loss provision left on a completed Project (D3.22); which corrections to locked months are shown in the pack (D3.17); which count differences are asked about (D3.11); and, where S19 is blank, which open jobs are measured (D3.7).

D5.1.2 **S17 prepaid and accrual limit** decides which costs are deferred or accrued (C2.16, D3.1, D3.2, D3.8, D3.15).

D5.1.3 **Never subject to materiality.** Bank, card, loan, processor, undeposited funds, payroll clearing and sub ledger reconciliations must agree to the cent (D2). Every Pending item is listed whatever its size. Materiality never permits an entry without evidence or a balancing amount (D0.4).

### D5.2 AI confidence threshold

D5.2.1 The AI states a confidence from 0 to 1 for every entry, including every close journal (A2.6). Nothing below S18 posts automatically; A2.6.3 applies, and a close journal below S18 is held under D0.3.

D5.2.2 Confidence never overrides a rule: an entry at or above S18 that fails any posting test is not saved.

D5.2.3 These entries are never posted on the AI's confidence alone, whatever the score, and need the written authority stated: corrections to locked months (reviewer, D3.17); write offs and recoveries (owner and accountant, D3.13, C1.21); clearing of 14900, 25500 or 39100 (the answer or direction, D3.18, D3.19, C4.13; A3.2.2 items 1 and 2); clearing of a difference left in 24100 for a return period (the accountant's written direction, C5.6, A3.2.2 item 3); any entry to an equity account other than through C3.1 to C3.6 (accountant, D3.20, or D3.18 under A3.2.2 item 2); provisions for losses on contracts (accountant, D3.22); the estimate inputs E and U in D3.7 (owner); entries posted during an A1.4.6 reopening (accountant's document and reviewer).

D5.2.4 Each quarter Ledger Desk reviews the entries posted at or above S18 that the reviewer later corrected, and records whether S18 should change under 0.5.6 (A2.6.4).

### D5.3 Segregation of duties

| Duty | AI preparer | Human reviewer | Owner | Accountant | Ledger Desk |
|---|---|---|---|---|---|
| Post entries and close journals | Yes | No | No, during an open month without telling Ledger Desk | No; gives entries in writing | No |
| Review a month and sign the close record | No | Yes, only for a month in which they posted nothing | No | No | No |
| Lock the month, hold the closing date password and operate the A1.4.6 reopening | No | Yes | No | No | No |
| Set owner, accountant and Ledger Desk settings | No | Records changes only | Owner settings | Accountant settings | Ledger Desk settings |
| Approve account extensions (B4) | No | Yes | No | No | No |
| Create, edit or remap QBO items (B1.4) | Never | Approves at setup | No | No | Creates at setup |
| Decide tax matters | No | No | No | Yes | No |
| Approve write offs | No | No | Yes (collection stopped) | Yes (item and account) | No |
| Initiate, approve or release any payment from the client's accounts | Never | Never | Yes | No | Never |
| Change this rulebook | No | No | No | No | Proposes; the rulebook approver approves (0.7) |

D5.3.1 Ledger Desk and the AI preparer never hold payment authority, signing rights or the ability to move money on any client account (0.3, C0.8). Bank and card connections used for feeds are read only.

D5.3.2 One human may not be both preparer and reviewer of a month. If only one human is available, the month does not close (0.3.1).

### D5.4 Rule change control

D5.4.1 Changes follow 0.7: Ledger Desk proposes in writing; the rulebook approver, acting by role and never the person who drafted the change, approves the wording; the change gets a new version number and an effective date on the first day of a month; it never applies to a locked month.

D5.4.2 **Version numbering.** The rulebook is versioned "LedgerDesk_Rulebook_vN". Each approved change raises N by one. The change log records: version, effective date, rule changed, old wording, new wording, reason, effect on Part B and the client settings register, proposer, approver role and date.

D5.4.3 **In force per month.** Each close record states the version in force for the month (0.7.4). The AI preparer never applies a version whose effective date is later than the first day of the month being prepared.

D5.4.4 **No change on the spot.** A gap found during a close is handled by the flag system and reported to Ledger Desk (0.7.5); no rule, setting, account or item is created to close a month.

D5.4.5 **Settings and standing instructions** change only under 0.5.6 and 0.6, by the reviewer recording the setter's written value; each change is logged with date, setter and document.

### D5.5 Audit trail and document retention

D5.5.1 QBO's audit log is never turned off. The AI preparer works under its own QBO user, used by nothing else, so the audit log separates AI entries from human ones.

D5.5.2 Every AI entry records, in its memo or the Ledger Desk posting log: the Part C or D rule applied, the class, the confidence, the rulebook version and the evidence reference.

D5.5.3 Evidence is attached in QBO or linked under A4.7.1. The close file for each month is kept read only from the lock date (D4.6.2).

D5.5.4 **Retention.** Evidence, close files, the client settings register, standing instructions, flag records and the change log are kept for the period in S36 after the end of the fiscal year they relate to, and longer where the accountant states in writing that a record is needed. Nothing is deleted while a question on it is open.

### D5.6 Access to QBO

D5.6.1 **Users.** The AI preparer's user has the rights needed to enter transactions and run reports and no company administrator rights; it cannot change the closing date, users, items, or company settings `[VERIFY QBO user roles in Plus and Advanced that give transaction rights without settings rights]`. The reviewer holds the closing date password. The owner remains the QBO primary administrator as the subscription holder. The accountant uses QBO's accountant user. Every user signs in with multi factor authentication.

D5.6.2 **Changes in access.** A Ledger Desk person who leaves or changes role has QBO access removed on the day Ledger Desk learns of it. Each quarter the reviewer lists the client's QBO users and connected apps and confirms each to the owner in writing.

D5.6.3 **Connected apps.** Only apps the owner has listed in writing may be connected; each app's entries are tested like any other (A2.1.1); an app found posting to an account outside Part B is a Question open to the reviewer, level blocks the close (B3.1).

D5.6.4 **Entries by others.** Any entry by the owner, the accountant or another user in an open month is tested at the close (D4.2.3 item 6); any change to a locked month found by R18, other than entries logged under A1.4.6, is a Question open to the reviewer, level blocks the close, and is reported to the owner in writing.

### D5.7 Period lock

D5.7.1 Each month is locked by the reviewer on the close record date (D4.6). The closing date always equals the last day of the most recent locked month, except during an A1.4.6 reopening, which ends the same day.

D5.7.2 The closing date password is held only by the client's reviewer and one Ledger Desk person named as backup reviewer; it is changed when either changes. It is never given to the AI preparer or the owner.

D5.7.3 QBO allows an administrator to override the closing date. The control is detection: R18 at every close, and D5.6.4.

D5.7.4 Entries dated in a locked month are never made; A1.4.2 and D3.17 apply, and A1.4.6 with D1.4.2 for the accountant's fiscal year end entries.

---

## Source substance carried into Part D

| Source | Substance | Where in Part D |
|---|---|---|
| 10 Closing a month (1) | Bank, card and loan accounts reconcile to statements | R01, R03, R04 |
| 10 (2) | Nothing uncategorized | R18 |
| 10 (3) | Clearing accounts at zero or each item explained with age | R05, R06, R07, R08, R16 |
| 10 (4) | Receivables and payables agree with customer and supplier lists; deposits and retainage checked job by job | R10, R11, R12, R13 |
| 10 (5) | Sales tax and payroll accounts agree with returns filed or amounts built up | R08, R09 |
| 10 (6) | Job costs and month end entries posted, including wages earned but unpaid | D3 catalogue; D3.2 |
| 10 (7) | A person, not an AI and not the preparer, reads the income statement and balance sheet against last month | D4.2 |
| 10 (8) | Every flag listed by level; nothing blocking open except carried items | D4.3 |
| 10 (closing words) | Month locked, reports saved; target tenth working day | D4.6, D4.4, D1.1 (S26) |
| 0a Flags | Carry; locked month corrections in the open month | D4.3; D3.17 |
| 0b Setup sheet | The answers the rules need are recorded on the setup sheet, each line saying who answers it; an empty line is never guessed | Every setting cited in Part D, including the close deadlines and age windows: D1.1.3 and D1.2 (S37, S38), D3.8 (S41), D4.2.3 item 2 (S42) |
| 1 Customer deposits | Unapplied deposits listed by job | R12; D4.4 item 5 |
| 2 Retainage | Listed by job with release condition and date | R13; D4.4 item 5 |
| 3 Equipment and materials | No depreciation by the AI; accountant supplies it | D3.4, D3.6 |
| 5 Personal bill | Month end report shows the total | D4.4 item 5 |
| 9 Warranty callback | Warranty cost by job in the month end report | D4.4 item 5; D3.10 |
| 14 Supplier credits | Unused after 90 days listed at the close | R25; D4.4 item 5 (S24) |
| 15 Loan payments | Loan balance agrees to the lender's statement at each close | R04 |
| 16 Card processing fees | Clearing returns to zero; anything left listed with age | R05, R06, D3.14 |
| 22 Maintenance plans | Plans with visits owed listed at each month end | R14; D3.9 |
| 23 Supplier bills | Bills not arrived listed, never guessed; statements compared | D3.1; R11 |
| 24 Cash and checks | Items older than ten working days asked about | R07 (S23) |

**Added for R7 (no source rule):** every journal in D3, including D3.22; the close calendar (D1); reconciliations R02, R14, R15 and R17 to R27; controls D5 (C4).

**Not carried forward:** nothing from source rule 10 is dropped. The source's "nothing uncategorised" is kept as R18 with US spelling. Account names cited in Part D follow the source names restored in Part B (61100 Unassigned labor, 11400 Supplier credits expected: warranty, 49100 Returns and allowances).
