# Ledger Desk: what success looks like (written before any user)

**Written:** 19 December 2026, before any pilot firm has signed up. The commit date of this file is the evidence that the targets came first.

**Changed:** 19 December 2026, still before any pilot firm: Day 7 counts from the firm's first month-end week (change A), and the 14-day question was added (change B). Both are mine, from my co-founder's suggestion, and are in the decision log.

**Moved on 26 December 2026:** the pilot and the targets below now end on **28 February 2027**, not 31 January. The company is parked until Part II is done, by 10 January, and the first firm is asked by 22 January. No firm had started when the date moved, and no target changed, only the day. Proposed by Claude, agreed by me ([decision log](decision-log.md)). The older date stays below as it was written.

**What the new day still can't show:** a month signed within 14 days, and signed by 28 February, has to start by about 14 February. Day 30 needs a second month, so a firm that starts in February can't show it by then.

*Drafted by Claude from my picks in the step 25 thread (19 December 2026, 11:01 to 11:17 UTC); confirmed by me.*

Product: Ledger Desk prepares a client's month for an accounting firm. The firm's reviewer approves and signs on our page.
Pilot: free, 2 to 3 firms, ending **31 January 2027**.

## The four measures

| Measure | Definition | Target (by 31 Jan 2027) | False positive (looks like success, isn't) |
| --- | --- | --- | --- |
| Activation | The firm's first client month is prepared, approved and signed by its reviewer on our page. A month "signed with N open items" counts, and so does a self-confirmed reviewer's signature (both decided in step 24). The statements matching is the step before, not the target. | 2 reviewers sign their first month within 14 days of starting | A firm signs up and never starts a month. A reviewer signs in under 2 minutes, which is a rubber stamp (review minutes are in the usage rows). |
| Retention, Day 7 | The firm records entries again in its second week, counted from the firm's first month-end week, not its sign-up date (change A): week 1 is the last 7 days of the month of its first job, week 2 the 7 days after | 2 firms | Entries only in the first days, then nothing. |
| Retention, Day 30 | The firm starts month two without a nudge from us | 2 firms | Month two started only after we chased them. Praise without a month two. |
| Revenue | A free pilot, plus a written line from the firm: "if month one is signed, we pay $25 for each client file with up to 200 transactions, and $37 for each bigger one, for month two" (guessed prices, set in step 36 on 23 December 2026; it was $25 for every file) | 1 firm signs that line | Free use counted as demand. A token payment reported as revenue. |
| Referral | A firm introduces a decision maker at another firm by name, and that person replies or books a call | 1 referral that meets this rule | A name passed on that goes nowhere. |

## Counted, but watched

- **Firms run by my students or friends count in the totals** (my choice, 19 December 2026). They are marked in the data, so the weekly report shows the totals with and without them.
- **Our own sample clients** (`mock_sample`, `mock_sample_2`) never count as firms.

## When an activated firm goes quiet (change B)

After 14 days with no activity from an activated firm, I ask one question by hand: **"busy, or not useful?"** The weekly report flags firms quiet for 14 days. The answer is kept like a survey answer: the firm's ID, the person's role and the date, no names (`sean-ellis-survey.md`).

## What would make me change course

- Activation 0 by 31 January 2027: go back to step 26 or step 15 (wrong buyer, or the month is too hard to finish). *Now by 28 February 2027.*
- Activation met but Day 30 at 0: the work isn't needed every month. Talk to each firm before building more.
- Revenue line signed by nobody: the price or the buyer is wrong (step 13 again).

## Report and survey

- The weekly report (`venture/product/docs/usage-and-report.md`) counts activation by this definition and shows the verified autonomy rate's baseline. Its made-up baseline is kept apart; the real one starts in step 26.
- The survey: `sean-ellis-survey.md`.

## Assumed by Claude

- Targets 1 to 6 are the first option in each list from the 11:16 UTC message. You accepted them all with "make sense now finalize" at 11:17 UTC, without choosing one by one.
- Day 7 = entries again in week 2 and Day 30 = month two started without a nudge, from your "B done".
- $25 and $37 per client file are guessed prices (steps 13 and 36), not quotes.
- This file replaces the 19 December skeleton from the Mac session; its activation notes (open items, self-confirmed reviewer) are kept.
- The 2-minute rubber-stamp line is a guess; the expert sets the real minimum.
- The "change course" lines are Claude's suggestions, placed because you asked for no empty lines.
- Change A: "first month-end week" is Claude's reading: the last 7 days of the calendar month (UTC) of the firm's first job, then the first 7 days of the next month. You kept it ("all defaults", 19 December 2026).
- Change B: "activity" is Claude's reading: a job a person started (a chat turn, a tool call, a month a person started) or a client month signed; never a month the schedule started, and never the sample clients. You kept it ("all defaults", 19 December 2026).
