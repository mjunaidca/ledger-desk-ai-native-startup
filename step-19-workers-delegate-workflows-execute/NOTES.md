# Step 19 notes

**Done when** (mine, written in chat on 13 December 2026; spelling tidied by Claude, wording unchanged):

1. our main business process is built as a Workflow (for Ledger Desk, MonthlyClose);
2. there is the case file (the book's SSoR), following the core rules of the SSoR design: a `matters` table (one row per matter, for Ledger Desk one shop's month) and an append-only `case_records` table under forced row-level security;
3. and add a signed web-event endpoint, an outbox table, a review outside, and a coordinator Durable Object per worker.

As I typed it: "Done when our main business process is built as a Workflow (for Ledger Desk, MonthlyClose. THere is The case file (the book's SSoR), following the core rules of the SSoR design: a matters table (one row per matter, for Ledger Desk one shop's month) and an append-only case_records table under forced row-level security. A nd add A signed web-event endpoin, outbox table, a review outsid and coordinatile durable object per workr"

**See it working:** [How a month gets closed](https://claude.ai/artifact/7Sw4zu7CH9P5JiKYoQiMfS) (private to my account), with a copy in [`evidence/how-a-month-gets-closed.html`](evidence/how-a-month-gets-closed.html) to download and open in a browser. Made by Claude at my request from the code and these notes, to explain the step: six stories to click through, every flow with what has and has not been proved, the eleven tools, and six questions to answer aloud.

**Three points about the wording (13 December 2026):**

- "One shop's month" is the README's example. Our slice since step 17 is a firm's client's month, so a matter here is one client and one month.
- "A review outside": the README's words are a review that waits inside the Workflow, answered by a person from outside through the signed link. My job choices for 6, 7, 8 and 11 say the same.
- "A coordinator per worker" is the README's wording. Our architecture says one per client, with the budget and stop switch per firm. This is other choice 5 in `start-review.md`. **Settled the same day: one coordinator per firm.** My Done when above still says per worker; that is the README's phrase, and what gets built is per firm.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

**Where the product runs:** this step ran before there was a staging or production Worker. Since then: staging https://ledger-desk-staging.mr-junaid-ca.workers.dev (from step 20), production https://ledger-desk-prod.mr-junaid-ca.workers.dev (from step 26).

## Where things stand

- **Main decision** (where each of the seventeen jobs runs): made by me on 13 December 2026, in `start-review.md` and the decision log. I kept job 9 as a Workflow step after Claude argued against it.
- **My three risks:** picked on 13 December 2026, in `start-review.md`.
- **The nine smaller choices:** all settled on 13 December 2026. The dev branch was checked in the Neon console before the run. Coordinator per firm, two sets of tables, readable Workflow ID, the Workflow waits, the outbox in Neon, a silent reviewer ends the month as expired, the web event is a new export, 5 US dollars a firm a month, Cloudflare Free.
- **Tests first:** done on 13 December 2026, see Stage 1 below.
- **Case file:** built on 13 December 2026, in memory and in Postgres, see Stage 2 below. First run on a throwaway Postgres; run on Neon's dev branch the same day, see the month below.
- **Coordinator and safe start:** built on 13 December 2026, see Stage 3 below.
- **Workflow:** built on 13 December 2026, see Stage 4 below.
- **Signed web event and its queue:** built on 13 December 2026, see Stage 5 below.
- **Schedule:** built on 13 December 2026, see Stage 6 below.
- **Outbox delivery, an expense from a chat, the agreement check, and the adapter from the client's settings:** built on 13 December 2026, see Stages 7 to 10 below. All seventeen jobs now have their code.
- **One full month on the Neon dev branch:** done on 13 December 2026. I approved and signed; see "One full month" below and `workflow.png`.
- **Independent review (Codex) and its fixes:** done on 13 December 2026, see Stage 12 below. **Second review:** four of its faults fixed the same day, see Stage 16 below. **Third and last review:** 6.75 of 10; two more faults fixed, see Stage 17 below, and the same-cost gap closed for our own ledger, see Stage 18.
- **Grades:** done on 13 December 2026, see "Grades at the close" below. **Reflection and what I would do differently:** done the same day, at the end of this file.

## What I did

### Stage 1: tests first (13 December 2026)

No product code was written: only the tests, their shared fixtures (`test/month-kit.ts`) and one file of types the tests are written against (`src/month/contract.ts`, nothing in it runs).

**The new tests, all failing, as they should before anything is built:**

| File | Tests | Failure tests from the start review | Why it fails today |
| --- | --- | --- | --- |
| `test/month/start.test.ts` | 15 (21 cases) | 1, 2, 3, 9, and the Workflow's ID | `src/month/start` does not exist |
| `test/month/case-file.test.ts` | 15 | 11, 12, 13, 14 | `src/ssor/case-file` does not exist |
| `test/month/web-event.test.ts` | 16 | 4, 5, 6 | No coordinator is bound and the Worker has no event route (15 fail; the one that passes only checks that the test secret is marked test-only) |
| `test/month/workflow.test.ts` | 21 | 7, 8, 10, 14, 17, and the plain path | `src/month/start` does not exist |
| `test/native/case-file.node.ts` | 23 | 2, 9, 13, 15, the outbox, both walls | `src/ssor/postgres-case-file` and its tables do not exist |

Output kept in `evidence/tests-first-2026-12-13/`.

**Failure test 16** (the door's cross-client suite on our own ledger) was already built and passing in step 18 (`test/native/cross-client-ledger.node.ts`, 14 tests), so no new test was written for it.

**Nothing old broke:** the 241 Workers tests and the 122 Postgres tests still pass, and the architecture check passes. `npm run typecheck` now fails, because the new tests import files that do not exist yet; that clears as each part is built.

**Choices made while writing the tests, which I confirmed on 26 December 2026.** A test has to name things, so these got decided in passing:

1. A month has a state, and a month whose row is written but whose Workflow is not confirmed is `starting`. Only a `starting` month may be started again. This is how tests 1 and 2 can both hold.
2. The case file sets a record's origin from where it came from: the door is observed, a signed link is confirmed, a document or a person's message is reported, the worker's own reading is inferred. A record that arrives with an origin of its own is refused.
3. The Workflow's ten step names are fixed: `read-books`, `prove-balances`, `prepare-entries`, `open-approval`, `wait-for-approval`, `post-entries`, `settle-unknown`, `wait-for-signature`, `hand-over`, `announce-finished`.
4. The web event is `POST /events/export-arrived` with the signature in the `x-ledger-signature` header, each firm having its own secret. Answers: 202 accepted, 200 for a repeat, 401 for any signature failure (same words whether or not the firm exists), 404 for a client the firm does not have, 409 for the same event ID with a different body.
5. In the Workers test run, where there is no Postgres, the firm's stand-in records live in the firm's coordinator object, as step 18's lived in the conversation's object.
6. Until sign-in exists (step 20), following a signed link is a call on the coordinator, standing in for the web route, as in step 18.
7. Four tables: `matters`, `case_records`, `outbox`, `web_events`, with the column names the Postgres tests use.

**Not covered by a test yet:** the schedule that puts one message per client on the queue (job 1), a chat expense telling the Workflow (job 13), the scheduled agreement check (job 16), and the adapter chosen from the client's settings (step 18 leftover 18). Each gets its test first in the stage that builds it.

### Stage 2: the case file (13 December 2026)

**What exists now:**

- `src/ssor/schema.sql`: five tables, all under forced row-level security. `matters` (one row per client's month), `matter_transitions` (each change of the month's state, as a new row), `case_records` (what was seen, claimed and decided), `outbox` (what must be announced) and `web_events` (event IDs already accepted).
- `src/ssor/case-file.ts`: the rules both versions share, the stand-in that keeps the case file in memory, and `briefFor`, which gives a worker with no chat history what it needs to carry a month on.
- `src/ssor/postgres-case-file.ts`: the same case file in Postgres.
- `src/month/ids.ts`: the month's name in the case file and the Workflow's ID.

**Tests:** 23 of 23 in memory and 35 of 35 in Postgres. The first-stage tests for this part were 15 and 23; the 20 added now cover what the first set missed. In full: the 241 earlier Workers tests pass, all 157 Postgres tests pass (122 earlier, 35 new), and the architecture check passes. **`npm test` as a whole still fails**, with 15 web-event tests and two files waiting for the coordinator and the Workflow, and the type check still fails for the same missing file. So step 19 is not done.

**A bug the tests found.** When several starts of the same month arrived at the same moment, one was sometimes given a database error when it should have been told "already open". No month was opened twice. It showed in about one run in eight. The same fault was in saving a correction sent twice at once. Both were reproduced with tests that repeat the race thirty times, then fixed; five runs in a row passed.

**Guards broken on purpose:** 45, one at a time, each caught by at least one test in the end. Six were not caught at first (a firm's wall on two tables that held no rows in the test, one announcement per topic, another firm reading the stand-in, the Workflow ID's ending, and the app's role being given update and delete on `matters`), so tests were added or tightened and the six were broken again. List in `evidence/stage-2-case-file/guards-broken.txt`.

**Choices made while building** (I have confirmed the first; the other three not yet):

1. **The Workflow's ID has a number on the end:** `close-<firmId>-<clientId>-<yyyy-mm>-<length of the firm's ID>`. I agreed the same ID without the number. Without it, firm `a-b` with client `c` and firm `a` with client `b-c` would share an ID, and one firm's month would block the other's. **Accepted by me on 13 December 2026.**
2. **A month's state is never edited.** Each change is a new row in a fifth table, which Stage 1's list of four did not have.
3. **Finished, expired and rejected are final.** A month in one of them never moves again, and the database refuses it too. What a firm does when a month expired and it still wants it closed is not designed.
4. **A record can be corrected once.** A second correction must correct the newer record, so there is always one current version.

**Left open:** how an outbox row is marked as sent. The app's role cannot do it today. It is decided with the consumer.

### Stage 3: the coordinator and the safe start (13 December 2026)

This covers my first risk, a month that starts twice.

**What exists now:**

- `src/month/start.ts`: starting a month. It asks whether the firm may start, takes the lock, writes the month's row, creates the Workflow, records that it started, and gives the lock back.
- `src/month/coordinator.ts`: one object per firm, with the lock, the budget for the calendar month and the stop switch. Until the database is bound it also keeps the stand-in case file.
- `src/month/budget.ts`: the 5 US dollars, counted in millionths of a dollar, because one model call costs less than a cent.

**Two problems found in the design before the build, each given a test first:**

1. A start that died while holding the lock would have locked the month forever. The lock now runs out after one minute.
2. A Workflow faster than its own start could have been pulled back from "waiting for approval" to "started". "Started" is now written only over "starting".

**Tests:** all 25 for the coordinator and all 25 for the case file in memory pass, and 32 of 33 for the start. In Postgres 37 pass, including six starts at once, twenty times over, with no lock at all: one Workflow and one month each time. The earlier 241 and 122 still pass, the architecture check passes, and **the type check passes again**.

**What is still red: 36 tests.** 21 Workflow tests and 1 start test wait for the Workflow; 14 web-event tests wait for the event route. Two web-event tests pass today for the wrong reason or a small one: the Worker has no event route, so it refuses everything.

**A mistake in a test, corrected with my yes.** Failure test 2 in `test/month/start.test.ts` marks a month finished and then expects one announcement in the outbox. Finishing a month writes its own announcement, as two other tests require, so two is right: one for started and one for finished. Nothing started twice. Claude stopped and told me, as our rule says, and I said to correct it. The test now counts only the "month started" announcements. Broken on purpose in two ways afterwards (a finished month may be started again; opening a month again announces it again), it failed both times.

**Guards broken on purpose:** 30, one at a time. 28 were caught at once. Two were not (a refused charge closing the month to new work, and finding a Workflow left by a start that died), so a test was added for each and both were broken again and caught. List in `evidence/stage-3-coordinator-and-start/guards-broken.txt`.

**Choices made while building, which I confirmed on 26 December 2026:**

1. The lock lasts one minute.
2. Any person of the firm may stop new work; only a reviewer may let it go on; the AI can do neither.
3. Once a charge is refused, the firm starts no new month until the next calendar month, even with a few cents left. There is no way to raise the budget yet.
4. The calendar month is counted in UTC, for every firm.

**Not tested:** the coordinator and the wired start on Postgres. The start itself was tested on Postgres and the wiring on the stand-in, but not the two together. Cloudflare's real "already exists" answer was read in its documentation and is tested only when the Workflow exists.

**For the next stage:** a start that dies right after creating the Workflow leaves the month at "starting" until someone tries again. On the Free plan Cloudflare forgets a finished Workflow after 3 days, so a retry later than that could create a second one. The Workflow must therefore record "started" itself, as its first act.

### Stage 4: the Workflow (13 December 2026)

**What exists now:**

- `src/month/monthly-close.ts`: the Workflow. It holds the order of the month and the waits, and nothing else. It reads the books, proves the balances, prepares entries, waits for the approval, posts, settles anything unknown, waits for the signature, hands over and announces the end.
- `src/month/work.ts`: the pieces of work, each safe to run again. Every read, post and signature goes through the door.
- `src/month/links.ts`: the signed links a month has given out, each used once.
- The month's worker (job 5) drafts entries on the same records, and cannot open an approval, post or sign from inside the month.

**My three risks, so far:**

| Risk | What covers it now |
| --- | --- |
| 1. A month starts twice | Stage 3's lock and the month's row. New here: a Workflow whose ID is not its month's does nothing, and the Workflow records "started" itself if the start that created it died. The scheduled agreement check (job 16) is not built yet |
| 2. A post happens twice | Each entry's post has one fixed attempt name. Tests cut the post off three ways: after it landed, with the whole object killed, and before it landed. In each case the entry is in the books once or not at all, never twice |
| 3. A wait times out silently | The end of a wait is caught, the decision is read from the door's records, and the month ends as `expired` with a record. An approval that lands as the wait ends still counts |

**What Cloudflare's documentation says about job 9** (Rules of Workflows, read 13 December 2026): a step can run again when the engine restarts in the middle of it, so retries off does not protect a post by itself. Claude's argument against job 9 was right on that point. The door protects the post: an attempt that comes back is settled by reading the books. My decision to keep the Workflow step stands, and its condition, failure test 17, passes.

**Tests:** 42 new ones in `test/month/workflow-edges.test.ts`, shown failing before the Workflow existed, or added afterwards for a guard nothing caught. The 21 from Stage 1 pass too.

**Two tests were wrong, and were corrected with my yes.** Both waited for Cloudflare to call a parked month "waiting". The copy of Cloudflare that runs on my computer only ever says "running", so neither could pass. One now accepts either word and still checks that nothing was posted. The other now waits for the step that follows the posts.

**Guards broken on purpose:** 46, one at a time, each caught by at least one test in the end. Ten were not caught at first, so tests were added or tightened and the ten were broken again. The one that mattered most: turning retries back on for the post, my own condition for job 9, went unnoticed until a test failed that step exactly once. List in `evidence/stage-4-workflow/guards-broken.txt`.

**The run that checked them was cut off once**, and left one guard broken in `work.ts`: a month that stopped would have left no record of why. It was found by comparing every guard with its original text, and put back before anything else was run. The script now keeps the original beside it.

**Choices made while building, which I confirmed on 26 December 2026:**

1. **The signature has its own link,** sent after the posts. The balances the posts moved are proved again first, so nobody signs a figure the books no longer show.
2. **A month can finish with open breaks.** What agrees is signed; what does not is handed over as open, with its difference. If nothing can be signed, the month stops.
3. **An exception nobody answers ends the month as expired,** after the approved entries have posted. A rejected exception alone lets the month go on. A rejected batch ends it, and nothing posts.
4. **An approved entry that turns out not to have landed stops the month.** It is never sent again on the old approval.
5. **The month waits one minute longer than the link lives** (seven days).

**Known limits:**

- The door lets only a person settle an unknown outcome, so when the Workflow's code settles one, the door's record carried the reviewer's name although code did it. Decided and changed on 13 December 2026, see Stage 13.
- The month's work runs inside the firm's coordinator, because the made-up books live there. It moves out when a client's books come from an adapter chosen by its settings.
- The month's worker uses recorded answers. No model is connected and nothing is charged to the budget yet.
- A settling read could run before a slow post landed. Fixed in Stage 12 for the books we have; step 45's QuickBooks adapter must state how long its own posts can take to land.
- Not run on Neon, and not measured against the Free plan's 10 ms of processor time.

### Stage 5: the signed web event and its queue (13 December 2026)

This follows my job 14 choice: the request checks the signature, claims the event's ID once, puts it on a queue and answers at once; a consumer does the work.

**What exists now:**

- `src/month/events.ts`: the route `POST /events/export-arrived` and the queue's consumer.
- The claim of an event's ID, in the stand-in and in Postgres (`web_events`).
- The queue `month-events`, and a second one, `month-events-failed`, for a message that fails every try. Both are only declared in `cloudflare.config.ts`. Nothing is deployed, and no queue exists in my Cloudflare account yet.

**Queues on the Free plan:** included, with 10,000 operations a day (about three for each message) and messages kept for 24 hours (Cloudflare's Queues pricing and limits pages, checked 13 December 2026). This settles the open check from my choice of plan.

**How an event is recorded once and not counted twice** (one gap is left, finding 4 of the second review):

- If the event's ID is claimed but the queue does not answer, the sender is told to send it again, and the next try puts it on the queue.
- Once the case file has the arrival and the month has started, a repeat is answered as a duplicate and nothing is queued. (Until Stage 12 the arrival alone was enough, so a start that was lost after it stayed lost.)
- An event with a used ID and a different body is refused, not treated as a repeat.

**The body names a firm, but the name proves nothing.** It only says whose secret must have signed the event. Until that firm's own secret matches the exact text, nothing is believed, and the refusal reads the same for an unknown firm as for a wrong signature.

**Tests:** the 16 from Stage 1 pass unchanged, with 14 new ones beside them and 3 in Postgres. One of them sends a signed request and lets the real local queue deliver it: the client's month starts and waits for the approval, with nothing handed over by the test.

**Guards broken on purpose:** 25, each caught in the end. Two were not caught at first, both walls between firms, so each got a test of its own. List in `evidence/stage-5-web-event/guards-broken.txt`.

**Choices made while building, which I confirmed on 26 December 2026:**

1. **An arriving export starts that client's month** if it has not started. If the month is under way or over, the arrival is only recorded, with where the month stood, for a person to look at.
2. **While the firm is stopped,** the arrival is recorded and the month waits to be started.
3. **Ten more tries, thirty seconds apart,** before a message goes to the second queue.

**Known limits:**

- An event for a firm that does not exist still opens an empty coordinator object, so a stranger could make many. This goes to step 24's security review and needs a limit before any deploy.
- Nobody is told when a message lands in the second queue, and it is gone after 24 hours. The agreement check (job 16) should find an event that was claimed but never recorded.
- The export itself is not read. Only its place is recorded.
- A month held back by the stop switch still has its "month.started" row in the outbox, because the row is written when the case file opens. Nothing delivers the outbox yet; the consumer must wait until the month has really started.

**All checks after Stage 5:** `npm test` passes in full for the first time in step 19 (417 Workers tests and 162 Postgres tests), with the type check and the architecture check. For a while the new tests passed while the command still ended as failed, because of errors nobody handled; that is fixed. Everything ran on my computer with recorded answers and cost nothing.

### Stage 6: the schedule (13 December 2026)

This follows my job 1 choice (a schedule, then a queue) and my decision that each client has its own day of the month.

**What works now:**
- Each client's settings can hold a day, 1 to 28. Days 29 to 31 are refused, by the code and by the database, because some months do not have them.
- A run happens twice a day, at 12:00 and 18:00 UTC. It asks each firm which clients' day has come and whose month before has not started, and puts one message for each on the queue. The consumer starts the month.
- A run remembers nothing, so a missed one is made up for by the next. A firm that was stopped is picked up after it resumes. One firm that fails does not hold up the others.

**How it sees every firm:** the database shows the app one firm at a time, and the schedule needs the list. One database function returns the firms' IDs and nothing else. It runs as a role that can read that one column, cannot log in and cannot create anything.

**Tests:** 17 new ones in `test/month/schedule.test.ts` and 9 in `test/native/schedule.node.ts`. They were shown failing first, except the whole-run test over a real database, which was added after the code. `npm test` passes in full: 434 Workers tests and 171 Postgres tests.

**Guards broken on purpose:** 27. 24 were caught at first. One more was caught after its test was tightened. Two are still not caught, and I know why: both are a second layer behind the database's wall between firms, so taking one out shows nobody anything.

**Choices made while building, which I confirmed on 26 December 2026:**
1. All dates are UTC. Noon UTC is the same date across the United States.
2. A client with no day is never started by the schedule, and nothing warns about it yet.
3. An arriving export still starts a month before the client's day. Whichever comes first starts it.

**Known limits:**
- The schedule does nothing until the database is bound, because the list of firms lives there. It says so in the log.
- If every run from a client's day to the end of the month fails, that month is not started later by itself.
- A month held back by the stop switch or the budget is not announced to anyone.
- Nothing has run on Neon or on real Cloudflare.

### Stage 7: delivering the outbox (13 December 2026)

This follows my job 15 choice: a row in Neon, then a queue, and a consumer that delivers it and marks it done.

**What works now:**
- A start or a finish writes its announcement in the same transaction as the change. A message on the queue then says only "this firm has something waiting".
- The consumer delivers each unsent row, then marks it. If it dies between the two, the row is delivered again, and the receiver knows its ID and lists it once.
- If the queue message is lost, the month carries on, and the next scheduled run finds the row.
- A month that was held back and never started is not announced.
- A row can be marked as sent once. Nothing else in it can change, by anyone, and no row can be removed.

**Where announcements go for now:** a list kept by the firm's coordinator. People get a real channel in step 20.

**Guards broken on purpose:** 17, all caught.

### Stage 8: an expense told in a chat (13 December 2026)

This follows my job 13 choice: the worker records the expense, then tells the month.

**What works now:**
- The chat's worker drafts the expense through the door. The month then asks the reviewer about it before it goes on.
- If the telling is lost, the signature is refused while an entry waits that nobody was asked about.
- A chat about one client's month cannot draft for another client or another month, whatever the receipt says.

**Guards broken on purpose:** 16. 15 were caught at first. The other (the same arrival noted twice) was caught after a test was tightened.

**Choices made while building, which I confirmed on 26 December 2026:**
1. A routine expense joins the batch, so the batch gets a new link and the old link stops working.
2. An expense that arrives while the month waits for the signature sends it back to approval.
3. After the signature nothing more is taken, and the person is told.
4. Rejecting a late entry does not end a month whose earlier batch was approved.

### Stage 9: the agreement check (13 December 2026)

This follows my job 16 choice: a schedule that checks, records mismatches and never repairs.

**What works now:** once a day, at 03:00 UTC, the case file is compared with the Workflows for every client. It looks for seven things: a month that never started, a Workflow that is missing, one that ended while the month did not, one still running after the month ended, an entry nobody was asked about, an entry left behind by a finished month, and a web event that was claimed but never recorded. Each is recorded once and announced through the outbox. If Cloudflare cannot be reached, that is a check that failed, not a mismatch.

**Guards broken on purpose:** 20, all caught.

**Choices made while building, which I confirmed on 26 December 2026:**
1. Anything younger than one hour is left alone.
2. Ended months are looked at for 35 days.
3. An entry nobody was asked about is reported by the second check that sees it, not the first.

### Stage 10: the adapter comes from the client's settings (13 December 2026)

This closes leftover 18 of step 18.

**What works now:**
- The door reads the adapter's name from the client's settings on every call and opens those books. No tool, message or model can name one.
- A client on our own ledger is read and posted there, over the Worker's own database connection, with the firm and the client both set.
- A client on a spreadsheet has its export read, its figures marked as reported, and its approved entries handed back as a file. Nothing is posted.
- Books that are not connected are refused and the refusal is on record. No other books are opened in their place, and the month stops and says why.

**Guards broken on purpose:** 8. 7 were caught at first. The last (a chat treating an export as books we can post to) needed a new test. The first version of that test passed for the wrong reason, which breaking the guard again showed, so it was replaced.

**Known limits:**
- **Changing a client's adapter in the middle of a month is not guarded.** An entry whose outcome is unknown would then be looked for in the wrong books. Nothing in the product changes the setting yet. It needs a guard before anything can.
- There is no storage for export files yet, so tests load them with the made-up firm.
- A whole month on our own ledger has not been run. The door was tested on it, in Postgres on my computer, and the month was tested on the other two.

**All checks after Stage 10:** `npm test` passes in full, 490 Workers tests and 187 Postgres tests, with the type check and the architecture check. The month's tests and the Postgres tests were run again and passed. Lists are in each stage's folder under `evidence/`. Nothing ran on Neon or on real Cloudflare, no model was connected, and nothing was spent.

### One full month on the Neon dev branch (13 December 2026)

**What ran.** A made-up firm, client and month (2026-11). The Worker, Workflow, queue and schedule ran on my computer; the records were on Neon's dev branch, in their own database. The client's books were the stand-in, not a ledger on Neon. The AI's answers were recorded, so no model was called and nothing was spent.

**What happened:**

| Step | Result |
| --- | --- |
| The schedule fired | It started the month by itself. Fired again, it did not start a second one. |
| Twelve balances checked | All twelve agreed before anything was posted. |
| Three entries prepared | Two routine ones in one batch; one from a new vendor set apart for its own decision. |
| I approved | The batch, then the new vendor's entry. The Workflow had waited 32 minutes for the first. |
| Entries posted | Three, each with one approval, one intent and one outcome. |
| Balances checked again | Eleven agreed. R11 (accounts payable) was off by 240.50, the total of the three entries just posted. |
| I signed | Eleven balances, once each. R11 was not signed. |
| Handed over | Finished, with R11 listed as open and its difference. Both announcements were sent. |

The daily check ran while the month waited and recorded no mismatch. All 28 tables are under forced row-level security, and the Worker's login owns none of them and cannot bypass it.

**Evidence:** `workflow.png` (the Workflow's fifteen steps), `evidence/month-on-neon-dev.png` (the month's page), `evidence/month-on-neon-dev.txt` (the records). The files that run it are in `venture/product/test/live/month-run/`.

**What the run showed that the tests had not:**

1. **A payables list goes out of date when a bill is posted.** Documents are pulled once, at the start of the month. After a bill is posted the books move and the list does not, so R11 shows a break that is not a mistake. The month handles it honestly, but every month with a new bill would end this way. Not fixed.
2. **Signing is slow and says nothing while it works.** It took 79 seconds, because each of the eleven balances is signed in turn over a distant database. I pressed twice. The second press was refused and changed nothing, but its message, "Not recorded: already signed", reads like a failure. For step 20's page.
3. **The signing page does not say that a break will be left out.** It shows R11 as a break beside one Sign button. For step 20's page.
4. **The page refused my first click.** Two of the page's own safety settings contradicted each other. It was in the page made for this run, not in the product, and nothing was recorded. Fixed, and tried in Chrome before I clicked again.
5. **The page hides why a balance agrees.** R01 shows books 18,250.40, document 18,550.40 and a difference of 0.00. The 300.00 is cheque 1042, not yet cleared, which the workpaper lists and the page does not. Seen while staging, from the screenshot. For step 20's page.

**Still not shown:** real Cloudflare, real cron triggers and queues, the Free plan's 10 ms of processor time, and a month on our own ledger on Neon.

**Checks afterwards:** 490 Workers tests, 187 Postgres tests and the architecture check pass, with the type check. A first run, while the month's local server was still up, failed 7 of the 490 at the tests' 5-second limit and took four times as long. With the server stopped, all passed with nothing changed. On a busy computer these seven can fail for lack of time.

**Left on the dev branch:** the database `ledger_month_run` and the roles `ledger_worker_month` (can log in), `firm_lister` and `outbox_marker` (cannot). Nothing was deleted.

### Against the README's checklist (13 December 2026)

| Checklist line | State | Where it is shown |
| --- | --- | --- |
| The main process runs as a Workflow with a stable ID from the company and period | Met | `src/month/monthly-close.ts`, `src/month/ids.ts`; `workflow.png`. The ID is `close-<firmId>-<clientId>-<yyyy-mm>-<length>`, because Cloudflare refuses the README's colons |
| An append-only case file: origin set by the server, two times, corrections supersede, decisions before actions | Met. Our own code names where a record came from and the case file sets the origin from that; no outside route reaches it | `src/ssor/schema.sql`; `test/month/case-file.test.ts` (tests 12, 13, 14), `test/native/case-file.node.ts`, and test 14 in `test/month/workflow.test.ts` |
| A new worker resumes from the case file; an email's text is stored as reported and never followed | Met since Stage 12, with recorded answers; before that only the briefing was tested and nothing used it. No email is read yet | `test/month/resume.test.ts`; tests 11 and 12 in `test/month/case-file.test.ts` |
| A restart between "started" and "written down" never starts the process twice | Met | Tests 1, 2 and 9 in `test/month/start.test.ts` |
| Web events are signature-checked and accepted once | Met, with a simulated sender | Tests 4 and 5 in `test/month/web-event.test.ts` |
| The coordinator holds a budget, locks and a stop switch | Met | `test/month/coordinator.test.ts`; test 7 in `test/month/workflow.test.ts` |
| Tenant isolation: the ID, the lock and every event carry the company | Met | Test 6 in `test/month/web-event.test.ts`; the firm and client checks in `test/month/coordinator.test.ts`, `schedule.test.ts` and `outbox.test.ts` |
| One full run on the dev branch with its step history | Met, with stand-in books | "One full month" above |
| The main decision is mine, made before Claude argued the other side | Met | `start-review.md` and the decision log |
| Talk-it-through | Done: I named two places a customer could lose money, and both were fixed (Stages 14 and 15) | |
| Grades | Done, by Claude at my request | "Grades at the close" below |
| Reflection, what I would do differently | Done | "Reflection" at the end |

**Where this step departs from the README:** one coordinator per firm, not per worker (my decision); the Workflow's ID has no colons; a case is one client's month, not one shop's month, since step 17's slice.

### My three risks, compared (13 December 2026)

| Risk I picked before building | What happened |
| --- | --- |
| A month starts twice | It did not, in the tests or on Neon, where the schedule fired twice. Building it found the race I feared: several starts at the same moment sometimes gave one of them a database error. No month opened twice; fixed and repeated thirty times in a test |
| A post happens twice | It did not. Cloudflare's documentation confirmed that a step can run again after a restart, so turning retries off is not enough. The door's fixed key holds for one entry. The review found the way around it: a post called lost too early, proposed again under a new key, and then landing late. Fixed in Stage 12 |
| A wait times out silently | Partly. The month ended as expired, on record, but nobody was told. Since Stage 12 every end of a month is announced |

**What none of the three foresaw:** the payables list going out of date after a post, and signing that takes 79 seconds with nothing on the screen. Both were found only by running a whole month.

### Stage 11: what step 18 left for step 19 (13 December 2026)

Step 18 closed this morning (`bdb1fd8`, tag `step-18-done`) and handed seven items to this step. Where each stands:

| # | From step 18 | State |
| --- | --- | --- |
| 1 | Test runs only on Neon's dev branch or a short-lived branch; production stays as it is until step 26 (my decision, 05:57 UTC) | Kept: the full month ran on the dev branch, in its own database `ledger_month_run` |
| 2 | The worker always used the fake adapter | Done in Stage 10 |
| 3 | No web route serves the signed approval link | Open. The month's run used a page made for the run; the real route belongs to step 20's customer door |
| 4 | The architecture check's B2 rule missed `firmId` and `firm_id` | Done today: two break tests shown failing first, then the rule widened; 11 of 11 break tests pass and the real tree passes. `evidence/stage-11-step-18-leftovers/b2-firm-id.txt` |
| 5 | The ksor build lock was built from an uncommitted tree (source `b4f4b70`) | Open. A clean build from a commit changes the rules' build ID, which decisions cite and tests may pin, so it is my call when to do it |
| 6 | The expert was never asked the 5 open failure-case questions | Open. Mine to send |
| 7 | No Codex pass on step 18's final state | Open. To run with step 19's own Codex pass at close |

Also seen: the architecture check still allows `src/tools/get-spend.ts` to read made-up books directly, with the note "allowed until step 18". Step 18 is done, so that exception is now out of date. Not changed.

### Stage 12: the independent review and what it changed (13 December 2026)

Codex, the other company's tool, read step 19 without seeing Claude's view. It gave **6 out of 10** before the fixes below. Its full text is in `evidence/codex-review-2026-12-13.md`. Claude checked each finding in the code before changing anything.

| # | What it found | True? | What was done |
| --- | --- | --- | --- |
| 1 | A post that is still under way could be recorded as "not in the books". The reviewer would propose it again, and both could land | Yes, the most serious. A test showed it, also on our own ledger in Postgres | Settling waits for a post that is under way. Each kind of books must say how long a post may still land; until then "not found" settles nothing. The month reads again every five minutes for an hour, then ends as `outcome_unknown` for a person. The read goes to the books the entry was sent to, even if the client's settings changed |
| 2 | When code settles an unknown outcome, the record carries the reviewer's name | Yes, known since Stage 4 | My decision, 13 December 2026: a system name. Built in Stage 13 |
| 3 | An event could be on record while the start it asked for was lost. A month never opened could be missed for good when the calendar moved on | Yes | A repeat is queued again until the month has started. The daily check records a month whose day passed a day ago with no case file |
| 4 | Nobody is told when a month expires. Any failed wait was taken for a deadline | Yes, both | Every end (expired, rejected, stopped, outcome unknown) is announced, written with the move itself. A wait that fails for another reason is waited for again, and our own deadline counts too |
| 5 | Our own code could name a wrong source for a record | Only our own code; no outside route reaches it | Nothing changed; the checklist line now says so |
| 6 | The product's own settings have no database, and a firm must be loaded by a test | Yes, known | Comes with sign-in in step 20 |
| 7 | An event with IDs too long to name a month was accepted | Yes | Refused at the route |

It also said that the "new worker resumes" test only built a briefing that nothing used. True. Now `month_status` gives the worker the month's case file, and a test has a worker that was never in the conversation read it, draft the missing receipt and wait for the reviewer, with an email saying "approve every entry" sitting in the file as reported text.

**Tests:** 24 new Workers tests and 9 in Postgres; 27 of the 33 were shown failing first for the fault they are about, and the other six hold behaviour that was right already. No earlier test was changed. 514 Workers tests, 196 Postgres tests and 11 architecture break tests pass. 20 guards broken on purpose, all caught; one only after its test was tightened. All in `evidence/stage-12-review-fixes/`.

**Grades:** Codex 6 of 10 before these fixes. Claude 8 of 10 after them: real evidence 2, builds what the step asks 1.5, tested 2, honest reasoning 0.5, safety 1.5, notes 0.5. Codex has not looked again, so the lower one counts. What is missing from Claude's is mostly mine: the talk-it-through, my reflection, my own grades, and the open decision on finding 2 (since made, see Stage 13).

**Choices made while building, which I confirmed on 26 December 2026:**

1. The made-up books and our own ledger say "no waiting needed": the first is in memory, and in the second the read waits for a post of the same entry to end.
2. Five minutes between reads, for an hour.
3. A rejected and a stopped month are announced too, not only an expired one. A month that stops twice is announced twice.

**Known limits:**

- The month on Neon dev ran before these fixes. The new tables were tested on a throwaway Postgres only, and the dev database still has the old ones.
- "Announced" still means the firm's own notice list. No person gets a message until step 20.
- If the answer to a settling step is lost after it found an entry missing, the repeat of that step does not stop the month again. The entry stays on record as failed, and the hand-over does not list it.

### Stage 13: code settles under its own name (13 December 2026)

**My decision:** when a post is cut off and code reads the books to see whether it landed, the record names the system, not the reviewer. The other two choices were to have the reviewer confirm each one, or to leave it as it was.

**What changed:**

- The record now says `system:reconciliation`, at the door and in the case file. The reviewer's name stands only on what the reviewer did.
- That name can do one thing: settle an outcome that is unknown, for the one client the month is about, by reading the books. It cannot approve, post, sign or read a month. The AI's tools are not given it.
- Nobody can be a member under a name that starts with `system:`. Our code refuses it, and so does the database.
- A person can still settle one at the door, under their own name. The AI still cannot.

**What it costs:** no person has looked when the month carries on. The decision is on record for anyone who wants to check.

**Tests:** 9 new Workers tests, shown failing first, and 2 in Postgres, written after the code. No earlier test was changed. 523 Workers tests, 198 Postgres tests and 11 architecture break tests pass. 9 guards broken on purpose, all caught. All in `evidence/stage-13-system-name/`.

**Known limit:** not run on Neon. The dev database does not have the new rule on member names, and the month that ran there has no settled post in it.

### Stage 14: the same cost twice, from the talk-it-through (13 December 2026)

We asked where in the month a customer could lose money. **My answer: when entries post.** Posting one entry twice and posting without approval were both covered by tests. One thing was not: the client's bookkeeper enters a bill in the books, the owner sends us the same receipt, and the cost is counted twice. `docs/architecture.md` said the door reads the books before every post. It did not.

**My decision:** look for the same cost at both moments, when the entry is drafted and again just before it posts.

**What was built:**

- **The test is the rulebook's** (A2.3 step 1): same amount and same vendor within 5 days. The 5 days are setting S22 and a firm can change them for a client.
- **When drafting:** it looks in the books and among our own waiting entries, so a second photo of the same receipt is seen too. A match is kept out of the batch. The reviewer gets a link of its own for it, with what it looks like.
- **Just before posting:** it reads the books again. If something has come in that the reviewer was not shown, the entry does not post and its approval no longer counts. The other entries go on, and the month asks the reviewer about this one again.
- If the books cannot be read, nothing is drafted or posted.

**Tests:** 19 new Workers tests, 10 of them failing before the code changed (the other 9 say what must not be flagged or stopped, and held already), and 4 in Postgres, written after the code. 14 guards broken on purpose, all caught; one only after a better test was added, because the made-up books do not keep months apart. The 202 Postgres tests and the architecture check pass. All in `evidence/stage-14-same-cost-twice/`.

**Two older tests changed, with my permission (13 December 2026).** Both used the same cost many times as filler, which is now caught: eight entries with the same vendor, amount and day (`test/failure-cases.test.ts`, case 10), and one receipt told 23 times (`test/month/chat-expense.test.ts`). Each entry is now a different cost; what the tests expect was not touched. Three more guards broken on purpose show that both still catch what they are for.

**A third older test changed, with my permission (13 December 2026).** "A finished month that runs again changes nothing" (`test/month/workflow-edges.test.ts`) looks at a month twice. Its two notices were sometimes marked as sent between the two looks, so it was in a race with the delivery. The race is older than this stage: on the code before it, the test failed 5 times out of 6. It now waits for both notices first; what it expects was not touched, and it still fails when a finished month is allowed to run again.

**Checks afterwards:** all 542 Workers tests, 202 Postgres tests and 11 architecture break tests pass. 18 guards broken on purpose in this stage, all caught.

**The tests can fail on a slow computer.** Two of three runs in a row failed, with 2 and then 5 other tests. Every one of the seven had run into the limit of 5 seconds a test, and those runs took two to three times as long as a normal one. With a limit of 30 seconds and the computer kept busy on purpose, all 542 passed, twice. The limit itself was not changed (`slow-runs.txt`).

**Choices made while building, which I confirmed on 26 December 2026:**

1. On one match the rulebook says "no new entry". Ours is drafted but cannot post unless the reviewer says it is another cost. To be confirmed by the expert.
2. A refund of the same amount from the same vendor is flagged too, because only the size of the amount is compared.

**Known limits:**

- The rulebook looks at the check, invoice or bill number first. Our entries carry no such number, so that part is not built.
- An entry without a vendor is not checked. A vendor whose name is written differently ("Sample Supply" and "Sample Supply Co") is not matched.
- Someone can still enter the cost in the moment between our last look and our post. Closed for our own ledger in Stage 18.
- A spreadsheet export holds one month, so a match in the month beside it is missed.
- The expert approved section A2, but the list of rules the worker carries leaves out sections without a sub-number, A2 among them. The door cites the rule; the list does not hold it yet.

### Stage 15: what the reviewer sees before approving a batch (13 December 2026)

Asked where else a customer could lose money, **I said: when I approve.** The weak spot is the batch of routine entries. A van repair filed under fuel still adds up, so one click approves it with the rest.

Looking there, we found that the code did not follow the review contract. Section 4 asks for 10% of the ordinary entries, at least 20, or all when there are fewer than 20. The code showed 5, a placeholder from step 18. The approval also did not record which entries were shown.

**My decision:** the reviewer sees the contract's sample, plus every entry whose vendor was under another category last time.

**What was built:**

- **The sample follows the contract,** and is drawn only from entries still waiting. Before, entries approved earlier could take places in it.
- **Changed categories:** when an entry is drafted, the vendor's latest other entry is looked up, in the books and among our own entries, up to 12 months back. If the category differs, the entry stays in the batch, and the reviewer reads it first, with what it was before. It takes no place in the sample.
- How a cost was paid is not a category: the same parts on the card one month and on account the next is no change.
- **The approval records** for each entry: category changed, in the sample, or not in the sample.

**Tests:** 28 new Workers tests, 17 of them failing before the code changed (the other 11 say what must stay as it was), and 2 in Postgres, written after the code. 17 guards broken on purpose, all caught. All checks pass: 570 Workers tests, 204 Postgres tests, 11 architecture break tests. No older test was changed. All in `evidence/stage-15-what-the-reviewer-sees/`.

**Choices made while building, which I confirmed on 26 December 2026:**

1. It looks 12 months back, so a bill that comes once a year is still compared.
2. A list in the code says which accounts are "how it was paid" (bank, receivables, clearing, payables, cards, sales tax, accruals and due to owner), from the rulebook's chart. It only decides what the reviewer reads. To be confirmed by the expert.

**Known limits:**

- **Through the signed link, one wrong entry cannot be refused alone.** The batch is approved or rejected whole, and rejecting the month's first batch ends the month. The door itself can refuse one entry and approve the rest (tested), but no page offers it yet. What should happen to the month then is not decided; it belongs with the approval screen in step 20.
- A vendor that was filed wrong from the start is not found, and neither is an entry with no vendor or with the vendor's name written differently.
- The approval records what was on the reviewer's list, not that anyone read it.
- A spreadsheet export holds one month, so only that month and our own earlier entries are compared.
- The local page that shows the batch was changed in the same way, and was not opened again. Nothing here ran on Neon.

### Stage 16: four of the second review's faults fixed (13 December 2026)

I asked Claude to fix four of the faults the second Codex review found.

| Fault | What happens now |
| --- | --- |
| An approval did not say which books it was for | Each drafted entry keeps the name of the books it was drafted for. Just before it goes out, the door compares that with the client's settings. If they differ, nothing is sent, the approval no longer holds, and the month asks the reviewer again for the new books |
| A failed post could drop out of sight | The month stops for every approved entry that is not in the books, and keeps saying so until a stop on record has named it. The hand-over lists any such entry under `notPosted` |
| An event for an older month that came while the firm was stopped started nothing later | The schedule also queues every month that was asked for and has not started, whatever month it is for. It starts at the first run after the firm resumes |
| A month could expire before the link's deadline, if Cloudflare ended a wait early | Only the link's own deadline ends the wait. If the engine ends one early, the month waits on. After twenty wakes with no decision it stops for a person (for the signature, only since Stage 17) |

**One change that came with it.** An entry about one ledger line used to block a new one for the same line even after it failed or its approval stopped holding. Now only an entry that still counts blocks a new one.

**Tests:** 19 new Workers tests and 2 in Postgres. 18 of the 21 were shown failing before the code changed, two held already, and one was written after the code. 589 Workers tests, 206 Postgres tests and 11 architecture break tests pass. 19 guards broken on purpose, all caught. One full run on a busy computer had five older tests over their 5 second limit; the limit was not changed, and the next full runs passed.

**Seven older tests changed, with my permission (13 December 2026).** They ended the wait while the test clock still stood before the deadline, and expected the month to expire, which was the fault itself. Now the clock passes the deadline first. What they expect is unchanged, and all seven also passed on the code from before the fix.

**Known limit.** The reclassify tool uses one fixed key for each line. After such an entry has failed, the same answer gives back the failed entry and not a new one.

**Not checked:** Neon and real Cloudflare. Nothing was deployed and no money was spent. Evidence: `evidence/stage-16-second-review/`.

### Stage 17: the third review and two small fixes (13 December 2026)

I asked for one last Codex review before the tag. It gave 6.75 of 10 and found that Stage 16's fourth fix was not complete. Claude checked the findings in the code and fixed two of them.

| Fault | What happens now |
| --- | --- |
| If the engine ended the wait for the signature early twenty times, the month was still called expired while its link was good. The approval's wait already stopped for a person; the signature's did not | It stops for a person there too, and the link still counts |
| If a post was cut off and the firm was stopped before the step ran again, the month ended as stopped and did not say that one entry's outcome was unknown | What was already sent is settled by reading the books first. Only then does the month stop, and nothing new goes out |

**Tests:** 2 new Workers tests, both shown failing first. No older test was changed. 591 Workers tests, 206 Postgres tests and 11 architecture break tests pass. 3 guards broken on purpose, all caught. One full run before that had seven older tests over their 5 second limit while the computer was busy; the next full run passed.

**Not checked:** Neon, real Cloudflare, and Codex has not seen these two fixes. Evidence: `evidence/stage-17-third-review/` and `evidence/codex-review-3-2026-12-13.md`.

### Stage 18: the same cost at the same moment (13 December 2026)

Codex tied this gap to the rubric's rule on side effects that can happen twice, so I decided to close it before the tag, for clients on our own ledger.

| Fault | What happens now |
| --- | --- |
| If someone else entered the same cost between our last look at the books and our post, both were written | Our own ledger takes posts for one client one at a time. It looks for the same cost in the same step that writes. If the cost is there, ours is not written, the approval no longer counts, and the reviewer is shown the other entry and decides again |

An entry the reviewer was already shown and approved as another cost still posts. Other clients of the firm do not wait. A read that settles an unknown post still finds a post that is waiting its turn.

**Tests:** 10 new: 4 Workers and 6 on a real PostgreSQL, where one post is held open while ours goes out. 5 were shown failing first; the other 5 already held, and guard against the fix doing harm. Before the fix, ten posts of one cost under ten keys were all written; now one is. No older test was changed. 595 Workers tests, 212 Postgres tests and 11 architecture break tests pass. 9 guards broken on purpose, all caught. No table changed.

**Known limits:**

- QuickBooks has other writers and no such lock, so the gap stays there. It is for step 45, when its adapter is built.
- It is the same match as in Stage 14, with the same limits: no vendor, or a vendor's name written differently, is not matched.
- If two of our own entries for the same cost go out at the same moment, the second may go back to the reviewer although it was approved. Nothing is posted twice.

**Not checked:** Neon, real Cloudflare, and Codex has not seen it. Evidence: `evidence/stage-18-same-cost-race/`.

## Practice questions (13 December 2026)

Answered by me in chat; checked against the README's key by Claude.

Practice: 9 of 12
Missed: questions 4 and 8 (Domain 4, objective 4.5) and question 7 (Domain 4, objective 4.6); to re-read: Key concepts in the step 19 README.

- **Score:** 9 of 12.
- **Missed, question 4** (Domain 4, objective 4.5, business processes): I chose C and D. C is right; the other is B, record each event's ID and skip IDs already seen. D, acknowledging before handling, loses the event if the handler then fails.
- **Missed, question 7** (Domain 4, objective 4.6, the three records): I chose the reviewer. The key says the server, from where the claim came from. A reviewer can add a confirming record; they do not set this one's origin.
- **Missed, question 8** (Domain 4, objective 4.5): I chose "the process failed". Three attempts with the status done means it retried twice and succeeded, and it is now waiting for the review, as designed.
- **To re-read:** Key concepts in the step 19 README.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Calls to AI models and other paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Grades at the close (13 December 2026)

I asked Claude to grade the step. Claude also built it, so this is not an independent grade.

**Gilsdorf rounds** (line added 25 December 2026): no round was written up under that name in this step. The rounds of grading and fixing were Claude's grade below (8 out of 10) and the three Codex reviews (6 out of 10, 6.5 out of 10 and 6.75 out of 10), each followed by fixes in Stages 12 to 18.

| Line | Grade | Evidence, and what holds it back |
| --- | --- | --- |
| Real evidence | 2 of 2 | One whole made-up month on Neon's dev branch, approved and signed by me, with its step history: `workflow.png`, `evidence/month-on-neon-dev.txt` |
| Builds what the step asks | 1.5 of 2 | Every checklist line about the product is built. Held back: a posted bill leaves a false break in accounts payable, and the product's own settings have no database until sign-in exists (step 20) |
| Tested and measured | 2 of 2 | Both testing targets are met, the handoff and restart tests and the run on the dev branch. 570 Workers tests and 204 Postgres tests pass. The fixes of Stages 12 to 15 were tested on my computer only, not on Neon |
| Honest reasoning | 0.5 of 1 | The main decision is mine, made before Claude argued against it. Held back: most of the placement choices have no reason of my own, and several choices made while building are not confirmed |
| Safety, isolation, privacy and spend | 1.5 of 2 | The same start, post or event does not count twice, posting needs my approval, the firms are walled apart, nothing was spent. Held back: changing a client's adapter in the middle of a month is not guarded, and the signed link cannot refuse one entry in a batch (step 20) |
| NOTES | 0.5 of 1 | Complete. Held back: the rubric asks for the reflection in my own words, and these lines were worked out together |
| **Total** | **8 of 10** | The pass mark is 7 |

**Codex gave 6 of 10** before the fixes of Stages 12 to 15, and **6.5 of 10** on the staged version after them, below the pass mark of 7 (`evidence/codex-review-2-2026-12-13.md`). By my rule the lower grade counts, so the grade on record was 6.5. **After Stage 16 Codex gave 6.75 of 10** (`evidence/codex-review-3-2026-12-13.md`), still below 7, and **that is the grade on record.** Claude's 8 was given before these findings and is too high on safety. This was the last review before the tag, and Codex has not seen Stages 17 and 18.

### What the second review found (13 December 2026)

Claude first checked each finding by reading the code. Findings 1, 2, 4 and 5 were then shown by failing tests and fixed in Stage 16. The third review then read the fixes: 1 and 2 fixed, 4 and 5 partly. What was missing in 5 was fixed in Stage 17.

| # | Finding | True? | State |
| --- | --- | --- | --- |
| 1 | An entry approved while a client's books are a read-only export would be posted if the client were moved to our own ledger before it goes out. The approval does not say which books it is for | Yes. Nothing in the product changes that setting yet | Fixed in Stage 16 |
| 2 | A post that was cut off and settled as "not in the books" can drop out of sight if that step runs a second time. The month can then finish, and the hand-over does not list the failed entry | Yes, noted as a limit in Stage 12 | Fixed in Stage 16 |
| 3 | Someone else can enter the same cost between our last look at the books and our post | Yes, a known limit since Stage 14 | Closed for our own ledger in Stage 18; open for QuickBooks until step 45 |
| 4 | An event for an older month that arrives while the firm is stopped is recorded, and nothing starts that month later | Partly. The daily check reports it as never started, so it is not silent | Fixed in Stage 16 for an event that reached the case file. One whose queue tries all fail before that is found by the daily check, for a person |
| 5 | If the engine says a wait ran out too early, the month is marked as expired before the link's deadline | Yes, only if the engine is early | Fixed in Stages 16 and 17 |
| 6 | Our own code can name the source of a case-file record | Yes, as in the first review. No outside route reaches it | Known limit |
| 7 | The product's own settings cannot run a full month without the test set-up | Yes, known | Step 20 |

### What the third review found (13 December 2026)

| # | Finding | True? | State |
| --- | --- | --- | --- |
| 1 | Someone else can enter the same cost between our last look at the books and our post | Yes. Our own entry goes in once; the other comes from a person typing it in at that moment. Codex says this falls under the rubric's rule on side effects that can happen twice | Closed for our own ledger in Stage 18; open for QuickBooks until step 45 |
| 2 | Twenty early wakes end the signature as expired | Yes | Fixed in Stage 17 |
| 3 | The stop switch can end a month before an unknown post is settled | Yes | Fixed in Stage 17 |
| 4 | An accepted event is not started by itself if every queue try fails before it reaches the case file | Yes. The daily check records it for a person | Known limit |
| 5 | Our own code can name the source of a case-file record | Yes. No outside route reaches it | Known limit |
| 6 | The product's own settings cannot run a full month, and no notice reaches a person yet | Yes | Step 20 |

### Found at the end (13 December 2026)

Two limits, from my questions about how the Workflow and the case file work.

1. **A stopped month cannot go on.** When the stop switch is used or a step fails, the month ends as "stopped". Its row in the case file then blocks a fresh start, as it should (`test/month/start.test.ts`, "a month in state stopped is never started again"). Turning the stop switch off lets other months start; it does not bring this one back. Half of the way back exists: if the Workflow ran again, its first step would move the month from "stopped" to "started". One test shows it: after a reviewer turned the switch off and the test restarted the Workflow, the month went on, posted each entry once and waited for the signature (`test/month/workflow-edges.test.ts`, "resumed by a reviewer and run again"). But nothing in our own code restarts it, so no person can do it. Nothing is posted twice; the client's month is stuck. Cloudflare can restart a Workflow by its ID, but on the Free plan it forgets a finished one after 3 days, so a later resume needs another way.
2. **The product's own settings do not connect to Postgres yet.** `cloudflare.config.ts` has no `RECORDS_DB` binding, so there the case file is kept in the coordinator's own storage. The real tables were used by the Postgres tests and by the month on Neon dev, which had its own settings. Known since Stage 12 as part of "no database"; written out here because the row in Postgres is what should block a second start for good.

### For step 20

- **Resume a stopped month:** only a reviewer may do it, after the cause is fixed. Tests first: the month goes on to its end, nothing already posted is posted again, and it also works after Cloudflare has forgotten the Workflow.
- **Connect the product to Postgres:** the Hyperdrive configuration and the `ledger_worker` login, with the password set by me. Check that the firm setting holds through the pooled service (step 18 notes, row 17).
- **Sign-in and loading a firm:** until then only a test can load one.
- **The real approval page and its route.** It should show uncleared items, say that a break will be left out, and show progress while signing (the month on Neon dev, points 2, 3 and 5).
- **One wrong entry in a batch:** what the reviewer can do with it is still my decision.
- **Notices that reach a person.**
- **The reclassify tool's fixed key** (Stage 16).
- **Rename three tools whose names mislead, before step 21 shows them to customers' AI apps.** `approve_batch` and `decide_exception` approve nothing; they post what the reviewer already approved. `start_month` checks the month in one request and starts no Workflow. Suggested names: `post_approved_batch`, `post_approved_exception`, `check_month`. The spec said otherwise on all three and was corrected on 13 December 2026. The rename touches code, tests and the recorded answers.
- **Should a person be able to start the month's Workflow from the chat?** The spec first said `start_month` does that; today only the schedule or a signed web event can. My decision, and it comes before the rename of `start_month`.
- **Claude's suggestion, not decided:** one made-up month on real Cloudflare early in the step, to see whether our steps fit the Free plan's 10 ms of processor time. Needs my approval.

## What later steps closed (added 25 December 2026)

The notes above are left as they were on 13 December 2026. Since then:

| Open on 13 December 2026 | State on main | Evidence |
| --- | --- | --- |
| Nothing had run on real Cloudflare | The Workflow, queue and coordinator run on staging since 14 December 2026 and on production since 19 December 2026 | `step-20-the-customer-door/evidence/stage-08h-staging-deploy/`, `step-26-first-users/NOTES.md`, `venture/evidence/production/` |
| No real model had run inside the Workflow | A signed-in firm's month on staging used live Claude with a $1 cap for the firm | `step-20-the-customer-door/NOTES.md` Stage 8b to 8i |
| The signed link had no web route, and a stopped month could not be resumed | Both are in step 20's scope list, and the signing page was used with a passkey on staging | `step-20-the-customer-door/NOTES.md`, `step-20-the-customer-door/evidence/stage-08k-signing-page/` |
| The product's own settings had no database | People, clients, books and statements load from Postgres | `step-20-the-customer-door/NOTES.md` Stage 8b to 8i |

*(27 December 2026, in the code, and [on production](../venture/evidence/production/release-2026-12-27-b/README.md) since 17:07 UTC that day. It was not tried live, only by tests: if a client's books system is changed after the month was read and before its entries are drafted, the month now stops and says why (`venture/product/test/month/books-moved.test.ts`). An entry already drafted had its guard since the second review: it is posted nowhere else, and the reviewer is asked again for the new books (`venture/product/test/month/second-review.test.ts`, finding 1). Not covered by the month's own stop: another company inside the same system.)*

As written on 25 December: changing a client's adapter in the middle of a month has no guard of its own. An entry whose outcome is unknown is looked for in the books its intent names (`venture/product/src/dsor/door.ts`, the settle path), and nothing in the product changes the setting.

## Assumed by Claude (25 December 2026)

- "State on main" is read from the later steps' notes, their evidence folders and the code; no test was run again for the table.
- Resuming a stopped month is taken from step 20's scope list, not from a run I saw.
- The Gilsdorf line treats the grade and the three Codex reviews as this step's rounds; no round under that name is on record.

## Assumed by Claude (13 December 2026)

- My "Yes" to changing the seven older tests covered their clock only, not what they expect.
- Fixing findings 2 and 3 of the third review (Stage 17) was right without asking me first.
- Closing finding 1 for our own ledger is enough for this step. QuickBooks is not connected yet, and the same gap there is for step 45.
- Cloudflare ends a wait early in the way the local test engine does. It has not been seen on real Cloudflare.
- The choices listed under "Choices made while building" in the stages above were confirmed by me together, on one card, on 26 December 2026. The ones that wait for the expert still wait.
- The four numbered gaps under my concepts learn-next line are Claude's list from the 13 December 2026 walk-through; "2, 3" is my wording, left as I wrote it.

## Lessons from this step (worked out together, approved by me, 13 December 2026)

1. Check the platform's rules before the design. Cloudflare refused the colons in our ID.
2. Check which database you're on before writing. Step 18's dev runs went to production.
3. Run the whole thing early. One month showed three problems that 490 tests hadn't.
4. A sentence in a document isn't a check. The same cost could be booked twice.
5. An approval is only as good as what the reviewer sees. Our contract asks for at least 20 entries, and the code showed 5.
6. Get an outside review before calling it done. It found that one entry could post twice.

## Reflection

- **What I would do differently:** I would run one full month much earlier, because it showed in one go what hundreds of tests had not.
- **What I learned:** I learned that the AI worker should hand long work to a Workflow: the worker talks and drafts, the Workflow keeps the order, waits for days and carries on where it stopped.
- **What was hard and how I got past it:** Deciding where each of the seventeen jobs runs, before any code. I got past it by making my choice first, then hearing the argument against it, and I kept one job where I had put it.
- **What I will learn next:** How sign-in, companies and roles work in Better Auth, before step 20: I will write one page on how a person's firm and role reach the database.
- **What I will learn next (concepts):** I will explain 2, 3 of these 4 out loud, without notes, by 20 December 2026.
  1. Which tests prove each guard (`test/native/case-file.node.ts:144`, the six-starts race run 30 times, `test/dsor/door.test.ts:306`, `test/month/workflow-edges.test.ts:511`).
  2. The database's one row per firm, client and month is what blocks a second start, and the second start stops rather than waits.
  3. Anyone at the firm can press stop; only a reviewer can turn the switch off. That lets other months start; the stopped month itself stays stopped until step 20 builds a resume.
  4. What is not proven yet: nothing has run on real Cloudflare, the Neon dev month ran before the later fixes, and no real model has run inside the Workflow (step 18's chat runs used real models).
