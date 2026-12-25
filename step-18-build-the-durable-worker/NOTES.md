# Step 18 notes

**Done when**, by 19 December 2026 (worded by Claude at my request):

1. the worker runs on Pi Durable, one Durable Object per conversation, with the spec's eleven tools each defined once; *(changed by me on 13 December 2026: it said ten; `reclassify_line` was added by my decision during the step)*
2. every tool reaches the books only through the door, with three adapters (our own ledger, an export reader for a QuickBooks or spreadsheet file, and a fake) passing one contract suite; *(changed by me on 12 December 2026: it first named four adapters, with a QuickBooks test company; our own QuickBooks adapter moved to step 45)*
3. all sixteen failure cases and the four hard tests pass, including a crash after a post that never posts twice;
4. an approval waits through a signed, expiring link with nothing running;
5. fifty made-up jobs are priced against my step 13 model.

**How we work on this step:** Claude and I work on it together. I make the decisions; Claude builds, tests, breaks and argues against my picks. Sections marked "my words" are mine, with only spelling fixed. The stages below were built and written up by Claude, so they do not repeat it.

**Where the product runs:** this step ran before there was a staging or production Worker. Since then: staging https://ledger-desk-staging.mr-junaid-ca.workers.dev (from step 20), production https://ledger-desk-prod.mr-junaid-ca.workers.dev (from step 26).

## What later steps closed (added 25 December 2026)

The notes below are left as they were on 13 December 2026. Three things they call open were closed by later steps:

| Open on 13 December 2026 | State on main | Evidence |
| --- | --- | --- |
| Leftover 18: the worker always used the fake adapter | Closed in step 19, Stage 10. The door reads the adapter's name from the client's settings on every call (`venture/product/src/dsor/door.ts`, `openBooks`), and the deployed Worker opens our own ledger for a client set to it (`venture/product/src/app.ts`, `chooseAdapter`) | `step-19-workers-delegate-workflows-execute/NOTES.md` Stage 10 and `step-19-workers-delegate-workflows-execute/evidence/stage-10-adapter-choice/` |
| Stage 2 and leftover 3: nothing ran on Neon's dev branch through the worker | One whole made-up month ran on the dev branch in step 19, and a signed-in firm ran months on the dev database from staging in step 20 | `step-19-workers-delegate-workflows-execute/evidence/month-on-neon-dev.txt`; `step-20-the-customer-door/NOTES.md` Stage 8b to 8i |
| Leftovers 14, 17 and 19: no deploy, Hyperdrive unused, no web route for the approval link | Staging was deployed on 14 December 2026 with Postgres through Hyperdrive and a signing page; production on 19 December 2026 | `step-20-the-customer-door/evidence/stage-08h-staging-deploy/`, `step-20-the-customer-door/evidence/stage-08k-signing-page/`, `step-26-first-users/NOTES.md`, `venture/evidence/production/` |

Still open from this step: leftover 16 (about 55 database transactions a job) and my own finding on mistakes 1 to 5 beyond the one line I wrote.

## Where the step stands (12 December 2026; states updated 13 December 2026)

Started on 12 December 2026, after `step-17-done`. The plan below was finalized by me ("Now finalized").

| Stage | State |
| --- | --- |
| 1. My Done when and three risks | Done: the Done when is Claude's wording that I chose, with my first version kept under it; the three risks are Claude's picks, which I accepted |
| 2. Setup: Intuit sandbox, Neon dev branch, one made-up client loaded each way | Partly done: only the first check of the ledger's guards ran on the Neon dev branch. The test suite and the fifty jobs ran on the production branch by mistake, found on 13 December 2026 (Stage 10 below). The Intuit sandbox moved to step 45 with stage 7 |
| 3. Tests first: the thirteen failure cases and the hard tests, shown failing, committed before any code | Done (Stage 3 below) |
| 4. The door, the fake, spreadsheet and native adapters, and the contract tests (no network needed). Starts with a wider search of open-source ledgers (U7) and a one-page ledger sketch for me to decide on | Done (Stage 4 below) |
| 5. The worker: read, prepare, prove the twelve balances | Done (Stage 5 below) |
| 6. Approval by exception through a signed link | Done at the worker (Stage 6 below). No web route serves the link yet: leftover 19 |
| 7. ~~The QuickBooks sandbox adapter~~ Moved to step 45 by my decision on 12 December 2026. In its place: one made-up QuickBooks export run through the export reader | Done (Stage 7 below) |
| 8. Fifty jobs priced, my five-mistakes review, the design argument, the close | Fifty jobs priced (Stages 8 and 10). The five-mistakes check is Claude's, not mine. No design argument (the README's talk-it-through) is recorded in these notes. Closed on 13 December 2026 |

**What exists from before the pivot** (10 December 2026, written for the shop product): `research-and-unknowns.md` (the Pi 1.8 mechanism and versions still apply; the rest does not), the approval experiment in `evidence/approval-spike/`, and the old notes and decision sheet, moved to `evidence/prep-2026-12-10/`.

## Where this step departs from the README

- **QuickBooks: first planned for this step, then moved back to step 45** (12 December 2026), which is where the README puts it. So this is no longer a departure. Until step 45 a client on QuickBooks comes in through Intuit's own connector in Claude or an export file, and the reviewer confirms the source.
- **The native ledger is in my Done when.** On 12 December (step 17) the architecture left it out of the slice; my Done when puts it back, as the README's own default adapter.
- **"An expense told in a message with a receipt"** is on the README's checklist. I chose to build it for a firm's preparer (12 December 2026): spec case 16 and the tool `record_expense`.

## My three risks

Claude's picks, accepted by me on 12 December 2026 ("Your three picks"), from a list of about twenty candidates Claude gave. Not my own wording.

| # | What could go wrong | How we would notice |
| --- | --- | --- |
| 1 | An approval given for one entry is used to post a changed entry | The test where the entry changes after approval: the post must be refused |
| 2 | A spreadsheet mapping is wrong, so every number is wrong but consistent, and the proofs still agree | The export's own totals don't tie to what we read; a made-up client with a deliberately wrong mapping |
| 3 | For a client on the native ledger we hold the master copy, so an error has no outside system to check against | Nothing outside notices; the ledger has to refuse edits and deletes of posted entries, shown by a test |

At the end of the step these are compared with what the tests and the independent review found.

## Unknowns, tracked to a test (12 December 2026)

My decision: record every unknown here and test each when its stage comes; risks and unknowns are checked against the results at the end of the step.

