# Step 25 notes

**Done when:** Done when metrics.md with targets and false positives for activation and retention only is committed before the first pilot firm signs up; every job writes one usage row with one correlation ID, with tests passing for one row per model call and company isolation; the weekly report runs on dev on 100 made-up jobs; and venture/docs/sean-ellis-survey.md holds the survey, when it is sent (after a customer's second completed job), and how answers are stored without personal details, by 22 Dec 2026.

**Where the product runs:** staging https://ledger-desk-staging.mr-junaid-ca.workers.dev. Production came later, in step 26: https://ledger-desk-prod.mr-junaid-ca.workers.dev.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Still mine to decide (brought to the chat one at a time)

| # | Decision | Where it lands |
| --- | --- | --- |
| 1 | ~~What "activated" means for an accounting firm~~ **Decided 19 December 2026: "First month signed"** (my pick from Claude's four options; decision log) | `venture/docs/metrics.md`; built in `venture/product/src/usage/schema.sql` |
| 2 | ~~Targets for Day 7 and Day 30 retention, revenue and referral, and what a false positive looks like for each, dated before any user~~ **Decided 19 December 2026 in the cloud thread** (my picks after Claude argued; decision log) | `venture/docs/metrics.md` |
| 3 | ~~When a job counts as accepted or corrected: an approval that expired after a person said yes; a job with nothing proposed; an entry approved and then failed~~ **Decided 19 December 2026: "all defaults"** (expired after yes: corrected; nothing proposed: left out; approved then failed: accepted) | `venture/product/docs/usage-and-report.md`, rule `default-2026-12-19` |
| 4 | ~~When a firm counts as active in a week, and its cohort~~ **Decided 19 December 2026: "all defaults"** (started a job or made a model call; cohort is the first active week) | The same document, "The weekly report" |
| 5 | ~~My predictions for the pilot, before any data~~ **Written 19 December 2026** ("My predictions for the pilot" below) | This file |
| 6 | ~~What the helper read into "first month signed": the two sample clients never count; "so far" is shown beside the week's number; a month with nothing to approve still counts once signed; the signing time is the reviewer's latest signature~~ **Decided 19 December 2026: "all defaults"** (samples settled by metrics.md; the rest kept as written) | `venture/product/docs/usage-and-report.md` |
| 7 | ~~Two gaps Codex found that need a bigger change: a conversation's uncounted cost when the person never asks again (true since step 20; the conversation's alarm belongs to the agents library), and a connector's entry link lost when its usage write fails (the entry is then counted under the month's own job). Fix now or in step 28~~ **Decided 19 December 2026: "all defaults": step 28** (in the learn-next tracker) | This file, then the decision log |
| 8 | ~~A month whose Workflow stops between the reviewer's signature and the hand-over: count it as activated from the signature, or only once handed over (now)~~ **Decided 19 December 2026: "all defaults": from the signature** (built; its open items are not known) | `venture/product/docs/usage-and-report.md` |

## What was done (19 December 2026)

