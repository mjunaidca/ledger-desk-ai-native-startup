# The sandbox renews itself: with the clock moved, on staging

*Written by Claude, 26 December 2026. **State: passed at 09:51 UTC, by an extra scheduled time added that day. A real night has not been seen yet.***

**Which version:** `0e501586` (commit `509ebea2`), the one before the repairs that followed Codex's third reading. The repairs don't touch the sandbox or the schedule.

"Done when" says "every night". A night is not waited for here: the founder decided on 26 December 2026 to close the step with the time adjusted.

## What is moved, and what is real

| Moved by hand | Real |
| --- | --- |
| A sandbox is made with yesterday's date and an age of 21 hours, and is marked as open to visitors | The scheduled run on the deployed Worker, started by Cloudflare's own scheduler |
| The founder asked not to wait for 12:00 UTC, so one extra time, `*/5 9,10 26 12 *`, was added to staging's schedule at 09:40:22 UTC and taken out again at 09:51:20 | The rule that decides a day has passed, in the database, by the database's own clock |
| | The new firm, its two clients, its checked balances, and the old visit signed out |

The script is `venture/product/scripts/staging-sandbox-yesterday.sh`. It works on staging's database only, with every wall standing, and changes no product code.

## What it shows, and what it doesn't

- **It shows** that a sandbox from the day before is replaced by a run that Cloudflare's scheduler started, and that yesterday's visitors are out.
- **It does not show a real night.** The extra run did what the runs at 5 PM and 11 PM in Karachi do: they call the same renewal as the one at 8 AM, but the morning run does several other jobs before it. And one renewal is not "every night".
- The sandbox made by hand has no checked balances. The renewed one must have them.

## Tried on a local database

A test does the same with the product's own run (`venture/product/test/native/sandbox.node.ts`, "a sandbox given yesterday's date, for staging"): a visitor gets in, the run answers "made", the visitor is signed out, the new sandbox has its two clients and checked balances, and a new visitor gets in. It was also run once with a database owner that has the same limits as on Neon: 24 balances checked in the new one.

## On staging

| What | Result |
| --- | --- |
| Before the run: sandbox, visitor, time | 26 December, 09:23:53 UTC: `sandbox-2026-12-25` made by the script, with a made-at time 21 hours back. 09:23:58 UTC: `visitor-2026-12-25-1` came in as a viewer (answer 200) |
| The old visit just before the run | 09:40:11 UTC: answer 200, `visitor-2026-12-25-1` in `sandbox-2026-12-25` |
| The scheduled run and its log line | Scheduled 09:50:36 UTC, outcome ok. 09:51:18 UTC: `{"event":"sandbox_reset","result":"made"}` |
| The new sandbox | `sandbox-2026-12-26`, made 09:51:12 UTC, with 2 clients and 24 balances checked |
| The old visit after the run | 09:51:47 UTC: answer 401, "Not signed in.". The old sandbox has no visitors left |
| A new visitor | 09:51:52 UTC: answer 200, `visitor-2026-12-26-1` in the new sandbox |
| The schedule afterwards | The two normal times only: a comparison with the settings in the code found no difference |
| **A real night:** the sandbox of the next day, after 8 AM in Karachi, with nothing moved | Not seen yet |

The table is copied from the record of the thread that works on the Mac; Claude did not see staging's log itself.

## Assumed by Claude

- "Time adjusted" allows a date set by hand on staging's made-up firm. The founder's words left the way open.
