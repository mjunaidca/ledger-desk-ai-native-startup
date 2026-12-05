---
type: Policy
generated: { by: "claude-code/fable-5.2", at: 2026-12-05T10:52:18Z }
title: "A business bill the owner paid personally"
description: "Record a business bill the owner or an employee paid personally as an expense and as money owed back to them, cleared when they are repaid."
status: stable
sources:
  - { id: p583, resource: "https://irs.gov/publications/p583", title: "IRS Publication 583 (12/2024), Starting a Business and Keeping Records (opened 5 Dec 2026)" }
  - { id: case, resource: "https://quickbooks.intuit.com/community/Reports-and-accounting/Paid-business-expense-with-personal-account/m-p/139354", title: "QuickBooks Community, public post, date not shown (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-05T11:00:14Z }
---

**Rule.** When the owner pays a business bill with personal money, record the expense, with its receipt and on its job if it has one, and the same amount in Due to Owner, a liability. When the business pays the owner back, the repayment reduces Due to Owner: it is not a second expense and not a draw. If the owner says the amount will not be repaid, move it to the owner's capital account. A business bill paid by an employee is recorded the same way in Employee Reimbursements Due, cleared when the employee is repaid directly or through payroll (rule 19). For a partnership or corporation, use the accounts on the setup sheet. The month-end report shows the balance owed to the owner and to each employee.

**Real case.** A business owner paid a business expense from a personal account and asked how to pay themselves back without it looking like a draw.[^case] A repayment through Due to Owner cannot look like a draw.

**Worked example (made-up numbers unless it says "from that case").** The owner buys $95 of fittings for a job on a personal card: materials on that job $95, Due to Owner $95. On Friday the business transfers $95 to the owner: Due to Owner returns to zero.

**Why.** Business and personal money should be kept apart,[^p583] so each crossing between them is recorded as what it is. With a liability account the unpaid total is visible, and recording the repayment as an expense would count the cost twice.

**When to stop and ask.** No receipt shows the purchase was for the business (rule 12): no entry is made. The business is a corporation and the setup sheet has no reimbursement arrangement. Miles driven in a personal vehicle are not a bill and belong to rule 8.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist's round 2 comment on the first draft was "CHANGE: Distinguish owner contributions from reimbursements."; the finalist has not seen this wording.*

[^p583]: IRS Publication 583 (12/2024), Starting a Business and Keeping Records (opened 5 Dec 2026) https://irs.gov/publications/p583
[^case]: QuickBooks Community, public post, date not shown (opened 5 Dec 2026) https://quickbooks.intuit.com/community/Reports-and-accounting/Paid-business-expense-with-personal-account/m-p/139354
