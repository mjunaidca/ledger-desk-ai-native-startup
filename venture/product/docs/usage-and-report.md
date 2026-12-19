# Usage rows and the weekly report (step 25, items 3 and 4)

What Ledger Desk now records about its own work, and how to read it once a week. Written by Claude for the founder; every choice marked **Founder's decision** is a default you may change.

## What a job is

A job is one unit of work started by one trigger. It has one correlation ID, made at the trigger, that goes on every usage row and every log line of that job.

| Job | Trigger | Its correlation ID |
| --- | --- | --- |
| `month_close` | One client's month: one Workflow instance | `month-` and 32 hex characters, worked out from the month's Workflow ID (`monthJobId` in `src/usage/usage.ts`). The Workflow, the firm's coordinator and the month's worker all work it out the same way, and it names neither the firm nor the client, so it can go on a log line. |
| `chat_turn` | One request to the worker in a chat (the web chat, WhatsApp, Telegram) | A new random ID the first time the worker sees the request. Asking the same request again is the same job. |
| `mcp_call` | One tool call from an AI app (Claude, ChatGPT) | The random ID the connector has put on its log line since step 21. Resource reads, task polls and event calls are not jobs. |

## The tables (Neon, `src/usage/schema.sql`)

Five tables, all **only ever added to** (a trigger refuses UPDATE, DELETE and TRUNCATE by anyone, the owner included), under **forced row-level security**, with the firm set per transaction as every other records table does. The Worker's role (`ledger_app`) may SELECT and INSERT only.

