# Step 5 review

Drafted by Claude. Two reviews of the same files on 3 December 2026: Claude's own (the co-founder) and a second, independent one by a fresh Claude told to be strict (`/mnt/project-files/step-05/independent-review.md`, outside the repo).

## Against the rubric

| Line | Evidence, after Claude's fixes and before Muhammad's parts |
| --- | --- |
| Real evidence | Raw test runs on Mac against Neon, live curl outputs, `cloud.png`, all 17 checksums match (package-lock.json checked on the Mac). Fixed: "nothing else changed" label, Neon deletion check saved, `rows-no-company.png` limits stated. Still weak: the deployed no-company 400 is only shown in a screenshot without an address; "alert before deploy" rests on the thread's timeline. |
| Builds what the step asks | Every route, the RLS table, two roles, tests, deploy and cleanup exist. Missing: Gilsdorf grades. |
| Tested and measured | 8/8, owner tests fail without FORCE. Gaps now listed in NOTES: worker-role fail-first not shown, WITH CHECK and INSERT untested, no-company test reads '' not NULL. |
| Honest reasoning | Deviations explained. Most step 5 decision rows are "co-founder's suggestion I accepted"; only the separate Neon org is his against Claude's pick. Fixed: row pointing at tests "to be written". |
| Safety, isolation, privacy, spend | RLS forced, no BYPASSRLS, company per transaction, 400 before query, no secrets in files, email covered, $0 spend, everything deleted. |
| NOTES in own words | Three short lines of his own; reflection missing; deviations still "drafted by Claude". |

## What was still open, for Muhammad

*Added 28 December 2026, Pakistan time: this list is from 3 December, before the step closed. The grades, "What I would do differently", the deviations and the reflection are all in [NOTES.md](NOTES.md) now.*

- Reflection, three lines in his words, with a number and a date (own words).
- Gilsdorf grades with evidence.
- "What I would do differently" that doesn't contradict NOTES (it says "start by setting up spending limits", but the alert was set first; the real lesson is proving it before the deploy): part of own words.
- Confirm or rewrite the 7 deviation facts in his words: part of own words.

Not reachable without a rebuild: the worker-role fail-first (DB deleted).

## Can't be trusted unless fixed
- Nothing found that fails the step automatically: no secret, no customer data, no cross-tenant path, no double side effect.

## Assumed by Claude

- (28 December 2026, Pakistan time) The note above only says that the parts are in NOTES.md; the review was not done again.
