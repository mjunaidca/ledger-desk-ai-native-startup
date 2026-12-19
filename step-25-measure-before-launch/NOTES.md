# Step 25 notes

**Done when:** not written yet (mine to write).

## Still mine to decide (brought to the chat one at a time)

| # | Decision | Where it lands |
| --- | --- | --- |
| 1 | ~~What "activated" means for an accounting firm~~ **Decided 19 December 2026: "First month signed"** (my pick from Claude's four options; decision log) | `venture/docs/metrics.md`; built in `venture/product/src/usage/schema.sql` |
| 2 | Targets for Day 7 and Day 30 retention, revenue and referral, and what a false positive looks like for each, dated before any user | `venture/docs/metrics.md` |
| 3 | When a job counts as accepted or corrected: an approval that expired after a person said yes; a job with nothing proposed; an entry approved and then failed | `venture/product/docs/usage-and-report.md`, rule `default-2026-12-19` |
| 4 | When a firm counts as active in a week, and its cohort | The same document, "Report definitions" |
| 5 | My predictions for the pilot, before any data | This file |
| 6 | What the helper read into "first month signed": the two sample clients never count; "so far" is shown beside the week's number; a month with nothing to approve still counts once signed; the signing time is the reviewer's latest signature | `venture/product/docs/usage-and-report.md` |
| 7 | Two gaps Codex found that need a bigger change: a conversation's uncounted cost when the person never asks again (true since step 20; the conversation's alarm belongs to the agents library), and a connector's entry link lost when its usage write fails (the entry is then counted under the month's own job). Fix now or in step 28 | This file, then the decision log |
| 8 | A month whose Workflow stops between the reviewer's signature and the hand-over: count it as activated from the signature, or only once handed over (now) | `venture/product/docs/usage-and-report.md` |

## What was done (Claude's log, 19 December 2026)

- **Usage rows (item 3 of the README), built by a helper agent and checked by Claude:** four append-only tables in Neon (jobs, model calls, the entries a job proposed, outcomes). Each is under forced row-level security with the firm set per transaction, and the client wall applies to reads. The Worker's role may only read and add, and a trigger refuses any change or deletion, the owner's included. One correlation ID follows each job: a month close (named from its Workflow, with neither firm nor client in it), a chat turn and a tool call in Claude or ChatGPT. It is on every log line of those jobs. The firm's coordinator is the only writer, so the budget and the usage rows always agree. The budget, the stop switch and the existing spending count are unchanged. Design note: `venture/product/docs/usage-and-report.md`.
- **One new refusal:** if a chat's earlier cost could not be counted, the next request in that chat is refused until it is ("Try again in a minute"). Without it, spending could go uncounted.
- **The weekly report (item 4):** a query and a script reporting active firms, activation, retention by weekly cohort, jobs, cost per job and the share of jobs accepted without correction (the verified autonomy rate's baseline). Until I define activation, it prints "activation: definition not chosen yet" and no number. It was checked on fifty made-up jobs in a throwaway database, and every number matched one worked out by hand. It has not run on staging yet.
- **The survey (item 5):** drafted in `venture/docs/sean-ellis-survey.md` for my review.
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
- **Not done yet:** the rest of `venture/docs/metrics.md` (mine), my predictions (mine), and my decisions in rows 7 and 8.

## Assumed by Claude

- The helper agent's report and the files it changed were read by Claude, and the whole suite was run again by Claude, before this log was written.
- The open decisions above are the founder's; the defaults in the code are marked as defaults in the design note.