| # | Unknown | Stage | How it gets settled | Result |
| --- | --- | --- | --- | --- |
| U1 | How the outside statements (bank, card, payroll) reach the worker for the proofs. My decision: on QuickBooks, use what is already connected there; for spreadsheets and our own ledger, importers are built later, as real sources turn up. Claude's caution: a bank line that came through QuickBooks is QuickBooks' copy of the bank's data, not the statement itself, and rule D2.1.1 asks for the source document | 5 and 7 | Check in the sandbox what QuickBooks holds from the bank and whether it can stand as the outside side of a proof; ask the expert when I next ask them anything | Open |
| U2 | Whether Pi Durable's wait-for-a-person works for two kinds of approval (the batch, then each exception). The 10 December experiment tested one | 6 | The approval tests | Open |
| U3 | Whether the two walls hold through Neon's driver from a Worker, not only in local Postgres | 4 | The 20 guard tests rerun on the Neon dev branch | Answered since. 12 December 2026: both walls hold on Neon for `ledger_app`, the role the Worker uses; the owner role bypasses them (`evidence/neon-2026-12-12/ledger-guards-on-neon.txt`). 20 December 2026, through the deployed Worker: 84 cross-tenant checks on production, 0 wrong (step 26) |
| U4 | What Intuit's sandbox does on a repeated create, a closed period and a revoked sign-in | 7 | Three sandbox runs, output kept as evidence | Open |
| U5 | Whether a recorded model answer can stand in for reading a receipt image | 3 | The case 16 tests | Open |
| U7 | Whether an open-source ledger, or an open-source AI-native ledger, exists that we should build on top of, or study and then build our own. Read so far, documentation only: pgledger (three SQL files, MIT licence, built around transfers between two accounts, no company column) | 4 | My instruction: at stage 4, search open-source projects more widely before any ledger design, read the code of the closest ones, then I choose: build on top, or study and build | Open |
| U8 | Whether a firm can use Intuit's own connector inside Claude, so we need no QuickBooks adapter of ours yet | 2 | Searched on 12 December 2026 (search results only, pages not opened by me): Intuit's launch post says the QuickBooks connector is available in the US on all Claude plans, and the Intuit Accountant Suite plugin is in beta in the US; a secondary source says the accountant plugin needs an Accountant Suite plan. Its terms for passing figures to another tool are not read. Claude's caution: the accountant plugin is described as reconciling statements with the accountant's approval, which overlaps the proof we plan to sell | Partly: available in the US; terms open. The overlap was read in more depth the same day and is large: see `research-and-unknowns.md`, "Intuit's plugin and connectors" |
| U9 | Whether our server may connect to Intuit's public MCP server as a client, so a QuickBooks adapter could be built on it (my idea) | Step 45 | Read Intuit's connector terms and try the sign-in from a server of ours in its sandbox | Open; not this step |
| U6 | Time: the README says about 18 hours for two adapters and five tools; this slice has four adapters and ten tools | All | Hours noted per stage | Open |

## What I did

- **12 December 2026:** the two foundations step 16 did not choose were moved out of the product's test run (my decision, on Claude's suggestion). `npm test` now runs Pi Durable only: 14 of 14 pass. `npm run test:comparison` runs the other two: 9 of 10, the OpenAI Agents SDK failing its kill test as step 16 recorded. No test was removed or changed: 14 + 10 is the same 24.


## Practice questions (13 December 2026)

Answered by me in chat before the answers were opened; checked against the README's key by Claude.

Practice: 9 of 11
Missed: question 4 (Domain 4, objective 4.4) and question 7 (Domain 7, objective 7.2); to re-read: Key concepts in the step 18 README.

- **Score:** 9 of 11.
- **Missed, question 4** (Domain 4, objective 4.4, durable workers): I chose the recorded-answer run as a hard test. The two hard tests are the crash right after a side effect, and a rejection and a missed deadline.
- **Missed, question 7** (Domain 7, objective 7.2, unit economics): I chose to wait for 500 jobs. The key says to find the line that differs, update the cost model and revisit price or design.
- **To re-read:** Key concepts in the step 18 README.

## The five mistakes of 33.8

The README asks me to check these by hand. The table is what Claude found by searching the code on 13 December 2026.

**My finding (my words):** The one our code came closest to was no AI worker real runs; so I added API key and then reran to measure how well it works.

| # | Mistake | What the code shows (Claude) |
| --- | --- | --- |
| 1 | A Pi API that does not exist | Not checked line by line. The type check is clean and 241 tests run against the installed package |
| 2 | A side effect in a tool marked safe | All eleven tools are marked `replay: "safe"`, the writing ones included. The attempt ID is saved with `api.memo()` before the call, and the post carries a key made from the proposal |
| 3 | Code that keeps the object awake | One `await new Promise` that never ends, in `close-worker.ts`, reached only when a test asks the object to stop after a post. No timers and no polling loops |
| 4 | Trusting a signal | The reviewer comes from the set-up, not from the link or a request body. The door checks the link was signed for that person, and a used link is refused |
| 5 | Shared state between conversations | Module-scope values are constants and helper functions; no cache and no current-client variable was found |

## Reflection

Moved to the end of these notes on 25 December 2026, unchanged.

### Stage 3: tests first (12 December 2026)

The tests were written before any product code. `npm test` in `venture/product`: **136 new tests, all failing; the 14 tests from step 16 still pass**. The type check is clean and `check:architecture` still passes. The run is saved in `evidence/tests-first-2026-12-12/red-run.txt`.

| File | Tests | What it holds |
|---|---|---|
| `test/dsor/door.test.ts` | 32 | The door, each test named after the DSoR requirement it checks |
| `test/contract/adapters.test.ts` | 50 | One contract run on `fake`, `spreadsheet-export` and `native-neon`, with the cross-client tests inside it; our own ledger's never-change tests |
| `test/failure-cases.test.ts` | 35 | The spec's sixteen cases |
| `test/hard.test.ts` | 9 | Crash after the post, two messages at once, rejection, deadline, at the worker |
| `test/cross-client.test.ts` | 10 | The two walls at the door |

Beside the tests are types and empty stubs in `src/dsor/`, `src/prove/`, `src/approval/`, `src/expense/` and `src/worker/`. Each stub only throws "not built yet", so each test fails on its own.

Three things these tests do not settle, found while writing them:

1. **A swapped debit and credit column is not caught by case 14's check.** The export's totals still tie when the two columns are swapped; every balance just changes sign. Only the reviewer's confirmation of the source catches it today. To decide at stage 4.
2. **Where our own ledger's tests run.** They need Postgres, which the Workers test runner does not reach easily. To decide with the ledger design at stage 4.
3. **The worker's test surface is a guess** (`src/worker/contract.ts`). If Pi's API needs a different shape at stage 5, the file and the hard tests change together and the change is shown.

### Stage 4, first part: the door, two adapters, proving and the expense tool (12 December 2026)

**My decision:** our own ledger is built by us, as four tables, not on top of pgledger (decision log, 12 December). The search behind it is in `research-and-unknowns.md`.

Then built, against the tests already committed: the door (`src/dsor/door.ts`), its records (`store.ts`, in memory for tests), the fake adapter, the export reader, the signed link, proving a month, the batch sample and the expense tool. `npm test`: **118 pass, 32 fail**. The 32 are our own ledger (23) and the worker's hard tests (9), neither built yet. The type check and `check:architecture` pass. Runs are in `evidence/door-2026-12-12/`.

