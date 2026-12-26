# The `catch {` lines, read one by one

Written by Claude, 25 December 2026, on step 44's code (`a090679`). Step 28 counted 46 `catch {` lines in `src/` and read only the queue's (A3 in `debt-audit.md`). The count is now 69. All 69 were read. A line "hides an error" when something went wrong in our own service and nothing says what kind of error it was.

The fix is the one step 28 used for the queue: keep the error's name and code (`errorKind`), never its message, because a message can quote a customer's row.

## Fixed, each with a test (14 lines in 9 files)

| Where | What it did | What it does now | Test |
| --- | --- | --- | --- |
| `src/month/schedule.ts`, one firm's months | Counted the firm as failed | The failure names the kinds of error | `test/month/schedule.test.ts` |
| `src/month/check.ts`, one month's check | Counted the month | The same | `test/month/check.test.ts` |
| `src/month/check.ts`, queueing the checks | Counted the lost firms | The same | `test/month/check.test.ts` |
| `src/month/outbox.ts`, one firm's outbox | Counted the firm | The same | `test/month/outbox.test.ts` |
| `src/month/outbox.ts`, queueing an announcement | Logged "could not be queued" | The line names the kind of error | `test/month/outbox-cause.test.ts` |
| `src/controls/run.ts`, one firm's access list | Counted the firm | The log line lists the kinds of error | `test/api/controls.test.ts` |
| `src/learning/week.ts`, three lines (dream, waiting list, gate) | Said "dream failed" or "gate failed" | The log line carries the kind of error | `test/learning/learning.node.ts` |
| `src/channels/handle.ts`, a message that failed | Told the sender, logged nothing | Logs `channel_message_failed` with the kind | `test/channels/channels.test.ts` |
| `src/channels/handle.ts`, an answer that could not be sent | Told the sender, logged nothing | Logs `channel_answer_lost` with the kind | `test/channels/channels.test.ts` |
| `src/tools/search.ts`, a search that failed | Told the person, logged nothing | Logs `search_failed` with the kind | `test/search-tool.test.ts` |
| `src/search/check-model.ts`, a cost not counted | Logged `usage_not_counted` | The line carries the kind of error | `test/search-check-model.test.ts` |
| `src/search/embed-spend.ts`, a cost not counted | The same | The same | `test/search-embed-spend.test.ts` |

Each test was run against the old code first and failed there (11 tests in 9 files), then passed with the fix.

## Hide the kind of error, not fixed here (14 lines)

Each already tells the person or writes a log line, so nothing is silent. What is missing is the kind of error. They sit inside a Durable Object, a Workflow or a request handler with no test that reaches the line, and a fix without a test was not wanted.

| Where | What happens today |
| --- | --- |
| `src/month/coordinator.ts`, four lines (restart refused, outcome not kept, two "Workflow could not be told") | A warning line, or the answer "not_restarted", without the kind |
| `src/month/for-person.ts` | Warning `month_not_told`, without the kind |
| `src/worker/close-worker.ts`, `src/learning/model.ts`, `src/mcp/server.ts` | `usage_not_counted` or `usage_not_kept`, without the kind |
| `src/month/events.ts` (line 91), `src/api/company.ts` (line 130), `src/approval/page.ts` (line 173), `src/dsor/door.ts` (line 748), `src/search/upload.ts` | The caller is told to try again (503 or a refusal), and no line is logged |
| `src/health/health.ts` | Health says the records are "down", without the kind |

Two more are worth a look later: `src/db/records-connection.ts` turns any connection error into "store unavailable", and `src/month/links.ts` treats any error from adding a column as "already there".

## Deliberate, left as they are (41 lines)

- **Reading something a stranger sent** (25 lines): JSON that isn't JSON, a bad address, a bad cursor, a signature or passkey that doesn't verify, text that isn't UTF-8, a name that can't be an ID. The catch turns it into a refusal, which is the right answer. Files: `api/public.ts`, `api/v1.ts` (2), `api/company.ts` (line 49), `app.ts`, `approval/link.ts`, `approval/page.ts` (line 137), `auth/passkey-guard.ts`, `auth/step-up.ts`, `billing/webhook.ts`, `channels/routes.ts`, `draft/open.ts`, `dsor/connections.ts`, `dsor/adapters/channels/messaging.ts`, `import/package.ts`, `mcp/events.ts` (2), `mcp/server.ts` (line 340), `mcp/webhooks.ts` (lines 55 and 71), `month/events.ts` (lines 26 and 51), `month/ids.ts`, `platform/evidence-key.ts`, `trace/otlp.ts`.
- **Reading a model's answer** (3): `search/check.ts`, `learning/words.ts`, `typed-tools/contract.ts`. A bad answer is "no answer".
- **A post to someone else's address that failed** (4): `platform/webhook.ts`, `mcp/webhooks.ts` (lines 112 and 125), `api/company.ts` (line 69). The result is "not delivered", which is recorded and tried again.
- **Dropped on purpose** (1): `privacy/clean.ts`. The error could hold the words that were being checked.
- **Expected and harmless** (8): `db/records-connection.ts` (see above), `auth/sign-in-limit.ts` (another try made the row first), `privacy/filter-container.ts` (not listening yet), `usage/founder-marks.ts` (no sign-in table to read), `brief/run.ts` (nowhere to claim the fault line, so nothing is sent), `month/monthly-close.ts` (the step's own history has the error), `skills/serve.ts` (one bad skill is left out and named in the log), `month/links.ts` (see above).

## Assumed by Claude

- "The other 45" meant the bare `catch {` lines in `src/`, as `debt-audit.md` counted them. Catches that name the error (`catch (e)`) and `.catch(...)` calls were not part of that count and were not read here.
- An error's name and code are safe to log, as step 28 decided for the queue.
- This is Claude's reading. The step 28 line "I will read the other 45 catch lines" is the founder's own, and its row in the tracker is not changed.
