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

## Assumed by Claude

- None