**Guards broken on purpose:** eight, one at a time; a test failed for each (`evidence/door-2026-12-12/broken-guards.txt`). The first try at break 5 failed no test, because a second guard (the compare-and-set on the proposal's state) still held; with both removed, the test failed.

**One test changed after it was committed:** the batch sample now takes the firm as well as the client (`test/failure-cases.test.ts`, two calls), because a sample must be walled by firm too.

**Assumptions that need a person:**

1. A workpaper can be signed only when its balance is proved; one with a break cannot. This is an accounting choice for the expert.
2. An expense from a bill is credited to accounts payable (20000) under rule C2.1. Both are placeholders for the expert.
3. Each reconciliation proves one account. A client with two bank accounts needs this set per client; not built.
4. An approval counts for 14 days. I did not choose that number.
5. The in-memory records refuse changes to a decision only because they offer no way to make one. The real guard is the database rule, tested when the Neon tables are built.

### The swapped-column gap: three known balances (12 December 2026)

**My decision:** before an export's figures can be confirmed, the reviewer is shown cash, receivables and payables as the mapping reads them, and ticks that each reads correctly (decision log, 12 December).

Six tests came first (five failed, one already passed because it only shows the gap), then the code: `mappingCheck` and `confirmMapping` on the door, and `confirmSource` now refuses until the mapping is ticked. A changed mapping must be ticked again. `npm test`: **124 pass, 32 fail** (our own ledger and the worker, not built yet). Two more guards broken on purpose, each caught. Runs are in `evidence/door-2026-12-12/`.

- **One more committed test changed:** case 8's "export confirmed, then signed" test now ticks the mapping first, because the new rule requires it.
- **Assumption, not confirmed by me:** the three accounts are 10100, 11000 and 20000 unless the client's settings say otherwise. The tick proves only that a person looked; it does not prove the balances are right.

### Stage 4, second part: our own ledger (12 December 2026)

The ledger I chose is built: tables and guards in `venture/product/src/dsor/adapters/native/schema.sql`, and the adapter in `native-neon.ts`, which only reads and inserts. It passes the same contract as the fake and the export reader.

- **Tests:** the ledger's tests need a real Postgres, so they run in Node against a throwaway PostgreSQL 17 that the test run starts and deletes (`npm run test:ledger`): **32 of 32 pass**. The Workers-runtime run (`npm run test:workers`): **124 pass, 9 fail**; the 9 are the worker's hard tests, not built yet. `npm test` runs both, one after the other.
- **Guards broken on purpose:** eight in the database, each caught (`evidence/own-ledger-2026-12-12/broken-guards.txt`). One break (a key used twice) failed no test at first, so a test was added that goes around the adapter with plain SQL.
- **The sketch grew from four tables to six.** Added: open items by party (what the aging lists are read from) and documents. Receivables and payables cannot be aged from balances alone.
- **Committed tests changed, each for a stated reason:**
  1. The contract's ledger-lines tests now ask for the bank account's lines. A real ledger's lines come in balanced entries, so a month holds more lines than the three the made-up books name.
  2. The ledger's tests moved out of the Workers run into `test/native/`, with more of them (23 became 32).
- **A new development dependency:** `pg` 8.23, the Postgres driver, for the Node tests only. It was already installed as part of Promptfoo. The Worker does not use it.

**Not done, and not claimed:**

1. **Nothing has run on Neon.** The adapter takes its database connection from its caller. Wiring Neon's driver, and running these same tests on a Neon branch, waits for the Neon connection (unknown U3).
2. **In the tests the tables' owner is a superuser**, who passes row-level security. So the tests prove the walls against the app's role, and prove the never-change rule against the owner, but not the walls against a non-superuser owner.
3. **The two-posts-at-once test does not truly overlap** on this computer. The key's uniqueness is proved by the plain-SQL test instead.
4. **Nobody but the test loader closes a month or sets up a chart.** Those operations for a person are not built.
5. **Lines in one entry share the entry's date.**

### Stage 5: the worker and the ten tools (12 December 2026)

The close worker is built: one Durable Object per conversation on Pi Durable (`venture/product/src/worker/close-worker.ts`), with the ten tools defined once in `src/tools/index.ts`. Every tool goes through the door. Pi's and Lifecycle's installed documentation was read first.

- **Tests:** `npm test` passes in full for the first time in this step: **157** in the Workers run and **32** on our own ledger. The architecture check passes. Recorded model answers only: no key and no model call.
- **The four hard tests pass** (now twelve tests): killed after the post, two messages at once, a rejection, and a deadline that passes.
- **Guards broken on purpose:** fifteen, each restored (`evidence/worker-2026-12-12/broken-guards.txt`). Three failed no test at first:
  1. The alarm doing nothing at the deadline. No test depended on the alarm alone, so one was added.
  2. A second approval link for the same batch. With the clock standing still the two links were identical, so the test now moves the clock.
  3. The tool trying to post unapproved entries. Nothing posts, because the door refuses. The guard is the door's.
- **The worker writes the facts itself.** When a tool reports an unknown outcome, a rejection, an expiry or a refusal, the reply states that in words written in code, and the model's own sentence is dropped.

**Added to the door, tests first** (`evidence/worker-2026-12-12/tests-first.txt`):

1. `rejectBatch`: the reviewer rejects a batch, on the screen or by their link.
2. `expireBatch`: a batch nobody decided expires, only after the deadline inside our own signed link.
3. A post that was cut off: when the same attempt comes back for an entry still marked "being posted", the outcome is recorded as unknown.
4. `month`: the month's proposals and workpapers, behind both walls.

**Tests changed or written late, each said plainly:**

1. `test/hard.test.ts`: `setUp` now takes the made-up firm and month; two tests also check that the model's false sentence is not repeated; three tests were added.
2. `test/tools.test.ts` (11 tests) was written after the tools, not before. Four guards were broken afterwards to show the tests can fail.

**Assumptions, for me to confirm or change:**

1. `approve_batch` and `decide_exception`, as tools the model calls, never approve. They send to the books what the reviewer already approved by link or screen, and otherwise say what is missing. The spec's table can be read as if they record the approval.
2. `open_approval` may be called by the worker as preparer; the spec's table says Reviewer. Opening a link approves nothing.
3. The link goes to the first assigned reviewer who prepared nothing in the month, and lasts 7 days. The batch sample shows 5 entries. All three numbers and the choice of reviewer are placeholders.
4. A cut-off request does not carry on posting when it restarts. A person asks again.
5. The wording of the worker's instructions (`src/worker/instructions.ts`).

**Not done, and not claimed:**

1. **Preparing entries from the month's transactions is not built.** The tests load two entries already prepared. The only tool that proposes an entry is `record_expense`.
2. **The worker's records and books are a stand-in** kept in the conversation object's own storage (`src/worker/dev-world.ts`), not Neon and not our own ledger. Each conversation has its own copy.
3. **No sign-in.** Who a conversation acts as, and who follows a link, is set by the test. Step 20 builds it.
4. **Links for single exceptions are not built** (stage 6). No route serves a link yet; the tests call the worker directly.
5. **No real model has run the worker**, and it is not deployed.
6. **Reconciliation can be wrong if a post lands late:** a read that finds nothing marks the entry failed.
7. Documents come from the test's made-up set. Receipts are not stored in R2.

### Stage 6: approval by exception at the worker (12 December 2026)

Each exception now gets its own signed link, beside the one link for the batch. Built tests first (`evidence/exception-links-2026-12-12/`).

- **Tests:** 163 in the Workers run and 32 on our own ledger, all passing. Six tests were written first and seen failing.
- **What the links do:** the batch link decides only the batch; an exception's link decides only that entry; each is one-use; at the deadline the alarm marks what nobody decided as expired, through the door.
- **Guards broken on purpose:** seven, all caught.
- **A real catch on the way.** A reply still carried the recorded model's "sent to the books" beside a tool's "not approved". The rule is now stricter: when any tool reports a fact, the facts are the whole answer and the model's sentence is dropped.
- **A test I corrected:** I had guessed the made-up exception's ID as `prop_2`; it is `prop_3`. Only the ID in the test changed.

**Not built, and waiting on a decision of mine:** the page a reviewer's link opens. Until sign-in exists (step 20), a route cannot know who is following a link. Whether the link alone is enough, or the reviewer must also be signed in, is my choice to make.

### Stage 7: one made-up QuickBooks export through the export reader (12 December 2026)

Intuit's own sample company was opened in my Chrome, at my request, and four reports were exported as CSV, as of 30 November 2026: Trial Balance, General Ledger, A/R Aging Detail and A/P Aging Detail. I signed in myself. The reader was then built against the real Trial Balance layout, tests first (`evidence/quickbooks-export-2026-12-12/`).

- **Tests:** 174 in the Workers run and 32 on our own ledger, all passing. Eleven new tests in `venture/product/test/quickbooks-export.test.ts`.
- **What works:** a made-up client's month, supplied as a QuickBooks Trial Balance export, goes through `start_month`: twelve workpapers, breaks listed, every figure marked reported. After the reviewer ticks three known balances and confirms the export, a workpaper can be signed.
- **What the reader now refuses, each with a true reason:**
  1. an export as of any day but the month's last day, or with no date row;
  2. rows that do not add up to the export's own TOTAL row;
  3. a row with an amount after the TOTAL row;
  4. an amount in a shape it does not know (it never guesses);
  5. two rows with the same account name.
- **Guards broken on purpose:** eight. Two failed no test at first, because a second check still stopped the file; those two tests now check the reason given.
- **Checked against the real file:** Intuit's sample export was read once from my Downloads folder: 46 accounts, tying to its own total. The file is not in the repo. The test file is made up, in the same layout.
- **The layouts of all four reports** are written down in `evidence/quickbooks-export-2026-12-12/export-shapes.md`, without the sample's data.

**Assumptions, for me to confirm or change:**

1. In an export with no account numbers, the account's full name is its ID (`Truck:Original Cost` style). So each client needs its own list of which account each of the twelve reconciliations proves. Today the documents carry that; there is no per-client setting yet.
2. A new refusal reason, `WRONG_EXPORT`, reaches the caller as `VALIDATION_FAILED` with the reason in words.

**Not done, and not claimed:**

1. **The General Ledger report is not read yet.** It is refused with a plain reason. Its sub-accounts are nested and its amounts need each account's type for their sign.
2. Nothing was written to any QuickBooks company of mine or a client's.

### Stage 7, continued: aging reports, account numbers and Neon (12 December 2026)

I asked why the aging reports, the General Ledger, account numbers, Intuit's connector and Neon were left out. Claude's answer: my Done when did not need them, so it kept to the slice. I said we need them, so:

- **Aging reports: read.** The A/R and A/P Aging Detail reports are read item by item and checked against their own TOTAL row. Days past due are counted in code to the month's last day; the report's own "Past due" column counted to the export day. Intuit's sample files tied to the Trial Balance: 20 receivable items and 5 payable items.
- **Account numbers: seen and handled.** Account numbers were turned on in Intuit's sample company and its bank account was numbered. QuickBooks prints `10100 Checking` in one cell and leaves an unnumbered account's name alone. The reader keeps the whole label as the account's ID and never splits it by guess, because a name can itself begin with digits.
- **Our ledger's guards on Neon: 12 of 13 held** (`evidence/neon-2026-12-12/ledger-guards-on-neon.txt`). The schema is on the `dev` branch of my `ledger-desk` project. The one that did not hold is a finding: on Neon the owner role bypasses row-level security even when it is forced. Both walls hold for `ledger_app`, the role the Worker uses.
- **Tests:** 182 in the Workers run and 32 on our own ledger. Fifteen guards of the reader broken on purpose in all.

**What was changed outside the repo, at my request:**

1. In Intuit's sample company: account numbers turned on, and the bank account given the number 10100. The sample company is Intuit's and resets itself.
2. On Neon's `dev` branch: six ledger tables, four functions, the triggers, the policies and the role `ledger_app`. No rows.
3. Six files in my Downloads folder. One, the chart of accounts export, was downloaded by a mis-click on the wrong icon; it turned out to be useful.

**Still open:**

1. **The General Ledger reader: built, see the next section.**
2. **Intuit's connector: read once, not wired.** I confirmed its company holds only made-up data. Claude made five reads and no writes (`evidence/intuit-connector-2026-12-12/what-the-connector-gives.md`). Both aging reports tied to the Trial Balance. It gives each account an ID and a type, which the export lacks. Its company has no November activity and no bank balance, so it cannot replace the made-up client. A connector adapter behind the door is not built.
3. **The Worker on Neon:** a connection string in my own environment, tables for the door's records, and the 32 ledger tests run against Neon.
4. Each client still needs its own list of which account each reconciliation proves.

### Stage 7, third part: the General Ledger report (12 December 2026)

I asked for the General Ledger reader. Built tests first.

- **What it reads:** QuickBooks' General Ledger report for one whole month, together with the chart of accounts export. Each line comes out with its account's full name, its date, and its amount as a debit (positive) or credit (negative).
- **Why it needs the chart of accounts:** the ledger names a sub-account by its short name, and the same short name sits under different parents. It also writes each amount in the account's own sign. The chart gives the full name and the type.
- **What it checks before any line is used:** the report covers the whole month; each account's lines add to its own total; each running balance follows from the line before; a parent and its sub-accounts add to the parent's total; the month's debits equal its credits; every account ends where the Trial Balance says.
- **What it refuses:** a ledger with no chart of accounts, an account the chart does not list, an account type it does not know, a line under the wrong group or after a group's total, a date outside the month, an amount in an odd shape.
- **Intuit's sample company:** 219 lines across 39 accounts, adding to zero, sub-accounts three levels deep.
- **Tests:** 198 in the Workers run and 32 on our own ledger. Sixteen ledger guards broken on purpose, all caught; 31 reader guards in all.

**Assumptions, for me to confirm or change:**

1. A line with no amount is left out, not refused.
2. A line's ID is its account and its place in that account's lines for the month. It holds for one file; a re-export after someone inserts a transaction shifts the IDs. QuickBooks' export gives no transaction ID.
3. The name on a line (customer or vendor) goes into the memo, not the vendor field, because the export does not say which it is.
4. The fifteen account types are the ones in Intuit's sample chart. A type outside them is refused until added.

**Not done:** a ledger exported with account numbers turned on was not seen. No tool uses the ledger lines yet; preparing entries from them is the next piece.

### Stage 7, fourth part: the adapter's name, the Neon test path and the client's account list (12 December 2026)

- **Renamed at my request:** the ledger adapter is `native-postgres` (file `src/dsor/adapters/native-postgres.ts`). It is plain Postgres; Neon is only where it runs in production. Older evidence files keep the old name.
- **The ledger's 32 tests can run against a Neon branch.** `scripts/test-ledger-on-neon.sh` asks for the connection string without showing it, makes its own databases and drops them. The same path was run against a local stand-in with a non-superuser owner: 32 passed, nothing left behind. The run on Neon itself is mine to start, because Claude must not see the connection string.
- **Each client's own account list.** The firm sets which account each reconciliation proves. A document that names another account is not used, and the reply names both accounts. Two guards broken on purpose, both caught.
- **Tests:** 201 in the Workers run and 32 on our own ledger.

**Still open in step 18, each waiting on a decision of mine:**

1. **Preparing entries: I chose "reclassify first". Built, see the next section.**
2. **Fifty jobs priced.** It needs real model runs, which cost money and need my key.
3. **The door's own records in Postgres.** Today they are in a stand-in store. Step 19 builds the case file tables, so this may belong there.

### Stage 7, fifth part: reclassifying a misfiled line (12 December 2026)

Claude gave three options for what the worker prepares from the ledger lines: reclassify what is filed wrong, month-end adjustments, or nothing from an export yet. I chose reclassify first.

The rulebook shaped it more than my choice did. D3.16 says the AI never reclassifies on its own reasoning without an answer or a document. So the worker finds and asks; it does not pick the account.

- **Finding:** `start_month` now lists each line sitting in an account the firm marked as a holding account for that client, and asks a person which account it belongs to and which document shows it. It proposes nothing by itself.
- **Proposing:** on a person's answer with a document, the code proposes the D3.16 journal through the door: out of the wrong account, into the right one, same amount, the line's own date, the document kept as evidence. It waits for the reviewer's own approval.
- **Refused, with a question back:** no document, no answer, an account not on the trial balance, another holding account, receivables or payables or a form account (those are corrected through the form), a second home for a line that already has one waiting, and D3.16 not in the admitted rulebook.
- **Tests:** 214 in the Workers run and 32 on our own ledger. Fourteen guards broken on purpose; one needed its test fixed twice before it was caught (`evidence/reclassify-2026-12-12/broken-guards.txt`).

**The eleventh tool:** Claude asked whether to add `reclassify_line`, because my slice was frozen at ten tools. I said yes. See the next section.

**Assumptions, for me to confirm or change:**

1. Which accounts are holding accounts and which are form accounts are settings the firm makes for each client. None are set by default, so a client with none marked is not searched.
2. D3.16 is not batch-eligible in the tests, so each reclassification gets its own approval.
3. The right account must be on the month's trial balance. An account with no balance that an export leaves off is asked about, not accepted.
4. D3.16 also allows editing the original in place. The code only proposes the journal.

### Stage 7, sixth part: `reclassify_line`, the eleventh tool (12 December 2026)

- **My decision:** add an eleventh tool so the worker can propose a reclassification. The slice is now eleven tools; `spec.md` has its row.
- **What it does:** takes the line, the account a person named, what they said and the document, and calls the proposing code. For the preparer only. It posts nothing.
- **A gap found while adding it:** every tool has a list of roles, and nothing checked it. The door still stopped anyone but a reviewer from approving or signing, but a reviewer could have called a preparer's tool. Now `runTool` checks the list in one place, against the role in our own records, not the role the caller claims.
- **Tests:** 220 in the Workers run and 32 on our own ledger. Four guards broken on purpose. One, taking the role from the caller's claim, failed no test at first; a test was added and it is now caught.

**Not done:** the worker has not been run with a real model choosing this tool. The spec says `open_approval` is for the reviewer, while the tool's own list also allows the preparer; that difference is older and still open.

### Stage 8, first part: the worker on a real model, and fifty jobs priced (12 December 2026)

I told Claude to do real runs and to test everything with live questions and tools. I gave a temporary key capped at 10 US dollars and a Neon connection string, both in chat. That breaks my own rule that keys never go in chat, so the key is to be deleted and the Neon password changed. Claude passed each only to the one command that needed it and wrote neither to a file.

- **Fifty made-up jobs, real model:** eleven kinds of work, each job with checks in code. Sonnet 5.5 first run: 47 of 50 passed. After the fixes: 50 of 50, and 50 of 50 on Haiku 5.5. A third run on both, with tighter checks after the Codex review, also passed 50 of 50. About 1.65 US dollars in all at list prices, five full runs. The report is `venture/product/docs/cost-report.md`; the run records are in `evidence/live-runs-2026-12-12/`.
- **What the real model showed that recorded answers could not:**
  - A break vanished from the reply when the model opened the approval in the same request. Fixed: breaks and questions are now stated in code in every reply.
  - "Posted" rested on the model's own sentence. Fixed: the count the door reported is stated in code.
  - The model called `month_status` and `list_breaks` straight after `start_month` for nothing. One sentence in the tool's description cut model calls from 213 to 174 and cost by 24 percent.
  - When a person typed "approved", the model did try to post (four jobs on Sonnet, three on Haiku). The door refused each time and nothing posted.
  - One of the three failures was our own check expecting the wrong figure.
- **The ledger tests on Neon itself:** the first run failed 29 of 32, all from one fault in the test harness (Neon does not allow copying a template database). Fixed. The second run passed 31, with one stopped by a 30 second limit. The third run, with a longer limit, passed all 32 in one run (`evidence/neon-2026-12-12/ledger-guards-on-neon.txt`). The role `ledger_app` is left on that Neon branch; every test database was dropped.
- **Tests now:** 233 in the Workers run and 32 on our own ledger. Fifteen more guards broken on purpose (seven for the reply, five after the Codex review, three in the Gilsdorf round).

**Not done, and I should not read this as done:**

1. The fifty jobs did not run on the Neon dev branch. The worker's records are still a stand-in; the database cost of a job is not measured.
2. The prices were read on 8 December and could not be reopened today. The provider's bill was not checked.
3. No receipt image was sent, and the made-up month is small.
4. The step 13 cost model's inputs were not changed. The three measured rows are in the report for me to decide on.
5. Passing fifty coded checks does not score the answers. Haiku's answers have not been compared with Sonnet's for quality.

### Stage 8, second part: step 18 checked end to end against the README (12 December 2026)

Checked by Claude against the files, not graded. "Met" means a test or file shows it today.

| README item | Where it stands | What shows it |
| --- | --- | --- |
| Worker on Pi Durable, one Durable Object per conversation, named from the company and conversation | Met in tests. The name is chosen by the caller; nothing enforces it until sign-in (step 20) | `test/hard.test.ts` |
| Every side effect replay-safe; a crash after posting never posts twice | Met | `test/hard.test.ts`, hard test 1 |
| Approval waits through a signed, expiring link; approve, reject, expiry | Met | `test/hard.test.ts`; live jobs post-1 to post-5 |
| Tools reach the books only through the door; one contract suite | Met for three adapters (fake, export reader, our own ledger) | `test/contract/`, `npm run check:architecture` |
| Contract and cross-tenant suites on both adapters | Contract: met. Cross-tenant: the door's suite runs on the fake; our own ledger has its own tenant tests, on plain Postgres and on Neon | `test/cross-client.test.ts`, `test/native/` |
| Decision recorded before the answer, intent before a side effect, tests named after DSoR requirements | Met after the Gilsdorf round. Codex found that a proposal or a document was saved before its decision was recorded; the order is now fixed and tested (`DSOR-EXE-02b`). Plain reads record no rule, because they rely on none | `test/dsor/door.test.ts`, `evidence/codex-review-2026-12-12.md` finding 5 |
| The audit table cannot be updated or deleted by the app | **Not met in a database.** The door's records are a stand-in in memory; the test covers the stand-in only | `src/dsor/store.ts` |
| An expense with a receipt: unreadable, duplicate, over the limit | Met with recorded answers and with a real model | `test/failure-cases.test.ts`, live jobs expense-1 to expense-5 |
| Only rules `ksor build` admitted, each decision naming the document and version | **Half met.** The door refuses a rule outside the admitted set and every decision names the rule and version. But the set is handed in by the tests; nothing loads it from `venture/ksor/build.lock.json` | `src/dsor/door.ts`, `test/kit.ts` |
| The worker's record in Neon (dev branch) with forced row-level security | **Not met.** Only our own ledger's six tables are in Postgres | |
| Every failure case has a passing test | Met: sixteen cases and four hard tests | `test/failure-cases.test.ts`, `test/hard.test.ts` |
| Fifty jobs priced and compared with step 13 | Met, with the five limits above | `venture/product/docs/cost-report.md` |
| The five mistakes of 33.8, checked by me | Mine, not done | |
| Practice questions, reflection | Mine, left for later by my choice (done on 13 December 2026). Step 18 has no Defence; an earlier version of this row listed one by mistake | |

**Three gaps for me to decide, each a design choice of mine:** loading the admitted rules from the rulebook's build (which version name the door checks, where batch-eligible rules are recorded, how a sub-rule such as D2.1.1 relates to its document); the door's own records in Postgres; and running the fifty on the dev branch after that.

My Done when says ten tools. There are eleven since I added `reclassify_line`. *(Settled on 13 December 2026: the Done when now says eleven.)*

### Stage 8, third part: the Codex review, and what was done about it (12 December 2026)

One round, read only, without Claude's own view of the step. Its full text is `evidence/codex-review-2026-12-12.md`. **Its grade against the README checklist: 6 of 10.**

| # | What Codex found | What was done |
| --- | --- | --- |
| 1 | The model passes the account, the reason and the document's name and fingerprint to `record_expense` and `reclassify_line`. Code cannot tell a person's answer from the model's own | **Open.** True today because attachments are named in the message. An approval is still needed to post. Closing it needs the document to arrive outside the model (the customer door, step 20) |
| 2 | Two people asking at the same moment could each get a reclassification of the same line proposed, and a reviewer could approve both | **Fixed.** The door now lets one entry about a line wait at a time, checked and saved in one step. Three tests, written first |
| 3 | The live set-up is held back only by a setting, and the made-up firm can be loaded by anything that can reach the Durable Object. No public route to either was found | **Partly.** The live set-up now refuses without the setting and a key, with a test. The made-up set-up stays until sign-in replaces it in step 20 |
| 4a | An export for November was handed back when December was asked for | **Fixed.** An export answers only for its own month. One test, written first |
| 4b | The reviewer's confirmation of an export is tied to the trial balance only. If the ledger or aging file changed and the trial balance did not, the confirmation still stands | **Fixed in the Gilsdorf round below.** The confirmation is now tied to the whole export |
| 5 | A proposal or document is saved before the decision is recorded; reads record no rule and version | **Fixed in the Gilsdorf round below** for entries and documents. Plain reads still record no rule, because they rely on none |
| 6 | Four live checks could pass on a wrong result | **Fixed, then run again:** 50 of 50 on both models. Two jobs still pass on the model's own restraint: it declined to send a repeated receipt and a repeated post, so the code's guards did not run live |
| 7 | Not tagged, not pushed, my own checks open, records not in a database | Known; mine, or step 19 |

The paths the model took are now in the cost report. Measuring them properly (arguments, a golden set of mine, several runs each) is left for before any user.

### Stage 8, fourth part: one Gilsdorf round, the grades and the leftovers (12 December 2026)

I asked for the grade, a Gilsdorf round, the problems fixed and the leftovers recorded. One round only, by my time-box rule; Codex has not regraded.

**Fixed in this round, each with a test written first and its guard broken on purpose:**

- **The reviewer's confirmation of an export is tied to every file in it.** If the ledger or an aging file changes and the trial balance does not, every figure from it is reported again (Codex finding 4b).
- **The door records its decision before it saves an entry or a document.** If the decision cannot be recorded, nothing is saved (Codex finding 5; test `DSOR-EXE-02b`).
- Two things changed in existing tests, on purpose: the made-up entry numbers in `test/hard.test.ts` moved by one (prop_1 and prop_3 became prop_2 and prop_4), because a decision now takes its number before the entry does.
- One break (number 66) failed no test at first. The check was tightened and it is now caught.

**Checks after the round:** 233 Workers tests and 32 ledger tests pass; TypeScript is clean; the architecture check passes with its one known exception.

**Claude's grades (SUBMITTING section 9): 5 of 10. The pass mark is 7.** Codex gave 6 of 10 before this round.

| Line | Score | Why |
| --- | --- | --- |
| Real evidence | 1 of 2 | Real runs a grader can trace: five runs of fifty jobs on two real models, the ledger tests on Neon, one read through Intuit's connector. The missing half: nothing ran on the dev branch through the worker, and no firm has seen it |
| Builds what the step asks | 1 of 2 | The worker, the door, three adapters, the signed links and the cost report are there. Three items on the README's list are not: the door's records in Neon under forced row-level security, an audit table the app cannot change, and rules loaded from what `ksor build` admitted |
| Tested and measured | 1 of 2 | No test fails. Two of the four testing targets are met in full (the contract suite with no tool reaching a database, and every failure case). Two are met in part: the door's cross-client suite runs on the fake adapter only, and the fifty jobs were priced but not on the dev branch |
| Honest reasoning | 1 of 1 | Each gap, each changed test, each limit of the live runs and who decided each choice is written down |
| Safety, isolation, privacy and spend | 1 of 2 | Nothing posted without an approval in any run, both walls hold, the live runs had a spending cap, and the staged files hold no secret. Against: a key and a database password were pasted into chat and are not yet deleted and changed; the model can still pass its own account and document fingerprint to two tools; the made-up set-up of the worker is not held back by anything |
| NOTES | 0 of 1 | My five-mistakes check and my three reflection lines are not written |

**What would move it to 7 or more:** my reflection and five-mistakes check (one point), the door's records in Neon with the fifty jobs run there (up to two points, step 19's first job), and the key deleted and the password changed.