- **Usage rows (item 3 of the README), built by a helper agent and checked by Claude:** four append-only tables in Neon (jobs, model calls, the entries a job proposed, outcomes). Each is under forced row-level security with the firm set per transaction, and the client wall applies to reads. The Worker's role may only read and add, and a trigger refuses any change or deletion, the owner's included. One correlation ID follows each job: a month close (named from its Workflow, with neither firm nor client in it), a chat turn and a tool call in Claude or ChatGPT. It is on every log line of those jobs. The firm's coordinator is the only writer, so the budget and the usage rows always agree. The budget, the stop switch and the existing spending count are unchanged. Design note: `venture/product/docs/usage-and-report.md`.
- **One new refusal:** if a chat's earlier cost could not be counted, the next request in that chat is refused until it is ("Try again in a minute"). Without it, spending could go uncounted.
- **The weekly report (item 4):** a query and a script reporting active firms, activation, retention by weekly cohort, jobs, cost per job and the share of jobs accepted without correction (the verified autonomy rate's baseline). Until I define activation, it prints "activation: definition not chosen yet" and no number. It was checked on fifty made-up jobs in a throwaway database, and every number matched one worked out by hand. It has not run on staging yet. *(It ran there later the same day: "The report on staging" below, `evidence/staging/weekly-report-before.txt` and `weekly-report-after.txt`.)*
- **The survey (item 5):** drafted in `venture/docs/sean-ellis-survey.md` for my review. *(Since then I read it and OK'd it: round 2 of the self-grade, 19 December 2026.)*
- **Tests:** new tests in `test/usage/`, `test/native/usage-rows.node.ts`, `test/native/weekly-report.node.ts` and `test/mcp/server.test.ts`, most seen failing first (the exceptions are listed in the design note). 29 guards broken on purpose, all caught: walls, append-only, cost rounding, double counting and the report's own counts. Whole suite at Claude's check: 1281 of 1281 Workers tests and 540 of 540 database tests; architecture check 20 of 20; typecheck and web typecheck clean.
- **Not counted yet:** voice notes turned into text by Workers AI (a model call with no usage row); a few firm-level log lines without a correlation ID (the schedule, outbox delivery); a line moved by a person is not linked to the job that drafted it; a month started before the deploy shows its calls as "calls without a job".
- **Activation built (my pick, "First month signed"):** a new append-only table of signed client months, written only by the firm's coordinator at the hand-over. A month signed with open items counts, and so does a self-confirmed reviewer's signature. The sample clients never count. The report prints the rule's label and "N firm(s) activated this week, M so far". 16 breaks on purpose, all caught. Whole suite after it: 1287 of 1287 Workers and 541 of 541 database tests, architecture check 20 of 20, typecheck clean.
- **On staging, on my "Yes, all of it" (19 December 2026):**
  - The database part was rehearsed twice inside transactions that were rolled back (`evidence/staging/rehearse-usage.txt`, `rehearse-usage-2.txt`). The second used the final part, as Neon's owner, which is not a superuser: the report role's grant works there.
  - Staging was backed up and the backup proven by restoring it (52 tables, 3788 rows, every table matching; kept outside the repo).
  - The part was added at 06:42 UTC (`migrate-usage.txt`) and version `82d05506` deployed at 06:43 UTC (`deploy-1.txt`, `dry-run-1.txt`).
- **Found on staging, then fixed:** the first report run failed ("query would be affected by row-level security policy"). The owner's connection goes through Neon's pooler, and Claude's own backup script had switched row security off for its whole session, which the next session on that connection inherited. The report now switches it on for its own transaction. A test hands it a connection with row security off; it was seen failing first, and failed again with the fix removed. Claude's backup script now keeps the setting inside its own transaction. The Worker logs in as its own role, so it was never affected.
- **The report on staging (the README's second testing target):** run before any job (all zeros, `weekly-report-before.txt`), then after a free walkthrough of "Made-up Test Firm 6", where all 17 checks passed and no model was called (`walkthrough/`). Result: 1 active firm, 7 tool-call jobs written by the live code, 0 model calls, activation 0, and the first weekly cohort (`weekly-report-after.txt`).
- **Codex's review of step 25** (read-only, given the code and a brief, not Claude's grades; `evidence/codex-review/`): 3 High, 4 Medium, 1 Low, and no way found for one firm or client to reach another's usage rows. Each finding was checked against the code by Claude first:
  - **Fixed, each test seen failing first:** the charge and the rows are now one SQLite transaction (a write that failed part way left the charge without its rows); outcomes sent together keep their order (rows written in one Postgres transaction shared a time, so "corrected" beat "accepted" by its text); the daily check now finds a signed month whose two reads at its end both failed and writes it once; and a test now sees the report's own transaction is read only (the old one passed without it). Each guard was broken on purpose and caught, including a separate test for each of the two ordering guards.
  - **Not reachable, so not changed:** Codex's example of one bad row blocking a firm's outbox (review minutes beyond 12 digits). Its second-database-owner case does not apply here: in Neon, roles belong to a branch (Neon's "Manage roles" page, read 19 December 2026), so production's own owner creates the report role.
  - **Brought to me as decisions:** rows 7 and 8 above.
- **After the Codex fixes:** the whole suite passed (1311 of 1311 Workers, 569 of 569 database tests, with step 24's fixes from the 19 December live test), and staging runs version `ae8fe307` (deployed 09:03 UTC; no database change). Logged in step 24's `evidence/staging-deploy/deploy-13.txt`.
- **Not done yet:** the rest of `venture/docs/metrics.md` (mine), my predictions (mine), and my decisions in rows 7 and 8. *(All done later on 19 December 2026: the decisions table, "My predictions" and round 2 of the self-grade.)*

### Later on 19 December 2026 (the Mac, after the cloud thread)

- **My measures, built after my four picks** (keep the split; mark on the firm record, read live; Day 7 counts week 1 and week 2; record my nudges). A second database part (`product/src/usage/schema-2.sql`) adds: the student-or-friend mark on the firm record, which only I can set; a table of my nudges, which only I can add to and nobody can change; who started a month (a person or the system); and when each entry was proposed. My script `product/scripts/founder-marks.sh` lists firms, marks or unmarks one, and records a nudge. The report now shows Day 7, Day 30, rubber stamps (reviews under 2 minutes) and the sample jobs left out, and prints every number twice: all firms, then without the marked ones. The sample clients never count anywhere. Not on staging yet: the second part goes there only with my yes. *(Added to staging at 14:36 UTC the same day, with my yes: F below, `evidence/staging/migrate-usage-2.txt`.)*
- **The 100 made-up jobs (my Done when), on my pick "Rolled back (default)":** ten made-up firms, ten jobs each, every number worked out by hand and checked by a test (`product/test/native/hundred-jobs.node.ts`). On the Neon dev branch at 13:01 UTC, one transaction added the second part, wrote the jobs, ran the report both ways and was rolled back. A separate read-only check at 13:18 UTC found nothing left. Two numbers checked by hand: 59 jobs, and cost per job 0.037119 USD (2.19 / 59). Cost of the run: $0, no model called. Output, labelled made-up: `venture/evidence/step-25/weekly-report-dev-2026-12-19.txt`.
- **My changes A and B (my "yes to both"), each test seen failing first:**
  - A: Day 7 now counts from the firm's first month-end week. Week 1 is the last 7 days of the month of its first job; week 2 is the 7 days after.
  - B: the report lists activated firms with no activity of a person's in the 14 days before the week's end. Activity means a job not started by the system, or a month signed; the sample clients never count.
  - The dev run's file was made before A and B. Its Day 7 numbers are the same under A (every made-up firm's first job is on 24 Nov). Its text has neither A's new wording nor B's line.
- **Guards broken on purpose:** 32 in all: the second part's walls and grants, the nudge rules, the report's measures, the coordinator's stamps, the made-up seed, and A and B. 31 were caught at once. One (activity after the week's end) was missed until a test was added for it, then caught.
- **My letters, "all defaults" (19 December 2026):** rows 3, 4 and 6 kept as built; row 7 waits for step 28; row 8 built (below); A' and B' kept as built; D, E, F, G and H done as below.
- **Row 8, built (tests seen failing first):** a month that stops between the reviewer's signature and its hand-over now counts as signed from the signature. Its open items are not known (empty, not a made-up 0); the second part lets that column be empty. Once a month is handed over, the hand-over still decides. The daily check now also reads stopped months for 35 days, in case the read at their end failed. 6 guards broken on purpose, all caught.
- **D, the second dev run** (rolled back, $0, no model): `venture/evidence/step-25/weekly-report-dev-2026-12-19-2.txt`, beside the first, which is unchanged. It also rehearsed the whole second part, row 8's change included, on staging's own database. A read-only check found nothing left.
- **Tests (after A, B and row 8):** 1328 of 1328 Workers tests and 610 of 610 database tests pass; architecture check 20 of 20; typecheck and web typecheck clean.
- **F, on staging with my two yeses:** staging backed up first and the backup proven by restoring it (57 tables, 4,131 rows, every table matching; kept outside the repo). The local restore's 449 syntax errors are all Neon's own column setting (`pg_attver`), which a plain PostgreSQL does not know, and 4 are two roles it lacks. The dry run was clean (`evidence/staging/dry-run-2.txt`). The second part was added at 14:36 UTC (`migrate-usage-2.txt`), and version `50e50c00` deployed at 14:36 UTC (`deploy-2.txt`).
- **G, one real month with live Claude:** the first try, on Made-up Test Firm 6, was refused: its only possible month (the sample's November) was closed in step 24. Claude had not checked that first. No model was called and $0 was spent (`e2e-real-model-2026-12-19.txt`). On my pick ("Firm 7, then the month"), Made-up Test Firm 7 was made through the normal pages (`test-firm-7.txt`), and its month ran with every check passing (`e2e-real-model-firm-7-2026-12-19.txt`). Its usage rows (`real-model-usage-rows-2026-12-19.txt`):
  - 3 model calls, one row each, all with the month's one correlation ID, and no call without its job.
  - The month says a person started it. The entry is linked to the tool call that proposed it, with its time. The signed month has 2 open items and is marked as the sample's.
  - The rows cost $0.031783, checked by hand call by call: exactly the firm's own spending figure.
  - The weekly report counts none of it, because it is all on a sample client (`weekly-report-after-2.txt`: "Sample clients' jobs left out this week: 30"). Every made-up firm on staging has only sample clients.
  - A chat turn was not run: it needs a linked WhatsApp or Telegram account (in the learn-next tracker).

## Three things that could go wrong (mine, 19 Dec 2026)

1. We add all false positives as success signals.
2. Our success signals are too slow in a fast moving market.
3. We are unsure about activation metrics and (left unfinished)
   - Risk 3 finished (mine): "We are unsure about activation metrics and firms sign without really checking"

## My predictions for the pilot, before any data (mine, 19 Dec 2026)

- **Sign-ups:** 2-3 individual CAs sign up to test for their work in a firm.
- **Activation:** 1-2 using, as of current shape it's brittle and difficult for CAs as audit season is starting.
- **Retention:** for industry I expect 1-2.
- **Revenue:** this is tough decision I do. Say at 10-15, 1-2 will agree.
  - Revenue update (mine): "10-15 = firms I'd ask in total, beyond the 2-3 in the pilot"
- **Referral:** they would white label to resell or give warm referrals, about 2-4.
  - Referral update (mine): "about 2-4, of which only referrals from firms that signed a month count: 0-2"

## Practice questions (answered alone, 19 Dec 2026)

Practice: 7 of 11
My answers: 1A, 2AB, 3B, 4C, 5D, 6A, 7A, 8B, 9D, 10D, 11C
Score: 7/11
Missed: Q2, Q6, Q10, Q11, all Domain 6 (6.1 Measures Before Launch)

## Co-founder interview (19 Dec 2026)

From the cloud thread. My first answers as I wrote them, then my final picks (mine, chosen from Claude's options).

1. **The problem**
   - First answer: "We are not making false positive assumptions or inflating wrong numbers for false success"
   - Final: "Firms spend hours each month end tying the books to the statements by hand, and can't prove every balance to their reviewer fast enough."
2. **Who has it**
   - First answer: "the CA or signing managers finance managers often in first or last week of month"
3. **Why me**
   - First answer: "we already had warm introductions so getting product live is easier the challenge will be to see how good the value is proved and why not if it doesn't happens"
   - Final: "0 yes so far, 2 warm intros open."
4. **What I don't know**
   - First answer: "If someone doesn't uses after activation was it because of time constraints priorities like value is there but you could not see or really not anything"
5. **What scares me**
   - First answer: "Due to audit season it gets ignored"
   - Final: "Move the pilot start to after audit season and keep talking now, and pick firms that only do books, not audits."

**Claude's summary:**

- **Agreed:** targets fixed before any user, with students' and friends' firms counted but marked; activation is the reviewer's signature; the work happens in the first and last weeks of the month; a free pilot with a written month-two price line; usage rows and the weekly report built.
- **Unknowns:** whether any firm says yes; whether audit season leaves CAs time before 31 Jan; whether a quiet firm means no time or no value.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today. The rows of 27 and 28 December were added on 28 December.)*

| What | Cost | Source |
| --- | --- | --- |
| One real month with live Claude, Made-up Test Firm 7 | $0.031783 | this step's `NOTES.md`: checked by hand call by call against the firm's own spending figure |
| Five whole months, one paid run, 27 December 2026 | $0.5049 | `evidence/whole-months/README.md` |
| Two months on staging for the signature repair, 28 December 2026 | $0.063799 | `evidence/whole-months/signature-repair/README.md`: the firms' own count, at list price |
| Three connector checks on GitHub for that release | $1.4422 | `step-51-capstone-demo-day/evidence/last-release.md` |
| **Recorded in all** | **$2.042682** | The rows above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Self-grade against the rubric (Claude's, 19 December 2026; Gilsdorf round 1)

The Testing targets first:
- **"Every job writes its usage rows with one correlation ID, with tests":** met. 1328 of 1328 Workers and 610 of 610 database tests pass. On staging, the month close (the Workflow and the worker's model calls) and the tool calls wrote their rows live. A chat turn is proven by tests only.
- **"The weekly report runs on the dev branch":** met. It ran on staging's real rows, and twice on 100 made-up jobs, rolled back.

| Part | Points | Grade | Evidence and what is missing |
| --- | --- | --- | --- |
| Real evidence | 2 | 2 | Migrate, deploy and run logs from staging. Real usage rows checked by hand against the firm's spending figure. Two dev runs labelled made-up. |
| Builds what the step asks | 2 | 1.5 | `metrics.md` was committed before any user, and so were the usage rows, the report with the accepted share, and the survey. Missing: my review of `sean-ellis-survey.md` (it still says "not reviewed by me yet") and my "what I would do differently" line. |
| Tested and measured | 2 | 2 | Both targets met and every test passes. Each new test was seen failing first, except the 100-job test (written just after its seed, then broken three ways). 38 guards broken on purpose, all caught in the end. The one staging check that failed (Firm 6) was a setup mistake, not the product. |
| Honest reasoning | 1 | 1 | Made-up data labelled everywhere. Firm 6's refused run is kept and explained. The guard missed at first (B7) is written down. |
| Safety, isolation, privacy and spend | 2 | 2 | Usage rows under forced row-level security; a test breaks the policy and fails. The mark and the nudges are the founder's alone. Made-up firms and people only. Spend: $0.031783 of Firm 7's $1 budget. Each staging change had its own yes. |
| NOTES in my own words | 1 | 0.5 | My Done when, risks, predictions, interview answers and reflection are mine. "What I would do differently" is missing. |
| **Total** | **10** | **9** | Not a milestone step, so no Defence. |

Gilsdorf rounds (Claude's, 19 December 2026): 9 out of 10 in round 1, then 10 out of 10 in round 2.

**Round 2 (Claude's, 19 December 2026, after my two items):** Builds what the step asks 2 (I read the survey and OK'd it; my "what I would do differently" line is in). NOTES in my own words 1 (that line is mine). **Total 10.** Still open, and not a checklist item: a chat turn has not run live on staging (in the learn-next tracker).

**Whole months, 27 December 2026:** five made-up months from the papers to ready for signature, with the answers and the pass mark fixed before the run: `evidence/whole-months/README.md`. Claude wrote the cases; no expert has checked them. One paid run ($0.5049): 4 of 5 months right, 56 of 58 checks, and **not a pass** by that mark. Month 5 missed: a month can be signed while a question about a paper has no answer, a fault in the product for the next release. Month 2 counted as right, but the worker asked a question it didn't need to. **Repaired on 28 December:** an open question about a paper holds the signature until the reviewer writes what happens to it. It passed on staging and is live on production since 06:14 UTC that day: `evidence/whole-months/signature-repair/README.md`. **The set's result stays 4 of 5, not a pass.** Beside it, a free run without a model, on answers Claude wrote in advance, now gives 5 of 5: that shows our code, not the AI. The paid run with the real model was not repeated.

## Assumed by Claude

- The helper agent's report and the files it changed were read by Claude, and the whole suite was run again by Claude, before this log was written.
- The open decisions above are the founder's; the defaults in the code are marked as defaults in the design note.
- The Done when line is placed exactly as I wrote it in the cloud thread (19 December 2026, 11:52 UTC). The practice score was worked out from the answer key letters only.
- G ran on Made-up Test Firm 7, not 6: my pick after Firm 6's only month was found closed. Claude asked before making the new firm.
- The interview's first answers are placed with spelling fixed only ("posive", "assumtions", "maangers", "hcallagn", "vlaue", "doesn;t", "usses", "contrianitns", "prioroties", "cou;ld", "audito"); "ca" is written "CA". Grammar and punctuation are left as written. The finals and my reflection are placed exactly as given.
- My risks and predictions are placed with spelling fixed only. Which measure each prediction belongs to (the bold labels) is Claude's reading of my order of answers.
- 25 December 2026: the `Practice:` line repeats the score on the line under it, and the Gilsdorf line repeats the two totals from the self-grade; nothing was scored or graded again. The section I re-read after each miss is not recorded anywhere, so it is not given.
- 25 December 2026: the three notes in brackets on lines that were true when written (row 5, the report on staging, the second part on staging) point to files already in this step's folder; Claude did not check staging again.
- 25 December 2026: this section was moved above "What I would do differently" and the Reflection so that they end the file; their lines are unchanged.

## What I would do differently

set the targets before building the usage rows, not after

## Reflection

- **What I learned:** Targets written before any user stop me from calling an MVP a success, and what it actually means to define success metrics: separate false positives like signups or bad referrals from value driven metrics like 7 and 30 day retentions, paid engagements.
- **What was hard and how I got past it:** Choosing between $1 and free; I got past it by keeping false positives separate from value, so they try for free and sign up for paid later if value proved.
- **What I will learn next:** I will log 3 CA talks for test A by 31 Dec 2026 and will read the 100-job report.
