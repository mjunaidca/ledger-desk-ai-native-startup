# Step 13 notes

**Done when** (my words, second draft, 7 December 2026, 09:23 UTC; spelling fixed only): "Done when we break the AI accountant job into its costs in venture/toolkit/cost-model/ (model calls, runtime and review) and the cost model's 30 tests pass (including a price below cost), first-price.md sets $1 per transaction labelled guessed until 5 interviews; Contribution I for one customer for one month is calculated by the model, and the line that matters most is named with the interview question that tests it, by 19 Dec 2026."

*Placed by Claude from my two messages: the start and end are from my first draft (09:16 UTC), the middle from my rewrite (09:23 UTC). First draft graded 5/10 by Claude ($0.01 per transaction against $200 a month; a Contribution of $250, above the price; a blank label).*

**How we worked on this step:** Claude and I worked on it together as co-founders. I made the decisions; Claude researched, drafted, built, checked and argued against my picks. Sections marked "my words" are mine, with only spelling fixed. Everything else was worked out between us and written down by Claude.

*Note added by Claude on 10 December 2026 at 09:21 UTC, after Codex's fourth review:* "I made the decisions" holds for the step as it stood on 7 December. The three cost assumptions added on 10 December were Claude's picks as my developer of this step; "Changed as my developer" below has the detail.

**Started before the prerequisite (drafted by Claude):** step 13 started on 7 December 2026 at 08:37 UTC with 0 of the 5 interviews the README asks for. Every price and every "what owners pay today" figure is labelled **guessed** (from public sources, not interviews) until five interview files exist; then `first-price.md` is revised with interview IDs. Outreach comes first each day.

## Three things that could go wrong (my words, 7 December 2026, 09:16 UTC; spelling fixed only)

1. We find the job requires more than just bookkeeping from accountants, or our pricing estimate is low than what it costs with a frontier model.

## My first guesses, before Claude showed options (my words, 7 December 2026, 09:16 UTC; spelling fixed only)

- **The result we charge for:** "We manage full month bookkeeping" (categorize bank and credit card transactions across client files, match bank feed transactions to existing entries, follow written categorization rules for each client, flag anything unclear in a daily question list instead of guessing, keep every assigned file up to date each week), from an Upwork job post.
- **Price:** "200/month (if inference is on Claude 59 per month)?"
- **The line that matters most:** "model will be most costly as we need good model not a cheap one".
- **Who reviews:** "It can be none or any of them we don't offer human resources at the moment? Or whoever's available?"
- **Which model:** "Sonnet as for external clients Haiku don't seems good. And if we use claude.ai with a connector MCP app then it can be any recommended Sonnet for free accounts."

*Claude's picks, fixed before these answers (08:4x UTC) and shown after: one closed month; $300 a month replacing the bookkeeper; review minutes matter most.*

## Co-founder interview at close (my words, 7 December 2026, 09:56 UTC; spelling fixed only)

1. **The problem** (what an owner loses today without us): "Today they manage books or depend on a human resources that is reliable and can be sometimes unavailable. We are offering an AI controller where they own everything and run the controller on their Claude account or our compute."
2. **Who pays $249 rather than $149:** "Big contractors will prefer 249 as they need reliability while small ones can prefer 149."
3. **Why me:** "Honestly it can be anyone what we are offering are not books. We are offering how to transform your work with AI based outcomes"
4. **What I don't know yet:** "If they will pay this much and their actual volume"
5. **What scares me:** "The books are wrong and we have to issue refund a few months after or something like that where they get fined."

## Practice questions (answered alone on 7 December 2026, sent at 10:11 UTC; scored from the answer key's letters and domain lines only)

My answers: 1 A, 2 B D, 3 A, 4 B, 5 A, 6 C, 7 D, 8 B, 9 C, 10 A.

