# Second AI regrade after one fix round (Codex, read only), 10 December 2026

Run by Claude, the founder's developer, with `codex exec -s read-only`, about 77,000 tokens, after the fixes listed in the step 13 notes. Still an AI role-play of a US accountant, not evidence. It was given its own first report (accountant-review-codex-2026-12-10.md) and no grades. The report is copied unchanged.

After this regrade Claude fixed two wording points without a further review: the sample sentence now includes "or all of them when there are fewer than 20" (the new problem below), and the careless-path debrief says "This practice let you" instead of "The rules let you" (finding 4). The other partly fixed points are left as limits of a shortened practice packet.

## Report

**Page 1 — No.** I would withhold my signature in the practice. Five reconciliation summaries and no comparative balance sheet or eligible-entry sample leave the close unsubstantiated.

**Page 2 — 15 of 20 as written.** I would still return #1 (earned revenue), #6 (earned stage value and retainage presentation), #9 (missing J-2055 tag on 49100), #14 (receipt, use and cutoff), and #19 (written reimbursement claim).

### Six findings

1. **Partly fixed.** The page calls the packet shortened and names the balance sheet, reconciliations, sample and journal evidence. The checklist still claims all 27 reconciliations are prepared. Five summaries appear, four confidence entries accompany 214 postings, and the full supporting schedules and named S08 reviewer are absent. `pages/close/app.js:76`, `close.ts:111`, `close.ts:121`, `close.ts:129`, `close.ts:137`.
2. **Partly fixed.** All six slips remain discoverable. Corrected J-2041 detail now includes $56 of callback labor. The timesheet itself is absent, original postings lack a consistent label, and J-2058 still cites only the margin rule. The confidence explanation says 0.95 “is allowed” without the posting-test condition quoted elsewhere. `pages/close/app.js:115`, `pages/close/app.js:144`, `close.ts:41`, `close.ts:165`, `close.ts:178`, `close.ts:192`.
3. **Partly fixed.** Q-08 supplies the filing-level depreciation question and report disclosure. The invoice description diff is shown. The tax movement is arithmetic, with no opening or closing balance. The 39100 row gives a date and amount and claims an attachment, but supplies neither the entry nor the direction. Supplier histories are asserted, check #1184 lacks clearing or vendor evidence, and 51100 still omits the return and misassignment from its bridge. `pages/close/app.js:129`, `pages/close/app.js:152`, `pages/close/app.js:159`, `close.ts:93`, `close.ts:182`, `close.ts:216`.
4. **Partly fixed.** Corrections and Q-11 are labelled scripted, and the lock panel limits its claim to practice checks. The results still say “The rules let you,” and choosing the P-02 call only records a generic wait. `pages/close/app.js:77`, `pages/close/app.js:187`, `pages/close/app.js:195`, `pages/close/app.js:233`, `pages/close/app.js:272`, `pages/close/app.js:320`.
5. **Partly fixed.** The comparison now flags #10 when account balances match, and the choice cards show Project tags. The comparison itself omits the actual Project changes. #7’s explanation describes the payout sequence, while #11 and #14 still lack receipt and use facts. `pages/book/app.js:69`, `pages/book/app.js:117`, `book.ts:82`, `book.ts:105`, `book.ts:126`.
6. **Fixed.** The close introduction says “prepared November’s close,” and the booking introduction attributes entries and checks to the draft’s worked examples. `pages/close/index.html:160`, `pages/book/index.html:179`.

### Booking notes

| Example | Status and evidence |
|---|---|
| 2 | **Partly fixed.** The reveal explains undeposited checks. The event leaves deposit status implicit. `book.ts:42`, `book.ts:47` |
| 4 | **Fixed.** Reveal dates payout to 10 Nov. `book.ts:60` |
| 5 | **Fixed.** Names duplicated revenue and $6,800 left in clearing. `book.ts:68` |
| 6 | **Not fixed.** The alternative explanation still equates invoicing with earning. `book.ts:74` |
| 9 | **Fixed** for the refund explanation. The rulebook’s tag omission remains. `book.ts:93`, `book.ts:96` |
| 10 | **Partly fixed.** Both alternatives mention payroll but omit 56200 and J-2041 for labor. `book.ts:100` |
| 12 | **Fixed.** “At or under” includes equality. `book.ts:116` |
| 16 | **Partly fixed.** The credit label explains balancing but leaves its status as a synthetic allocation bridge implicit. `pages/book/app.js:32` |
| 17 | **Fixed.** Identifies a separate withdrawal and acknowledges the $96 permit. `book.ts:152` |

**New problem.** The added sample guidance omits the “all if fewer than 20 eligible entries” exception. `pages/close/app.js:76`

AI role-play. No edits or test execution. Files read: 11 unique, 0 referenced from memory.