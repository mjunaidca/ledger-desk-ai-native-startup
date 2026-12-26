# Step 9: A problem you can test

**Done when** (my words, written 5 December 2026 at 15:31 UTC): Done when venture/docs/problem.md has at least 3 versions, each with what changed; and two final statements. The owner statement names which HVACs (US, 5 to 20 staff), how often (a few times a year), how badly (about $2,000 to $5,000 each time in interest, fees and lost supplier discounts when finished jobs are paid late) and what they do now (cover payroll or supplier bills with a credit line or card). The practice statement names which practices (US, 1 to 10 staff, doing monthly bookkeeping for at least 5 trades contractors), how often (every month), how badly (about $4,000 to $6,000 a year in fees for each client turned away for lack of capacity) and what they do now (chase clients by email and phone, close late, or turn the work away). Each statement has 3 riskiest assumptions, each with what must be true, a question about the last time it happened, and what we do if it's false.

*Note by Claude, 17:19 UTC, added by my choice on a card (my line above is unchanged): round 3 changed three figures after I wrote this line. Version 3 says who is Florida and Arizona (not all of the US), how often is about 2 times a year in about 3 of 10 owners (not "a few times a year"), and how badly is about $500 to $700 each time (not $2,000 to $5,000), because Claude's sum puts the cost of a $10,000 gap at about that much at today's card rate, if it lasts 6 to 12 weeks and the only other cost is a lost 2% discount (both are assumptions; corrected on 10 December 2026 from "can't cost more", which claimed too much). The practice figures are unchanged except "every month" now names the late close. See `venture/docs/problem.md`, version 3.* *10 December 2026 (Claude): the sum comes to about $458 to $716 each time; "$500 to $700" is the round figure the statement uses, with the low end rounded up.*

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Three things that could go wrong (my words, 5 December 2026, 15:33 UTC, before anything was built)

1. Guesses get treated as findings. The dollar figures and the "4 of 10" came from me, not from anyone in the trade. Once they sit in a file they will start to read as facts.
2. The versions are edits, not rethinks. You could end up with three versions that differ in wording while the claim stays the same. Each version should change who has the problem, how often, or what it costs, and say why.
3. The assumptions are the safe ones. It's tempting to list risks you expect to pass. The uncomfortable ones need to be in there: that finished books wouldn't have stopped the card interest, and that practices already get this from Claude or QuickBooks.

## Practice questions (answered alone on 5 December 2026, sent at 16:17 UTC; scored by Claude from the answer key's letters and domain lines only)

My answers: 1 A, 2 A, 3 A, 4 D, 5 A and D, 6 C, 7 B, 8 C, 9 B, 10 B.

Practice: 6 of 10.

Missed: questions 1, 2, 8 and 9, all Domain 2, Idea Validation and Customer Discovery (2.3 Problem Hypotheses and Markets). Re-read: this step's Key concepts (riskiest assumption, kill criterion) and the order the step's prompts follow.

## What I did (5 December 2026, 17:17 UTC)