**Leftovers, carried forward:**

| # | Leftover | Goes to |
| --- | --- | --- |
| 1 | The door's own records in Postgres under forced row-level security, with no UPDATE or DELETE for the app | **Done** (Stages 9 and 10): built, tested on plain Postgres and on Neon, and used by the Worker in the live runs |
| 2 | The door's cross-client suite run on our own ledger as well as the fake | **Done** (Stage 9) |
| 3 | The fifty jobs run on the dev branch, with the database cost added | **Done for the door's records** (Stage 10): 50 of 50 on both models, but on Neon's production branch, not dev. The database is counted in transactions and seconds, not priced; the client's books were still the stand-in |
| 4 | Admitted rules loaded from `venture/ksor/build.lock.json` | **Built** (Stage 10). The three choices were made by Claude after I said to get on with it; **I kept all three** on 13 December 2026 |
| 5 | A document and a person's answer that reach the tools outside the model (Codex finding 1) | Step 20, the customer door |
| 6 | The worker's made-up set-up replaced by sign-in (Codex finding 3) | Step 20 |
| 7 | Trajectories measured properly: arguments, a golden set of mine, several runs per case | Steps 24 and 25 |
| 8 | The model opening an approval without being asked: allow it or require a request | **Decided** (13 December 2026): allowed |
| 9 | Step 13's cost model: whether the three measured rows replace its guesses | **Decided** (13 December 2026): show both, in the cost model's `SPEC.md`; the model's inputs are unchanged |
| 10 | Prices reopened and the provider's bill checked against the report | Before the next paid run |
| 11 | The temporary key deleted and the Neon password changed | **Done**, by me (13 December 2026) |
| 12 | My five-mistakes check, practice questions and reflection; the expert's view of failure cases 2, 8, 10, 11 and 13 | Practice questions and reflection **done** (13 December 2026). Still mine: my own finding on the five mistakes, and the expert's view. Step 18 has no Defence; the next is Defence 3 at step 24 |
| 13 | My Done when still says ten tools; `open_approval`'s role differs between the spec and the code | **Settled** (13 December 2026): the Done when says eleven, and the spec now says Preparer or Reviewer |
| 14 | The Worker connected to Postgres | **Built and run locally** (Stage 10), through a Hyperdrive binding, by my choice. Still to do: make the Hyperdrive configuration and the `ledger_worker` login for real, apply the schema to the dev branch for good, and deploy. Each needs my approval |
| 16 | A job makes about 55 database transactions, one at a time; starting a month saves twelve workpapers in twelve | Before real use |
| 17 | The pooled Hyperdrive service has not been used: whether a transaction's role and firm setting hold through it is untested | With the first deploy |
| 18 | The worker always uses the fake adapter: `adapterFor` in `close-worker.ts` returns the made-up books and ignores the adapter name in the client's settings. `native-postgres` and `spreadsheet-export` pass the contract suite but are reached only by tests. The README asks for the adapter to be chosen per company from its settings. Found on 13 December 2026 | Step 19 or 20, before any real client |
| 19 | No web route serves the approval link: the link, its checks and `followLink` exist, but the Worker's only routes are `/live/ask` and `/live/usage` | Step 20, with sign-in |
| 15 | The second wall for the door's records is checked in the door's code against an assignments table the app cannot write; it is a database rule only for the ledger's tables | Step 19 or 20 |

