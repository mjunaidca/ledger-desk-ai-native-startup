---
type: Policy
generated: { by: "claude-code/fable-5.2", at: 2026-12-05T10:52:18Z }
title: "Card processing fees"
description: "Record card payments in full through a processor clearing account, take the fee from the processor's report, and never call an unexplained deduction a fee."
status: stable
sources:
  - { id: case, resource: "https://quickbooks.intuit.com/learn-support/en-us/banking/credit-card-processing-fee-deducted-from-credit-card-chrges/00/1169715", title: "QuickBooks Community, public post, November 2022 (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-05T11:00:12Z }
---

**Rule.** When a card processor pays out less than customers paid, record each customer's payment in full against its invoice, through a processor clearing account, and record the processor's fee as a processing-fee expense taken from the processor's own report. Payments less fees must equal the bank deposits, and the clearing account must return to zero once each payout arrives. At month end, any amount still in it is listed item by item with its age, and agreed to what the processor's report shows as not yet paid out. Never record only the net deposit as income. A deduction above the normal fee rate on the setup sheet is not recorded until the processor's report explains it. It may be a whole month's fees taken from one day's payout (a fee, recorded as one), the repayment of an advance or loan from the processor (reduces a loan balance, rule 15), a reserve the processor is holding (an asset, money still owed to the business), a chargeback or a refund to a customer (reduces income, rule 13), or the fee a finance company keeps on a customer-financed job, which is recorded as Customer Financing Fees against that job.

**Real case.** In November 2022 a business wrote that its processor had deducted credit card processing fees of $1,225.01 from one of its daily deposits of $6,093.44, and asked how to record the deposit.[^case] That is 20.1% of that day's payments, too much to be the fee on that day's cards alone. It may be a month's fees taken at once, or something else; the post does not say. Under this rule the processor's report decides, not the size of the gap.

**Worked example (made-up numbers unless it says "from that case").** Four customers pay $6,093.44 by card in one day. The processor's report shows fees of $182.80 (3%) and it deposits $5,910.64: customer payments $6,093.44, fee expense $182.80, bank $5,910.64, clearing back to zero.

**Why.** The customer's invoice is paid in full even though the bank receives less; recording the net would leave invoices looking unpaid and hide what card payments cost. Recording whatever is missing as a fee is the wrong habit: a large deduction has to be explained first. This is practice; no official source was opened for it.

**When to stop and ask.** A deduction above the normal rate, or one the report does not label: it stays in the clearing account with a question open that blocks the close. It is a question open and not pending (rule 0a), because Ledger Desk knows the processor kept the money and only its label is missing. A fee that cannot be told apart from a refund or a chargeback.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist's round 2 comment on the first draft was "CHANGE: Introduce processor clearing reconciliation."; the finalist has not seen this wording.*

[^case]: QuickBooks Community, public post, November 2022 (opened 5 Dec 2026) https://quickbooks.intuit.com/learn-support/en-us/banking/credit-card-processing-fee-deducted-from-credit-card-chrges/00/1169715
