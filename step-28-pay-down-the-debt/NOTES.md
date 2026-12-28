# Step 28 notes

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

**Done when** (my words): Step 28 is done when 12 (all of A1–A12) debt items are fixed, each with a test I saw fail first; CI runs type check, boundary check, both test suites, also naming the cross-tenant suite and the recorded tool-choice eval on every push and a ruleset on main stops a pull request with a broken guard from merging, shown in evidence/ci-blocks-merge.png, a link to refused PR; and all tests pass on the tagged commit, by 21 Dec. *("type check, boundary check, both test suites" drafted by Claude, confirmed by me, 21 Dec 2026.)*

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Why this step runs without a decision to launch

Step 28's prerequisite is step 27 "with a decision to launch". My step 27 verdict is **adjust and run more cycles** (interim, to 31 January 2027), with 0 real firms. SUBMITTING section 9 lets me carry on with Ledger Desk while the pilot runs, and paying down the debt does not depend on customers: it makes the product safer for the first firm when one comes. Nothing in this step counts a rehearsal as a customer.

## What we did

- **Audit** (`venture/product/docs/debt-audit.md`): Claude read `venture/product/` against `AGENTS.md` and book lessons 33.8, 34.8 and 35.8. It found 12 issues, each with a file, a line and what happens at ten times today's load. Before seeing it, my guess was that the posting of entries would become brittle. The audit found posting sound (one attempt ID per entry, no blind retry). The weak spots were around it: no CI, a stale eval, hidden errors, schema drift.
- **Rejected findings:** none.
- **Triage** (`debt-plan.md`): my first pick and my final pick were **all 12 fix now**. Claude argued for five now, four in parallel and three kept as dated debt. Decision log, 20 December 2026.
- **Sprint 1, all 12, each with a test that failed first** (`step-28-pay-down-the-debt/evidence/red-first/`):