| Table | One row per | Columns |
| --- | --- | --- |
| `usage_jobs` | job | firm, correlation ID, kind, client (null when the job names none), month, what (the tool's name for an MCP call), started at |
| `usage` | model call | firm, call ID, correlation ID, job kind, client, model, provider, tokens in, tokens out, cache read and cache write tokens, cost (`numeric(18,6)`, never a float) and currency code, the budget month it was counted in, whether the budget counted it, called at |
| `usage_job_entries` | entry a job proposed | firm, correlation ID, proposal ID, client, month |
| `usage_outcomes` | job outcome | firm, correlation ID, client, accepted or corrected, entries, corrected entries, review minutes, decided at, the rule's name, a key |
| `usage_months_signed` | client month signed (added for activation, 19 December 2026) | firm, client, month, the month's job, signed at, open items, signed by a self-confirmed reviewer, made-up sample client |

**The client wall.** A transaction that names a client sees only that client's rows. A transaction that names only the firm sees all of the firm's rows, including jobs with no client (as the door's own records do).

**An outcome that arrives later is a second table, not an update.** A month's outcome is known only at its end; the job and its calls were written long before. So outcomes are their own append-only rows, and if a later end of the same month decides the job again, a newer row is added and the newest counts. Nothing is ever changed in place.

**The report's role.** `usage_reporter` (no login) reads the five usage tables across firms and nothing else: not the case file, the door's proposals or decisions, or the books. Only the database's owner may step into it; the Worker's login may not.

## Where the rows are written: the firm's coordinator, once

Every model call writes exactly one usage row, at the same point the budget counts it, so the two never disagree.

- The worker reads each model call from Pi's transcript (`modelCalls()` in `src/worker/close-worker.ts`) and sends the calls the coordinator does not have yet, after each request, to `recordUsage` on the firm's coordinator.
- `recordUsage` (`src/month/coordinator.ts`) does, in one step with nothing awaited in between: it drops calls it already has, adds the rest's cost to the month's spending through the same count `charge()` uses (refused once the budget would be passed), and keeps a row for each call saying which budget month counted it and whether it was counted. A call whose charge is refused is still kept: the money was spent.
- The coordinator then sends the rows to Postgres. Its own storage holds them until Postgres has them (an outbox); what could not be sent goes with the next rows, or with the daily check.
- So, per budget month, the counted rows add up to the spending to the millionth. A test proves it (`test/usage/usage-rows.test.ts`).
- What did not change: the budget, its amount, `charge()`, `mayStart()` and the stop switch. A request is still asked "may we start?" first and counted after. One new refusal: if an earlier request's cost could not be counted (the coordinator could not be reached), the next request is refused until it is.

**Cost per call.** Worked out in whole numbers, from `src/prices.ts`: billionths of a dollar per token, rounded up to the millionth for each call. Before step 25 a conversation's running total was rounded once; now each call is, which can add at most a millionth of a dollar per call. A conversation on recorded answers (tests) costs nothing, as before. A conversation on a live model is charged at that model's list price, as before.

## Accepted or corrected (Founder's decision: this is a default)

The baseline of the verified autonomy rate: of the jobs whose outcome was decided, the share accepted without correction (`src/usage/outcome.ts`, rule name `default-2026-12-19`).

- **Accepted**: every entry the AI proposed in the job was approved as proposed.
- **Corrected**: any of them was rejected, expired, cancelled, or proposed again in its place.
- A job with an entry nobody has decided yet has **no outcome yet**. A job that proposed no entry (a question answered, a read) has **none at all** and is left out of the rate.
- After a person approved, what the books or the system did (the post failed, its outcome is unknown, the door held it back as the same cost, it was handed over as a file) is **not** a correction of the AI's work: still accepted.
- Which entries are a job's: those it linked when it proposed them (a chat turn or an MCP call that drafted an entry), and for the month's own job, every entry of its month that no other job linked.
- Worked out at the month's end (when it is handed over or ends early), from the month's entries and the case file.

Things you may want to change:

1. An approval that **expired before it was posted** counts as corrected. You may prefer accepted (a person said yes); telling the two apart needs the entry's history, which the month's view does not carry yet.
2. A person **moving a posted line** (`reclassify_line`) is not linked to the job that proposed the original entry, so it is not counted as a correction yet.
3. "Re-proposed by a person": no path does that today. An entry that names the entry it replaces (`supersedes`) is counted as a correction of the one it replaces, ready for when one does.

## Review minutes

From the first approval request on record that held one of the job's entries to the last decision on record about them, both from the case file (`approval-requested` and the decision episodes). It is elapsed time, not the reviewer's effort. The decision's time is when the month read it, which follows the reviewer's press by the time the wake-up takes (seconds, normally).

## What is null, and why

| Value | When null | Why |
| --- | --- | --- |
| A job's client | An MCP call that names no client (`my_clients`), or names a client the person is not assigned to | The job names a client only once the person's assignment is read from the records, never from input alone |
| A job's month | As above, or the month given is not `YYYY-MM` | Same |
| Review minutes | No approval request or no decision on record for the job's entries | We do not invent a time we did not record |
| An outcome | Any entry still waiting; or the job proposed nothing | See above |
| A signed month | Until the month is handed over with at least one balance signed | That is the point the month itself says "signed with N open items" |

## Not measured yet (gaps, said plainly)

- **Voice notes.** WhatsApp and Telegram voice notes are transcribed by Workers AI (Whisper). That is a model call with no usage row yet.
- **AI Gateway.** There is no AI Gateway in the code today; the model is called through Pi's Anthropic provider directly. When one is added, its log should carry the correlation ID as metadata.
- **Lines outside a job.** A few log lines are about a firm, not one job (the scheduled run, an outbox delivery, a queue message that is not a month event, rows waiting for the database); they carry the firm and no correlation ID. Every line of a month close, a chat turn or an MCP call carries its job's ID.
- **Which request a chat tool call belongs to** is the request being answered at that moment (Pi answers one request of a conversation at a time). Used only for the log line a chat's draft causes in the month.

## The weekly report

`src/usage/weekly-report.sql` (one read-only query) and `scripts/weekly-report.sh`. For a week, Monday 00:00 UTC to Monday 00:00 UTC:

- **Active firms**: firms that started a job or made a model call in the week.
- **Activation**: your definition (below): the firms newly activated in the week, and how many so far. The line reads `activation: first client month signed (founder, 19 December 2026; ...)`.
- **Retention by weekly cohort**: a firm's cohort is the week it was first active; for the last eight cohorts, how many of each were active each week up to the report's.
- **Jobs**: jobs started in the week, by kind.
- **Model calls and spend**: calls made in the week and what they cost (all of it, and what the budget counted); calls whose job row never arrived are counted separately.
- **Cost per job**: what the week's jobs cost (also calls made after the week, for a month that ran on), divided by the number of jobs, overall and by kind.
- **Accepted without correction**: of the jobs whose newest outcome was decided in the week, the share accepted, with review minutes (median and mean) and how many jobs of the week have no outcome yet.

### Activation: first client month signed (Founder's decision, 19 December 2026)

Chosen by the founder from four options Claude offered: **a firm is activated when its first client month is prepared, approved and signed by its reviewer.**

How the code knows a month was signed (settled from the code, not assumed):

- A month reaches its **hand-over** only after the approval stage and the reviewer's signature (`src/month/monthly-close.ts`): a rejected batch ends the month as rejected, an expired decision ends it as expired, and the signature step returns without waiting only when a balance is already signed. `src/month/end-state.ts` calls such a month "signed with N open items".
- The usage tables did not know this before: an outcome row says accepted or corrected, and a month with no AI entries has none. So one append-only table was added, `usage_months_signed`, under the same walls, written by the firm's coordinator at the hand-over from the case file (`monthSigned` in `src/usage/outcome.ts`): one row per client month, the first one stands. A worker or the connector cannot send one.
- **Signed with open items counts** (your step 24 decision: signing with open items is a real signature). The row keeps the number.
- **A self-confirmed reviewer's signature counts** (step 24). The row says so.
- The time is the reviewer's latest signature on the case file (the hand-over's time if none is on record).
- **The made-up sample clients** (`mock_sample`, `mock_sample_2`, `src/sample/template.ts`) are kept but **never count**: signing the sample shows the firm tried the product, not that it closed a client's month. This is Claude's reading of "client month"; say if you want samples counted.

In the database: `usage_activation_rule()` returns the rule's words, and `usage_activated_firms(from, to)` returns the firms whose first signed client month was signed in that window. The report shows the firms newly activated in the week and the firms activated so far (to the week's end).

