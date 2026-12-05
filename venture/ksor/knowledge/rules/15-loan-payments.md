---
type: Policy
generated: { by: "claude-code/fable-5.2", at: 2026-12-05T10:52:18Z }
title: "Loan payments"
description: "Split every loan payment from the lender's statement into repayment, interest and other charges, and agree the loan balance to the lender at each close."
status: stable
sources:
  - { id: tc505, resource: "https://www.irs.gov/taxtopics/tc505", title: "IRS Topic no. 505, Interest expense (updated 9 Nov 2026, opened 5 Dec 2026)" }
  - { id: case, resource: "https://quickbooks.intuit.com/community/reports-accounting-69/vehicle-purchase-loan-payments-159648", title: "QuickBooks Community, public post, March 2020 (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-05T11:00:10Z }
---

**Rule.** A loan payment is split from the lender's statement or schedule: the part that repays the loan reduces the loan balance, a liability; interest is an expense; a late fee or other charge is its own expense. The whole payment is never one expense. The vehicle or equipment bought with the loan is an asset at its cost including sales tax, title and delivery, without the interest (rule 3). At each close, the loan balance agrees with the lender's statement.

**Real case.** In March 2020 a business bought a financed truck with $20,000 down, a loan of $108,723, total interest of $7,020.81 and payments of $1,929.08 a month, and asked whether the interest belongs in the value of the truck or is an interest expense each month.[^case]

**Worked example (made-up numbers unless it says "from that case").** A $1,500.00 equipment loan payment whose statement shows $120.00 of interest: loan balance falls by $1,380.00, interest expense $120.00.

**Why.** Interest is an amount paid for the use of borrowed money;[^tc505] repaying what was borrowed is not a cost, so only the interest and charges are expenses.

**When to stop and ask.** No statement or schedule shows the split: the whole payment is recorded against the loan balance with a question open that blocks the close, because the balance cannot agree with the lender until the split is known. The purchase included a trade-in. The agreement is a lease, a line of credit, an advance repaid out of card takings (rule 16), or a loan from the owner or family.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist answered APPROVE to the first draft in round 2; that answer does not cover this wording, which the finalist has not seen.*

[^tc505]: IRS Topic no. 505, Interest expense (updated 9 Nov 2026, opened 5 Dec 2026) https://www.irs.gov/taxtopics/tc505
[^case]: QuickBooks Community, public post, March 2020 (opened 5 Dec 2026) https://quickbooks.intuit.com/community/reports-accounting-69/vehicle-purchase-loan-payments-159648
