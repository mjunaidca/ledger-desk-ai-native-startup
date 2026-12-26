# Problem-test scorer: what it does and how it is checked

Built with Claude, my developer, on 10 December 2026. Claude wrote this spec and the tests; the rules they follow are my decisions, and I went through Claude's picks among them in chat that day and kept or changed each. The rules it follows are the ones in `venture/docs/problem-record.md`, section 3 ("Second revision of the tests", read with "The open points, settled"). Where this folder and that file differ, that file is right and this folder has a bug.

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

The scorer only sees the record. These are the rules for writing one down; each is from `problem-record.md`, section 3, and the dry run (below) used every one of them.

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

Since the second round, `derive.ts` applies the rules a program can apply to the made-up answers (a count, a dollar figure, a yes or a no, a day, how long ago). Writing a record is still a judgment wherever an answer is in the person's own words: whether they paid for books by O5's rule, what caused a gap, where the invoices were recorded, where outside help was based and whether it did a whole close, what kind of tool each one is and what a change is put down to, whether a client was turned away for lack of room, whether a reason is about the work, and what a bar says, forbids and covers. In the dry run those are 35 of the 170 readings. The closed lists narrow that judgment; they don't remove it. (An earlier version of this line named two such places only.)

## The rules, test by test

| Test | One person | The verdict | In `problem-record.md`, section 3 |
| --- | --- | --- | --- |
| O1 | A gap meets the test at $7,500 or more short and $375 or more in cost. 2 gaps that meet it: counts. Fewer than 2 even with the unknown ones: doesn't count. Otherwise not measured | 10 places, filled only by HVAC owners in Florida or Arizona with 5 to 20 on the payroll. The guard is read first, in each round. Fewer than 3 measured: too few to judge, and the extra round of 5. With 3 or more measured: pass at 3 in every 10 of them, by dividing; one short of that mark is the extra round; two or more short fails. After the extra round: at least 3 measured, and 4 in every 15 of those measured | O1's row, my guard, settled points 1, 6 and 7 |
| O2 | Counts when they found out 7 days or fewer before the most recent short week and the past-due invoices had shown as unpaid in their own records for 14 days or more | At least half of the owners who had such a week and could be measured, with at least 3 of them; fewer is too few to judge, then one extra round, then not tested | O2's row, settled point 7 |
| O5 | Paid for books, by the rule above | 3 of 10 pass, 2 an extra round of 5, 1 or 0 fail; then 4 of 15 | O5's row, "Four smaller points" |
| P1 | Late for at least half of its monthly contractor clients in 2 of the last 3 months, and 2 or more new clients turned away for lack of room in 12 months | 5 places, filled only by practices in the group that could be measured. 2 pass, 1 an extra round of 5, 0 fail; then 4 of 10. Three figures (clients turned away, fee, fees not earned) each need 3 practices | P1's row, settled points 3, 5 and 6 |
| P4 | Counts only when one tool, in use 3 months or more, ended both the late closes and the turn-aways, by the practice's own counts too, with a new client having asked since | Passes when fewer than half of the share count; more than half fails; exactly half gets one extra round; fewer than 3 in the share is too few to judge | P4's row, "Four smaller points" |
| P5 | A confirmed bar: doesn't count. Never considered: left out. A reason about the work: counts. Any other reason: doesn't count | 6 in every 10 of the share, with at least 3 in it | P5's row, settled points 2 and 4 |

Every share is worked by dividing, in whole numbers, never by rounding. A round that can't fill its places by its closing day is "not tested"; while it is still open it is "not finished".

## How it is checked

