# Step 28 notes

**Done when** (my words): Step 28 is done when 12 (all of A1–A12) debt items are fixed, each with a test I saw fail first; CI runs type check, boundary check, both test suites, also naming the cross-tenant suite and the recorded tool-choice eval on every push and a ruleset on main stops a pull request with a broken guard from merging, shown in evidence/ci-blocks-merge.png, a link to refused PR; and all tests pass on the tagged commit, by 21 Dec. *("type check, boundary check, both test suites" drafted by Claude, confirmed by me, 21 Dec 2026.)*

We worked on this step together: I decided; Claude researched, drafted, built, checked and argued. Sections marked "my words" are mine; the rest was worked out between us and written down by Claude.

## Why this step runs without a decision to launch

Step 28's prerequisite is step 27 "with a decision to launch". My step 27 verdict is **adjust and run more cycles** (interim, to 31 January 2027), with 0 real firms. SUBMITTING section 9 lets me carry on with Ledger Desk while the pilot runs, and paying down the debt does not depend on customers: it makes the product safer for the first firm when one comes. Nothing in this step counts a rehearsal as a customer.

## What we did

- **Audit** (`venture/product/docs/debt-audit.md`): Claude read `venture/product/` against `AGENTS.md` and book lessons 33.8, 34.8 and 35.8. It found 12 issues, each with a file, a line and what happens at ten times today's load. Before seeing it, my guess was that the posting of entries would become brittle. The audit found posting sound (one attempt ID per entry, no blind retry). The weak spots were around it: no CI, a stale eval, hidden errors, schema drift.
- **Rejected findings:** none.
- **Triage** (`debt-plan.md`): my first pick and my final pick were **all 12 fix now**. Claude argued for five now, four in parallel and three kept as dated debt. Decision log, 20 December 2026.
- **Sprint 1, all 12, each with a test that failed first** (`step-28-pay-down-the-debt/evidence/red-first/`):

| Finding | Fix | Red first |
| --- | --- | --- |
| A1 no CI | `.github/workflows/product-ci.yml`: type check, boundary check, Workers tests (with the cross-tenant suite and the recorded eval), ledger tests on PostgreSQL 17, on every push and pull request | Not run on GitHub yet (waits for my push) |
| A2 eval only live, recording stale | `test/tool-selection-recorded.test.ts` scores a recording with no key, and refuses it if the tools AI apps see have changed; fresh live run 19 of 20 | Failed on the 15 December recording; failed again when one word of `what_needs_me` was changed on purpose; passed when restored |
| A3 retry hid its error | The retry warning names the error's kind and the start of its message | 2 tests red, then green |
| A4 outage said "Not signed in" | A sign-in database that cannot be reached answers 503 | 2 tests red (got 401, 403), then green |
| A5 in-place migration | `AGENTS.md` rule (expand, copy, contract) and boundary check B6; step 24's file named as history | Break test red, then green |
| A6 silent schema drift | `src/db/sql-parts.lock.json` and B8: an applied SQL file cannot be edited | Break test red; real repo red until locked |
| A7 ID check far from the SQL | The check is now inside `beginStatement`, where the IDs are put in the SQL | 1 test red, then green |
| A8 `/mcp` no size limit | 413 over 1,000,000 bytes, said or not | 2 tests red (got 200), then green |
| A9 feedback with no limit | At most 200, newest first | 1 test red, then green |
| A10 two Never lists | One list with every rule from both; stale lines removed; B7 | Break test red; real repo red until merged |
| A11 `npm run eval` missing | Replaced with the live-eval command; B7 checks every named script exists | Real repo red, then green |
| A12 suite tied to my Mac | CI installs PostgreSQL 17 and runs the ledger tests even when the Workers tests fail | The Mac run showed `npm test` skips all 657 ledger tests after one Workers failure; CI no longer does |

- **Full checks on my Mac, 20 December 2026** (`evidence/full/`): type check clean; boundary check 26 of 26; Workers 1,452 of 1,452; ledger 657 of 657. No database migration was needed.
- **Spend:** $0.45 on the model for the eval. The first run's score was not saved because a passing test's output is hidden without `--reporter=verbose`, so it ran twice; the command now says so.

## How CI blocks a merge to `main`

The step asks that CI block merges to `main`. GitHub Free offers branch protection and rulesets for private repositories only on Pro or above (GitHub docs, read 20 December 2026). On 21 December 2026 I chose to push everything to my public fork (`mjunaidca/ledger-desk-ai-native-startup`) after a full privacy scan of the 68 unpushed commits, instead of paying for Pro or waiting until the end of the academy. On the public fork, a ruleset on `main` requires the `checks` status check, so a pull request whose checks fail cannot merge. Proof: `evidence/ci-blocks-merge.png`, a pull request with a guard broken on purpose that GitHub refuses to merge. Status: not done yet (waits for my push and the ruleset).

## Practice questions

Answered alone on 21 December 2026, before opening the answers.

My answers: 1 C, 2 B and C, 3 B, 4 D, 5 A, 6 C, 7 B, 8 A, 9 D, 10 C.
Score: 7/10 (scored by Claude from the answer key's letters).
Missed: 1, 3 and 10, all Domain 4 (4.14 Production Readiness and Release Gates).

## Gilsdorf grades (graded by Claude)

Not done yet (at close, after the Codex review).

## What I would do differently

Not written yet.

## Assumed by Claude

- "Ten times the load" is about ten firms; no load test was run.
- The fixes need no change to production's database. Production is not redeployed in this step.
- The tool-choice recording covers what an AI app sees from `/mcp` as a preparer; other roles see the same list.

## Reflection (my words)

- What I learned: not written yet.
- What was hard and how I got past it: not written yet.
- What I will learn next on my own: not written yet.
