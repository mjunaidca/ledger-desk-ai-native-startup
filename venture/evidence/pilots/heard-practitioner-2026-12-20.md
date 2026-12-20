# What the AI-played practitioner said about rehearsal cycles 1, 2 and 3

> **Rehearsal with an AI-played client, not a pilot.** The speaker is an AI: the founder's claude.ai project "CA & CPA Practice Expert". No firm and no person said any of this.

- **Asked:** 20 December 2026, 8:40 AM, through the founder's Chrome, by Claude Code at the founder's request. The question: "As the firm's reviewer, what would you want changed before next month? ... For each month, name the one change that matters most and why."
- **It was shown:** `cycle-1-run-1-2026-12-20.txt` and `cycle-2-run-1-2026-12-20.txt`, in one file.
- **How far to trust it:** it never used the product. It read our own files, and cycle 1's file already held the founder's remark that the home page opened on the wrong month. So its answer on cycle 1 agrees with the founder; it is not a second, independent finding. Where it says "I only reached October's signing page by typing 2026-10", it is retelling what the founder did.

## Its answer, word for word

**Cycle 2, the one-person practice (November 2026): the month must not show "finished" while known breaks are still open and nobody has said what happens to them.**

- The tool found both planted breaks: R01 is a 420.00 parts payment entered twice, and R03 is a 50.00 gap on the card statement. Both were still open when the month was signed. The owner signed the 10 workpapers that reconciled, and the month closed as "signed, 2 open items".
- R01 is the bigger problem. It is a known error, a duplicate, with an obvious fix: reverse the second entry. The tool drafted nothing for it. It only drafted the 87.50 entry it had asked about.
- In a one-person practice nobody else reviews the work. Labelling the sign-off "self-confirmed" records that fact but doesn't make up for it.
- What I'd change: before signing, each open item gets a written outcome: corrected (with the entry drafted), carried forward with a reason and a date, or accepted as below the client's written threshold. If an item has no outcome, the sign button stays off. A self-confirmed reviewer should also have to tick a short checklist per open item. An inspector looking at a sole practitioner will ask exactly this: "you signed knowing about a duplicate payment, so why wasn't it fixed?"

**Cycle 1, Copperleaf (October 2026): the reviewer's home page has to list every month waiting for them, whatever the calendar month is.**

- The home page opened on November and said nothing was waiting. I only reached October's signing page by typing 2026-10. A real reviewer would not know to do that. October would simply sit there unsigned, and nothing would warn anyone.
- In practice, review always runs behind the calendar. October gets signed in November or December. So a page that defaults to the current month is wrong by design, not just a cosmetic issue.
- What I'd change: one queue for each reviewer showing every month that is waiting for them, oldest first, with how many days each has been waiting.

**Close second for Copperleaf:** the chart of accounts doesn't fit the client. Four flags show a distributor being forced into a chart built for trades contractors: all 45 staff in office wages, cost of goods sold sitting in job materials, and stock in materials stock. On top of that, the month was signed with three breaks and six holding-account items (2,413.22 in 14900) still open. I'd fix the chart before November's close. Otherwise every month's profit and loss will be correctly reconciled and still wrongly classified.

## Cycle 3, asked later the same day

- **Asked:** 20 December 2026, by Claude Code through the founder's Chrome, in the same project. The question: "besides the two changes already being built, which ONE small change would help you most before next month, and why? Under 120 words."
- **It was shown:** `cycle-3-run-1-2026-12-20.txt`, with the six questions and what the two changes do.

Its answer, word for word:

**For each holding-account line, show the open invoice it probably pays.**

All six lines in 14900 (2,413.22) look like customer payments against invoices, for example PAY-9040 for INV-4122 from Quarry Lane Café. That means they most likely belong in receivables. Right now the tool asks me a blank "which account?" for each one, and I end up matching them by hand.

A small lookup would fix this. Match each line's invoice number and customer against the open receivables, then show "probably INV-4122, open for 152.91" next to it. Most of these should clear in one review pass. It would also bring out the line that doesn't match: INV-9999 from Little Fern Café looks like a made-up or mistyped reference, and that's exactly the one I'd want flagged.

**Checked against the made-up books by Claude:** its example is wrong. None of the four invoices these payments name (INV-4122, INV-4215, INV-4242, INV-9999) is on the client's list of 40 open invoices (`../rehearsals/copperleaf/october-2026/receivables-aging.csv`). "Open for 152.91" would have put a false figure in front of a reviewer. What the ledger does show is that INV-4215 was already paid once, on 27 October, for the same 792.45. So the change says only where else the month's books name the invoice.