To change the definition later: write it in `venture/docs/metrics.md`, replace the two functions in a new migration part, and the report follows. A test (`test/native/weekly-report.node.ts`) shows that replacing them changes the activation line and nothing else.

### How to run it

Not yet run on the dev branch (staging): that is yours to approve. When you do:

```text
zsh scripts/weekly-report.sh                     the last full week
zsh scripts/weekly-report.sh --week 2026-12-07   the week starting that Monday
zsh scripts/weekly-report.sh --json              the same, as JSON
```

It asks for the database owner's connection string without showing it (or reads it from `REPORT_URL`), runs read only as `usage_reporter`, and removes any connection string from what it prints. The usage tables must be there first: the migration part "usage rows and the weekly report (step 25)" in `src/db/dev-setup.ts` adds them (`zsh scripts/dev-add-parts.sh`), also yours to run.

### How it is tested

Fifty made-up jobs (`test/native/fixtures/usage-fifty-jobs.sql`) in a throwaway local Postgres, and every number checked against one worked out by hand in the test's comments (`test/native/weekly-report.node.ts`).

Activation has five made-up signed months in the same seed: a firm first signed the week before and again in the week (not new), one first signed in the week with open items and a self-confirmed reviewer (new), one that signed only the sample (never), one approved but never signed (never) and one first signed after the week. Each part of the rule was broken on purpose once (counting a month only started, only approved, signed in another firm, the sample, every signed month instead of the first; leaving out open items or a self-confirmed reviewer; the table outside the walls; writing it twice; writing it for a month not signed), and a test failed each time. The month itself is tested in the Workers runtime (`test/usage/usage-rows.test.ts`): approved and posted but not signed writes no row, signed writes one with the hand-over's open items, a rejected month writes none.

## On staging (19 December 2026)

- The usage part was rehearsed twice on staging inside a transaction that was rolled back (as Neon's owner, which is not a superuser: the report role's grant works there), then added at 06:42 UTC, after a backup proven by restoring it. Version `82d05506` was deployed at 06:43 UTC.
- The first report run failed: "query would be affected by row-level security policy". The owner's connection goes through Neon's pooler, and a backup script's count had switched row security off for its whole session, so the next session on that connection got it. The report now switches row security on for its own transaction (`src/usage/weekly-report.ts`), with a test that hands it a connection with row security off (seen failing first, and failing again when the fix is removed). The Worker logs in as its own role, so its connections were never affected.
- Run again after a free walkthrough of "Made-up Test Firm 6" (no model calls): 1 active firm, 7 tool-call jobs, 0 model calls, activation 0 (its month was signed before the deploy, and it is the sample client). Evidence: `step-25-measure-before-launch/evidence/staging/`.

## Assumed by Claude

- The dev branch's owner is the login that runs the migration and the report; the migration makes it, and only it, a member of `usage_reporter`.
- The firm's coordinator is the right single writer: it already holds the budget, so one step there keeps the spending and the rows together. The cost is one more call from the worker to the coordinator after each request.
- A firm is active in a week when it started a job or made a model call; a person deciding an approval is not activity on its own.
- Weeks are in UTC and start on Monday, as Postgres's `date_trunc('week')` does.
- Prices are list prices from `src/prices.ts` in US dollars; the currency column is there for when that changes.
- The rule's name (`default-2026-12-19`) changes whenever the rule changes, so outcomes made under two rules are never mixed.
- Activation: the step 25 migration part has not been run on the dev branch, so the signed-months table and the founder's rule were added to that same part. Once it has run anywhere real, a change is a new part.
- Activation: a month signed before step 25 is deployed has no row; a firm whose only signed months are from before then shows as activated only when it next signs one.
- Activation: the made-up firms used for testing on staging count like any firm; the report cannot tell a test firm from a real one.
