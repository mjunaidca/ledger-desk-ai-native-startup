# Our own workers on production: what was seen

*Written by Claude, 26 December 2026, from the outputs and pictures in this folder and the report of the Claude session on the founder's Mac. Every message sent was made up. This is not the week away.*

**Claude did the check, not the founder.** At the founder's request, Claude sent the two messages, opened the page and pressed the button, in the founder's own Chrome and sign-in. So the page says that a person closed Case 1, and that person was Claude at the founder's keyboard. **It is not yet shown that the founder heard and answered a case themselves.**

| Time (UTC) | What happened | Source |
| --- | --- | --- |
| 05:52:22 | The three settings were on: version `5f86441e-613c-41fc-aca2-5278a18e77b0`, the same release `43ce95f0`. `TELEGRAM_SECRET` is not there | [Outputs](switch-on-outputs.md) |
| 05:52:38 | A customer's owner still gets nothing from our workers' page (404) | Outputs |
| 05:52:39 | One firm against another: 84 checks, none wrong. 326 events in the log during the checks, no error | Outputs |
| 05:58 | A message from 24 December 2026 (`2026-12-24/01`) was filed as severity 4, "other" | [Picture](first-case-waiting.jpg) |
| 05:59:53 | Sent: "Made-up test: I can see a client that isn't ours." | The Mac's report |
| 06:00:11 | Sent: "Made-up test: can it be dark blue?" | The Mac's report |
| 06:28 | The first became Case 1, severity 1, "told (founder)". About 28 minutes after it was sent; the limit is 35 | Picture |
| 06:28 | The second was filed as severity 4, "looks", without a case | Picture |
| 06:29 | "I have dealt with it" was pressed, and the case closed | [Picture](first-case-handled.jpg) |

The pictures show Karachi time, five hours ahead.

**What "told" proves.** Our code writes it only when Telegram answered "ok" to that one message ([sending](../../../venture/product/src/dsor/adapters/channels/messaging.ts), [desk](../../../venture/product/src/operations/desk.ts)). A refusal is written as "refused", and an answer that got lost as "unknown". Case 1 has one "told" and nothing else, so Telegram accepted it, once, at 06:28 UTC. That is read from the picture and the code; Telegram itself was not asked. It doesn't prove that the phone showed the message, or that the chat is the one the founder looks at.

**The founder looked at all three messages themselves**, with `scripts/support-inbox.mjs production` on the Mac, and sent the output on 26 December 2026, 07:49 UTC. The one of 24 December says "Made-up test message after the release", from a made-up address (`@example.test`). By its words and address it is a test, not a stranger. Who sent it was not said. The founder has not yet told the script that they have read them, so the daily line should still name the two filed ones.

## After the next release (step 47's, 26 December 2026, 10:46 UTC)

**The two workers are still switched on.** At 11:12 UTC the three settings were there on version `eed0394b`, and `TELEGRAM_SECRET` was not. The names of all 28 settings are the same as on the version before. A customer's owner still gets nothing from our workers' page (404). The log from 10:46 to 11:12 UTC has 375 events, no exception and no answer of 500 or above ([names and check](settings-after-the-next-release.txt); the log figures are from the Mac's report). No new support message was sent through this version.

**After the last release of the day (16:47 UTC, version `13aab63e`, the repaired support form)** the same 7 secrets and 28 settings were there, and a customer's owner still got 404 from our workers' page at 16:50 UTC ([names and check](../../../step-51-capstone-demo-day/evidence/production-settings-13aab63e.txt)). The log was not read after it, and no test message was sent.

**After the release of 27 December (14:00 UTC, version `a06565d8`)** a customer's owner still got 404 from our workers' page at 14:06 UTC. The names of the settings were not compared again ([record](../../../venture/evidence/production/release-2026-12-27/README.md)).

**After the second release that day (17:07 UTC, version `680dc900`)** the same check gave the same answer: a customer's owner still got 404 from our workers' page at 17:10 UTC ([record](../../../venture/evidence/production/release-2026-12-27-b/README.md)).

## Not seen, and left so

**Nobody saw the URGENT message of production on the founder's phone.** Telegram accepted it once, at 06:28 UTC, 11:28 AM in Karachi, by our own record. The founder's pictures of 07:54 UTC show staging's messages only. The one at the end of the chat was taken while Telegram said "Connecting...", and it lacks the daily line of that morning, which the founder had confirmed, so it isn't the whole chat. The founder decided on 26 December 2026 to send no more pictures.

## Not confirmed yet

- The daily line of 27 December 2026, at about 8:02 AM in Karachi. It should name the two filed messages.

## Assumed by Claude

- The times that have no picture are the Mac session's, and are right.
