# Step 3: Code You Can Direct

**Done when** venture/toolkit/match-bank-line/ has SPEC.md with 12 cases (7 awkward) at the first commit, match.test.ts was committed failing before match.ts existed, `npm test` passes on my Mac, the diff shows Claude never changed tests 1 to 12 (tests 13 to 17 were added after the review, each answer decided by me), REVIEW.md names one real mistake Claude made, and I wrote 3 briefs graded 8/10 or higher.

**Status (9 December 2026):** tagged `step-03-done` (commit 282858f, 3 December 2026). Tests were committed failing before any code (commit 8081fff); 17 of 17 pass, run again on 9 December 2026. The terminal output of every run is pasted in [test-runs.md](test-runs.md). Tests 1 to 12 are unchanged since 8081fff. `REVIEW.md` line numbers match `match.ts` as it is now. Practice questions: 9 of 10, answered after the tag. No defence is due in this step. Open: review findings 1, 3 to 5 and 7 to 9, listed in `REVIEW.md` and in `SPEC.md` under "Open questions"; three have briefs in [briefs.md](briefs.md).

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Tests first

- 3 December 2026, on my Mac, before any match.ts existed: `npm test` failed with "Cannot find module './match.ts'" (Test Files 1 failed, no tests ran).
- 3 December 2026, on my Mac, after Claude wrote match.ts (commit 8081fff held the spec and tests; match.ts did not exist in it): `npm test` passed 12 of 12.
- After the review, my one extra test (13, an impossible date) failed first in Claude's workspace ("expected matched to deeply equal no_match": 30 Feb matched 2 Mar), then passed after the fix. On my Mac: 13 of 13 pass, then 17 of 17 after tests 14 to 17 were added (3 December 2026). `git diff` shows tests 1 to 12 unchanged since 8081fff; only tests 13 to 17 were added.

## Deviation: the tests were dictated, not typed by hand

