# Session log

Newest entry first. Each entry follows `template.md`.

## 2026-12-25, a production fault: notices delivered but never marked as sent (Claude Code)

- **Goal:** find why one firm's three notices were delivered again on every try, and mend it.
- **Cause:** step 30's database part (on production since 22 December 2026) made the outbox's guard call `erasing_this()` by its short name. `outbox_mark_sent()` runs with a search path that leaves out our schema, so PostgreSQL refused every mark, for every firm (`42883`).
- **Why no test caught it:** the outbox's tests ran on a database with the case file's part only, not with step 30's.
- **Schema change:** one new part, `src/deletion/outbox-mark.sql`, one statement. Not on staging or production yet.
- **In scope:** that part, the name and code on the queue's log line (`src/month/outbox.ts`), tests with every part in place.
- **Not in scope:** production, its database, the failed queue, a release.
- **Decisions:** none; merging and releasing wait for the founder.
- **Not checked:** the error on production itself. It was reproduced on a throwaway PostgreSQL 17.

## 2026-12-23 and 24, step 39: a method and a firm's own rules, served to AI apps (Claude Code)

- **Goal:** let an AI app load our way of preparing a month and each firm's own rules, with someone answerable for every word.
- **Done when:** in `step-39-skills-over-mcp/NOTES.md`, accepted by the founder.
- **Tests:** 1,950 Workers tests, 857 database tests and 30 architecture tests pass with step 38 in. 25 guards broken in a copy, all caught. On staging: 18 live checks, none failed, and Claude Code gave each of two made-up firms its own rule.
- **In scope:** `src/skills/`, `src/api/skills.ts`, `src/auth/connect-rule.ts`, the owner's page, `venture/skills/`.
- **Not in scope:** production, an expert's approval, commits.
- **With the founder's yes, 24 December:** one staging deploy (`d4bc9139`). No paid tool-choice recording, because no tool's words changed.
- **Schema change:** one new part, `src/skills/schema.sql`, four tables; on staging since 24 December 2026.
- **Decisions:** in the decision log, step 39.
- **Open questions:** what to do for AI apps that can't load skills; Codex and `claude -p` answered without the firm's rules and didn't say so.
- **Not checked:** the guide in an AI app (no expert has approved it), Claude Desktop, ChatGPT, a real firm.

## 2026-12-23 and 24, step 38: screens the AI lays out from approved parts (Claude Code)

- **Goal:** answer a question no fixed screen answers, without letting the AI draw or supply anything itself.
- **Done when:** in `step-38-generative-ui/NOTES.md`, three lines the founder accepted.
- **Tests:** all 1,917 Workers tests and all 842 database tests pass on the final code. 32 guards broken in a copy, all caught, before the join. Twenty dashboard questions with a real model: 14, then 17 after one tool description was reworded (bar 17).
- **In scope:** `src/dashboard/`, `src/tools/dashboard.ts`, `web/screens/dashboard/`, `web/screens/shared/Parts.tsx`, `evals/intents.jsonl`, the currency of `ask_books`.
- **Not in scope:** production, commits.
- **With the founder's yes, 24 December:** the tool-choice recording twice ($0.40 each, 19 then 18 of 20), the twenty questions twice ($0.30 and $0.28) and two staging deploys (`60e88ded`, `92dae693`).
- **Carried along:** step 35's fix for the status page (four firms side by side), built and tested in step 35's thread.
- **Schema change:** none.
- **Decisions:** six parts, first pick by the founder; kept as the final pick.
- **Open questions:** speed with many clients: about 28 seconds for twenty, worked out from three.
- **Not checked:** Claude, ChatGPT and a real screen reader; a person with twenty clients.

## 2026-12-23, step 33: activity log, access list, clean-up (Claude Code)

