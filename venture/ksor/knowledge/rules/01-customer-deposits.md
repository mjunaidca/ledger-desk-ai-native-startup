---
type: Policy
generated: { by: "claude-code/fable-5.2", at: 2026-12-05T10:52:18Z }
title: "A customer's deposit before the job starts"
description: "Always record a deposit taken before the work as money owed to the customer, apply it at the invoice, and give the accountant a list of open deposits for tax."
status: stable
sources:
  - { id: p538, resource: "https://www.irs.gov/publications/p538", title: "IRS Publication 538 (01/2022), Accounting Periods and Methods: Cash Method, Income; Accrual Method, Advance Payments (opened 5 Dec 2026)" }
  - { id: case, resource: "https://quickbooks.intuit.com/learn-support/en-us/reports-and-accounting/deposits-down-payments/00/485386", title: "QuickBooks Community, public post, date not shown (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-05T10:59:52Z }
---

**Rule.** A deposit received before work starts is always recorded in the books as Customer Deposits, a liability, against the customer and the job, whichever method the tax return uses. When the job is invoiced, the deposit is applied to that invoice; only then is it income in the books. When a deposit counts as income for tax is the accountant's question, kept apart from the books: at each month-end and year-end Ledger Desk lists the deposits received and not yet applied, job by job, so the accountant can make the tax adjustment outside the books. Ledger Desk never changes a book entry to match a tax method. A deposit returned to the customer reduces Customer Deposits and changes no income. A deposit the contractor keeps after a cancelled job moves to income on the cancellation date.

**Real case.** A small construction business on the cash method took a $4,000 down payment, which pays for materials, recorded it as a liability and invoiced the customer for the materials. The poster wrote that the deposit seemed to cancel out the invoice, so it did not appear as a credit on the customer's statement, which showed $1,837.55 owed, and asked for a simple way to see what a customer has paid, what has been spent and the difference.[^case] The job-by-job list of deposits in this rule is that view.

**Worked example (made-up numbers unless it says "from that case").** Accrual basis. 3 March: Bank $6,000, Customer Deposits $6,000. 20 March: invoice for $12,000, so income $12,000; the $6,000 deposit is applied and Customer Deposits returns to zero; Accounts Receivable $6,000. Had the job not been invoiced by year end, the $6,000 would be on the accountant's list of open deposits.

**Why.** On the day the cash arrives the contractor still owes the work, so in the books nothing is earned yet. For tax, a cash-method business counts income when it is actually or constructively received.[^p538] So the books and the return can differ; keeping book accounting and tax recognition apart, with a list that bridges them, stops a tax method from distorting the books.

**When to stop and ask.** A deposit is more than 60 days old with no job started. A job is cancelled and the contract does not say who keeps the deposit. The books are on the cash basis: the accountant confirms how an applied deposit should show before the first one is recorded. The accountant has not confirmed they receive the list of open deposits.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist's round 2 comment on the first draft was "CHANGE: Separate book accounting and tax recognition."; the finalist has not seen this wording.*

[^p538]: IRS Publication 538 (01/2022), Accounting Periods and Methods: Cash Method, Income; Accrual Method, Advance Payments (opened 5 Dec 2026) https://www.irs.gov/publications/p538
[^case]: QuickBooks Community, public post, date not shown (opened 5 Dec 2026) https://quickbooks.intuit.com/learn-support/en-us/reports-and-accounting/deposits-down-payments/00/485386
