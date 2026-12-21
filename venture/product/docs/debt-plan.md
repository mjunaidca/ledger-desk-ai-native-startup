# Debt plan: triage and sequence

From `debt-audit.md` (20 December 2026). The triage is the founder's decision: **all twelve findings are fix now** (decision card, 20 December 2026, 18:35 UTC). His first pick and his final pick were the same. Claude argued for five now, four in parallel and three accepted with dates; the argument and his reason are in `../../docs/decision-log.md`.

Rejected findings: none yet. Any he rejects on reading go in `step-28-pay-down-the-debt/NOTES.md` with his reason.

## Sprint 1 (20 to 21 December 2026): all twelve, one at a time

Each fix follows the same order: a test that shows the problem and fails, the fix, then the full `npm test` and `npm run check:architecture`. Only one fix is open at a time, so a failure points at one change. **No database migration** is in this sprint: every fix is in code, tests, docs or CI. Lesson 19.6's rules are written down by A5 for the next migration.

| Order | Finding | Fix | The test that fails first |
| --- | --- | --- | --- |
| 1 | A10 two Never lists, stale lines | One Never list in `AGENTS.md`, stale lines removed | A check that `AGENTS.md` has exactly one `## Never` heading |
| 2 | A11 `npm run eval` missing | Every `npm run` that `AGENTS.md` names exists in `package.json` | A check that lists each named script and looks it up |
| 3 | A7 ID check far from the paste | The check moves into the one function that builds the SQL text | A test that a firm ID with a quote in it is refused by that function |
| 4 | A3 retry hides the error | The retry log line carries the error's name and a short message | A test that a failing month event logs its cause |
| 5 | A4 outage says "Not signed in" | A sign-in check that throws answers 503 "could not be checked", not 401 | A test with a sign-in that throws |
| 6 | A8 `/mcp` no size limit | Bodies over a set size get 413 before they are read | A test that sends an oversized body |
| 7 | A9 feedback with no limit | `list()` returns at most a set number, newest first | A test with more items than the limit |
| 8 | A5 unsafe migration pattern | Lesson 19.6's expand, move, contract rule in `AGENTS.md`, and a boundary check that refuses `RENAME COLUMN`, `DROP COLUMN` and `ALTER COLUMN ... TYPE` in a new SQL file (the step 24 file stays, named, with its reason) | The boundary check's break test |
| 9 | A6 silent schema drift | A lock of every applied SQL file's fingerprint; editing an applied file fails the tests, so a change must be a new part | A test that compares the files with the lock |
| 10 | A2 stale tool-choice recording | A recorded eval that `npm test` runs with no key: it fails when the tool list changed since the recording, and scores the recorded choices (18 of 20 to pass) | The new test fails today because the 15 December recording has no fingerprint; one fresh live run (about $0.21, founder's go-ahead) makes the recording |
| 11 | A12 machine-bound suite | CI installs PostgreSQL 17, runs both suites, and fails if the ledger suite finds no tests | The CI run itself, shown failing once on a branch with a broken guard |
| 12 | A1 no CI | `.github/workflows/product-ci.yml`: type check, boundary check, both suites (the cross-tenant suite is in them), recorded tool-choice eval, on every push and pull request | Shown failing once on purpose, then passing |

### After Codex review 21 Dec

Codex's two reviews (`step-28-pay-down-the-debt/codex-review-2026-12-21.md` and `-run2.md`) found four of these fixes weaker than this plan said, and GitHub's first CI run found a fifth problem. Each was fixed with a test that failed first.

| Fix | What was wrong | What it does now |
| --- | --- | --- |
| A3 | The retry line logged the start of the error's message, which can quote a customer's row | It logs only the error's name and code, such as `NeonDbError 23505` |
| A8 | A body that did not say its size was read in full, then refused | It is counted as it is read, and reading stops at 1,000,000 bytes |
| A6 | An applied SQL file could be edited if its lock line was edited with it | B8 also compares the lock with the base branch's |
| A2 | A reworded request kept its old recorded answer | The recording holds the words asked, and an answer counts only for those words |
| A12 | GitHub's runner had no web app packages, so two ledger test files did not load | CI installs `web/` too |

## Sprint 2 (week of 4 January 2027): follow-ups the sprint 1 fixes leave

- Read the other 45 `catch {` lines one by one (A3 read only the queue's). Any that hides a cause gets the same treatment.
- Re-record the tool-choice eval whenever CI says the recording is stale, and before step 34.

## Sprint 3 (by step 35): what CI cannot do yet

- Run the cross-tenant suite against production after each deploy from CI, not by hand (today `scripts/prod-cross-tenant.mjs` is run by hand).

## Acceptable debt (kept in writing, with a date)

| Debt | Why we keep it | Revisit |
| --- | --- | --- |
| Suite still takes minutes and needs 15-second timeouts | Making 1,250 tests faster is not a risk to a customer; CI running them is | Step 35 (production ready) |

## Assumed by Claude

- Sprint dates are Claude's, picked so sprint 1 ends with this step.
- Fixes A1 to A12 need no change to production's database, so no Neon branch test is needed in this sprint.
- (21 December 2026) An error's name and code never hold a customer's data, and every SQL file locked on the base branch has been applied to production.
- The fresh tool-choice run costs about what the 15 December run cost ($0.2111).