- **Goal:** the controls a firm's security questionnaire asks about, and honest answers to it.
- **Done when:** a firm's owner can see who did what and confirm who has access; no other firm can see any of it, shown by a test; every security answer points to proof or is marked as a gap.
- **Tests:** 1,755 Workers tests, 755 Postgres tests and 30 architecture tests pass. 26 guards broken, all caught. On staging: 20 live checks, one whole month, 44 attack tries, 0 wrong.
- **In scope:** `src/controls/`, `src/api/controls.ts`, the owner's page, notes before a document is shown, `venture/docs/security/`.
- **Not in scope:** production, an export tool, an incident plan, a second step at sign-in, commits.
- **Schema change:** one new part, `src/controls/schema.sql`; on staging since 23 December 2026.
- **Decisions:** SOC 2; the log up to seven years while a customer; refuse a document when the log is down (the founder, in the decision log).
- **Open questions:** whether a law asks for another period.
- **Not checked:** the 03:00 run on staging by itself, due 24 December 2026.

## 2026-12-13, step 19, stage 18: the same cost at the same moment (Claude Code)

- **Goal:** close the gap between the door's last look at the books and its post, for clients on our own ledger.
- **Done when:** two writers of one cost at one moment leave one entry on a real PostgreSQL, each guard is broken on purpose, and all checks pass.
- **Tests:** 595 Workers tests, 212 Postgres tests and 11 architecture break tests pass. 10 new, 5 shown failing first. 9 guards broken, all caught. No older test changed.
- **In scope:** `postEntry` takes what it must not repeat (`UnlessRecorded`) and may refuse with `SAME_COST`; the `fake` and `native-postgres` adapters; the door's answer to it.
- **Not in scope:** QuickBooks (step 45), Neon, any deploy, any model run, commits.
- **Schema change:** none.
- **Decisions:** the founder said yes to closing it before the tag.
- **Open questions:** what the QuickBooks adapter can do about its other writers.
- **Not checked:** Neon, real Cloudflare; Codex has not seen it. No spending.

## 2026-12-13, step 19, stage 17: the third review (Claude Code)

- **Goal:** one last Codex review before the tag, and its small faults fixed.
- **Done when:** each fault fixed is shown by a failing test, each guard is broken on purpose, and all checks pass.
- **Tests:** 591 Workers tests, 206 Postgres tests and 11 architecture break tests pass. 3 guards broken, all caught. No older test changed. On a busy computer some tests run into the 5 second limit; the limit was not changed.
- **In scope:** the signature's wait in `src/month/monthly-close.ts`, the stop switch before an unknown post in `src/month/work.ts`.
- **Not in scope:** a fourth review, Neon, any deploy, any model run, commits.
- **Schema change:** none.
- **Decisions:** the founder asked for one last review. Fixing findings 2 and 3 was Claude's choice, not confirmed yet.
- **Open questions:** should our own ledger look for the same cost and write in one locked step, which closes that gap for clients on it. Answered in stage 18.
- **Not checked:** Neon, real Cloudflare; Codex has not seen these two fixes. No spending.

## 2026-12-13, step 19, stage 16: the second review's faults (Claude Code)

- **Goal:** fix four faults the second Codex review found.
- **Done when:** each fault is shown by a failing test and fixed, each guard is broken on purpose, and all checks pass.
- **Tests:** 589 Workers tests, 206 Postgres tests and 11 architecture break tests pass. 19 guards broken, all caught. Seven older tests changed with the founder's permission: the clock now passes the deadline before the month expires.
- **In scope:** `books` on a proposal and its check in `execute` in `door.ts`, which entries block a new one in both record stores and `reclassify.ts`, `untold`, `readLink` and the hand-over in `src/month/work.ts`, `waitingToStart` in `src/month/schedule.ts`.
- **Not in scope:** a third review, Neon, any deploy, any model run, commits.
- **Schema change:** none. The new field is in a column that already holds JSON. An entry drafted before this has no such field, so it is not sent and is asked about again.
- **Decisions:** the founder asked for all four fixes and allowed the change to the seven tests.
- **Open questions:** none.
- **Not checked:** Neon, real Cloudflare. No spending.

## 2026-12-13, step 19, stage 15: what the reviewer sees before approving (Claude Code)