Score: 9 of 10. None marked as a guess. Miss: question 3, Domain 7 (7.1 Pricing per Result and Getting Paid); re-read [Key concepts](README.md#key-concepts).

## What we did

- **Sources first.** 21 sources (20 when this line was first written) in `venture/evidence/research/step-13-price-sources.md`: model prices read on 7 December 2026, step 6's measured tokens, public bookkeeping prices, BLS pay, Stripe and Cloudflare prices, and Upwork posts (my find, a US firm's post offering $6 an hour to start for duties that overlap ours but leave out reconciliations and the month-end close, led to 15 more posts and 10 reviewer profiles; corrected on 10 December 2026 from "paying $6 an hour for our duty list"). No interview yet, so nothing is "quoted by an interviewee".
- **The cost model** in `venture/toolkit/cost-model/`: `SPEC.md` (the parts of one month and the tests), `model.test.ts` written first and shown failing (`evidence/failing-first*.txt`), then `model.ts` until all passed: 41 for the owners' plans, 44 with practices, 50 after the Codex fixes (`evidence/passing.txt`). 6 guards broken on purpose, each caught (`evidence/broken-guards.txt`), then 3 more after the Codex fixes (`evidence/broken-guards-codex-fixes.txt`: one was not caught at first, so a test was added) and 1 after the second Codex pass (`evidence/broken-guards-codex-pass-2.txt`). `npm test` on my Mac at 14:54 PKT: 41 passed; type check clean; again at 15:39 PKT after the Codex fixes, and at 15:46 PKT after the second Codex pass: 50 passed. `npm run report` prints every table.
- **The price.** Two plans, guessed until 5 interviews: Books $149 a month up to 400 transactions then $0.25 each, with a 30-minute spot check (Contribution I $110.87 at 400), and Books checked $249 with a vetted accountant ($174.92). Each month now also carries our support time, refunds and data. Main decision in the decision log with my first picks, Claude's argument and my final pick.
- **Practices** (second buyer): $25 a client file up to 400 transactions, then $0.25 each; Contribution I $14.93 a file at 400.
- **The line that matters most:** the monthly price, then the number of transactions (for the two owner plans; for a practice file, transactions come first: noted on 10 December 2026); the model itself moves a month by about $4, and the person's time (spot check and support, about $20) is the biggest cost we control. The question that tests it: "Last month, roughly how many bank and card transactions did the business have, and what did you pay, in total, to get them recorded?"
- **Legal questions** for a qualified adviser and the reviewers' rates are in `venture/docs/first-price.md`.

## Gilsdorf round (graded by Claude, 7 December 2026, 10:05 UTC, against the rubric)

| Rubric line | Points | Grade | Evidence | Held back by |
| --- | --- | --- | --- | --- |
| Real evidence | 2 | 1 | 20 sources with links and how each was read; step 6 tokens measured | 0 interviews, so the price isn't set from what interviewees spend (README); the Chrome tick column in the sources file is empty |
| Builds what the step asks | 2 | 2 | SPEC, model, tests, `first-price.md`, sensitivity, the line that matters most and its question | |
| Tested and measured | 2 | 2 | 41 tests on my Mac, failing first, 6 guards broken on purpose | Model work beyond categorizing is guessed until steps 16 and 18 |
| Honest reasoning | 1 | 1 | Every input labelled; Claude's pick shown after mine; the price sits above step 9's pain, and the file says so | |
| Safety, isolation, privacy, spend | 2 | 2 | Secret scan clean; no names from Upwork in Git; no paid model calls this step | No tenants in this step |
| NOTES in my own words | 1 | 0 | Done when, guesses and interview are mine | Deviation paragraph and three reflection lines not written yet (true at 10:05 UTC; both were added later that day, in the sections below) |
| **Total** | **10** | **8 now, 9 when my lines are in** | | |

## Codex review (run by me in the Codex app, 7 December 2026, before 10:27 UTC)

Codex graded the step **6/10** before fixes. What it found and what we did:

| # | Finding | What we did |
| --- | --- | --- |
| 1 | Books with nobody checking breaks the step 7 rule (a qualified person checks each close) | My card at 10:27 UTC, then "30 minutes" at 10:29: Books has a 30-minute spot check (decision log) |
| 2 | Customer costs missing: support time, refunds, data | Added as guessed lines (20 minutes of support, 5% refunds, $1 data), tests first |
| 3 | `first-price.md` said what buyers "spend" when the sources are offers and job budgets; "$149 just above the offshore person" | Reworded to what buyers are offered; $149 falls inside the $130 to $195 one contractor offered |
| 4 | Labels and source rows loose (step 9 pain called measured; add-on rates not all in S12; the liability cap unlabelled) | Pain labelled an estimate with its own row (S21); S12 carries every add-on rate; cap labelled a guessed proposal; calculated figures labelled calculated; every source in the code names a row, a step or my decision, and a test checks it |
| 5 | The Books-checked test was weak | It now checks the accountant's minutes, rate, review cost and that the rate's source is S7, not S6 |
| 6 | Where the reviewer's $40.23 comes from was unclear | Its own source in the code (S7, with S17's Upwork range) |
| 7 | Reflection lines missing | My lines are below |

