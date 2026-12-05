---
type: Policy
generated: { by: "claude-code/fable-5.2", at: 2026-12-05T10:52:18Z }
title: "One event, recorded once"
description: "Match each bank line to the entry that already records it, by amount, party and date, and never count a transfer, refund or deposit as income."
status: stable
sources:
  - { id: p583, resource: "https://irs.gov/publications/p583", title: "IRS Publication 583 (12/2024), Starting a Business and Keeping Records (opened 5 Dec 2026)" }
  - { id: case, resource: "https://quickbooks.intuit.com/learn-support/en-us/banking/duplicate-deposits-one-as-payment-and-one-as-deposit/00/1438027", title: "QuickBooks Community, public post, May 2024 (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-05T11:00:13Z }
---

**Rule.** Before recording a bank line, look for an entry that already records it, whether made by hand, by the bank feed or by the contractor's job software. Match first on the cheque number or invoice number. Without one, an entry matches when the amount and the other party are the same and the dates are within five days. A cheque can clear weeks after it was written, so a cheque stays open to match until it clears. If one matches, link the bank line to it; do not add a second entry. If two could match, ask. Money moved between the business's own accounts, including a payment from the bank account to a business credit card, is a transfer. Money the owner puts in goes to the owner account (rule 18); money from a lender goes to a loan (rule 15). A customer deposit (rule 1) and a supplier refund (rule 14) are not income. An insurance payout or a tax refund is not a sale either, and it is not pending, because Ledger Desk knows what it is. Until a rule covers them, each is recorded in a balance-sheet holding account, "Insurance and tax receipts: accountant to classify", with a question open, needed before a filing (rule 0a).

**Real case.** In May 2024 a construction and remodelling business that marks invoices paid in separate project software, then adds the bank deposit in its books, found each deposit recorded twice, once as a payment and once as a deposit, and its book balance far from its bank balance.[^case]

**Worked example (made-up numbers unless it says "from that case").** A $1,000 customer cheque already recorded against its invoice by the job software appears on the bank feed two days later: it is linked to that payment, and income stays $1,000.

**Why.** Deposits should be identified by source (business income, personal funds or loans), to separate business from non-business receipts and taxable from non-taxable income.[^p583] For these contractors the usual cause of a duplicate is two systems recording the same payment: the job software sends it to the books, and the bank feed brings it in again. The five-day window is a starting figure for the reviewer to confirm.

**When to stop and ask.** A deposit's source is not known: pending, not income. The same amount from the same customer appears twice in five days and only one invoice exists.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist answered APPROVE to the first draft in round 2; that answer does not cover this wording, which the finalist has not seen.*

[^p583]: IRS Publication 583 (12/2024), Starting a Business and Keeping Records (opened 5 Dec 2026) https://irs.gov/publications/p583
[^case]: QuickBooks Community, public post, May 2024 (opened 5 Dec 2026) https://quickbooks.intuit.com/learn-support/en-us/banking/duplicate-deposits-one-as-payment-and-one-as-deposit/00/1438027
