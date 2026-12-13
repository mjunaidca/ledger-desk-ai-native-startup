# Step 19 start review: workers delegate, workflows execute

Worked out together. Rewritten on 12 December 2026, after step 18's work was staged. It replaces the 10 December version, which was written for the old slice (one shop's own books). Local only: by the founder's instruction nothing in step 19 is staged or committed. The step's main decision is the founder's, so this file shows no pick for it. Brought up to date on 13 December 2026, after step 18 was closed and tagged. The tag was moved to `bdb1fd8` later that day, when its notes were corrected.

## The problem in plain words

A client's month takes days and waits on people: someone answers a question, the reviewer approves the batch and each exception, the reviewer signs the workpapers. Three things hold pieces of it: the worker's conversation (a Durable Object), the month's process (a Cloudflare Workflow) and our records (Neon). They do not share one transaction. If something restarts at the wrong moment, a month can start twice, a web event can be counted twice, or Neon can say "waiting" while the Workflow has moved on.

**Your guess first:** which one job in the month must never be left to the model, and why?

## Where things stand (from step 18's files, 12 December 2026)

| Needed by step 19 | State today |
| --- | --- |
| The slice | Chosen: for a firm, one client and one month; prepare, prove twelve balances, nothing posts until the reviewer approves by exception |
| The worker with tools, one Durable Object per conversation | Built: eleven tools, every one through the door |
| The door with adapters | Built: fake, export reader, our own ledger; one contract suite |
| Signed, expiring approval links | Built, at the worker. The wait is an alarm in the conversation's object, not a Workflow |
| The door's own records in Neon under forced row-level security | Built in step 18: sixteen insert-only tables, used by the Worker in fifty live jobs, on the production branch by mistake (corrected on 13 December 2026). Nothing is deployed, and the tables are not applied to the dev branch for good |
| Which adapter the worker uses | Always the fake. The adapter name in the client's settings is ignored (step 18 leftover 18) |
| A web route for the approval link | None (step 18 leftover 19; step 20) |
| Our own ledger in Postgres | Built: six tables with guards, 32 tests passing on plain Postgres and on Neon |
| The month as a Workflow, a coordinator, an outbox, a schedule, a web event | Not built. `start_month` runs the whole month inside one request today |
| Tags | `step-18-done` is on `bdb1fd8` |

**What this means:** step 18's leftover half (records in Postgres) is done, so step 19 is now the step itself: the Workflow, the case file, the outbox, the coordinator. The case file and the door's records are close cousins, so the first design question is whether they are one set of tables or two.

## Leftovers from step 18 that land here

From the table "Leftovers, carried forward" in step 18's `NOTES.md`. **All four below were finished in step 18** (the three rule choices were kept by the founder on 13 December 2026). What still lands here: the adapter chosen from the client's settings (18), the second wall for the door's records as a database rule (15), and trimming about 55 database transactions a job (16).

1. The door's records (decisions, intents, proposals, approvals, documents) in Neon under forced row-level security, with no UPDATE or DELETE for the app.
2. The door's cross-client suite run on our own ledger as well as the fake.
3. The fifty live jobs run on the dev branch, with the database cost added. This spends money, so Claude asks first.
4. Admitted rules loaded from `venture/ksor/build.lock.json`, after three choices of the founder's (which version name the door checks, where batch-eligible rules are recorded, how a sub-rule relates to its document).

## Facts checked on 10 December 2026 (not reopened today)

1. **A Workflow instance ID may hold only letters, digits, `-` and `_`, up to 100 characters.** The README's `company:<companyId>:close:<yyyy-mm>` and the architecture's `close:<firmId>:<clientId>:<YYYY-MM>` both have colons, so Cloudflare would reject them. The case file's ID can keep its colons; the Workflow's cannot.
2. **The ID only protects while the instance is kept** (3 days on Workers Free, 7 by default on Paid). After that a second start makes a new instance. The lasting guard is a row in Postgres.
3. **`waitForEvent`** waits 24 hours by default, up to 365 days. On timeout the Workflow throws unless the wait is caught. An event sent before the wait is reached is kept. What happens when the same event type is sent twice is not documented.
4. **Steps can retry and code outside steps can run twice,** so each step must be safe to repeat. Step names are cache keys and must be fixed. A step's result must stay under 1 MiB.
5. **A Workflow's own schedule starts one instance, not one per client.** Something must start one month per client.
6. **Queues deliver at least once.**
7. **SSoR has no spec or code,** so we build a small version of its rules ourselves.
8. **The book writes the "started" event in the conversation object's storage; the README writes the outbox in Neon.** They protect different handoffs.