| Finding | Fix | Red first |
| --- | --- | --- |
| A1 no CI | `.github/workflows/product-ci.yml`: type check, boundary check, Workers tests (with the cross-tenant suite and the recorded eval), ledger tests on PostgreSQL 17, on every push and pull request | First run on GitHub, 21 December 2026: failed in the ledger tests (see A12 again, below) |
| A2 eval only live, recording stale | `test/tool-selection-recorded.test.ts` scores a recording with no key, and refuses it if the tools AI apps see have changed; fresh live run 19 of 20 | Failed on the 15 December recording; failed again when one word of `what_needs_me` was changed on purpose; passed when restored |
| A3 retry hid its error | The retry warning names the error's kind and the start of its message (changed on 21 December, see A3 again, below) | 2 tests red, then green |
| A4 outage said "Not signed in" | A sign-in database that cannot be reached answers 503 | 2 tests red (got 401, 403), then green |
| A5 in-place migration | `AGENTS.md` rule (expand, copy, contract) and boundary check B6; step 24's file named as history | Break test red, then green |
| A6 silent schema drift | `src/db/sql-parts.lock.json` and B8: an applied SQL file cannot be edited | Break test red; real repo red until locked |
| A7 ID check far from the SQL | The check is now inside `beginStatement`, where the IDs are put in the SQL | 1 test red, then green |
| A8 `/mcp` no size limit | 413 over 1,000,000 bytes, said or not | 2 tests red (got 200), then green |
| A9 feedback with no limit | At most 200, newest first | 1 test red, then green |
| A10 two Never lists | One list with every rule from both; stale lines removed; B7 | Break test red; real repo red until merged |
| A11 `npm run eval` missing | Replaced with the live-eval command; B7 checks every named script exists | Real repo red, then green |
| A12 suite tied to my Mac | CI installs PostgreSQL 17 and runs the ledger tests even when the Workers tests fail | The Mac run showed `npm test` skips all 657 ledger tests after one Workers failure; CI no longer does |
| A3 again, after Codex review 21 Dec | The retry warning logs only the error's name and code, never its message, which can quote a customer's row | 3 tests red (a made-up customer's name was in the log), then green |
| A8 again, after Codex review 21 Dec | A body that does not say its size is counted as it is read, and reading stops at the limit | 1 test red (the body was read to the end), then green |
| A6 again, after Codex review 21 Dec | B8 also compares the lock with the base branch's, so an applied file and its lock line cannot change together | Break tests red, then green; the same edit passed the old check and failed the new one on a clone of this repo |
| A2 again, after Codex review 21 Dec | The recording holds the words asked; a reworded request loses its old answer | 2 tests red, then green |
| A12 again, after GitHub's first CI run 21 Dec | CI installs the web app too. The first run found a test tied to my Mac: two ledger test files use the web app's React, which the runner did not have | GitHub's run failed (`evidence/ci/first-run-failed-2026-12-21.txt`); the next run on GitHub, on pull request #2 (run 50752770309), was green (`evidence/ci/green-pr2-2026-12-21.txt`) |

- **Full checks on my Mac, 20 December 2026** (`evidence/full/`): type check clean; boundary check 26 of 26; Workers 1,452 of 1,452; ledger 657 of 657. No database migration was needed.
- **Full checks again after the Codex fixes, 21 December 2026** (`evidence/red-first/codex-fixes/full/`): type check clean; boundary check 30 of 30; Workers 1,459 of 1,459; ledger 659 of 659.
- **Spend:** $0.45 on the model for the eval. The first run's score was not saved because a passing test's output is hidden without `--reporter=verbose`, so it ran twice; the command now says so. The Codex fixes cost $0 on the model: the words asked were added to the recording from the request file, which had not changed since 15 December.

## How CI blocks a merge to `main`

The step asks that CI block merges to `main`. GitHub Free offers branch protection and rulesets for private repositories only on Pro or above (GitHub docs, read 20 December 2026). On 21 December 2026 I chose to push everything to my public fork (`mjunaidca/ledger-desk-ai-native-startup`) after a full privacy scan of the 68 unpushed commits, instead of paying for Pro or waiting until the end of the academy. On the public fork, a ruleset on `main` requires the `checks` status check, so a pull request whose checks fail cannot merge. Proof: `evidence/ci-blocks-merge.png`, a pull request with a guard broken on purpose that GitHub refuses to merge. Done on 21 December 2026: ruleset "main needs product checks" is active on `main`, requires `checks`, and has no bypass. [Pull request #1](https://github.com/mjunaidca/ledger-desk-ai-native-startup/pull/1) adds a second Never list on purpose; CI reported `BROKEN B7` (`evidence/ci-blocks-merge-log.txt`) and GitHub greyed out the merge button (`evidence/ci-blocks-merge.png`). The pull request stays unmerged and is closed after this step. Since the ruleset, every change to `main`, this step's last commit included, goes through a pull request with a green run.

## Deployed after the merge

On 21 December 2026, after pull request #2 was merged, commit `88dacd2` was deployed to staging (`89ba4244`) and then to production (`6493bb53`; the version to roll back to is `97239008`). No database part was needed. Outputs: [`deploy-2026-12-21-step-28/`](../venture/evidence/production/deploy-2026-12-21-step-28/).

- **Staging, before production:** one made-up month signed, for $0.03268 ([`staging-e2e.txt`](../venture/evidence/production/deploy-2026-12-21-step-28/staging-e2e.txt)); red team 44 checks, 0 not as they should be ([`staging-redteam-tools.txt`](../venture/evidence/production/deploy-2026-12-21-step-28/staging-redteam-tools.txt)); signed in, a 900 kB request to `/mcp` got 200 and a 1.1 MB one got 413 ([`staging-413.txt`](../venture/evidence/production/deploy-2026-12-21-step-28/staging-413.txt)).
- **Production:** `/mcp` without sign-in answers 401 ([`prod-smoke.txt`](../venture/evidence/production/deploy-2026-12-21-step-28/prod-smoke.txt)); cross-tenant suite 84 checks, 0 not as they should be ([`cross-tenant-2026-12-21.txt`](../venture/evidence/production/cross-tenant-2026-12-21.txt)); no errors in the 408 log entries read ([`prod-logs.txt`](../venture/evidence/production/deploy-2026-12-21-step-28/prod-logs.txt)).
- **Not done on production:** no month was run and the 413 was not tried signed in; both were checked on staging only.

## What became of sprints 2 and 3 (added 28 December 2026, Pakistan time)

- **The other `catch` lines** (sprint 2): Claude read all of them on 25 December, 69 by then, and repaired 14 that hid an error, each with a test that failed first ([the list](../venture/product/docs/catch-lines-review.md)). Another 14 still don't name the kind of error, and the list says why. My own reading, the last line of these notes, is still to do.
- **The cross-tenant suite from CI after each deploy** (sprint 3): not done. It is still run by hand after a release; on 27 December it passed, 84 checks with none wrong.
- **CI has eight boundary checks today** (B1 to B8), and the rule that `main` takes nothing without the green check was still active on GitHub on 28 December.

## Practice questions

Answered alone on 21 December 2026, before opening the answers.

My answers: 1 C, 2 B and C, 3 B, 4 D, 5 A, 6 C, 7 B, 8 A, 9 D, 10 C.
Practice: 7 of 10 (scored by Claude from the answer key's letters).
Missed: 1, 3 and 10, all Domain 4 (4.14 Production Readiness and Release Gates).

## Second review (Codex)

Codex reviewed the step headless and read-only on 21 December 2026 (`codex-review-2026-12-21-run2.md`) and graded it lower than Claude, just below the pass mark. Its four code findings (A3 log text, A8 reading before refusing, A6 lock changed together with its file, A2 reworded request) were checked against the lines it cited, all held, and all four are fixed with a test that failed first (rows "again, after Codex review" above). Its other two findings were open work at the time (no GitHub run yet; empty NOTES sections), now done or waiting on my words.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| The eval, run twice because the first score was not saved | $0.45 | this step's `NOTES.md`, "Spend" |
| **Recorded in all** | **$0.45** | The row above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf grades (graded by Claude)

One round, 21 December 2026, against the rubric, after the Codex fixes:

| Rubric line | Grade | Evidence |
| --- | --- | --- |
| Real evidence (2) | 2 | Red-then-green logs for every fix (`evidence/red-first/`); GitHub's own runs, including the first one that failed; the refused pull request |
| Builds what the step asks (2) | 2 | Audit, plan, sprint 1 (12 fixes plus 4 after Codex and 1 after CI), CI with the cross-tenant suite and the recorded eval, a ruleset that blocks merges, AGENTS.md decisions |
| Tested and measured (2) | 2 | GitHub's run on pull request #2 (`6200f28`): all green, Workers 1,459, ledger 659, boundary check passed, recorded eval 5 tests (`evidence/ci/green-pr2-2026-12-21.txt`); live eval 19 of 20 for $0.45 |
| Honest reasoning (1) | 1 | Prerequisite deviation explained; no rejected findings, said so; triage first pick and Claude's argument logged |
| Safety, isolation, privacy, spend (2) | 2 | Cross-tenant suite in CI; logs no longer carry error text; history scanned before going public; spend $0.45, logged |
| NOTES in my own words (1) | 0.5 | Done when is mine; interview, "differently" and reflection were picked from Claude's options, not written in my words |

Total: **9 of 10**.

## Close interview (my picks)

1. **The problem:** a real error gets hidden, like the retry warning that said nothing useful (A3); and a database outage looks like "not signed in", so the firm thinks it is their fault (A4).
2. **Who has it:** me, the one person who fixes it at 2 am.
3. **Why me:** I wrote the rules the product follows, so I can tell a broken rule from a bug.
4. **What I don't know yet:** whether a real firm's data trips something the made-up firms never did.
5. **What scares me:** customer data leaking into logs (A3, A8); and that I fix code but still have 0 real firms.

## What I would do differently

Run the tests on a clean machine earlier, since GitHub found a test tied to my Mac on its first run.

## Assumed by Claude

- (28 December 2026, Pakistan time) The 69, the 14 and the 14 are the counts in `catch-lines-review.md`; the lines were not counted again.
- An error's name and code never hold customer data.
- Every SQL file locked on the base branch has already run in production.
- "Ten times the load" is about ten firms; no load test was run.
- The fixes need no change to production's database. Checked on 21 December 2026 by comparing the SQL files with commit `d9f75d4`, the one that records production version `97239008`; the production database itself was not queried.
- The tool-choice recording covers what an AI app sees from `/mcp` as a preparer; other roles see the same list.
- The 20 December eval run asked the words in `tool-selection.jsonl` as committed on 15 December; that run did not print them itself.
- 25 December 2026: the practice score line was reworded from "Score: 7/10" to "Practice: 7 of 10" so the academy's checker finds it. The score, the answers and the misses are unchanged.

## Reflection

- What I learned: a guard isn't real until I've seen it fail, and CI catches what my own machine hides.
- What was hard and how I got past it: GitHub can't block merges on a free private repository, so I scanned the history and made the fork public; and a branch started from the wrong base made 350 conflicts, and I moved it back onto main.
- What I will learn next on my own: I will read the other 45 catch lines and fix the ones that hide errors, by 4 January 2027.