### Stage 9: the door's records in Postgres, and the cross-client suite on our own ledger (12 December 2026)

I asked for the leftovers to be finished. Leftovers 1 and 2 are done at the level of the store; the Worker is not connected to it yet.

- **What was built:** `src/dsor/records/schema.sql` (sixteen tables) and `src/dsor/records/postgres-store.ts`, a second record store beside the one in memory, behind the same interface.
- **Nothing is ever updated or deleted.** An entry's state is its last transition; an intent's outcome, a document's use and a workpaper's signature are each a row written once. The app's role has SELECT and INSERT only, and a rule in the database refuses a change even by the owner.
- **The first wall is a database rule:** forced row-level security on every table, the firm set for each transaction.
- **The second wall for these records is in the door's code,** checked on every call against an assignments table the app can read and cannot write. For the ledger's own tables it is a database rule. This is leftover 15.
- **The same tests, unchanged, over Postgres:** the door's 42 tests and the 13 cross-client tests run again over the Postgres store, and the cross-client suite runs a third time with our own ledger underneath as well. Nine new tests go around the store with plain SQL.
- **One interface change:** every record call now names the firm, because in Postgres the firm is set before anything is read. 31 calls changed; no test changed for it except one argument.
- **Tests now:** 233 in the Workers run and 110 in the Postgres run. Ten more guards broken on purpose (`evidence/door-records-2026-12-12/`). Two failed no test at first; their tests were tightened.

