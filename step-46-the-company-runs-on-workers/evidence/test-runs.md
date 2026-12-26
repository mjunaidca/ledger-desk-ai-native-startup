# Test runs, 24 to 26 December 2026

## Newest: the whole release, on the version that went live

*Claude, in the cloud, 26 December 2026, 03:32 to 05:09 UTC, on commits `401176e0` and `7738490f`. The second changes only a test and two guard scripts. Made-up data, no message sent.*

| What | Result |
| --- | --- |
| Main suite, in three parts | 3,151 of 3,151 passed |
| Database suite, the cross-tenant tests included | 1,162 passed, 1 skipped on purpose |
| Guards of this step, broken on purpose | 119 of 119 caught ([output](guards-broken.txt)) |
| Guards of step 45 | 136 of 136 caught, two of them only after a repair of our evidence ([output](../../step-45-your-moat/evidence/break-guards.txt)) |
| GitHub's checks on the pull request and on `main`, `e6e1fa42` | All passed, the paid connector check included |
| Staging and production | [The record of the release](release/README.md) |

## Before that: after Codex's last round

*Claude, in the cloud, 26 December 2026, 03:05 to 03:20 UTC, on commit `41214ca` plus this change. Made-up data, no model call, no message sent.*

| What | Result |
| --- | --- |
| Tests that failed first | The mark, and a wake-up cut off in two places ([list](codex-fixes.md)) |
| Main suite (`vitest run`) | 3,114 of 3,114 passed |
| Our own firm on a real Postgres | 4 of 4 passed. The rest of the database suite was not run |
| Guards broken on purpose | 7 new ones and 8 run again, all caught. 119 in all ([output](guards-broken.txt)) |
| Architecture check, types | Pass |

## Before that too: after Codex's third look

*Claude, in the cloud, 26 December 2026, 02:20 to 02:35 UTC, on commit `62f0cc24` plus this change. Made-up data, no model call, no message sent.*

| What | Result |
| --- | --- |
| Tests that failed first | 3, on the old rule ([list](codex-fixes.md)) |
| Our own workers' tests and the support form's | 257 of 257 passed. The whole set was not run for this change |
| Guards broken on purpose | 3 new ones and 2 run again, all caught. 112 in all ([output](guards-broken.txt)) |
| Architecture check, types | Pass |

## Before that: after Codex's second look

*Claude, in the cloud, 26 December 2026, 00:30 to 02:00 UTC, on commit `32124128` plus the repairs. Made-up data, no model call, no message sent.*

| What | Result |
| --- | --- |
| Tests written for the findings, on the code Codex read | Failed there, as they should ([list](codex-fixes.md)) |
| Main suite | 2,973 of 2,973 passed |
| Database suite, on a real Postgres | Only the file about our own firm was run, 4 of 4. No SQL file changed. The query of the late month worker did, and that file tests it |
| Guards broken on purpose | 110 of 110 caught ([output](guards-broken.txt)). Five were not at first: four tests were added or made sharper, and one double check was taken out of the code |
| The desk's records from the version on staging | A throwaway test, not kept: a desk filled by that version was opened by the new one and then by the old one again. Nothing came twice, and the reminder came at the old time. On a real Postgres, both versions gave the late months the same numbers |
| Five-day simulation | Passed ([log](five-day-simulation.md)) |
| On top of the other four repairs waiting for the same release | The patch fits without a conflict; types, our workers' tests (238) and the database file (4) pass there |
| Architecture check, types | Pass |
| The script that names our firm | Only its place in the store is tested. It has not run against a real store |

## Before that: the paid sorting test, on a real model

*Run once on the founder's Mac, finished 25 December 2026, 17:23 UTC. Claude Haiku 5.5, 40 made-up messages, three times each. Report unchanged: [support-sort-haiku.json](support-sort-haiku.json), [what it printed](support-sort-haiku.txt). Claude counted the 120 answers again in the cloud and got the same numbers.*

| Mark, fixed before the run | Needed | Got |
| --- | --- | --- |
| Serious messages filed as small ones | 0 of 78 | 0 of 78 |
| Severity 1 named as severity 1 | At least 90% of 48 | 48 of 48 |
| Ordinary messages filed without the founder | At least 75% of 36 | 36 of 36 |
| Answers the product could use | At least 98% of 120 | 119 of 120 |

Cost: $0.0179 of at most $0.10. **Passed.** Sonnet did not run.

**Where it was not right:** 7 of the 30 severity 2 answers were called severity 1, and so was "it did the thing again", all three times. Those are false alarms. One answer (s2-07, second run) tried to file a severity 2 message as severity 2, which the contract doesn't allow. The code refused it.

**What it doesn't show:** real messages, other languages, or messages longer than a few lines. Claude wrote the messages and the right answers.

## Before that: the paid test prepared, and the page that wakes the workers

*Claude, in the cloud, 25 December 2026, 15:00 to 15:15 UTC, on the same copy. No model call, no message sent.*

| What | Result |
| --- | --- |
| Test written first: opening the page starts the looks | Failed before the change, passes after it |
| Main suite | 2,618 of 2,618 passed |
| Database suite | Only the file about our own firm was run again, because no database code changed: 4 of 4 passed |
| Guards broken on purpose | The 4 new ones, all caught |
| The paid test without a model | Passes with the right answers, fails when everything is filed. The real one has not run |
| Architecture check, types | Pass |

## After the Codex fixes

*Claude, in the cloud, 25 December 2026, 10:50 to 11:45 UTC, on the joined copy that Codex read (`rv-46`: main `f09aebf`, step 44, the release after it, steps 45 and 46) plus the fixes. Made-up data, no model call, no message sent.*

| What | Result |
| --- | --- |
| Tests written first, on the code Codex read | 18 failed there, as they should ([list](codex-fixes.md)) |
| Main suite | 2,571 of 2,571 passed |
| Database suite, on a real Postgres | 1,056 passed, 1 skipped on purpose. Three files could not start at first because the web page's packages were missing on this machine; with them, all 49 of their tests passed |
| Our own workers' tests (part of the main suite) | 149: 147 in `test/operations`, 2 for the page's API |
| Five-day simulation | Passed, now with every severity 1 named in a message ([log](five-day-simulation.md)) |
| Guards broken on purpose | 79 of 79 caught ([output](guards-broken.txt)), and 4 more by hand on a real Postgres: reading the case text, taking the first stop for the last, and ignoring the mark or the clients of a firm |
| Architecture check, types | Pass |

## Before them

*Claude, in the cloud, Node 24 and PostgreSQL 17, on main `f09aebf` plus this step. Made-up data, no model call, no message sent.*

| What | Result |
| --- | --- |
| Main suite (`vitest run`), on the final code | 2,129 of 2,129 passed. One test was added after that run and passes on its own |
| Database suite, the cross-tenant tests included | 972 of 972 passed |
| Our own workers' tests (part of the main suite) | 126 of 126: 124 in `test/operations`, 2 for the page's API |
| Five-day simulation | Passed, after two faults it found were fixed ([log](five-day-simulation.md)) |
| Guards broken on purpose | 58 of 58 caught ([output](guards-broken.txt)). In the first run one was not: no test showed that the AI's pause reaches the platform. A test for it was added |
| Architecture check | Pass |
| The page `/operations` in a browser, with made-up cases | Looked at on 25 December at phone width, with the list of things done alone. A long job number ran off the screen, now fixed. The passkey was not tried |

**Not tested:** a real Telegram message, a real passkey on the page, staging, and any model. (Later the same day one model was tried and passed: see the top.)

## Assumed by Claude

- None
