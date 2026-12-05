---
type: Policy
title: "Payments to subcontractors and the year-end 1099"
description: "Record subcontractor payments on the job under the subcontractor's own name, keep the W-9, the insurance certificate and yearly totals by payment group, and leave the 1099 filing to the owner's accountant."
status: draft
sources:
  - { id: i1099, resource: "https://www.irs.gov/instructions/i1099mec", title: "IRS Instructions for Forms 1099-MISC and 1099-NEC (Rev. 12/2026), opened 5 Dec 2026" }
  - { id: zelle, resource: "https://www.zelle.com/faq/how-to-use", title: "Zelle, Using Zelle: frequently asked questions (opened 5 Dec 2026)" }
  - { id: case, resource: "https://quickbooks.intuit.com/learn-support/en-us/employees-and-payroll/how-can-i-fix-this-contractor-1099-issue/00/471902", title: "QuickBooks Community, public post, January 2020 (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
---

**Rule.** Record each subcontractor payment as subcontractor cost on its job, under that subcontractor's own name. Before the first payment, ask the owner for the subcontractor's Form W-9 and certificate of insurance. If either is missing, record the cost as usual, open a question, "W-9 missing" or "insurance missing" (rule 0a), and tell the owner before the next payment. Ledger Desk does not make payments; when it sees a subcontractor's bill before it is paid and the W-9 is missing, it tells the owner before the payment goes out. Keep a calendar-year total per subcontractor in two groups: direct payments (cash, cheque, bank transfer, Zelle) and processor payments (card, and apps that act as a processor). An app Ledger Desk cannot place goes to the accountant. The reporting level for each tax year comes from the setup sheet, where the accountant confirms it; it is never a number fixed in this rule. Send the accountant a running list in December and the final list on the first working day of January. The accountant decides who gets a Form 1099-NEC and files it.

**Real case.** In January 2020 a business found that $7,650 paid by check to one contractor during 2019 had been recorded under a general label instead of the contractor's own name, so the contractor's 1099 was missing payments.[^case]

**Worked example (made-up numbers unless it says "from that case").** An electrician subcontractor is paid $1,500 by bank transfer in April and $900 by Zelle in September: $2,400 in direct payments for 2026, above the setup sheet's level for 2026 of $2,000, on the January list.

**Why.** For tax years beginning after 2025, a Form 1099-NEC is generally required for nonemployee compensation of $2,000 or more, an amount that may be adjusted for inflation from 2027, which is why the level is a setup line and not part of the rule; payments to corporations are generally exempt (attorneys' fees are not), and payments made with a credit card or payment card are not reported on Form 1099-NEC.[^i1099] Zelle says it does not report transactions on its network to the IRS and does not issue Forms 1099-K,[^zelle] so a Zelle payment is grouped with cheques and transfers. The test is on the year's total per payee, so only a running total kept all year can answer it. Collecting an insurance certificate with the W-9 is trade practice, for the reviewer to confirm; no official source was opened for it.

**When to stop and ask.** Always for the filing. A subcontractor whose tax class is unclear. A worker paid like a subcontractor who works set hours with the contractor's tools, since whether that person is an employee is the accountant's question. Whether to hold back tax from a subcontractor with no W-9.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist's round 2 comment on the first draft was "CHANGE: Add payment methods and configurable 1099 thresholds."; the finalist has not seen this wording.*

[^i1099]: IRS Instructions for Forms 1099-MISC and 1099-NEC (Rev. 12/2026), opened 5 Dec 2026 https://www.irs.gov/instructions/i1099mec
[^zelle]: Zelle, Using Zelle: frequently asked questions (opened 5 Dec 2026) https://www.zelle.com/faq/how-to-use
[^case]: QuickBooks Community, public post, January 2020 (opened 5 Dec 2026) https://quickbooks.intuit.com/learn-support/en-us/employees-and-payroll/how-can-i-fix-this-contractor-1099-issue/00/471902
