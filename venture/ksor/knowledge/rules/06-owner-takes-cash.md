---
type: Policy
title: "The owner takes money out"
description: "Record money the owner takes out, including personal tax paid from the business, according to the business type on the setup sheet."
status: draft
sources:
  - { id: p334, resource: "https://www.irs.gov/publications/p334", title: "IRS Publication 334 (2025), Tax Guide for Small Business (opened 5 Dec 2026)" }
  - { id: pay, resource: "https://www.irs.gov/businesses/small-businesses-self-employed/paying-yourself", title: "IRS, Paying yourself (updated 8 May 2026, opened 5 Dec 2026)" }
  - { id: scorp, resource: "https://www.irs.gov/businesses/small-businesses-self-employed/S-Corporation-Compensation-and-Medical-Insurance-Issues", title: "IRS, S Corporation Compensation and Medical Insurance Issues (updated 3 Mar 2026, opened 5 Dec 2026)" }
  - { id: case, resource: "https://quickbooks.intuit.com/learn-support/en-us/banking/owner-s-draw-corporation-for-personal-income-tax/00/1527073", title: "QuickBooks Community, public post, February 2025 (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
---

**Rule.** Record the business type on the setup sheet. For a sole proprietor, including a single-member LLC not taxed as a corporation, money the owner takes out is Owner's Draw. For a partner, including a member of a multi-member LLC, it is that partner's draw; a fixed regular payment to a partner for their work is not a draw, and is recorded as the accountant directs, with a question open until then. For a corporation, the owner's wages are recorded from the payroll report (rule 19) and any other money taken out goes to the owner account the accountant named; until one is named, it is pending. Personal income tax paid from a business account, by transfer or straight to the tax office, is recorded the same way as money taken out.

**Real case.** In February 2025 the owner of a corporation was moving money every week from the business checking account to a personal savings account for personal income tax, and asked whether to record it as an expense paid to the tax office or as a transfer.[^case] Under this rule it is money the owner took out, not an expense.

**Worked example (made-up numbers unless it says "from that case").** The owner of a single-member LLC transfers $3,000 to a personal account, and the business account pays $1,800 of the owner's estimated personal income tax: Owner's Draw $4,800, no tax expense.

**Why.** A single-member LLC is generally disregarded as separate from its owner for income tax.[^p334] Partners are not employees and get no Form W-2, while a corporate officer is generally an employee.[^pay] How much an S corporation owner is paid in wages before other money is taken out is a tax matter the IRS can challenge,[^scorp] so Ledger Desk records what happened and does not say how an owner should be paid.

**When to stop and ask.** Any corporation with no owner account named. Any question of how much the owner should be paid. Tax the business pays to a state on its owners' behalf, which may be the business's own tax and not money taken out. Health insurance or retirement payments the business makes for the owner.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist's round 2 comment on the first draft was "CHANGE: Make owner transactions entity-aware."; the finalist has not seen this wording.*

[^p334]: IRS Publication 334 (2025), Tax Guide for Small Business (opened 5 Dec 2026) https://www.irs.gov/publications/p334
[^pay]: IRS, Paying yourself (updated 8 May 2026, opened 5 Dec 2026) https://www.irs.gov/businesses/small-businesses-self-employed/paying-yourself
[^scorp]: IRS, S Corporation Compensation and Medical Insurance Issues (updated 3 Mar 2026, opened 5 Dec 2026) https://www.irs.gov/businesses/small-businesses-self-employed/S-Corporation-Compensation-and-Medical-Insurance-Issues
[^case]: QuickBooks Community, public post, February 2025 (opened 5 Dec 2026) https://quickbooks.intuit.com/learn-support/en-us/banking/owner-s-draw-corporation-for-personal-income-tax/00/1527073
