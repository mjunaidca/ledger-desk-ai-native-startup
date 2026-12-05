---
type: Policy
generated: { by: "claude-code/fable-5.2", at: 2026-12-05T10:52:18Z }
title: "A personal bill paid on the business card"
description: "Record a personal bill paid from the business as money the owner took out, never as a business expense, and show the monthly total."
status: stable
sources:
  - { id: p583, resource: "https://irs.gov/publications/p583", title: "IRS Publication 583 (12/2024), Starting a Business and Keeping Records (opened 5 Dec 2026)" }
  - { id: pay, resource: "https://www.irs.gov/businesses/small-businesses-self-employed/paying-yourself", title: "IRS, Paying yourself (updated 8 May 2026, opened 5 Dec 2026)" }
  - { id: case, resource: "https://quickbooks.intuit.com/learn-support/en-us/reports-and-accounting/accounting-for-owner-expenses/01/674427", title: "QuickBooks Community, public post, September 2020 (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-05T10:59:55Z }
---

**Rule.** A personal bill paid from a business account or card is not a business expense. For a sole proprietor, record it as Owner's Draw. For a partnership or corporation, record it in the owner account named on the setup sheet. If the owner repays the business, record the repayment against the same account. Suppliers on the owner's list of personal suppliers (setup sheet) are recorded this way without asking; for anything else that might be personal, ask the owner. The month-end report shows the total of personal bills paid by the business.

**Real case.** In September 2020 the person keeping the books of an owner-run business wrote that the business had paid some of the owner's personal expenses, which the owner has to pay back, and asked whether to record them as an owner draw.[^case]

**Worked example (made-up numbers unless it says "from that case").** A family streaming subscription of $22.99 on the business card, from a supplier on the owner's personal list: Owner's Draw $22.99.

**Why.** Business and personal money should be kept apart,[^p583] and a loan from a corporation to its officer should look like a real loan, with interest and repayment.[^pay] A growing monthly total matters more than any single bill, most of all in a corporation.

**When to stop and ask.** The business type is unknown. The owner says the cost is partly for the business (rule 8). In a corporation, the monthly total keeps rising: list it for the accountant.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist answered APPROVE to the first draft in round 2; that answer does not cover this wording, which the finalist has not seen.*

[^p583]: IRS Publication 583 (12/2024), Starting a Business and Keeping Records (opened 5 Dec 2026) https://irs.gov/publications/p583
[^pay]: IRS, Paying yourself (updated 8 May 2026, opened 5 Dec 2026) https://www.irs.gov/businesses/small-businesses-self-employed/paying-yourself
[^case]: QuickBooks Community, public post, September 2020 (opened 5 Dec 2026) https://quickbooks.intuit.com/learn-support/en-us/reports-and-accounting/accounting-for-owner-expenses/01/674427
