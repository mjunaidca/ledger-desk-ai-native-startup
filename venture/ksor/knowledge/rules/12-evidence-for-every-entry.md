---
type: Policy
generated: { by: "claude-code/fable-5.2", at: 2026-12-05T10:52:18Z }
title: "Evidence for every entry"
description: "Link every entry to a document that shows what was bought or sold, and list the ones that have none."
status: stable
sources:
  - { id: p583, resource: "https://irs.gov/publications/p583", title: "IRS Publication 583 (12/2024), Starting a Business and Keeping Records (opened 5 Dec 2026)" }
  - { id: case, resource: "https://quickbooks.intuit.com/learn-support/en-us/reports-and-accounting/missing-receipt-report/00/488112", title: "QuickBooks Community, public post, February 2020 (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-05T11:00:06Z }
---

**Rule.** Every entry links to a supporting document that shows what was bought or sold: a receipt, an invoice, a paid bill or a deposit slip. Bank fees, interest and transfers between the business's own accounts need only the bank line. A payment with no document is recorded from the bank line under that supplier's usual category on the setup sheet, flagged "no document", and added to a weekly list for the owner. The month's close lists every entry still without a document (rule 10).

**Real case.** In February 2020 a business owner who tried to attach a receipt or invoice to every expense wanted a report of the expenses that had none.[^case]

**Worked example (made-up numbers unless it says "from that case").** A $312.40 card charge at a supply house has no receipt. That supplier's usual category is job materials: it is recorded there, flagged "no document", with no job until the receipt shows one.

**Why.** Supporting documents include sales slips, paid bills, invoices, receipts, deposit slips and canceled checks, and they matter because they support the entries in the books and on the tax return.[^p583] A card slip that shows only a total is weak evidence, because it does not show what was bought.

**When to stop and ask.** A payment above the level on the setup sheet has no document after 30 days: listed for the accountant. A supplier has no usual category: pending.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist's round 2 comment on the first draft was "CHANGE: Add evidence exceptions and escalation."; the finalist has not seen this wording.*

[^p583]: IRS Publication 583 (12/2024), Starting a Business and Keeping Records (opened 5 Dec 2026) https://irs.gov/publications/p583
[^case]: QuickBooks Community, public post, February 2020 (opened 5 Dec 2026) https://quickbooks.intuit.com/learn-support/en-us/reports-and-accounting/missing-receipt-report/00/488112