- **Goal:** the reviewer reads what the review contract asks for, and every entry whose vendor changed category.
- **Done when:** the sample follows section 4, changed categories are always on the list, the approval records the list, each guard is broken on purpose, and all checks pass.
- **Tests:** 570 Workers tests, 204 Postgres tests and 11 architecture break tests pass. 17 guards broken, all caught. No older test changed.
- **In scope:** `src/dsor/category.ts` (new), `src/approval/sample.ts`, `propose` and `approveBatch` in `door.ts`, the text of `open_approval`, the local page in `test/live/month-run/`.
- **Not in scope:** refusing one entry by link, the approval screen (step 20), Neon, any deploy, any model run, commits.
- **Schema change:** none. The change and the record are in columns that already hold JSON.
- **Decisions:** the founder chose the sample plus changed categories.
- **Open questions:** what should happen to the month when the reviewer finds one wrong entry in a batch; does the expert agree with the list of accounts that are not a category.
- **Not checked:** Neon, real Cloudflare, the local page after its change. No spending.

## 2026-12-13, step 19, stage 14: the same cost twice (Claude Code)

- **Goal:** a cost that is already recorded does not get into the books a second time without the reviewer saying so.
- **Done when:** it is looked for at drafting and just before posting, each guard is broken on purpose, and all checks pass.
- **Tests:** 542 Workers tests, 202 Postgres tests and 11 architecture break tests pass. 18 guards broken, all caught. Three older tests changed with the founder's permission: two got different costs, and one now waits for the month's notices before its first look. On a slow computer some tests run into the 5 second limit; the limit was not changed.
- **In scope:** `src/dsor/duplicates.ts` (new), `propose` and `execute` in `door.ts`, `matchWindowDays` in a client's settings, `entryId` on a ledger line, `askAgain` in `src/month/work.ts`, the reviewer's text.
- **Not in scope:** matching on bill numbers, Neon, any deploy, any model run, commits.
- **Schema change:** none. The new setting and the matches are in columns that already hold JSON.
- **Decisions:** the founder chose both moments.
- **Open questions:** does the expert agree that one match goes to the reviewer instead of being dropped.
- **Not checked:** Neon, real Cloudflare. No spending.

## 2026-12-13, step 19, stage 13: code settles under its own name (Claude Code)

- **Goal:** when code settles an unknown post, the record names the system and not the reviewer.
- **Done when:** the name can settle and do nothing else, nobody can be a member under it, and all checks pass.
- **In scope:** `createDoorAndSettler` in `src/dsor/door.ts`, the month's settling (`src/month/work.ts`), the chat worker's reconciliation job, the member names in `store.ts` and `schema.sql`.
- **Not in scope:** Neon, any deploy, any model run, commits.
- **Tests:** 523 Workers tests, 198 Postgres tests and 11 architecture break tests pass. No earlier test was changed. 9 guards broken, all caught.
- **Schema change:** `door_members` refuses a `user_id` that starts with `system:`. Not run on the dev database.
- **Decisions:** the founder chose a system name over a reviewer's confirmation and over leaving it.
- **Not checked:** Neon, real Cloudflare. No spending.

## 2026-12-13, step 19, stage 12: the independent review's findings (Claude Code)

