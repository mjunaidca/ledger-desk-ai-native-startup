---
type: Policy
title: "Payroll run by a payroll provider"
description: "Record payroll from the provider's report: wages, employer taxes, workers' compensation and the fee as expenses, and amounts withheld as liabilities until paid over."
status: draft
sources:
  - { id: etr, resource: "https://www.irs.gov/businesses/small-businesses-self-employed/employment-tax-recordkeeping", title: "IRS, Employment tax recordkeeping (updated 12 Jun 2026, opened 5 Dec 2026)" }
  - { id: tfrp, resource: "https://www.irs.gov/TFRP", title: "IRS, Employment taxes and the Trust Fund Recovery Penalty (updated 11 Oct 2026, opened 5 Dec 2026)" }
  - { id: case, resource: "https://quickbooks.intuit.com/learn-support/en-us/employees-and-payroll/3rd-party-payroll/00/630858", title: "QuickBooks Community, public post, July 2020 (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
---

**Rule.** Record each payroll from the provider's report, not from the bank lines alone: gross wages, the employer's taxes, workers' compensation and the provider's fee each as their own expense; tax and other amounts withheld from employees (health insurance, retirement, child support, wage orders) as liabilities, cleared when the provider or the business pays them over; and reimbursements against Employee Reimbursements Due (rule 18). The bank lines for the run must add up to the report. A tax the provider does not pay over stays as a liability and is checked at the close. Ledger Desk never calculates payroll taxes or changes what the provider reported.

**Real case.** In July 2020 a company with one pay cycle a month, run by an outside payroll provider, listed one run: gross wages $520.00; employer taxes of $32.24, $3.12, $7.54 and $10.40, $53.30 in all; net pay $466.18; one $107.12 debit for all taxes, employee and employer; and an $87.91 fee. It asked how to record the tax debit and the fee, and who holds the tax liability when the provider debits the account.[^case]

**Worked example (made-up numbers unless it says "from that case").** From that case: wages expense $520.00; employer tax expense $53.30, as the post lists it; fee expense $87.91. Tax withheld from the employee is $520.00 less $466.18, that is $53.82, a liability cleared by the $107.12 tax debit ($53.82 plus $53.30). Cost to the business $661.21, equal to the three bank lines ($466.18, $107.12, $87.91).

**Why.** Tax withheld from employees is not the business's money or its cost: the IRS calls these trust fund taxes because the employer holds the employee's money in trust until it makes a federal tax deposit.[^tfrp] Employment tax records, including the amounts and dates of all wage payments, must be kept for at least four years.[^etr] The provider's report is that record; bank lines alone do not show what was wages, tax or fee.

**When to stop and ask.** The bank lines do not add up to the report, or there is no report: each bank line of the run goes to Payroll Clearing, a balance-sheet account, with a question open that blocks the close, for the owner or the provider. When the report arrives the amount is split into wages, taxes, fees and liabilities, and Payroll Clearing returns to zero. A tax notice, a corrected run or a penalty: for the accountant (rule 11).

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist's round 2 comment on the first draft was "CHANGE: Separate payroll liabilities from expenses."; the finalist has not seen this wording.*

[^etr]: IRS, Employment tax recordkeeping (updated 12 Jun 2026, opened 5 Dec 2026) https://www.irs.gov/businesses/small-businesses-self-employed/employment-tax-recordkeeping
[^tfrp]: IRS, Employment taxes and the Trust Fund Recovery Penalty (updated 11 Oct 2026, opened 5 Dec 2026) https://www.irs.gov/TFRP
[^case]: QuickBooks Community, public post, July 2020 (opened 5 Dec 2026) https://quickbooks.intuit.com/learn-support/en-us/employees-and-payroll/3rd-party-payroll/00/630858
