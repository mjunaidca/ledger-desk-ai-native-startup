---
type: Policy
title: "Stage billing with retainage held back"
description: "Record retainage apart from ordinary receivables, keep a list by job with its release terms, and test that it is not income on a cash-basis report."
status: draft
sources:
  - { id: p538, resource: "https://www.irs.gov/publications/p538", title: "IRS Publication 538 (01/2022), Accounting Periods and Methods: Cash Method, Income; Accrual Method, Advance Payments (opened 5 Dec 2026)" }
  - { id: fasb, resource: "https://storage.fasb.org/PCC-PublicMeeting-Topic4-RetainageEducationalPaper-20250306.pdf", title: "FASB staff educational paper, Topic 606: Presentation and Disclosure of Retainage for Construction Contractors, 6 March 2025; staff views, not an official FASB position (opened 5 Dec 2026)" }
  - { id: case, resource: "https://quickbooks.intuit.com/learn-support/en-us/reports-and-accounting/p-l-showing-contractor-retention-is-paid-when-it-has-not-yet/00/1378103", title: "QuickBooks Community, public post, January 2024 (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
---

**Rule.** On a stage invoice with retainage, record the full stage as income (accrual basis), the part due now in Accounts Receivable and the part held back in Retainage Receivable. Keep a list of retainage by job with the amount, the release condition and the expected date. On release, move it to Accounts Receivable, then to Bank when paid. For a subcontractor's bill, record the full amount as job cost, the part payable now in Accounts Payable and the part held back in Retainage Payable. On the cash basis, retainage must not appear as income until it is received: check this on a cash-basis profit and loss once, in the owner's own software, at setup.

**Real case.** In January 2024 a contractor invoiced $10,000 for a foundation; the project owner held back $1,000 (10%) and paid $9,000. The contractor's cash-basis profit and loss still showed the full $10,000 as paid, and the contractor feared having over-reported income on its tax returns.[^case]

**Worked example (made-up numbers unless it says "from that case").** Second stage billed at $40,000 with 10% held: Accounts Receivable $36,000, Retainage Receivable $4,000, income $40,000. A subcontractor bills $10,000 on the same job with 10% held: job cost $10,000, Accounts Payable $9,000, Retainage Payable $1,000.

**Why.** Retainage is earned but cannot be collected yet, so left inside ordinary receivables it overstates what can be collected this month, and without a list old retainage is never chased. A cash-method business counts income only when received.[^p538] Under US accounting standards a right to payment that still depends on something other than time passing is a contract asset, not a receivable;[^fasb] that matters when a lender or bonding company asks for statements under those standards, and is the accountant's call.

**When to stop and ask.** The release terms are not known. Retainage is unpaid 60 days after the job is finished. The customer holds back more than the contract allows, which is a dispute and not retainage. How income on a long job is spread for tax. A lender or bonding company asks for statements under US accounting standards: ask the accountant whether conditional retainage is shown as a contract asset.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist's round 2 comment on the first draft was "CHANGE: Distinguish contract assets from receivables."; the finalist has not seen this wording.*

[^p538]: IRS Publication 538 (01/2022), Accounting Periods and Methods: Cash Method, Income; Accrual Method, Advance Payments (opened 5 Dec 2026) https://www.irs.gov/publications/p538
[^fasb]: FASB staff educational paper, Topic 606: Presentation and Disclosure of Retainage for Construction Contractors, 6 March 2025; staff views, not an official FASB position (opened 5 Dec 2026) https://storage.fasb.org/PCC-PublicMeeting-Topic4-RetainageEducationalPaper-20250306.pdf
[^case]: QuickBooks Community, public post, January 2024 (opened 5 Dec 2026) https://quickbooks.intuit.com/learn-support/en-us/reports-and-accounting/p-l-showing-contractor-retention-is-paid-when-it-has-not-yet/00/1378103
