# Problem-test scorer: what it does and how it is checked

Written by Claude on 10 December 2026, after I put steps 9, 10, 11 and 13 in Claude's ownership that day (typed in chat: "9, 10, 11, 13 are in your ownership", spelling fixed). The tests were Claude's too, so this is not a spec I wrote, and I had not gone through it when it was written. The rules it follows are the ones in `venture/docs/problem.md`, section 3 ("Second revision of the tests", read with "The open points, settled"). Where this folder and that file differ, that file is right and this folder has a bug.

## What it is for

Step 12 scores six tests from what people say in interviews: O1, O2 and O5 for owners, and P1, P4 and P5 for practices. `score.ts` turns one record per person into that person's standing on each test, and a round of people into a verdict. It exists for two reasons:

- so the rules can be run before any interview is held, and a gap in them shows up as a failing test, not in the middle of scoring real answers;
- so the same answers always get the same score, whoever does the scoring.

What it is not: no interview has been scored with it. Every record it has read is made up. It decides nothing: a verdict it prints is the rule applied, and what I do about a result is mine. The side question P3 and the questions with no pass mark are not scored here.

## The record, and the question that fills each part

A record holds what the two lists in `venture/docs/discovery/interview-guide.md`, section 7, collect. It is kept by tracker ID. A name, a firm's name or a contact detail never goes in one. `null` means the person couldn't say or wasn't asked.

**An owner**

