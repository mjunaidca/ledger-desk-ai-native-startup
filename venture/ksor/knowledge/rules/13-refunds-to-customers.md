---
type: Policy
generated: { by: "claude-code/fable-5.2", at: 2026-12-05T10:52:18Z }
title: "Refunds to customers"
description: "Record a refund to a customer against the invoice, overpayment or deposit it belongs to, link it to the credit, and never treat it as an expense."
status: stable
sources:
  - { id: sc, resource: "https://www.irs.gov/pub/irs-prior/i1040sc--2025.pdf", title: "IRS, 2025 Instructions for Schedule C (Form 1040), line 2 (opened 5 Dec 2026)" }
  - { id: case, resource: "https://quickbooks.intuit.com/community/payments-3/customer-refunds-18465", title: "QuickBooks Community, public post, January 2024 (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-05T11:00:07Z }
---

**Rule.** A refund for work or materials reduces the income of the job it came from, as returns and allowances, linked to the original invoice and recorded in the current open month. Where sales tax was charged on that invoice, the tax share of the refund reduces Sales Tax Payable. A refund of an overpayment or of a deposit clears the customer's credit or Customer Deposits and changes no income. In every case the refund payment is linked to the credit, so the customer's balance returns to zero. A refund is never an ordinary expense.

**Real case.** In January 2024 a business mailed a refund check to a customer who had overpaid, and the overpayment still showed as a credit on the customer's account.[^case]

**Worked example (made-up numbers unless it says "from that case").** A customer is refunded $150 for a part that was not needed: the job's income falls by $150, linked to the original invoice, and the customer's balance is zero.

**Why.** Sales returns and allowances are reported as their own line that reduces gross receipts, not among the expenses.[^sc]

**When to stop and ask.** The refund has no matching invoice, overpayment or deposit. It looks like the settlement of a dispute. The card processor took the money back itself (a chargeback).

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist answered APPROVE to the first draft in round 2; that answer does not cover this wording, which the finalist has not seen.*

[^sc]: IRS, 2025 Instructions for Schedule C (Form 1040), line 2 (opened 5 Dec 2026) https://www.irs.gov/pub/irs-prior/i1040sc--2025.pdf
[^case]: QuickBooks Community, public post, January 2024 (opened 5 Dec 2026) https://quickbooks.intuit.com/community/payments-3/customer-refunds-18465