Before any code Claude reads the installed `agents` and Workflows documentation again, because these move.

## Facts checked on 13 December 2026 (Cloudflare's documentation, read through Context7)

The founder's plan is Workers Free.

1. **Workflows are available on Free and Paid.**
2. **Free limits for Workflows:** 3,000 steps a day across the account, at most 1,024 steps in one instance, 10 milliseconds of CPU time per invocation, 1 GB of storage, requests shared with the Workers' 100,000 a day.
3. **Retention:** a finished instance is kept at most 3 days on Free and 30 on Paid (fact 2 in the 10 December list said 7 on Paid; the documentation now says 30). The lasting guard is still the Postgres row.
4. **Not confirmed yet:** whether Queues can be used on Free and with what limits; what a step does when the instance restarts mid-call (the question behind failure test 17). Both are read before the stage that needs them.

**What this means for the build:** 10 milliseconds of CPU per invocation is small. Waiting on the database or the model does not count as CPU, but reading a large export and proving twelve balances does. This is measured in the first Workflow stage; if a step cannot fit, the choice is a smaller step or the Paid plan, and that choice is the founder's.

## Your main decision: where each job runs

The README's instruction: **you choose first, with a reason, in `venture/docs/decision-log.md`.** Then Claude argues against the choice it thinks is weakest.

We went through the jobs one at a time, weighed what each place gives and costs, and I chose. The last column is the gain and cost we weighed; I did not add a separate reason of my own.

Options for each job: **DO** (the worker's Durable Object, per conversation), **WF** (the month's Workflow), **Q** (a Queue and its consumer), **S** (a schedule), **CO** (the coordinator object), or **N** (plain code in the request).

| # | Job | Your choice | Your reason |
| --- | --- | --- | --- |
| 1 | Start each client's month on the scheduled day | **S, then Q** (13 December 2026): the schedule puts one message per client on a queue, and a consumer starts each month | Chosen by me from three options. What we weighed: a failure retries one client, not all; the cost is one more moving part, and repeats must be spotted |
| 2 | Take the lock for one client and month | **CO and a Postgres row** (13 December 2026): the coordinator decides who goes first, and a unique row for the client and month is the lasting record | Chosen by me from three options. What we weighed: it covers two starts at the same moment and a second start months later; the cost is two things to keep in agreement, which job 16 must check |
| 3 | Read the books or the export and pull the documents through the door, stored as read | **WF** (13 December 2026): a named step in the month's Workflow | Chosen by me from three options. What we weighed: a restart resumes after the last finished step and the step history shows what ran; the cost is that a step's result must stay under 1 MiB, so a large export is stored in the database and only its reference returned |
| 4 | Prove the twelve balances (code, no model) | **WF** (13 December 2026): a named step in the month's Workflow | Chosen with job 3, same reason |
| 5 | Prepare entries: an expense with a receipt, a reclassification on a person's answer | **DO, called by WF** (13 December 2026): the Workflow's prepare step asks a worker to draft the entries, then carries on with the result | Chosen by me from three options. What we weighed: the model's judgment stays in the worker and the order of the month stays in the Workflow; the cost is that each month needs its own worker conversation, since no person may have a chat open |
| 6 | Ask a person a question and wait for the answer | **WF** (13 December 2026): a `waitForEvent` step; following the signed link sends the event | Chosen by me from three options. What we weighed: the whole month, waits included, is one visible history, and the README asks for a review that waits inside the Workflow; the cost is that step 18's alarm-based wait is replaced for the month and each timeout must be caught and recorded as expired |
| 7 | Open the batch for approval and wait for the reviewer | **WF** (13 December 2026): a `waitForEvent` step; following the signed link sends the event | Chosen with job 6, same reason |
| 8 | Wait for the reviewer's decision on each exception | **WF** (13 December 2026): a `waitForEvent` step; following the signed link sends the event | Chosen with job 6, same reason |
| 9 | Post approved entries, after a fresh read of the books | **WF, retries off for the post** (13 December 2026): the Workflow calls the door once, with no model on the path | Chosen by me from three options. What we weighed: the post and its settling both appear in the month's history; the cost is that the no-retry setting must be right, because one wrong default would retry a post |
| 10 | Settle an unknown outcome by a reconciliation read | **WF** (13 December 2026): a separate later step does the reconciliation read and settles it | Chosen with job 9, same reason |
| 11 | Wait for the reviewer to sign the workpapers | **WF** (13 December 2026): a `waitForEvent` step; following the signed link sends the event | Chosen with job 6, same reason |
| 12 | Hand over the workpapers, the breaks and, for an export, the approved entries as a file | **WF** (13 December 2026): the month's last step builds the hand-over and stores it | Chosen by me from two options. What we weighed: it is in the month's history like everything else; the cost is that a large file must be stored and only its reference returned |
| 13 | Take an expense told in a chat message | **DO, which then tells WF** (13 December 2026): the chat's worker prepares the entry through the door, then sends the month's Workflow an event that a new proposal arrived | Chosen by me from two options. What we weighed: the month always knows about the proposal; the cost is one more event type to make repeat-safe |
| 14 | Receive a web event (a new export or new bank lines arrived) | **N, then Q** (13 December 2026): the request checks the signature, records the event's ID once, puts it on a queue and answers at once; a consumer does the work | Chosen by me from three options. What we weighed: the sender gets a fast answer and a slow month cannot make the sender retry; the cost is one more hop, and the consumer must also spot repeats |
| 15 | Tell Neon "the month started" and "the month finished" | **Outbox row in Neon, then Q** (13 December 2026): the transaction that changes the case file also writes a to-send row; a consumer delivers it and marks it done | Chosen by me from three options. What we weighed: a change and its announcement can never come apart; the cost is the consumer and a rule for rows that stay unsent |
| 16 | Check that Neon and the Workflows agree | **S** (13 December 2026): a scheduled check compares the two and records each mismatch for a person; it never repairs on its own | Chosen by me from two options. What we weighed: every client is checked, active or not |
| 17 | Hold the budget, the locks and the stop switch | | The README fixes this one: a coordinator object |

