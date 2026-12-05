---
type: Policy
generated: { by: "claude-code/fable-5.2", at: 2026-12-05T10:52:18Z }
title: "Refunds and credits from suppliers"
description: "Record a supplier's refund or credit as a reduction of the same job's material cost, never as income, and list unused credits."
status: stable
sources:
  - { id: case, resource: "https://quickbooks.intuit.com/learn-support/en-us/other-questions/how-to-book-a-refund-from-a-vendor-against-a-customer-if-i-am/00/1279250", title: "QuickBooks Community, public post, about June 2023 (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-05T11:00:08Z }
---

**Rule.** When materials go back to a supplier, record the refund or credit against the same job and cost account as the original purchase, including any tax refunded, so the job's material cost falls. A restocking fee stays as a cost of the job. A supplier rebate that belongs to no job reduces material cost in general. A supplier refund is never income. A credit to be used later stays as a supplier credit until used; credits unused after 90 days are listed at the close.

**Real case.** Around June 2023 a general contractor bought $212.35 of materials for a remodel and returned $83.36 of them; the refund went to the bank account, and the contractor asked how to record it against the job.[^case]

**Worked example (made-up numbers unless it says "from that case").** From that case: the job's material cost is $212.35 less $83.36, that is $128.99.

**Why.** A refund from a supplier gives back part of a cost; treating it as income would overstate both the job's cost and the business's sales. This is practice; no official source was opened for it.

**When to stop and ask.** The refund cannot be matched to a purchase or a job. The returned materials were already billed to the customer on a cost-plus or time-and-materials job, so the customer may be owed a credit.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist answered APPROVE to the first draft in round 2; that answer does not cover this wording, which the finalist has not seen.*

[^case]: QuickBooks Community, public post, about June 2023 (opened 5 Dec 2026) https://quickbooks.intuit.com/learn-support/en-us/other-questions/how-to-book-a-refund-from-a-vendor-against-a-customer-if-i-am/00/1279250