- **Goal:** check each of Codex's seven findings in the code and fix the real faults.
- **Done when:** each fix has a test shown failing first and a guard broken on purpose, and all checks pass.
- **In scope:** settling an unknown post (`door.ts`, `work.ts`, `monthly-close.ts`, `coordinator.ts`, `landsWithinMs` on every adapter, a lock on one entry's key in our own ledger), lost starts, never-opened months, announcing every end of a month, failed waits, ID lengths, the case file given to a new worker through `month_status`.
- **Not in scope:** sign-in and the database binding (step 20), the QuickBooks adapter (step 45), Neon, any deploy, any model run, commits.
- **Tests:** 514 Workers tests, 196 Postgres tests and 11 architecture break tests pass. No earlier test was changed. 20 guards broken, all caught; one only after its test was tightened.
- **Schema change:** `src/ssor/schema.sql` has four more outbox topics, one more kind of mismatch, and a partial unique index in place of `UNIQUE (matter_id, topic)`. The dev database `ledger_month_run` still has the old tables.
- **Decisions:** none by the founder. Three choices not confirmed are in step 19's `NOTES.md`, Stage 12.
- **Open questions:** under whose name code settles an unknown outcome (answered in stage 13).
- **Not checked:** the fixes on Neon, real Cloudflare. No spending.

## 2026-12-13, step 19: one full month on the Neon dev branch (Claude Code)

- **Goal:** one made-up month from the schedule to the hand-over, with the founder approving and signing.
- **Done when:** the month is finished, the records on Neon show each entry approved and posted once, and the step history is saved.
- **In scope:** `test/live/month-run/` (a local page, a start script that refuses any branch but the one named, its settings), a `month-run` entry in `.claude/launch.json`.
- **Not in scope:** the product's approval page (step 20), our own ledger on Neon, any deploy, any model run, commits.
- **Result:** finished. Three entries approved and posted once; eleven balances signed; R11 handed over open by 240.50. The client's books were the stand-in.
- **Tests:** 490 Workers tests, 187 Postgres tests and the architecture check pass. A first run beside the local server had 7 time-outs.
- **Found:** documents are pulled once, so a posted bill always leaves R11 in a break; signing eleven balances took 79 seconds; the run's page refused the first click and was fixed.
- **Also found:** step 18's Neon runs were on the production branch, not dev. Its notes are corrected.
- **Decisions:** none by the founder.
- **Not checked:** real Cloudflare, real cron triggers and queues, the Free plan's 10 ms of processor time. No spending.

## 2026-12-13, step 19, stages 7 to 10: outbox delivery, a chat expense, the agreement check, the adapter choice (Claude Code)

- **Goal:** the last three of the month's seventeen jobs, and step 18's leftover 18.
- **Done when:** their tests pass, each guard has been broken on purpose, and `npm test` passes in full.
- **In scope:** `src/month/outbox.ts`, `src/month/check.ts`, `mismatches` and the outbox's marking function in `src/ssor/schema.sql`, a chat's entry joining a running month, `chooseAdapter` and the door's use of it, our own ledger over the Worker's connection, a second cron trigger, their tests.
- **Not in scope:** a route for the approval link (step 20), storage for export files, Neon, any deploy, any model run, commits.
- **Tests:** 490 of 490 Workers tests and 187 of 187 Postgres tests pass; type check and architecture check pass. 61 guards broken; 59 caught at first, the other two after a tighter test and a new one.
- **Decisions:** none by the founder. Seven choices not confirmed are in step 19's `NOTES.md`, Stages 8 and 9.
- **Open questions:** under whose name the door records an unknown outcome that code settled.
- **Found:** changing a client's adapter in the middle of a month is not guarded.
- **Not checked:** Neon, real cron triggers and queues, the Free plan's 10 ms of processor time, a whole month on our own ledger. No spending.

## 2026-12-13, step 19, stage 6: the schedule (Claude Code)

- **Goal:** each client's month starts on that client's own day.
- **Done when:** the schedule's tests pass, its guards have been broken on purpose, and `npm test` passes in full.
- **In scope:** `src/month/schedule.ts`, a client's day in its settings, the database function that lists firms, the cron trigger, their tests.
- **Not in scope:** the outbox's delivery, a screen to set the day, Neon, any deploy, commits.
- **Tests:** 434 of 434 Workers tests and 171 of 171 Postgres tests pass; type check and architecture check pass. 27 guards broken, 25 caught; the other two are second layers behind the database's wall.
- **Decisions:** a day per client (the founder). Three choices not confirmed are in step 19's `NOTES.md`, Stage 6.
- **Open questions:** whether an arriving export may start a month before the client's day.
- **Not checked:** Neon, a real cron trigger, the Free plan's 10 ms of processor time. No spending.

## 2026-12-13, step 19, stages 4 and 5: the Workflow, then the signed web event (Claude Code)

- **Goal:** one client's month runs from start to hand-over as a Workflow, and a signed event that a new export arrived starts it.
- **Done when:** every month test passes, each guard has been broken on purpose and caught, and `npm test` passes in full.
- **In scope:** `src/month/`, the links' third kind, the month's worker, claiming an event's ID in both case files, the Workflow and queue in `cloudflare.config.ts`, their tests.
- **Not in scope:** the schedule, the outbox's delivery, Neon, any deploy, any model run, commits.
- **Tests:** 417 of 417 Workers tests and 162 of 162 Postgres tests pass; type check and architecture check pass. 46 and 25 guards broken, all caught in the end; twelve needed a new or tighter test first.
- **Changed with my yes:** two Stage 1 tests that waited for a status the local Cloudflare never reports.
- **Found:** a cut-off guard run had left one guard broken in `src/month/work.ts`. It was put back, and the script now keeps the original.
- **Decisions:** five and three choices made while building, not confirmed by me yet, are in step 19's `NOTES.md`, Stages 4 and 5.
- **Open questions:** under whose name the door records an unknown outcome that code settled; on which day a client's month starts.
- **Not checked:** Neon, the Free plan's 10 ms of processor time, real queues. No spending.

## 2026-12-13, step 19, stage 3: the coordinator and the safe start (Claude Code)

- **Goal:** a month starts once, whatever happens around the start.
- **Done when:** the tests for the lock, the budget, the stop switch and the start pass, except those that need the Workflow, and each guard has been broken on purpose and caught.
- **In scope:** `src/month/`, the `onlyFrom` addition in `src/ssor/`, the coordinator's binding, their tests.
- **Not in scope:** the Workflow, the web event, Neon, any deploy, any model run, commits.
- **Tests:** 325 of 361 Workers tests and 159 of 159 Postgres tests pass; type check and architecture check pass. The 36 failures wait for later stages. One test was wrong (it expected one announcement where two are right) and was corrected with my yes. 30 guards broken, all caught in the end.
- **Changed besides:** `AGENTS.md` and `architecture.md` now say one coordinator per firm, as I decided.
- **Decisions:** four choices made while building, not confirmed by me yet, are in step 19's `NOTES.md`, Stage 3.
- **Open questions:** none new.
- **Not checked:** the coordinator on Postgres. No spending.

## 2026-12-13, step 19, stages 1 and 2: tests first, then the case file (Claude Code)

- **Goal:** write step 19's failure tests and show them failing, then build the case file in memory and in Postgres.
- **Done when:** every case-file test passes, each guard has been broken on purpose and caught, and nothing from earlier steps broke.
- **In scope:** `src/ssor/`, `src/month/contract.ts`, `src/month/ids.ts`, `test/month/`, `test/month-kit.ts`, `test/native/case-file.node.ts`, and the three test set-ups that apply the schema.
- **Not in scope:** the coordinator, the Workflow, the web event, Neon, any deploy, any model run, commits.
- **Tests:** case file 23 of 23 in memory and 35 of 35 in Postgres; earlier tests 241 and 122 pass; architecture check passes. `npm test` as a whole fails on the tests that wait for the coordinator and the Workflow, and so does the type check. 45 guards broken, all caught in the end.
- **Found:** two starts, or two copies of one correction, at the same moment could get a database error instead of the existing row. Fixed.
- **Decisions:** mine are in `../docs/decision-log.md`. Four made while building are in step 19's `NOTES.md`, Stage 2; I have confirmed the first, the number on the end of the Workflow's ID.
- **Open questions:** how an outbox row is marked as sent.
- **Not checked:** the case file on Neon. No spending.

## 2026-12-12: step 17 restarted for the firm product (Claude Code, in the step 17 thread)

- **Goal:** plan step 17 again after the Idea gate, one section at a time, with me choosing and Claude sharing facts and suggestions.
- **Done when:** my Done when at the top of the step 17 `NOTES.md` (six items, by 19 December 2026).
- **In scope:** `docs/architecture.md`, `AGENTS.md`, `spec.md`, `../docs/scope.md`, `../docs/data-permission.md`, `../docs/decision-log.md`, the step 17 folder.
- **Not in scope:** worker code, `scripts/check-architecture*.mjs` (updated in step 18), Neon or Cloudflare changes, `../ksor/`, commits.
- **What changed:** all five documents rewritten as version 3; version 2 kept in the step 17 folder's `evidence/drafts-v2/`; the expert sheet rewritten (13 cases, 7 questions, not sent). After an independent review by Codex the same day, one round of fixes: the spreadsheet change carried into every description of the slice, the reviewer rule aligned with rulebook 0.3.1, and the gates before real data stated the same way everywhere.
- **Tests:** `npm run check:architecture` 9 of 9 break tests passed after the rewrite (output saved in the step 17 folder, `evidence/check-architecture-2026-12-12.txt`); it still checks the version 2 boundaries. A new experiment later the same day: the version 3 guards in plain PostgreSQL 17.7, 20 of 20 held and 7 broken on purpose, each letting the bad write through (step 17 folder, `evidence/v3-guards-*`). Intuit's API documentation read for five of the door's operations; nothing run against a sandbox.
- **Decisions (all in the decision log, 12 December 2026):** the slice; the gate decision changed to "posts only what the reviewer approved"; approval by exception; two levels of company; the evidence rule; retention while a customer; spreadsheets as read and prove only (an exception to the evidence rule); the reviewer may confirm an export; the evidence rule replaced by "a real engagement needs it".
- **Refused under the evidence rule:** financial statements (fails three of four tests).
- **Open questions:** Intuit's terms and whether one firm sign-in covers many clients; whether firms' clients use QuickBooks; the expert's six questions; client consent.
- **Secret scan:** run on 12 December 2026 over the day's changed files for names, key patterns and home-folder paths: 0 found. No spending: no eval was run.

## 2026-12-10, 15:15 to 15:45 UTC: step 17 drafts (Claude Code, in the step 17 thread)

- **Goal:** research, test and draft step 17's architecture, scope, spec and permission, leaving my decisions open.
- **Done when:** every draft exists with its "Assumed by Claude" list, the boundary check and the tenant experiment pass with their guards broken on purpose, and my decisions are asked in one message.
- **In scope:** `docs/architecture.md`, `AGENTS.md`, `spec.md`, `../docs/scope.md`, `../docs/data-permission.md`, `scripts/check-architecture*.mjs`, the step 17 folder.
- **Not in scope:** worker code, Neon or Cloudflare changes, the decision log (waits for my picks), commits.
- **What changed:** the files above; `package.json` gained `check:architecture`; step 16's spec moved to `docs/specs/`.
- **Tests:** step 16's tests 23 of 24 (the expected Agents SDK failure); boundary check passed with 1 known exception; 9 of 9 break tests; tenant experiment 8 of 8; guards broken: B2 disabled (2 tests failed), exception removed (B1 failed), 4 tenant guards (all leaked).
- **Decisions:** none of mine yet; Claude's drafts only.
- **Refused under the evidence rule:** the lead outreach system (applied by Claude, waiting for my yes).
- **Open questions:** my slice, sketch and "Done when"; the expert's 3 questions; whether a client's owner signs in.
- **Secret scan:** run before the review message.

## 2026-12-10, 15:41 to 15:51 UTC: step 17 redesign (version 2)

- **Goal:** review, challenge and redesign the step 17 drafts fully, as I asked at 15:34 UTC.
- **Done when:** every draft is aligned with steps 18 to 23, each design-habit question (two writers, failure after the save, the same call twice, true error messages, the client's own example) has an answer and a test, and version 1 is kept as evidence.
- **In scope:** the same files as the entry above, the step 17 folder's `evidence/` (core guards, `drafts-v1/`).
- **Not in scope:** worker code, Neon or Cloudflare changes, the files switched to `cf` outside this thread, the decision log, commits.
- **What changed:** architecture, AGENTS.md, spec (19 failure cases), scope, data permission, expert sheet (19 cases, 4 questions), research ("Challenge of version 1", 12 rows).
- **Tests:** core guards 11 of 11 held in plain Postgres 16.15; 6 broken on purpose, all let the bad write through; the boundary check re-run on the Mac (below).
- **Decisions:** none of mine yet.
- **Open questions:** as above, plus the expert's question A (may a firm's own accountant be the S08 reviewer).
- **Secret scan:** run before the review message.

## Assumed by Claude (updated 10 December 2026, 15:51 UTC)

- The core guards behave the same on Neon; not tested there yet.