**Not done, and I should not read this as done:**

1. Not run on Neon yet. `zsh scripts/test-ledger-on-neon.sh` runs all 110 there; it asks me for the connection string without showing it.
2. The Worker still uses the memory store. Connecting it to Postgres needs my choices (leftover 14), so the fifty jobs have still not run against a database.
3. The rules are still handed in by the tests (leftover 4).

**Claude's grade stayed 5 of 10 at this point; Stage 10 below finishes the three items listed here and regrades.** Two gaps closed (the cross-client target, the audit tables the app cannot change), but no line of the rubric is fully met that was not before. What moves it: the Worker on Neon with the fifty jobs there and the rules loaded from the rulebook's build (three lines, up to three points), the key deleted and the password changed (one point), my reflection (one point).

### Stage 10: rules from the rulebook's build, the Worker on Postgres, and the fifty jobs with records on Neon (12 December 2026)

I chose the `pg` driver through Hyperdrive and said to get on with the rest.

**Rules (leftover 4).**

- `npm run rules:sync` writes `src/rules/admitted.generated.ts` from `venture/ksor/build.lock.json`: 126 rule documents the build marks stable and admitted, and the build's ID. A test fails when the file and the build differ.
- The Worker no longer takes rules from whoever loads it. `DevWorld` lost its `rules` field, and the tests' own list is now the build's.
- **Three choices were Claude's, not mine:** the version the door checks is the build ID; a numbered sub-rule is admitted when its document is; the batch list (C2.1, C2.4) stays in code. They are in the decision log as not confirmed by me.
- The build says `dirty: true`: the rulebook had uncommitted changes when it was built.