- **Tests before code.** `score.test.ts` was written first and failed because `score.ts` did not exist (`evidence/failing-first-2026-12-10.txt`). The second round's tests failed first too (`evidence/failing-first-round-2-2026-12-10.txt`).
- **The tests.** `npm test` runs three files with no key and no network: 157 tests on 10 December 2026, whose names are in `evidence/passing-157-round-2-2026-12-10.txt` (the first round's 96 are in `evidence/passing-96-2026-12-10.txt`). `score.test.ts` holds the rules, with boundary cases on both sides of each floor. `worked-cases.test.ts` reads `problem-record.md` and fails unless every one of the 37 worked cases in "The same cases under the settled rules" has a test named after it and still reads as it did when its test was last compared with it (a 12-character fingerprint of the row's "what was heard" and "result" cells). The fingerprint can't read the row; the comparing was done by Claude, by reading. `dry-run.test.ts` is described below. `npm run typecheck` passes in strict mode.
- **Broken guards.** First round: each of 44 rules in `score.ts` was changed on a copy outside the repo, one at a time. One change was caught by no test, a test was added, and then every change made a test fail (`evidence/broken-guards-2026-12-10.txt`). Second round, wider: 256 changes, one at a time, to `score.ts` (135), `derive.ts` (56), `dry-run.ts` (44) and the documents and case file the tests read (21). 182 made a test fail. 74 did not: 18 in `score.ts`, 28 in `derive.ts` and 28 in `dry-run.ts`. No test was added for them in this round, so each of those rules or checks is in the code with nothing proving it. `evidence/broken-guards-round-2-2026-12-10.txt` lists every change, with the 74 marked "NO TEST FAILED".
- **A dry run with made-up people.** `npm run dry-run` reads eight made-up conversations (four owners and four practices: an ordinary case, one with missing answers and a mixed one on each side, an owner with no shortfall and a practice that sends work outside the US) from `step-11-plan-customer-discovery/evidence/dry-run-2026-12-10/cases.json`. It checks that every question asked is word for word in the live list for that kind of person, that the parts come in the order the guide's own order line gives, and that the branches fit the answers. `derive.ts` reads each record out of the answers, and the result is compared with the record kept by hand (135 of 170 readings by the program, 35 by hand and tied to the answer they rest on). It then scores each record and prints the conversations, the records, the scores and the questions in the live lists that nobody was asked. `npm run dry-run -- --time` also measures, on a Mac, how long each part takes to say. The folder's own `README.md` says what the dry run found.

## Limits

- Every record so far is made up. The first real answers will be the first real test of the rules and of the lists.
- The scorer can't tell whether a record was written down faithfully. The rules above for writing a record are followed by hand.
- The dry run is Claude asking and Claude answering. It is not my spoken rehearsal of the lists, which is still to do.
- The rules themselves are Claude's picks as my developer wherever `problem-record.md` says so, and I can change any of them before the first answer is scored. A changed rule means a changed test first.
- `derive.ts` reads tidy made-up answers: figures written as digits, and a yes-or-no answer that starts with Yes or No. Real speech won't come like that, so turning a real answer into a figure, a day or a yes is still done by hand, and the program checks the made-up cases only.
- 74 of the 256 deliberate breaks in the second round made no test fail (see "Broken guards"). Until each has a test, a "yes" printed by one of those checks has never been seen to turn into a "no".

*Updated by Claude on 10 December 2026 at 11:24 UTC for the second round: 37 worked cases with fingerprints, `derive.ts`, eight made-up people, and the second guard run.*

*Updated by Claude on 10 December 2026 at about 12:15 UTC:* `venture/docs/problem.md` was cut to one page that day, and the rules and worked cases moved, unchanged, to `venture/docs/problem-record.md`. This file and the code now name the record. The files in `evidence/` were captured before the move and still say `problem.md`.

*Updated by Claude on 10 December 2026 at about 14:30 UTC:* O1's verdict now follows my pick of that day, the share of the owners measured with at least 3 measured (`venture/docs/problem-record.md`, settled point 1). It replaces Claude's pick of the morning, 7 of the 10 measured. The tests were changed first and 8 failed; with the program changed, 160 tests pass, and the record has 38 worked cases. Each of the rule's 10 guards was broken on purpose and a test fails for each, after one test was added for the one the first run missed (`evidence/o1-plain-share-2026-12-10.txt`). The count of 157 above is from before this change.

*Updated by Claude on 26 December 2026:* the 74 changes that no test noticed on 10 December are now 47. All 18 in the scoring rules (`score.ts`) make a test fail: one got its test on the afternoon of 10 December, and 17 did today. So do 9 of the 28 in `derive.ts`, the ones that put a wrong value into a record. `score.ts` and `derive.ts` are not changed. 180 tests pass, and each of the 27 rules was broken again on a copy to see a test fail (`evidence/broken-guards-scoring-rules-2026-12-26.txt`). Still without a test: 19 checks in `derive.ts` and 28 in `dry-run.ts`, which look for slips in the made-up conversations and score nobody. No counted answer has been scored yet.

**Assumed by Claude on 26 December 2026:** that the short wording of each change in the list of 10 December is enough to make the same change again; the script that made them that day is not in this repo.
