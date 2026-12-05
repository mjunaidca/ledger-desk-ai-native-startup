---
type: Policy
generated: { by: "claude-code/fable-5.2", at: 2026-12-05T10:52:18Z }
title: "When a month is closed"
description: "Close a month only when every balance is checked against something outside the books, clearing accounts are explained, a named person has reviewed it, and the closing reports are saved."
status: stable
sources:
  - { id: p583, resource: "https://irs.gov/publications/p583", title: "IRS Publication 583 (12/2024), Starting a Business and Keeping Records (opened 5 Dec 2026)" }
  - { id: case, resource: "https://quickbooks.intuit.com/community/reports-and-accounting-5/how-to-find-transactions-changing-prior-month-balances-in-qbo-47970", title: "QuickBooks Community, public post, December 2022 (opened 5 Dec 2026)" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-05T11:00:01Z }
---

**Rule.** A month is closed when: (1) every bank, card and loan account is reconciled to its statement, with the items still outstanding listed; (2) nothing is uncategorised; (3) clearing accounts (undeposited funds, card processor, payroll) are at zero, or each remaining item is explained and its age shown; (4) money owed to and by the business agrees with the customer and supplier lists, with deposits and retainage checked job by job; (5) sales tax and payroll accounts agree with returns filed, or with the amount built up for a period not yet filed; (6) job costs and month-end entries are posted, including wages earned but not yet paid when a pay period straddles the month end; (7) the reviewer named on the setup sheet, who is a person, not an AI, and not the person who prepared the books, has read the profit and loss and the balance sheet against last month; (8) every pending item, open question and "no document" item is listed by level with its count and dollar total, and nothing that blocks the close is open, apart from an item carried under rule 0a. Then the period is locked and the closing reports are saved as files. The next close starts by checking that opening balances match the saved reports. A correction to a locked month is made in the current month with a note. The target is to close by the tenth working day.

**Real case.** In December 2022 a business that reports its monthly figures to a lender found that cash, receivables, payables and net income for earlier months had changed even though those periods were locked, and could not find which transactions had changed them.[^case] Saved closing reports, checked at the start of the next close, catch exactly this.

**Worked example (made-up numbers unless it says "from that case").** October is closed on 9 November: the bank and two cards are reconciled, the processor clearing account is at zero, three open questions totalling $1,240, none of which blocks the close, are listed for the owner, and the reviewer has compared October with September. The October reports are saved. On the November close, opening balances are checked against them first.

**Why.** A business should reconcile its checking account each month.[^p583] Points 2 to 8, the saved reports and the target date are professional practice, not an official requirement.

**When to stop and ask.** Any account that cannot be reconciled: the month stays open. The one exception is a lender's statement, a payroll report or a processor report that has not arrived: that item can be carried under rule 0a. Opening balances that differ from the saved reports: nothing else is done until the change is found.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. The CA finalist's round 2 comment on the first draft was "CHANGE: Expand the month-end close checklist."; the finalist has not seen this wording.*

[^p583]: IRS Publication 583 (12/2024), Starting a Business and Keeping Records (opened 5 Dec 2026) https://irs.gov/publications/p583
[^case]: QuickBooks Community, public post, December 2022 (opened 5 Dec 2026) https://quickbooks.intuit.com/community/reports-and-accounting-5/how-to-find-transactions-changing-prior-month-balances-in-qbo-47970