The step says to write the spec and the tests by hand. I decided every rule and every expected answer myself, in short answers and on decision cards; Claude wrote SPEC.md and the test code in match.test.ts from them (the file's header first said "typed word for word"; more exactly, Claude wrote the code around my answers, and I checked each expected answer). I accepted this for two reasons: the protection the step wants still held, because the expected answers were mine and the spec and failing tests were committed (8081fff) before match.ts existed; and dictating fit my 30-minute aim for this step.

## Reading the code

- Line-reading check on the tiny worker, open answers: 1 of 3. Right: `tool.ts:40` returns a JSON error string, case-sensitive. Wrong: `worker.ts:103` uses `>`, so exactly $0.05 does not stop the run; `worker.ts:73-77` runs the tool before any stop check, and the run's stop reason is `model_stopped`, not `max_tokens`. I answered from what the names suggest, the same mistake as step 0 test 2.
- Second check, on cards: 3 of 3 (without `await` on line 61, `response` is a Promise; `export` on `tool.ts:38` makes the import work; test 13 failed because the code matched a date that doesn't exist). Limit: each card showed Claude's pick, so this checks recognition, not recall.

Full terminal output for each run: [test-runs.md](test-runs.md). The only later change to match.test.ts besides tests 13 to 17 is its header comment (line 2), corrected to say Claude wrote the test code from my answers.

## What I did

- Decided the matcher's 8 rules and the expected answer for all 17 cases (short answers and cards); see SPEC.md and venture/docs/decision-log.md.
- Committed the spec and 12 failing tests before any code (8081fff); Claude then wrote match.ts until they passed.
- Reviewed match.ts with the checklist (REVIEW.md): caught Claude adding behaviour the spec doesn't ask for (two splits answered `ambiguous`, lines 86-89) and a gap (references compared case-sensitively, line 47). An independent review added 9 findings.
- Chose one extra test, an impossible date (30 February), because it was the only finding that posts a wrong match silently. It failed first, then passed.
- After the second review, decided the answers for tests 14 to 17: test 14 failed on my Mac because the code broke my rule 7, then passed after the fix; 15 to 17 passed at once (edges the code already handled).
- Wrote three briefs for the open findings, graded 8/10 each: [briefs.md](briefs.md).

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Calls to AI models and other paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf grades

Out of 10: correctness / safety, isolation and privacy / clarity.

| Round | Grades | Evidence and what changed |
| --- | --- | --- |
| 1 | 8.5 / 9.5 / 8 | 13 of 13 pass on my Mac; tests 1-12 unchanged since 8081fff; synthetic data only, no keys. Gaps: REVIEW.md line numbers stale after the fix; SPEC.md didn't record what the code does beyond it; Mac runs only described, not pasted. |
| 2 | 9 / 9.5 / 9 | An independent review scored the step about 5.5/10 as it stood then (NOTES unfinished). Fixed: test-runs.md with my terminal output, line numbers, SPEC open questions, REVIEW names Claude's added behaviour, the deviation paragraph says Claude wrote the test code. |
| 3 | 8.5 / 9 / 8.5 | Briefs raised from 6, 7 and 3 to 8 each; reflection lines made checkable (no absolute words, a number and a date). Claude first graded this round 9.5 / 9.5 / 9.5; the second review said that was inflated, and I agree. Correctness stays at 8.5 because the code still breaks rule 7 in one case (REVIEW.md finding 6, recorded as open) and my open reading check was 1 of 3. Clarity stays at 8.5 because most of NOTES is drafted by Claude. |
| 4 | 8.5 / 9.5 / 8.5 | The independent second review re-graded the step at about 7.25/10 on the rubric (pass). Fixed after it: my name removed from the current test file's header comment and feedback file (a comment-only change; no test changed; commit 8081fff still has the old lines), REVIEW.md's timing made clear, all open findings listed in the decision log. Not fixed, by choice: the open findings themselves; three of them have briefs. |
| 5 | 9 / 9.5 / 8.5 | Finding 6 fixed: test 14 failed on my Mac (`1 failed | 16 passed`), then 17 of 17 passed (16:57:20). Edges 15 to 17 tested. Done when updated on a card to match. Clarity stays 8.5. |

## What I would do differently

From now on I will read code and steer agent choices more: in step 4, I will read every changed line of Claude's code before I run the tests.

## Practice questions (answered 4 Dec 2026, after the tag)

Answered on my own, no AI, before opening the answers. Claude placed my letters and scored them against the answer key (letters and domain lines only).

My answers: 1 A, 2 B, 3 C+D, 4 D (guess), 5 A, 6 A, 7 C, 8 A, 9 D, 10 C
Practice: 9 of 10
Score: 9/10 (right but guessed: 1, Q4)
Missed: Q6 (I was sure). Domain 1 (1.2)

## Screenshot added after the tag

- [`screenshots/npm-test-17-of-17.png`](screenshots/npm-test-17-of-17.png): `npm test` in `venture/toolkit/match-bank-line`, run by Claude on my Mac on 5 December 2026 at 23:37 UTC: 17 of 17 pass. Added after `step-03-done` was tagged, so the tag doesn't contain it.

## Later evidence (added 25 December 2026, from files in this fork)

- The third reflection line below set a task for 10 December 2026. [`venture/docs/learn-next-tracker.md`](../venture/docs/learn-next-tracker.md), row 03, records it as missed by my choice on 4 December 2026: 2 of the 5 questions were answered, 0.5 of 2 right. The line itself is left as I wrote it.
- The status line's "17 of 17 pass, run again on 9 December 2026" was not run again for this note.

## Assumed by Claude

- The status paragraph was moved below "Done when" unchanged, and the `Practice: 9 of 10` line repeats the score already written under it. Both are layout only.
- The tracker's row 03 is still correct; Claude did not ask me again.

## Reflection

- What I learned: I learned that the order of lines, like a tool running before the stop check, decides what code does, not its name; today I misread 2 of 3 lines in my first check.
- What was hard, and how I got past it: The hardest part was convincing myself to do an in-depth code review across files. I did it by reviewing this step's and the previous step's code again.
- What I will learn next on my own: I will answer 5 line-reading questions on my step 4 code without cards, and get at least 4 right, by 10 December 2026.