Tests after the fixes: 50 pass, written failing first (`evidence/failing-first-codex-fixes.txt`, `evidence/failing-first-spot-check.txt`).

## Gilsdorf round 2 (graded by Claude after the Codex fixes, 7 December 2026, 10:35 UTC)

| Rubric line | Points | Grade | Held back by |
| --- | --- | --- | --- |
| Real evidence | 2 | 1 | 0 interviews; the Chrome tick column in the sources file is empty |
| Builds what the step asks | 2 | 2 | |
| Tested and measured | 2 | 2 | 50 tests passed on my Mac at 15:46 PKT, after the second Codex pass |
| Honest reasoning | 1 | 1 | |
| Safety, isolation, privacy, spend | 2 | 2 | |
| NOTES in my own words | 1 | 1 | |
| **Total** | **10** | **9** (Codex gave 6 before the fixes; Claude's own grades ran high in earlier steps, so trust the lower one if they differ) | |

## Codex review, second pass (run by me after the fixes, 7 December 2026, 10:41 UTC)

Codex graded the step **7/10, a pass**: real evidence 1, builds 1.5, tested 1.5, honest reasoning 0.5, safety 1.5, NOTES 1. It confirmed 50 tests pass and the SPEC's hand-worked figures and the three plan contributions match the report. No personal details found. What it found and what we did:

| # | Finding | What we did |
| --- | --- | --- |
| 1 | No interview anchors the price | Can't be fixed in this step: 0 interviews. `first-price.md` says so, and is revised after five |
| 2 | The 5% refund line covers a refunded fee, not redoing a wrong month | `first-price.md` now says what the line covers; redoing a month is listed under "Not in this model yet" |
| 3 | The $12 to $24 practice anchor mixes two different job posts; the decision log called it what a practice pays and called step 9's pain "measured" | Labelled a guessed scenario in `first-price.md` and the decision log; pain called an estimate (S21) |
| 4 | The practice test once passed for the wrong reason and still only checked "above zero" | It now checks $14.93 worked by hand; broken on purpose (practice falls back to Books): 3 tests fail (`evidence/broken-guards-codex-pass-2.txt`) |
| 5 | Sensitivity leaves out the per-token model prices | Said in SPEC and `first-price.md`; at the time the Haiku and Opus scenarios were offered as cover, which was wrong: they change the model, not one price. *10 December 2026:* the report now halves and doubles the two token prices directly |
| 6 | The 5–20 staff size had no label | Labelled (step 7's choice; 400 transactions guessed from S12) |

Third Codex pass (10:47 UTC): 7/10 again. It read the practice test before the fixed file reached my Mac (now at `model.test.ts` line 259, run at 15:46 PKT). Fixed: "refunds and free redos" renamed to refunds of a month's fee; the spot check is now called planned, not met, until a qualified reviewer takes the seat; S14's "no close" and "Books does more" removed, because S14 doesn't record the duties. Left open: no interviews; rework after a wrong month not modelled.

## Deviation (drafted by Claude at my request, 10:14 UTC; confirmed by me on the closing card, 10:39 UTC)

This step started on 7 December 2026 with none of the five interviews its README asks for as a prerequisite (it allows starting while waiting). So `first-price.md` quotes no interview IDs: the price comes from public prices, job posts and my own judgement, every price is labelled guessed, and the page is revised once five interview files exist. My "Done when" said 30 tests and $1 per transaction; after the model showed the costs and Claude argued against my picks, I chose two monthly plans ($149 and $249), and the suite grew to 41 tests to cover them, 44 when practices were added at $25 a client file, and 50 after the Codex review added support time, refunds, data and a 30-minute spot check for Books. The tests were run first in Claude's cloud copy, because Claude's shell on my Mac can't run its macOS packages, and then on my Mac (41 passed, type check clean; 50 passed at 15:46 PKT).

## What I would do differently (Claude's wording; I approved placing it on 10 December 2026)

"I'd list every cost a customer brings before I pick a price, and I'd open each source myself on the day I use it."

## Independent review, 10 December 2026 (Codex, run by Claude from the shell at my request)

Codex graded this step 6.5 of 10, a fail (`evidence/codex-review-2026-12-10.md`): real evidence 1, builds 1, tested 1.5, honest reasoning 0.5, safety 2, NOTES 0.5. It ran the model (50 tests passed), redid the sums and found no addition error. Its first finding is one editing can't fix: the step asks for at least five interviews before the price is set from what buyers spend, and none has been held.

Fixed the same day by editing: the source count (21, not 20); an old grading line that still said the deviation and reflection were unwritten; the spec's "refunds and free redos" label, which an earlier note said had been renamed; `first-price.md` now says plainly that redoing a wrong month and onboarding are not costed; and two lines in the journey that claimed too much (the model as "the smallest real cost", and a job post showing "what the work is worth").

Still open: five interviews and a price set from them; costs for redoing a month, onboarding, and review time that grows with volume, each needing my assumption; a full sensitivity table for the chosen plans (the report prints six rows for Books and the full table for the dropped $1 price); source checks that only test for a label like "S12"; three Upwork sources cited through search pages that change; my "Opened in Chrome by me" column; four reasons in the decision log; "what I would do differently" in my own words; and practice question 11, added to the step after I answered ten. (Some of this was done later the same day; the updates below say which.)

**Where this stands at 14:49 UTC on 10 December 2026 (my answer in chat was "ok").** The step stays open on two things: a price set from five interviews, which waits for step 12, and practice question 11, which is mine to answer without AI.

**Update, 10 December 2026, about 05:15 UTC (Claude, at my request).** (1) The full sensitivity table is done: `npm run report` now prints every one of the 34 inputs, halved and doubled, for Books, Books checked and the practice file, and the model's token prices halved and doubled. The output is saved in `venture/toolkit/cost-model/evidence/report-2026-12-10.md` (50 tests pass; `model.ts` and its tests are unchanged). The biggest mover is the monthly price for Books and Books checked, and transactions a month for the practice file. (2) The last column of `venture/evidence/research/step-13-price-sources.md` is filled: Claude opened each link in my own Chrome, with me overseeing, and the file says so. 14 of the 19 rows that have an outside link say "Yes" (19 counts rows, not links: S14 holds two, and S2 and S21 are files in this repo; S3's "Yes" leaves one figure unchecked, as its row says). Clutch's list (S8) and two Upwork searches (S14, S16) are live pages that have changed; the Upwork talent search (S17) mostly matches; the per-transaction guide (S12) was down, so its figures still rest on a stored copy. Claude's model prices (S1) match. (3) Wishup still says $300 and $999. Still open, and mine: five interviews and a price set from them (step 12's outreach is running; no interview has happened yet); my assumptions for redoing a month, onboarding, and review time that grows with volume; the four reasons and "what I would do differently" in my own words; and practice question 11. The last independent grade stays 6.5 out of 10: a Codex rerun was started at about 05:09 UTC and stopped at Codex's usage limit before it read anything, so these changes have not been graded.

**Update, 10 December 2026, about 06:15 UTC (Claude, at my request).** (1) The costs Codex said the model leaves out are now shown as what-if tables in the report, without changing the model: redoing a wrong month ($1.23 a month for Books, $2.63 for Books checked), onboarding (60 to 240 minutes puts a practice file below zero in its first month), and review and support time that grows with volume (Books at 800 transactions leaves $179.04, not $199.34). The amounts are Claude's illustrations, labelled as such in `first-price.md`, `SPEC.md` and the report; my own assumptions are still to set. 50 tests pass. (2) The four reasons in the decision log and "What I would do differently" above are filled with Claude's wording, which I approved placing; each says so. (3) My words on the legal-only offer were already in the log from 7 December and are now pointed to. Still open, and mine: five interviews and a price set from them; my own figures for the three what-ifs; and practice question 11. The last independent grade stays 6.5 out of 10: Codex's command-line tool refused a run again at 06:11 UTC (usage limit), so today's changes had not been graded when this was written. They were graded at about 07:05 UTC; see the second review below.

**Second review by Codex (10 December 2026, about 07:05 UTC; run by Claude from the shell at my request).** Codex graded this step 7 of 10, a pass on the number, and said plainly that the step is still incomplete: no interview has been held, so the price is not yet set from what buyers spend (`evidence/codex-review-2026-12-10-rerun.md`). Parts: real evidence 1, builds 1.5, tested 1.5, honest reasoning 0.5, safety 2, NOTES 0.5.

Changed after it, by Claude at my request (about 07:10 to 07:30 UTC). In `venture/toolkit/cost-model/`: the sums behind the three what-if tables moved into `whatif.ts`, with tests whose expected figures are worked by hand; the source test now reads the register and fails on an invented ID; the sensitivity test checks rows below the top one. `npm test` passes 112 tests (it was 50) and the type check is clean (`evidence/passing-112-2026-12-10.txt`). The new test file failed first, before `whatif.ts` existed (`evidence/failing-first-whatif-2026-12-10.txt`), and 18 guards broken on purpose on a copy were all caught (`evidence/broken-guards-2026-12-10.txt`). No price, input or formula changed, and no dollar figure in the report moved. The report's wording now says what each what-if counts: the redo is one more pass of the model work, the review and support, not a month "in full"; the onboarding table counts onboarding on top of the support minutes, which may count part of it twice; and the old $249 row names its old assumption. In `venture/docs/first-price.md`: the S11 post, the practice anchor and the accountant's rate are labelled for what they are, three job-post and guide figures are marked unverified today, and "price first" is limited to the two owner plans. The source register says that Claude's reads in my Chrome don't meet its own rule that I open each link.

Still open, and mine: five interviews and a price set from them; my own breakdown of the job and the three tests I want (the spec was drafted by Claude and confirmed by me); my assumptions for a redo, onboarding and time that grows with volume; and practice question 11.

**Third review by Codex (10 December 2026, finished 07:32 UTC; run by Claude from the shell at my request).** Codex graded this step 7 of 10 again (`evidence/codex-review-2026-12-10-rerun-2.md`): real evidence 1, builds 1.5, tested 1.5, honest reasoning 0.5, safety 2, NOTES 0.5. That is a pass on the number, and it says again that the step is incomplete: the prices are guesses until five interviews show what buyers spend today. It ran the tests itself (112 pass), worked the main figures again and found that the report and the memo agree with them.

Changed after it, by Claude at my request (07:33 to 07:36 UTC; not graded since): test 5 now also checks each model price's amounts and the year against row S1 of the source register, and Claude broke it two ways on a copy to see it fail (`venture/toolkit/cost-model/evidence/broken-guards-2026-12-10.txt`, entries 19 and 20; 112 tests pass); this file no longer says a firm was "paying $6 an hour for our duty list", no longer offers the Haiku and Opus scenarios as cover for token prices, and keeps "price first" to the two owner plans; `first-price.md` says the expert who approved the rulebook is not the reviewer of customers' files; and two figures in the journey are scoped (the $88 to $137 is Books only, and the contractor's job post is from 7 December).

Still open, and mine: the same list as above.

**Changed with Claude, my developer (10 December 2026, 08:39 to 09:07 UTC; by Claude).** Claude built this with me as my developer on 10 December 2026. The rest of this paragraph is Claude's wording. The three cost assumptions that the reviews above list as mine to set are now set. Each is a guess, not evidence. (1) Redoing a wrong month: 5% of months are done a second time at our cost, whether or not the fee is refunded; the refund share stays its own input, and a redo is one more pass of the model work, the review and our support time. Claude's pick; The other option was 10%. (2) Onboarding: 120 minutes of our time for a new owner on Books or Books checked, and 30 minutes for each new practice client file, spread over 12 months, on top of the plan's support minutes. Claude's pick; "12 months" assumes a customer stays a year, which nothing shows yet. The other option was all of it in the first month. (3) Time that grows with volume: review and support minutes grow in step with transactions above the plan's 400, so 800 transactions take twice the minutes. Claude's pick; The other option was to hold them flat, as the model does. No number or formula in `model.ts` changed, and the model's figures stand ($110.87, $174.92 and $14.93 at 400 transactions). A new function in `whatif.ts` applies the three beside them: Contribution I at 400 transactions would be $105.58 for Books, $168.23 for Books checked and $13.60 for a practice client file, and at 800 transactions $172.56, $205.75 and $99.77 (the model says $199.34, $263.39 and $103.41 there). The prices did not change and stay guesses until five interviews. The tests were written first and failed before the code existed. `npm test` now passes 142 tests (it was 112) and the type check is clean. 26 new guards were broken on purpose on a copy and every one was caught; two of them are in the report's token-price table, which the third review said had no direct check, and which a new test file, `report.test.ts`, now checks. The evidence is in `venture/toolkit/cost-model/evidence/`: `failing-first-three-assumptions-2026-12-10.txt`, `failing-first-report-table-2026-12-10.txt`, `passing-142-2026-12-10.txt`, `broken-guards-2026-12-10.txt` (entries 21 to 46) and `report-2026-12-10.md` (the table "With the three assumptions (Claude's picks, 10 December 2026; guesses)"). `SPEC.md` in that folder and `venture/docs/first-price.md` record the same picks. Not graded since. Still open, and mine: five interviews and a price set from them; my own breakdown of the job and the three tests I want; practice question 11; and my own figures for these three assumptions, which replace Claude's picks whenever I set them or a timed pilot measures them.

**Fourth review by Codex (10 December 2026, finished 09:17 UTC; run by Claude from the shell, as my developer).** Codex graded this step 7 of 10 again (`evidence/codex-review-2026-12-10-rerun-3.md`): real evidence 1, builds 1.5, tested 1.5, honest reasoning 0.5, safety 2, NOTES 0.5. That is a pass on the number, and the step is still incomplete: no interview has been held, so no price is set from what buyers spend. It redid the six figures of the "With the three assumptions" table by hand, and they agree across the report, the spec, the memo and these notes; it ran the 142 tests and the type check, and they passed. What it found in the new work: the scenario can count onboarding twice (the model's support minutes were defined to include onboarding, and the scenario adds onboarding on top, then grows and repeats that support time); the share of months refunded and the share redone were worded as one guess when they are two; and the line near the top that says "I made the decisions" was too broad once Claude had picked the three assumptions. Changed by Claude at 09:21 UTC: the decision-log row and the "Unverified beliefs" row in `first-price.md` now say the two shares are separate guesses, and a dated note under "How we worked on this step" says which decisions were Claude's. Not changed: the possible double count. It stays stated in `SPEC.md`, the report and the memo, because separating recurring support from onboarding means changing what the model's support minutes cover, and that is mine to decide. Codex's words on what is left: "Further AI-only editing is unlikely to raise this score materially." What remains is mine: the five interviews, my own job breakdown and three tests in `SPEC.md`, my own account in these notes, whether I adopt the three assumptions, and practice question 11.

**My read of Claude's three cost guesses (10 December 2026, about 14:30 UTC; filed by Claude).** Claude listed the three in chat, each with the option it did not take: 5% of months redone at our cost (10%); onboarding of 120 minutes for an owner and 30 for a practice client file, spread over 12 months (all in the first month); and review and support time that grows with transactions above 400 (held flat). My answer: "keep all". Each is still a guess and is labelled as one. Still open, and mine: five interviews and a price set from them; my own breakdown of the job and the three tests I want; and practice question 11.

*Moved by Claude on 10 December 2026: the review sections that had been added below my reflection now sit above it, so this file ends with my three lines, as the step asks. No wording in them changed.*

## Reflection (my words, 7 December 2026, 10:29 UTC; spelling fixed only)

- **What I learned:** What is cost modeling and how to do it for an AI startup, the costs breakdown into models inference, compute, human resources.
- **What was hard and how I got past it:** Hard was understanding how to breakdown, and I got past it by doing it with my coding partner.
- **What I will learn next** (10:40 UTC): Next I will learn cost modelling for AI employees the top 10 current research papers by 25 Dec 2026.