**The argument against my weakest choice (13 December 2026): job 9.** Claude argued the other side, as the README asks. Retries off stops a retry after an error, but may not stop a rerun after the Workflow itself restarts mid-call (not checked in the documentation yet); the real guard is the door's key; and a Workflow step is a second, untested path to the one job that changes books. The other choice argued: the worker posts, asked by the Workflow, as in job 5. **My decision: keep the Workflow step with retries off.** Condition: failure test 17 below is written first.

**Checked on 13 December 2026:** the first point of that argument was right. Cloudflare's Rules of Workflows page says a step can run again when the engine restarts in the middle of it, so retries off is not enough by itself. The door's fixed attempt name is what keeps a post from happening twice, and failure test 17 passes.

## Other choices (Claude's pick is shown, because these are not the main decision)

1. **One set of tables or two for the door's records and the case file.** (a) One: the case file's records are the door's decisions, intents and evidence, plus claims. (b) Two: `case_records` beside the door's tables, linked by ID. *Pick: b. The architecture says the case file references door evidence by ID and never authorizes a door action; one table would blur that.* **Decided by me on 13 December 2026: b, two sets.**
2. **Workflow ID.** (a) `close-<firmId>-<clientId>-2026-11` (b) a hash. *Pick: a, if two IDs fit in 100 characters; a UUID is 36.* **Kept by me on 13 December 2026: a, the readable ID.** Later that day I accepted a number on the end, the length of the firm's ID, so two firms can never share one.
3. **Where the approval wait lives now.** (a) Move it from the conversation's alarm into the Workflow's `waitForEvent`. (b) Keep both: the worker's for a chat, the Workflow's for a scheduled month. *Pick: a for the month; the README asks for a review that waits inside the Workflow. The signed link stays the only way to answer.* **Settled by my job choices 6, 7, 8 and 11 on 13 December 2026: a, the Workflow waits.**
4. **Where the outbox lives.** (a) Neon, in the same transaction as the change (README). (b) The conversation object's storage (book). (c) Both. *Pick: c, as before; you may find it too much for one step.* **Settled by my job 15 choice on 13 December 2026: a, Neon only.** Claude's pick of both was not taken.
5. **One coordinator for what.** The README says one per worker; our architecture says one per client. **Decided by me on 13 December 2026: one per firm.** It holds the firm's budget, its stop switch and a lock per client and month. This departs from the README's wording and from the step 17 architecture, which is updated when the coordinator is built. Claude's earlier pick was per client. The cost named: a firm with hundreds of clients queues at one object.
6. **What happens when the reviewer never answers.** (a) The month ends cleanly as "expired" in the case file, as the worker does today. (b) Wait longer. *Pick: a.* **Kept by me on 13 December 2026: a, the month ends as expired.**
7. **The simulated web event.** (a) A new export arrived for a client. (b) Bank lines arrived. *Pick: a, because an export is what this slice reads.* **Kept by me on 13 December 2026: a, a new export arrived.**
8. **The budget the stop switch enforces.** A number per firm per month. Step 18 measured about one cent a job on Sonnet. The number is yours. **Decided by me on 13 December 2026: 5 US dollars per firm per month as the first default,** changeable per firm later.
9. **The Cloudflare plan** (Free or Paid) and **which Neon branch** is "dev". Only you can see these. The connection string pasted on 12 December pointed at a different endpoint from the dev branch set up earlier. **Answered by me on 13 December 2026: Cloudflare Free.** So a finished Workflow's record is kept 3 days, and each Cloudflare part step 19 uses is checked against the Free plan's limits before it is built on. The Neon branch was settled the same day: the dev branch was checked in the Neon console, and the string pasted on 12 December turned out to be production's.

