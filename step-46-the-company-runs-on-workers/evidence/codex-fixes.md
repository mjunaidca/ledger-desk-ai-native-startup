# The Codex findings: tests that failed first

*Claude, 25 December 2026. The new tests were run on the code that Codex had read (`rv-46`, before any fix). 18 failed: 10 for the desk, the support worker and the simulation, 7 for our own firm's object, 1 on a real Postgres. All pass on the fixed code. Made-up data, no model call, no message sent.*

| Finding | Test | What it said on the old code |
| --- | --- | --- |
| 1. The late month worker reads whole case records | "a stopped month's case text never leaves the database" (`test/cross-tenant/our-company.node.ts`, real Postgres) | The rows handed to the worker held "Dana paid $4,812.20" and "Dana's bank said no to $9,999.00" (both made up) |
| 2. A customer's ID in `COMPANY_FIRM` | "a wrong COMPANY_FIRM" (`test/operations/coordinator.test.ts`), 6 tests then: a customer, a customer with no client yet, a rehearsal firm with clients, no such firm, a changed setting, a mark taken away | expected 'no error' to contain 'no company workers' |
| 3. A message sent twice or lost | "is sent once when nobody knows whether it arrived, and then once more, saying so" | 6 messages where 2 were expected |
| | "still comes when the object stopped before it left" | The next wake-up was 30 minutes away instead of 5 |
| | "is not lost for the day when the send died", and "unknown" | No wake-up was planned at all |
| 4. Severity 1 only on the page | "is never only on the page", "counts as told only when the message was taken", and the five-day simulation | `on_the_page_only` where a message was expected |
| 5. A paused worker asks the model | "while it is paused, a message still reaches the founder, unsorted", and "a pause that comes during the privacy check stops the model call" | The model was asked once where nobody should be |
| Also: who let the worker go on | "pauses the worker on the platform when nobody looked" and one in `desk.test.ts` | The record named `assistant` instead of the founder |

## The second look, 26 December 2026

*Claude, in the cloud. The new tests were run on the code that Codex had read (commit `32124128`, before any repair). The tests below failed there, and all pass on the repaired code. Two things were added to the old copy so that the tests could load: a new error class and the new message reader, neither used by the old code. In that run other tests of our firm's object failed too, only because the made-up store writes the firm's name with a line end; they are not counted here. Made-up data, no model call, no message sent.*

| Finding | Tests that failed first |
| --- | --- |
| 1. A serious message filed as small | "what the model called small is only its opinion: the next daily line asks the founder to read each one, once" and "a line that may not have arrived doesn't use up its list" (`support.test.ts`) |
| 2. Sent twice, lost, or paid twice | "is never sent twice when nobody knows whether it arrived", "is not sent again when the object stopped while sending it", "is sent at most once when the send unknown" and "died", "the message that names several is never sent twice", "an alert that may have arrived is not sent again" (`desk.test.ts`); "a message that may have arrived is not sent again that day" (`ours.test.ts`); "a stop after the model answered never pays for the same question twice", "when nobody knows whether a model read it, it is not asked again" (`support.test.ts`) |
| 3. The wrong rehearsal firm | "that names a rehearsal firm nobody named as ours opens nothing" and "while the database is down nobody sees it, and only the reminders go on for a day" (`coordinator.test.ts`) |
| 4. A pile, and old messages | "a serious message behind a pile that waits for a slow model is told first", "however long nobody looked, a message that was accepted is still found", "the first look ever goes back as far as messages are kept" (`support.test.ts`); "a pile of support messages never holds up the late months" (`look.test.ts`) |
| 6. The deadline that moved | "a first message that was refused never moves the deadline" (`desk.test.ts`) |

**Finding 5** (each worker is handed only its own fields) is a new shape of the code, so its tests can't run on the old one. They hold the exact list: "is handed when a message came and what it says, and nothing about who sent it" (`support.test.ts`) and the four columns from a real Postgres (`test/cross-tenant/our-company.node.ts`).

**Asked for by Codex, and passing on the new code:** several people opening the page while the object wakes, and a whole day's pile of 50 messages, both against the real coordinator (`coordinator-looks.test.ts`). They could not be compared with the old code.

## The third look, 26 December 2026

*Claude, in the cloud, on commit `62f0cc24`.* Point 6: past 50, a filed message could fall off the daily line unread. Three tests failed on the old rule and pass now: "the daily line asks the founder to read each one, every day until they say they have", "past 50 filed messages none falls out" (`support.test.ts`) and "the daily line stops naming what the founder has marked as read" (`look.test.ts`). The script's question was tried with a stand-in for the store: "no" marks nothing, "read" marks up to the last one shown, and without a keyboard it refuses. It has not run against a real store. **Not repaired, and said in the contract instead:** a serious message misread as small can still be seen up to a day late.

## The last round, 26 December 2026

*Claude, in the cloud, on commit `41214ca`. Made-up data, no model call, no message sent.*

| Finding | Tests that failed first |
| --- | --- |
| Codex: a mark covers messages that were never shown | "a mark covers only the messages that were shown" (`support.test.ts`), with the old rule put back. "One that was never read before the store deleted it is counted" is new behavior |
| Staging's log: a wake-up that is cut off leaves no next one | "a wake-up that is cut off while it reads whose firm it is" and "while it reads a message" (`coordinator-looks.test.ts`), on the old coordinator |
| Neither page nor log said how the daily line ended | "the log says how the daily line ended, once, and never what it said" (`look.test.ts`), with the log line taken out |

The script was tried again with a stand-in for the store and a real keyboard line: "no" marked nothing; "read" marked the two shown, one of them 70 days old, though a newer one had been marked before; a third run had nothing left to show. It has not marked anything in a real store.

## Assumed by Claude

- None