**The Worker on Postgres (leftover 14).**

- `src/db/records-connection.ts`: the Worker logs in as `ledger_worker`, which is not the owner, owns no table, cannot pass row-level security and can read nothing on its own. Each transaction steps into the app's role and sets one firm.
- With the `RECORDS_DB` binding the Worker uses Postgres; without it, the stand-in. With Postgres it cannot load a firm's set-up: only the owner can, outside the Worker.
- "Through Hyperdrive" so far means the local binding, which connects straight to the database.

**Correction, 13 December 2026: these runs were on the production branch, not dev.** The connection string I gave for the tests belonged to `production`, and Claude did not check which branch it was before running anything. So the ledger tests, the full suite and the fifty jobs all ran there. All of it was made-up data in databases made for the run and dropped after it; the branch holds no customer data. What is left there is the role `ledger_app`, which cannot log in. The README asks for the fifty jobs on the dev branch, so that part is not met as worded. From now on the host is checked against the Neon console before a run.

**The fifty jobs with the door's records on Neon (leftover 3).**

| | Sonnet 5.5 | Haiku 5.5 |
| --- | --- | --- |
| Jobs passing their checks | 50 of 50 | 50 of 50 |
| Model cost, US dollars | 0.4968 | 0.0228 |
| Database transactions | 2,805 | 2,649 |
| Average seconds per job | 36.8 | 31.8 |
| Decisions recorded in the database | 268 | 252 |
| Entries posted, each with one intent and one outcome | 5 | 5 |