## Before any plan: three things that could go wrong

Your design habit: name three before we plan. Claude compares them with what the review finds.

Picked by me on 13 December 2026 from eight we listed.

| # | What could go wrong | How we would notice |
| --- | --- | --- |
| 1 | A month starts twice: the coordinator's lock and the Postgres row disagree after a restart, and two Workflows run for one client and month | Failure tests 1, 2 and 9; the scheduled agreement check (job 16) |
| 2 | A post happens twice: the Workflow restarts mid-post and the second run uses a different key | Failure tests 10 and 17 |
| 3 | A wait times out silently: the reviewer does not answer, the timeout is not caught, and the month dies with no expired record | Failure test 8 |

Compared with what happened in `NOTES.md`, "My three risks, compared".

## Failure tests to write first (plain words)

1. A restart between "Workflow started" and "start recorded" never starts a month twice.
2. A second start of the same client and month after the instance is gone finds the Neon record and starts nothing.
3. An error from `create()` that is not "already exists" is reported, not swallowed.
4. The same web event delivered twice, or three times, is accepted once.
5. A web event with a bad or missing signature is refused.
6. A web event for one firm or client cannot start or change another's month.
7. The stop switch stops new work and lets a running step finish.
8. A review that never comes ends the month with a clear state in the case file.
9. Two starts for the same client and month at the same moment: one runs, the other finds it.
10. A step after a save fails: the save is not repeated on retry.
11. A new worker with no chat history resumes the month from the case file alone.
12. Text in a document is stored as reported and never followed as an instruction.
13. A correction is a new record that supersedes the old one; the old one is unchanged.
14. Every decision is recorded before its action, with the rule IDs and rulebook version.
15. The app's role cannot UPDATE or DELETE a case record or a door record, on plain Postgres and on Neon.
16. The door's cross-client suite passes on our own ledger.
17. The Workflow is killed right after a post lands and before the step records its result: the rerun posts nothing, because the door sees the same key. *(Added on 13 December 2026: the condition for keeping job 9 as a Workflow step.)*

## Order of work, once the choices are made

1. The case file in Postgres beside the door's records, tests first; the adapter chosen from the client's settings.
2. The Workflow for one client and month, with the coordinator's lock.
3. The outbox, the consumer, the signed web event and the schedule.
4. The approval wait inside the Workflow.
5. One full run on the dev branch with its step history; then the fifty jobs there, if you approve the spend.

## Assumed by Claude

- The facts above still hold; they were not reopened today.
- "Dev branch" means the Neon branch set up in step 16, not the endpoint pasted on 12 December.
- Step 18's commit and tag happen before any product file changes for step 19, so the staged files stay as tested.
