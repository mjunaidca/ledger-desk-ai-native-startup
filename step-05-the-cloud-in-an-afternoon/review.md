# Step 5 review

Drafted by Claude. Two reviews of the same files on 3 December 2026: Claude's own (the co-founder) and a second, independent one by a fresh Claude told to be strict (`/mnt/project-files/step-05/independent-review.md`, outside the repo). Where they differ, the lower grade stands.

## Rubric (out of 10, pass at 7)

| Line | Max | Before fixes | After Claude's fixes, before Muhammad's parts | Evidence |
| --- | --- | --- | --- | --- |
| Real evidence | 2 | 1.5 | 1.5 | Raw test runs on Mac against Neon, live curl outputs, `cloud.png`, all 17 checksums match (package-lock.json checked on the Mac). Fixed: "nothing else changed" label, Neon deletion check saved, `rows-no-company.png` limits stated. Still weak: the deployed no-company 400 is only shown in a screenshot without an address; "alert before deploy" rests on the thread's timeline. |
| Builds what the step asks | 2 | 1.5 | 1.5 | Every route, the RLS table, two roles, tests, deploy and cleanup exist. Missing: Gilsdorf grades. |
| Tested and measured | 2 | 1.5 | 1.5 | 8/8, owner tests fail without FORCE. Gaps now listed in NOTES: worker-role fail-first not shown, WITH CHECK and INSERT untested, no-company test reads '' not NULL. |
| Honest reasoning | 1 | 0.5 | 0.5 | Deviations explained. Most step 5 decision rows are "co-founder's suggestion I accepted"; only the separate Neon org is his against Claude's pick. Fixed: row pointing at tests "to be written". |
| Safety, isolation, privacy, spend | 2 | 2 | 2 | RLS forced, no BYPASSRLS, company per transaction, 400 before query, no secrets in files, email covered, $0 spend, everything deleted. |
| NOTES in own words | 1 | 0 | 0 | Three short lines of his own; reflection missing; deviations still "drafted by Claude". |
| **Total** | 10 | **7.0** | **7.0** | |

## What Muhammad's parts are worth

- Reflection, three lines in his words, with a number and a date: up to +0.5 to +1 (own words).
- Gilsdorf grades with evidence: +0.5 (builds).
- "What I would do differently" that doesn't contradict NOTES (it says "start by setting up spending limits", but the alert was set first; the real lesson is proving it before the deploy): part of own words.
- Confirm or rewrite the 7 deviation facts in his words: part of own words.

Expected after his parts: about 8.5. Not reachable without a rebuild: the worker-role fail-first (DB deleted).

## Can't be trusted unless fixed
- Nothing found that fails the step automatically: no secret, no customer data, no cross-tenant path, no double side effect.
