# Test runs, 25 December 2026

## Newest: the paid test prepared, and the page that wakes the workers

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

**Not tested:** a real Telegram message, a real passkey on the page, staging, and any model. No model may sort support messages until one has passed a paid test, so today every message would go to the founder unsorted.

## Assumed by Claude

- None