- `venture/docs/problem.md`: two problem statements (HVAC owners; accounting practices), each in three versions with what changed; 20 candidate assumptions (O1 to O11, P1 to P9); my three riskiest for each buyer, each with a step 12 question about the last time and a kill rule; Claude's case against and my answer; open questions; an "Unverified" list for every figure.
- `venture/docs/decision-log.md`: step 9 section with four rows (two buyers, equal; the riskiest assumptions; human review parked; and, added after Codex's review, the revised step 12 tests) and the talk-through summary, confirmed by me.
- Version 1 was my two one-sentence guesses (14:49 UTC); version 2 came from my Done when (15:31 UTC); version 3 came from round 3, one question per part, mostly answered on cards.
- Claude's sum in round 3, using the Federal Reserve's card rate (opened today), showed my owner cost ($2,000 to $5,000 each time) didn't fit my $10,000 gap. I lowered it to about $500 to $700 each time.
- Practice questions: 6 of 10 (below).

## Testing targets (checked by Claude, 17:17 UTC)

| Target | Met? | Where |
| --- | --- | --- |
| The final statement names who, how often, how badly and what they do now, each testable | Mostly met (Codex): all four parts are there; "late close" has no agreed deadline yet | `problem.md`, version 3 in sections 1 and 2, and the summary table |
| Each riskiest assumption has an interview question about the last time, and a kill criterion | Yes, after the fix: Codex (17:35 UTC) found O2's question imagined and gaps between pass and fail; I chose the revised tests on a card at 17:37 UTC, each with a last-time question and pass, inconclusive and fail | `problem.md`, section 3, "How step 12 tests each one" |

**My Done when, checked against the files (Claude):** met in structure (three versions, two final statements with all four parts, three assumptions each with what must be true, a last-time question and a kill rule). Its owner figures differ from version 3; the note under it explains why.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Calls to AI models and other paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf rounds (Claude's grades, 17:17 UTC; not mine)

| Round | Correctness | Safety and privacy | Clarity | What changed after it |
| --- | --- | --- | --- | --- |
| 1 | 8: every figure is a labelled guess or links a source opened today; my "why" for versions 1 to 2 and for the main decision are missing; "what I changed" names no outcome | 10: no names, contacts, customer data or keys; no spend | 8: `problem.md` is long and the final statements sit in two places | Claude added a summary table at the top of `problem.md` and this testing-targets table |
| 2 | 8.5 | 10 | 9 | Nothing Claude can fix is left; the rest are my lines |
| 3, after Codex | 8.5 | 10 | 8.5 | O2's imagined question and the P3 group fixed; three overstated phrases fixed; revised tests chosen by me. Codex graded round 2 at 6 and 7, so treat these as generous |

Each grade in the table is out of 10. The last round, after Codex: correctness 8.5/10, safety and privacy 10/10, clarity 8.5/10 (Claude's grades, not mine; line added 25 December 2026 so the scale is stated, with no grade changed).

Still open at 17:17 UTC: my "why" cells, the deviation paragraph, what I would do differently, the reflection and Codex's review. By 17:34 UTC all were placed except Codex's review and the "why" for versions 1 to 2 (left as "not written yet" in `problem.md`). Both were written on 9 and 10 December 2026 and are in `problem.md`, sections 1 and 2.

## Deviations

Facts: the step asks for a first version "in four sentences, by hand"; my version 1 was one sentence per buyer, written by hand at 14:49 UTC, and I chose on a card (15:35 UTC) to use it and my Done when as versions 1 and 2. The step asks for one problem statement; I chose two equal statements (decision log, step 9).

Assembled by Claude at 17:24 UTC from the step's frame, an option I picked on a card (first blank) and my own words from 15:09 UTC (second blank):

My version 1 was one sentence per buyer, not four, because I filled Claude's one-sentence guess frame, since I had no real information yet. I wrote two problem statements instead of one because "the same late-paid, paperwork-heavy trades jobs show up as a cash gap for the owner and as a close the practice can't finish, so I'm testing both to see which side feels it often enough, and has the budget, to pay."

## What I would do differently (my words, 17:34 UTC)

Next time I would think of an idea and find what problem it actually solves instead of building prototype

## Independent review (Codex, run by me at about 17:35 UTC; this section written by Claude)

Codex read the files while I was still writing my lines, so it saw no reflection, deviation or "what I would do differently" yet. Its grades, beside Claude's last round:

| | Correctness | Safety and privacy | Clarity |
| --- | --- | --- | --- |
| Claude, round 2 | 8.5 | 10 | 9 |
| Codex | 6 | 10 | 7 |

Its weakest decision: P3 as a kill test, because it tests practices that outsource while version 3 is about practices that don't.

| Codex's point | Right? | What was done, or what is left |
| --- | --- | --- |
| 1. P3 tests the wrong group, and the two practice groups have no sample sizes | Yes | Fixed: revised tests in `problem.md` split the practice sample (about 5 and 5) and scope P3 and P5 to their group; I chose them on a card at 17:37 UTC |
| 2. O2 asks what the owner *would* have done, which is imagined | Yes (Claude's draft broke the step's own "last time" rule) | Revised O2 asks when they first found out, what they knew and what they did |
| 3. Gaps between pass and fail (O1 at 2 of 10, P5 at half); O5 and P4 measure less than they claim | Yes | Revised tests give pass, inconclusive and fail, and state each test's limit |
| 4. Prose turns guesses into facts ("2 weeks out of 52", "real", "can't cost more"), and an indirect source reference | Yes | Fixed in `problem.md`; the Intuit source is linked and was opened today |
| 5. My answer to the strongest objection names no outcome | Yes | Left as my words, with Claude's open note under it; step 13 must name the outcome in dollars |
| 6. My lines missing | Partly out of date | Reflection, deviation and "what I would do differently" were placed after Codex read the files. The "why" for versions 1 to 2 was written on 9 and 10 December 2026 (`problem.md`, sections 1 and 2) |
| Earlier steps: human review of each close and qualified approval of the rules are two different things | Yes | Added to "Open questions" in `problem.md` |
| Checklist: not committed, not tagged, sync unverified | Commit and tag are mine | Claude checked at 17:17 UTC that the academy's latest commit is in my main |

**My three risks, compared with Codex's findings (by Claude).** Risk 1 (guesses read as findings) matches point 4: Claude's own prose did it three times. Risk 2 (versions are edits, not rethinks) was not found: each version changed a part. Risk 3 (only safe assumptions) was partly avoided, but Codex found a different problem: the tests for the uncomfortable ones were badly built. None of my risks named the largest finding, that a test can ask the wrong group or ask about the future.

## Second review and what changed (10 December 2026)

Codex reviewed the step again from the shell, read-only, and graded it 6.5 of 10 (`evidence/codex-review-2026-12-10.md`). Its six findings, and what happened to each:

| # | Codex's finding | What I decided | Where |
| --- | --- | --- | --- |
| 1 | "Late" had no deadline | Late means after the date promised to that client, or the date the client expects; for at least half of trades clients in at least 2 of the last 3 months | `problem.md`, section 2, version 4 |
| 2 | O1 could pass without showing what the statement says | An owner counts only with 2 or more gaps in 12 months and one of $10,000 or more; 2 of 10 means 5 more owners, once | `problem.md`, second revision of the tests |
| 3 | Pass and inconclusive overlapped | One rule: too few to judge comes first, one extra round, then "not tested" and stated at the idea gate | Same |
| 4 | P3 tested a group the statement leaves out | P1 replaces P3 in my three; P3 stays as a side question | Same |
| 5 | Fail lines claimed more than a few interviews can show | Six rewordings (Claude's suggestion, which I accepted) | Same |
| 6 | My answer to the case against named no outcome | Asked again, I answered "I don't know yet". It is recorded as an open risk for step 12 (O2), step 14 and the idea gate | `problem.md`, section 4 |

My reason for each of those six decisions is in `venture/docs/decision-log.md`, rows dated 2026-12-10, in my own words. (That was true when this table was written. For the later picks described below, the log says where I gave a letter and no reason.)

The same day I read a desk-research rework from another Claude session that proposed replacing both statements. I didn't adopt it. It is filed in `venture/evidence/research/step-09-problem-desk-research-2026-12-10.md`, and four unscored questions from it were added to every interview (`venture/docs/discovery/interview-guide.md`, section 6), along with the follow-ups the stricter O1 and P1 tests need. (The four are A, C, D and E. Question 7, for P9, has no pass mark either; it was already in the guide and moved into the must-ask the same day.)

Codex read the step a third time after these changes and again gave 6.5 of 10 (`evidence/codex-review-2026-12-10-rerun.md`): two findings fixed, four partly fixed, and the tests still short of the statements. Changed after it: I told Claude to fix what it found, Claude wrote rules, and I then went through the three that were choices and picked each from three options. P1 now needs 3 or more clients turned away and O1 a gap that cost $500 or more, both my picks against what Claude had written; P4 and P5 keep Claude's rule, which I picked too. O2's fail line and the interview guide's added questions are Claude's wording (decision log, last step 9 row).

Codex read the step a fourth time (`evidence/codex-review-2026-12-10-rerun-2.md`) and again gave 6.5 of 10. Of its eight problems, three were fixed and five partly fixed. It also found that Claude's edit had left two copies of section 6 in the interview guide, one with the old questions; the stray copy was removed. Fixed after it by editing: the guide asks where and from when unpaid invoices showed in the owner's records, asks about late closes and turn-aways before and after a tool apart, and no longer asks what "would have" kept a practice outsourcing; P1's fee is judged against the whole $4,000 to $6,000 range; P4's wording matches what it counts.

Codex's fifth and last run of the day (`evidence/codex-review-2026-12-10-rerun-3.md`) again gave 6.5 of 10. It found 12 of 15 earlier problems fixed and 3 partly fixed, called the new floors "reasonable provisional lower tolerances", and said the log is "broadly honest about authorship". Fixed after it by editing: P5's sum (2 of 3 passes 6 in 10), a binding bar outranks any other reason in P5, a pass is stated as "enough pain to go on" with the statement's figures to be replaced by what is heard, and five interview questions were tightened.

After that run three things were mine to decide, and I decided them the same day by typing in chat (decision log, the last three step 9 rows; `problem.md`, "Three decisions after Codex's fifth review"). (1) P1 can pass at 2 of 5 while P4 ended the practice side on the other 3. My words: "We see if an outcome-based AI employee has space, given it's just the software space that's filled." A P4 fail now narrows the buyer and the claim and no longer ends the practice side; how that is read from the tool questions is Claude's wording. (2) An owner who can't say what a gap cost: "Just not measured." Such an owner is left out of the total, which reverses my pick of that morning; the guard for when most owners can't say is Claude's. (3) The "4 of 10 after the extra round" figure, which Claude had set: "Chosen now." Claude argued against each after I decided, and its arguments are written beside the decisions.

The last independent grade is 6.5; Codex has not re-read the step since these edits.

## Independent review, sixth run (Codex, 10 December 2026, about 07:05 UTC; run by Claude from the shell at my request)

Codex graded this step 6 of 10, a fail (`evidence/codex-review-2026-12-10-rerun-4.md`): real evidence 1.5, builds 1.5, tested 0, honest reasoning 0.5, safety 2, NOTES 0.5. Its main finding is that the scoring rules can't yet be run on answers that are missing or mixed.

Changed after it, by Claude at my request (about 07:10 to 07:25 UTC). In `venture/docs/problem.md`, section 3: a table of worked cases applies the rules as written to missing and mixed answers, and a list names six points where the rules give no answer or two answers; the reading of P4 no longer says that one tool user with the pain "leaves room for a worker" or that a practice with the pain "hasn't tried a tool", because the questions could show neither; the pointer at the top names the table step 12 uses; P9's row says which question is asked now; "$500 to $700" is labelled as a rounded hypothesis beside the sum's $458 to $716. In the interview guide, section 7: the P5 question has its second half back (a contract, an insurer or a rule), the branch that feeds P5 comes before the questions with no pass mark, question 3 asks about a tool tried and dropped, and F asks for the date the client expected in the months asked about. No pass mark was changed.

## Independent review, seventh run (Codex, 10 December 2026, finished 07:27 UTC; run by Claude from the shell at my request)

Codex graded this step 6 of 10 again, a fail (`evidence/codex-review-2026-12-10-rerun-5.md`): real evidence 1.5, builds 1.5, tested 0, honest reasoning 0.5, safety 2, NOTES 0.5. Tested stays at 0 because the worked cases show where the rules fail and leave those failures standing, and because the script I ask from now has never been rehearsed from start to finish. It agreed that the open points in `problem.md` are real, and said the step can reach 7 before any interview, mostly through that row: by my settling the scoring rules, and by a rehearsal of a missing, a mixed and an ordinary case with the result and the time written down.

Changed after it, by Claude at my request (07:30 to 07:40 UTC; not graded since). In `venture/docs/problem.md`: the worked cases no longer claim to apply the rules "exactly"; the P1 fee case is worked from each practice's own total; a failed P1 now reads "not supported for this group", not "false"; the P4 row says "by the practices' own account"; open point 6 is corrected (the decision log already answers it for P1), and a seventh is added (what an owner may not know for O1 and O2). In the interview guide: changes 8 to 15 at the end of section 7. In the decision log: a note on what the first P4 questions could show.

**Changed with Claude, my developer (10 December 2026, about 08:40 to 09:53 UTC; by Claude).** Claude built this with me as my developer on 10 December 2026. All of it is Claude's work and Claude's wording.

- **The open scoring points are settled** (`venture/docs/problem.md`, section 3, "The open points, settled", 08:58 UTC): the seven points Codex's seventh review listed, and four smaller ones. Each names the other option and why it was not taken. They are Claude's picks, in force unless I change them, and the decision log has a row for each (step 9, 2026-12-10). The line above that calls the seven points "still open, and mine" was true when it was written.
- **The rules are now code with tests** (`venture/toolkit/problem-test-scorer/`; `SPEC.md` there says what it does). The tests were written first and failed (`evidence/failing-first-2026-12-10.txt`). 96 tests pass (`evidence/passing-96-2026-12-10.txt`): 82 on the rules, 2 that tie each of the 29 worked cases in `problem.md` to a test, and 12 on the dry run. 44 rules were broken on purpose, one at a time. The first try found one that no test caught; a test was added, and on the second try every break made a test fail (`evidence/broken-guards-2026-12-10.txt`).
- **Both question lists were run as a dry run with six made-up people** (`step-11-plan-customer-discovery/evidence/dry-run-2026-12-10/`): an ordinary case, one with missing answers and a mixed one, for owners and for practices. Each of the 294 questions asked is word for word in the live list, and each record scores as worked out by hand. It found nine places where a list did not ask for something a rule needs, and two rules with no answer for something a person can say. The lists and the rules were changed (guide, section 7, entries 23 to 31; `problem.md`, points 4 and 5).
- **What this is not.** It is not a rehearsal: I have not said the lists out loud. It is not an interview, and not evidence about any owner or practice. Claude wrote the questions, the answers and the rules, so the made-up answers fit better than real ones will. It shows that the rules can be applied and give one result for one set of answers. It does not show they are the right rules.

## Where this step stands (10 December 2026, about 13:40 UTC; written by Claude at my request)

**Since the notes above** (09:53 to 13:40 UTC; by Claude as my developer, unless a line says the choice was mine):

- **Codex's eighth run** finished at 09:57 UTC and gave 6.5 of 10, a fail (`evidence/codex-review-2026-12-10-rerun-6.md`): real evidence 1.5, builds 1.5, tested 0.5, honest reasoning 0.5, safety 2, NOTES 0.5. Nothing after it has been graded.
- **A second round on the scoring rules** (10:47 to 11:25 UTC): where the file and the program read a rule differently, one reading is now written in both. The worked cases went from 29 to 37, the made-up people from six to eight, and the tests from 96 to 157, all passing (decision log, "Step 9, second round on the scoring rules").
- **The guards were broken on purpose a second time:** 256 changes, one at a time, on a copy. The tests caught 182 and missed 74, of which 18 are in the scoring rules (`venture/toolkit/problem-test-scorer/evidence/broken-guards-round-2-2026-12-10.txt`). No test was added afterwards: the work was paused when I wrote in chat, "plan to pause at the earliest, we are wasting tokens?"
- **`problem.md` is now one page** (about 12:15 UTC), cut at my request because the problem was lost in it. The full text is `venture/docs/problem-record.md`, unchanged, so where these notes say "`problem.md`, section 3" they mean the record.
- **Both buyers stay** (my choice, on a button in chat, from three options; decision log).
- **My read of Claude's picks, and one change** (about 14:05 to 14:30 UTC). Claude put its 17 picks for this step in a table in chat, each with the option it did not take, and I named one to change: O1 keeps the share of the owners measured, with at least 3 measured (my answer "4B"), in place of Claude's 7 of the 10. The tests were changed first and 8 failed; then the program. 160 tests pass, the worked cases are 38, and each of the rule's 10 guards, broken on purpose, fails a test (`venture/toolkit/problem-test-scorer/evidence/o1-plain-share-2026-12-10.txt`). The other 16 picks stay as written (decision log). One edge Claude found while changing the program (2 of 7 from the first round passing after an extra round that measures nobody) I chose to leave as the rule reads, at about 14:30 UTC.

**Still open now.** This list replaces the four "still open" lists that stood in the sections above. What they named is here, or is marked as settled.

Mine, and only mine:

1. Done: I have read the one page, `venture/docs/problem.md` (told to Claude in chat on 10 December 2026, shortly before 14:49 UTC). The full text of the record I have not said I read.
2. Done: I read both question lists aloud (told to Claude in chat on 10 December 2026, shortly before 14:49 UTC). No recording or note of the run is kept, and I did not say who played the other side.
3. An account in my own words. A short one, drafted by Claude and approved by me, is at the end of this section; its two blanks (why both buyers stay, and what I read on 5 December) are still mine to fill.
4. Reasons in my own words where the decision log holds only a letter or two words, and for keeping both buyers.
5. What I read on 5 December that changed versions 1 to 2: to name the pages, or to say they were not kept. None is saved in this repo.
6. The interviews themselves (step 12). The first round closes on 19 December 2026.

Settled since those lists, as Claude's picks as my developer, which I went through in chat on 10 December 2026: the seven scoring points, and what past behaviour would show that a practice would hand over a close.

Claude could do, and has not:

7. Tests for the 74 changes that no test caught. The 18 in the scoring rules matter before the first real answer is scored.
8. The `interview-debrief` skill names P3, P4, P5 and P9 for practices and leaves out P1, which has been one of my three since 10 December 2026.

**A short account of this step (10 December 2026).** Drafted by Claude from my picks and from my own words in these notes and in chat, and shown to me in chat with its blanks marked. I approved it in chat shortly before 14:37 UTC, in the words "Approve all three", without changing it and without filling the blanks. The wording is Claude's; the picks and the facts are mine.

> I wrote two problem statements, one for HVAC owners and one for accounting practices. In round 3 Claude's sum showed my owner cost didn't fit my $10,000 gap, and I lowered it to about $500 to $700 each time. On 10 December I made the tests as strict as the statements, then reset four floors after I asked whether they had become unreasonably hard. I kept my own statements and did not adopt Claude's desk-research rework. I asked for the file to be cut to one page because the problem was lost in it. Nothing here is evidence yet: no interview has been held.

Two blanks in the draft were left empty, so their two sentences are not in it: why both buyers stay (I gave no reason), and what I read between versions 1 and 2 on 5 December (not said yet). Both are still mine.

**The two blanks, filled at my word (told to Claude in chat on 10 December 2026, shortly before 14:49 UTC); my words were "I read, you add", so the wording below is Claude's and the say-so is mine.** Why both buyers stay: the buyer is still open, the owner or their accountant, and the interviews decide it (the line in `venture/AGENTS.md` since step 7). What I read on 5 December: I did read between versions 1 and 2; the pages were not kept, so none can be named here.

## Since 10 December (added 25 December 2026, from files in this repo; nothing above is rewritten)

- **"No interview has been held"** was true when the account above was written on 10 December. Five talks were held on 9 and 10 December and written up on 11 December: [INT-01](../venture/evidence/interviews/INT-01.md) to [INT-05](../venture/evidence/interviews/INT-05.md), with [synthesis 1](../venture/evidence/interviews/synthesis-1.md). None of the five is inside either statement's "who", so synthesis 1 counts none of them for or against any assumption: every row reads "Not enough" or "Not tested".
- **Item 6 of "Still open", the first round closing on 19 December 2026:** the round did not reach its size. The tracker ([`discovery-tracker.csv`](../venture/evidence/discovery-tracker.csv)) holds no interview with a Florida or Arizona HVAC owner and none with a US practice. Outreach stopped at five talks on 11 December (step 12 NOTES, "On 11 December I stopped at five").
- **What happened to the idea:** the idea gate was decided on 11 December 2026 as a pivot ([`idea-gate.md`](../venture/docs/idea-gate.md), section 3). The six tests in `problem.md` were never passed or failed by a counted answer.
- **Where a future answer goes:** [`problem.md`](../venture/docs/problem.md), "Where the interview answers go", has one row for each assumption.

Assumed by Claude in this section: that the tracker and synthesis 1 as they stand on main on 25 December 2026 are complete; no talk held after 11 December is recorded in either.

**Items 7 and 8 of "Still open", 26 December 2026 (done by Claude):**

- **Item 7, the 74 changes no test noticed:** 47 are left. All 18 in the scoring rules now make a test fail when they are broken (17 new tests today, one from 10 December), and so do the 9 in the record reader that could put a wrong value into a record. No rule was changed. 180 tests pass, up from 160, and the list of each break with the test that caught it is in [`broken-guards-scoring-rules-2026-12-26.txt`](../venture/toolkit/problem-test-scorer/evidence/broken-guards-scoring-rules-2026-12-26.txt). The 47 left are checks on the made-up conversations; they score nobody.
- **Item 8, the `interview-debrief` skill:** it now names P1, P4 and P5 for practices. Its own three test cases were not run again after the change.
- **What this doesn't change:** no counted answer has gone through the scorer. It is ready for the first one; it has not been tried on one.

Assumed by Claude on 26 December 2026: that the short wording of each change in the list of 10 December is enough to make the same change again, because that day's script is not in this repo.

## Reflection (my words, 5 December 2026, 17:23 UTC)

- **What I learned:** how to write problem hypothesis and why it's essential to work on after deciding on an idea and finding a domain expert
- **What was hard, and how I got past it:** It felt hard and confusing like I was rethinking the idea later I realized I spend too much time deeply on step 7 and 8 so many aspects of this were covered before and then focused on working on problem that is actually getting solved by building this idea.
- **What I'll learn next:** I will test each problem by talking to 2 real buyers (1 of each) by Dec 8 (the number picked by me on a card at 17:33 UTC)