| Part of the record | Filled from | Feeds |
| --- | --- | --- |
| `trade`, `state` | The tracker row (the firm's public listing), not the call | Who fills a place |
| `payroll` | Question 1 | Who fills a place (5 to 20) |
| `paidForBooks` | Question 2 and its follow-ups | O5 |
| `gaps`: for each time, `month`, `cause`, `shortBy`, `borrowed`, `costs` | Question B, one time after another | O1 |
| `shortWeek`: `foundOutDaysBefore`, `pastDueInvoices`, `recorded`, `shownUnpaidDaysBefore` | Question 4 with B2 | O2 |

**A practice**

| Part of the record | Filled from | Feeds |
| --- | --- | --- |
| `inUS` | The tracker row, not the call | Who is in the group |
| `staff` | First minute | Who is in the group (1 to 10) |
| `workSentOutsideUS`, `handedOverAWholeClose` | Question 2 and its follow-ups | Who is in the group; the sign reported beside P4 |
| `monthlyContractorClients` | Question F, first answer | Who is in the group (at least 5) |
| `months`: for each of the last 3, `clients`, `late`, `noDate` | Question F | P1, and P4's check against the practice's own counts |
| `turnedAwayForRoom`, `fees` | Question F | P1 and its three figures |
| `tools`: for each tool in use, `monthsInUse`, late and turned away before and since, `newClientsAskedSince`, `putDownToTool` | Questions 3 and G | P4 |
| `p5`: `looked`, `reason`, `bar` | Question 6 | P5 |

## How an answer becomes a record

The scorer only sees the record. These are the rules for writing one down; each is from `problem.md`, section 3, and the dry run (below) used every one of them.

- **Paid for books (O5):** yes if, in the last 12 months, they paid a person or firm outside the business for bookkeeping, catch-up work or a cash forecast, or an employee hired mainly to keep the books. Software alone, unpaid work by the owner or family, an employee who does the books among other duties, and a tax return are no.
- **One shortfall is one gap,** however it was covered. A card and a credit line used for the same shortfall are two figures in that gap's `borrowed`.
- **A gap's cause** is "finished job not yet paid", "other", or `null` when they can't say. For any other cause the size and cost are not asked.
- **A gap's cost** is one figure for each part they can state (interest, fees, a lost discount) and `null` for a part they can't put a figure on.
- **The short week's days** are counted back from the first day of that week: how many days before it they first found out, and for how many days before it the invoices that were past due in that week had shown as unpaid.
- **A client with no date** stays in the month's count and is never in `late`; how many there were goes in `noDate`.
- **A fee given as a range** is written as said and entered at its midpoint. A fee they can't give is `null`.
- **A tool they have always used,** or started before they had contractor clients, has no before-and-since answers. A tool they stopped using is written down under question 3 and is not in `tools`.
- **A reason (P5)** is "the work" only when it is about the work itself: its quality, the time to review or fix it, turnaround, or communication and time zones. Everything else goes under its own label from the closed list.
- **A bar (P5)** is "confirmed" only when they can say which contract, insurer's rule or law it is, what it says, that it is still in force, and it covers the practice as a whole. One they can't describe, one that has ended, one that doesn't forbid the work, or one that covers only some clients is "not confirmed".

Writing a record is still a judgment in two places: whether a cause is a finished job not yet paid, and whether a reason is about the work. The closed lists narrow that judgment; they don't remove it.

## The rules, test by test

| Test | One person | The verdict | In `problem.md`, section 3 |
| --- | --- | --- | --- |
| O1 | A gap meets the test at $7,500 or more short and $375 or more in cost. 2 gaps that meet it: counts. Fewer than 2 even with the unknown ones: doesn't count. Otherwise not measured | 10 places, filled only by HVAC owners in Florida or Arizona with 5 to 20 on the payroll. The guard is read first. 7 or more measured: 3 pass, 2 an extra round of 5, 1 or 0 fail. 6 or fewer measured: the extra round. After it: at least 11 measured, at least 3 who count, and 4 in every 15 of those measured | O1's row, my guard, settled points 1, 6 and 7 |
| O2 | Counts when they found out 7 days or fewer before the most recent short week and the past-due invoices had shown as unpaid in their own records for 14 days or more | At least half of the owners who had such a week and could be measured, with at least 3 of them; fewer is too few to judge, then one extra round, then not tested | O2's row, settled point 7 |
| O5 | Paid for books, by the rule above | 3 of 10 pass, 2 an extra round of 5, 1 or 0 fail; then 4 of 15 | O5's row, "Four smaller points" |
| P1 | Late for at least half of its monthly contractor clients in 2 of the last 3 months, and 2 or more new clients turned away for lack of room in 12 months | 5 places, filled only by practices in the group that could be measured. 2 pass, 1 an extra round of 5, 0 fail; then 4 of 10. Three figures (clients turned away, fee, fees not earned) each need 3 practices | P1's row, settled points 3, 5 and 6 |
| P4 | Counts only when one tool, in use 3 months or more, ended both the late closes and the turn-aways, by the practice's own counts too, with a new client having asked since | Passes when fewer than half of the share count; more than half fails; exactly half gets one extra round; fewer than 3 in the share is too few to judge | P4's row, "Four smaller points" |
| P5 | A confirmed bar: doesn't count. Never considered: left out. A reason about the work: counts. Any other reason: doesn't count | 6 in every 10 of the share, with at least 3 in it | P5's row, settled points 2 and 4 |

Every share is worked by dividing, in whole numbers, never by rounding. A round that can't fill its places by its closing day is "not tested"; while it is still open it is "not finished".

## How it is checked

- **Tests before code.** `score.test.ts` was written first and failed because `score.ts` did not exist (`evidence/failing-first-2026-12-10.txt`).
- **The tests.** `npm test` runs three files with no key and no network; the count and every test's name are in `evidence/passing-*-2026-12-10.txt`. `score.test.ts` holds the rules, with boundary cases on both sides of each floor. `worked-cases.test.ts` reads `problem.md` and fails unless every one of the 29 worked cases in "The same cases under the settled rules" has a test named after it. `dry-run.test.ts` is described below. `npm run typecheck` passes in strict mode.
- **Broken guards.** Each of 44 rules in `score.ts` was changed on a copy outside the repo, one at a time, and the tests were run. The first run found one change that no test caught; a test was added, and in the second run every change made at least one test fail (`evidence/broken-guards-2026-12-10.txt`).
- **A dry run with made-up people.** `npm run dry-run` reads six made-up conversations (three owners and three practices: an ordinary case, one with missing answers and a mixed one) from `step-11-plan-customer-discovery/evidence/dry-run-2026-12-10/cases.json`. It checks that every question asked is word for word in the live list for that kind of person, scores each record, and prints the conversations, the records and the scores. `npm run dry-run -- --time` also measures, on a Mac, how long each part takes to say. `dry-run.test.ts` fails if a question in the dry run is reworded in the guide, or if a rule change moves one of the six scores. The folder's own `README.md` says what the dry run found.

## Limits

- Every record so far is made up. The first real answers will be the first real test of the rules and of the lists.
- The scorer can't tell whether a record was written down faithfully. The rules above for writing a record are followed by hand.
- The dry run is Claude asking and Claude answering. It is not my spoken rehearsal of the lists, which is still to do.
- The rules themselves are Claude's picks under my hand-over wherever `problem.md` says so, and I can change any of them before the first answer is scored. A changed rule means a changed test first.
