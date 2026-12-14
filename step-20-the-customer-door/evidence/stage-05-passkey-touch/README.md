# Stage 5: a passkey touch for approving, signing and carrying a month on

Run in Claude's cloud copy (Node 24, PostgreSQL 16) on 14 December 2026, 01:39 to 02:00 UTC. Drafted by Claude, confirmed by me.

## What was built, each test first

| Part | File | Tests | Red first |
|---|---|---|---|
| The passkey touch for one act (our own step-up over Better Auth's passkey and verification tables, checked with @simplewebauthn/server 13.3) | `src/auth/step-up.ts` | `test/tenant/step-up.test.ts`, 11 (also run over Postgres) | `red-before-step-up.txt`: 10 of 10 failed against the stub |
| Carrying on one stopped month: a reviewer assigned to the client, never while the firm's switch is on, once per stop | `coordinator.resumeMonth` in `src/month/coordinator.ts` | `test/month/resume-month.test.ts`, 7 | `red-before-resume-month.txt`: 6 of 7 failed (the "another firm" test passed already: the coordinator's own-firm check was there) |
| The approval page: approve, reject, sign and carry on, each signed in, with the link checked, the role read again and the touch bound to that act; presses from other websites refused | `src/approval/page.ts` | `test/approval/page.test.ts`, 19 | `red-before-approval-page.txt`: 17 of 17 failed against the stub |

## Guards broken on purpose

- `broken-on-purpose-step-up.txt`: 7 breaks. Each caught in the end.
- `broken-on-purpose-resume-month.txt`: 6 breaks, all caught.
- `broken-on-purpose-approval-page.txt`: 11 breaks, all caught in the end.

## What breaking the guards found

1. The "same touch twice" test still passed with the single-use guard removed. The device's counter caught the replay instead. Phone and password-manager passkeys report a counter of 0, so the test now uses 0, and a new test sends two answers at the same moment.
2. On the page, three breaks went unnoticed: the firm check (the reviewer check refused first), the assignment check (no test had it) and a weak break of the purpose binding. Two tests were added and the break was redone. All three are now caught.
3. Two of Claude's breaks were not real breaks: the code stopped working altogether. They were redone, and the file says so.
4. Over Postgres, two answers sent at the same moment did not interleave, so the delete-count check is shown only by the memory run (open).
5. In one full native run, a race test from step 18 failed once: `door-records.node.ts`, "two moves of one entry at the same moment". It passed in 5 other runs. It was a real race, not load: fixed the same day, see `../stage-05b-two-moves-race/`.

## Not done yet

- The page is not wired into `src/index.ts` yet. That waits for stage 6, when the Worker has Better Auth's database.
- A month that ended "outcome_unknown" is not carried on by this button. It is refused as "not_stopped", because its unknown post must be settled first.
- The page's script has not been run in a real browser with a real passkey. In the tests, software keys answer the challenges.

## Assumed by Claude

- The page is served from the Worker's own origin, and the passkey's website is that host name.
- Five minutes is long enough for a touch.
