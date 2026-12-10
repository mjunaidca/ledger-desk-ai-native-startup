---
type: Policy
generated: { by: "claude-code/opus-5.5", at: 2026-12-10T03:51:38Z }
title: "A2 Categorization"
description: "Ledger Desk Rulebook v1, section A2: Categorization."
status: stable
sources:
  - { id: rulebook, resource: "https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md", title: "Ledger Desk Rulebook v1, section A2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-10T06:24:33Z }
---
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

---

*Source: Ledger Desk Rulebook v1, section A2, line 273, text unchanged.[^rulebook] Written and approved by Ledger Desk's committed expert, a qualified chartered accountant, as reported by the founder; the expert's messages are kept outside Git. Split into this document by Claude on 2026-12-10.*

[^rulebook]: Ledger Desk Rulebook v1, section A2 (SHA-256 7b9bb08f4a5981b19e98681e32404297fea00fda1fd31fcea31533dd7d612c02) https://github.com/mjunaidca/ledger-desk-ai-native-startup/blob/main/venture/docs/rulebook/LedgerDesk_Rulebook_v1.md
