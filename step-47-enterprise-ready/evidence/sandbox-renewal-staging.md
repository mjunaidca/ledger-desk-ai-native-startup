# The sandbox renews itself: with the clock moved, on staging

*Written by Claude, 26 December 2026. **State: prepared on staging at 09:23 UTC. The scheduled run that must renew it, at 12:00 UTC, has not been reported yet.***

"Done when" says "every night". A night is not waited for here: the founder decided on 26 December 2026 to close the step with the time adjusted.

## What is moved, and what is real

| Moved by hand | Real |
| --- | --- |
| A sandbox is made with yesterday's date and an age of 21 hours, and is marked as open to visitors | The scheduled run, at its own time, on the deployed Worker |
| | The rule that decides a day has passed, in the database, by the database's own clock |
| | The new firm, its two clients, its checked balances, and the old visit signed out |

The script is `venture/product/scripts/staging-sandbox-yesterday.sh`. It works on staging's database only, with every wall standing, and changes no product code.

## What it shows, and what it doesn't

- **It shows** that a sandbox from the day before is replaced by a run nobody started, and that yesterday's visitors are out.
- **It does not show a real night.** The runs at 5 PM and 11 PM in Karachi call the same renewal as the one at 8 AM, but the morning run does several other jobs before it. And one renewal is not "every night".
- The sandbox made by hand has no checked balances. The renewed one must have them.

## Tried on a local database

A test does the same with the product's own run (`venture/product/test/native/sandbox.node.ts`, "a sandbox given yesterday's date, for staging"): a visitor gets in, the run answers "made", the visitor is signed out, the new sandbox has its two clients and checked balances, and a new visitor gets in. It was also run once with a database owner that has the same limits as on Neon: 24 balances checked in the new one.

## On staging

| What | Result |
| --- | --- |
| Before the run: sandbox, visitor, time | 26 December, 09:23:53 UTC: `sandbox-2026-12-25` made by the script, with a made-at time 21 hours back. 09:23:58 UTC: `visitor-2026-12-25-1` came in as a viewer (answer 200) |
| The scheduled run's log line, `sandbox_reset` | Not done yet |
| After the run: new sandbox, balances checked, old visit | Not done yet |
| **A real night:** the sandbox of the next day, after 8 AM in Karachi, with nothing moved | Not seen yet |

## Assumed by Claude

- "Time adjusted" allows a date set by hand on staging's made-up firm. The founder's words left the way open.