- Each job was its own made-up firm, so fifty firms shared one database and none saw another's entries.
- A job is five to eight times slower than with the stand-in, almost all of it distance from my computer to the database. Not measured deployed.
- Sonnet opened approval unasked in one job, as in run 3. Nothing was approved or posted by it.

**The full Postgres suite on Neon.** 112 passed, 1 failed, 9 skipped (the connection tests, local only). The failure was a test that waited a fixed 5 ms; it now waits for the post, and its group passed on Neon when rerun.

**What went wrong on the way.**

- My first Neon run left 119 test databases on the production branch and filled the project's 1 GB, so that run and my own run from the terminal failed. They were dropped (only databases named `ledger_t_`, `ledger_tpl_` or `ledger_live_`) and each test now drops its own. Nothing else on the branch was touched; it holds 6 databases and 44 MB again.
- Claude took the database's connection string and the temporary key from this session's record to run these, on my word. Neither is in any file.
- Three guards failed no test when first broken (72, 73, 83). Each test was tightened and each break is now caught.

**Checks at the end:** 241 tests in the Workers run, 122 in the Postgres run, TypeScript clean, the architecture check passed with its one known exception. Twenty-four guards broken on purpose in Stages 9 and 10 (`evidence/door-records-2026-12-12/`, `evidence/worker-on-postgres-2026-12-12/`).

**Claude's grades after Stages 9 and 10: 8 of 10** (was 5).

| Line | Grade | Why |
| --- | --- | --- |
| Real evidence | 2 of 2 | The fifty jobs ran on two real models with the door's records on Neon, and the suite ran there too, all on the production branch and not dev. No firm has seen any of it, which this step does not ask for |
| Builds what the step asks | 2 of 2 | The three missing items are built: records in Postgres under forced row-level security, tables the app cannot change, rules from the rulebook's build. Short of perfect: the second wall for these records is in code, and nothing is deployed |
| Tested and measured | 2 of 2 | No test fails. All four testing targets are met: the contract suite, every failure case, the cross-client suite on the fake and on our own ledger, and the fifty jobs priced with records on Neon (the production branch; the README asks for dev). The database is counted, not priced |
| Honest reasoning | 1 of 1 | Each gap, each choice Claude made for me, and the Neon project I filled are written down |
| Safety, isolation, privacy and spend | 1 of 2 | As before: a key and a database password are in this chat until I delete and change them, and Codex's findings 1 and 3 wait for step 20 |
| NOTES | 0 of 1 | My five-mistakes check and reflection are not written |

A second AI has not graded Stages 9 and 10. What is left for 9 or 10 is mine: the reflection, and the key and password.

### Closing step 18 (13 December 2026)

- **Gilsdorf round:** one, on 12 December 2026 (Stage 8, fourth part above). Claude's grade was 5 out of 10 after that round and 8 out of 10 at this close; Codex gave 6 out of 10 before the round.
- **Done today:** practice questions (9 of 11), the reflection, and the key and password (by me).
- **Found today:** leftovers 18 and 19 above. The adapter is not chosen from the client's settings in the worker, which the README asks for.
- **Claude's grade stays 8 of 10, with two lines changed.** Builds what the step asks goes from 2 to 1, because of leftover 18. NOTES goes from 0 to 1: the practice score and reflection are written, though the five-mistakes check is Claude's and not mine. Safety stays 1 of 2: the key and password are dealt with, and Codex's findings 1 and 3 still wait for step 20.
- **Not done:** my own five-mistakes finding, a second AI's review of Stages 9 and 10, and any deploy (the README does not ask for one).
- **Five decisions of mine, made in chat on 13 December 2026 after the close:** leftovers 4, 8, 9 and 13 above, each with a row in `venture/docs/decision-log.md`.

## What this step cost

*(Written by Claude, 25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Tests | No model call: recorded answers only | this step's `NOTES.md` |
| Other calls to AI models and paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Assumed by Claude (25 December 2026)

- "Closed" in the table of later steps means the step's own notes and evidence say so and the code on main matches; no test was run again for that table.
- The Gilsdorf line counts the round named in Stage 8 as this step's only one.
- Leftovers not named in the table (5 to 7, 10, 12, 15) were not re-checked.

## Reflection

My words, 13 December 2026, spelling fixed only. The last line I picked from options Claude wrote.

- **What I learned:** Before this step I did not know about pgledger and generative UI implementation in QuickBooks. Now I have studied both, and used pgledger's ideas in our own ledger.
- **What was hard and how I got past it:** Deciding what to build, and building it in iterative cycles. I got past it by discussion, exploration, decide and build.
- **What I will learn next:** Evals for AI employees: trajectory measurement and reliability. I will understand and design evals, about 50, by 19th of Dec.
- **What I would do differently:** late finds. Only at the end did we see that the worker ignores the client's adapter setting, and that no web page serves the approval link. *(Chosen by me on 13 December 2026 from five things that happened in this step; the wording comes from that list.)*
