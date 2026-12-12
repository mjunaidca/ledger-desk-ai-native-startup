# Step 18 notes

**Done when**, by 19 December 2026 (worded by Claude at my request):

1. the worker runs on Pi Durable, one Durable Object per conversation, with the spec's ten tools each defined once;
2. every tool reaches the books only through the door, with three adapters (our own ledger, an export reader for a QuickBooks or spreadsheet file, and a fake) passing one contract suite; *(changed by me on 12 December 2026: it first named four adapters, with a QuickBooks test company; our own QuickBooks adapter moved to step 45)*
3. all sixteen failure cases and the four hard tests pass, including a crash after a post that never posts twice;
4. an approval waits through a signed, expiring link with nothing running;
5. fifty made-up jobs are priced against my step 13 model.

**How we work on this step:** Claude and I work on it together. I make the decisions; Claude builds, tests, breaks and argues against my picks. Sections marked "my words" are mine, with only spelling fixed.

## Where the step stands (Claude, 12 December 2026)

Started on 12 December 2026, after `step-17-done`. The plan below was proposed by Claude and finalized by me ("Now finalized").

| Stage | State |
| --- | --- |
| 1. My Done when and three risks | Done: the Done when is Claude's wording that I chose, with my first version kept under it; the three risks are Claude's picks, which I accepted |
| 2. Setup: Intuit sandbox, Neon dev branch, one made-up client loaded each way | Not started. The Intuit developer account is mine to create; keys go in my terminal, never in chat |
| 3. Tests first: the thirteen failure cases and the hard tests, shown failing, committed before any code | Not started |
| 4. The door, the fake, spreadsheet and native adapters, and the contract tests (no network needed). Starts with a wider search of open-source ledgers (U7) and a one-page ledger sketch for me to decide on | Not started |
| 5. The worker: read, prepare, prove the twelve balances | Not started |
| 6. Approval by exception through a signed link | Not started |
| 7. ~~The QuickBooks sandbox adapter~~ Moved to step 45 by my decision on 12 December 2026. In its place: one made-up QuickBooks export run through the export reader | Not started |
| 8. Fifty jobs priced, my five-mistakes review, the design argument, the close | Not started |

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
| U3 | Whether the two walls hold through Neon's driver from a Worker, not only in local Postgres | 4 | The 20 guard tests rerun on the Neon dev branch | Open |
| U4 | What Intuit's sandbox does on a repeated create, a closed period and a revoked sign-in | 7 | Three sandbox runs, output kept as evidence | Open |
| U5 | Whether a recorded model answer can stand in for reading a receipt image | 3 | The case 16 tests | Open |
| U7 | Whether an open-source ledger, or an open-source AI-native ledger, exists that we should build on top of, or study and then build our own. Read so far, documentation only: pgledger (three SQL files, MIT licence, built around transfers between two accounts, no company column) | 4 | My instruction: at stage 4, search open-source projects more widely before any ledger design, read the code of the closest ones, then I choose: build on top, or study and build | Open |
| U8 | Whether a firm can use Intuit's own connector inside Claude, so we need no QuickBooks adapter of ours yet | 2 | Searched on 12 December 2026 (search results only, pages not opened by me): Intuit's launch post says the QuickBooks connector is available in the US on all Claude plans, and the Intuit Accountant Suite plugin is in beta in the US; a secondary source says the accountant plugin needs an Accountant Suite plan. Its terms for passing figures to another tool are not read. Claude's caution: the accountant plugin is described as reconciling statements with the accountant's approval, which overlaps the proof we plan to sell | Partly: available in the US; terms open. The overlap was read in more depth the same day and is large: see `research-and-unknowns.md`, "Intuit's plugin and connectors" |
| U9 | Whether our server may connect to Intuit's public MCP server as a client, so a QuickBooks adapter could be built on it (my idea) | Step 45 | Read Intuit's connector terms and try the sign-in from a server of ours in its sandbox | Open; not this step |
| U6 | Time: the README says about 18 hours for two adapters and five tools; this slice has four adapters and ten tools | All | Hours noted per stage | Open |

## What I did

- **12 December 2026:** the two foundations step 16 did not choose were moved out of the product's test run (my decision, on Claude's suggestion). `npm test` now runs Pi Durable only: 14 of 14 pass. `npm run test:comparison` runs the other two: 9 of 10, the OpenAI Agents SDK failing its kill test as step 16 recorded. No test was removed or changed: 14 + 10 is the same 24.


## The five mistakes of 33.8, checked by me

## Reflection (mine to write)

- What I learned:
- What was hard and how I got past it:
- What I will learn next:

### Stage 3: tests first (12 December 2026)

Claude wrote the tests before any product code. `npm test` in `venture/product`: **136 new tests, all failing; the 14 tests from step 16 still pass**. The type check is clean and `check:architecture` still passes. The run is saved in `evidence/tests-first-2026-12-12/red-run.txt`.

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
3. **The worker's test surface is Claude's guess** (`src/worker/contract.ts`). If Pi's API needs a different shape at stage 5, the file and the hard tests change together and the change is shown.

### Stage 4, first part: the door, two adapters, proving and the expense tool (12 December 2026)

**My decision:** our own ledger is built by us, as four tables, not on top of pgledger (decision log, 12 December). The search behind it is in `research-and-unknowns.md`.

Claude then built, against the tests already committed: the door (`src/dsor/door.ts`), its records (`store.ts`, in memory for tests), the fake adapter, the export reader, the signed link, proving a month, the batch sample and the expense tool. `npm test`: **118 pass, 32 fail**. The 32 are our own ledger (23) and the worker's hard tests (9), neither built yet. The type check and `check:architecture` pass. Runs are in `evidence/door-2026-12-12/`.

**Guards broken on purpose:** eight, one at a time; a test failed for each (`evidence/door-2026-12-12/broken-guards.txt`). The first try at break 5 failed no test, because a second guard (the compare-and-set on the proposal's state) still held; with both removed, the test failed.

**One test changed after it was committed:** the batch sample now takes the firm as well as the client (`test/failure-cases.test.ts`, two calls), because a sample must be walled by firm too.

**Assumptions by Claude that need a person:**

1. A workpaper can be signed only when its balance is proved; one with a break cannot. This is an accounting choice for the expert.
2. An expense from a bill is credited to accounts payable (20000) under rule C2.1. Both are placeholders for the expert.
3. Each reconciliation proves one account. A client with two bank accounts needs this set per client; not built.
4. An approval counts for 14 days. The number is Claude's.
5. The in-memory records refuse changes to a decision only because they offer no way to make one. The real guard is the database rule, tested when the Neon tables are built.

### The swapped-column gap: three known balances (12 December 2026)

**My decision:** before an export's figures can be confirmed, the reviewer is shown cash, receivables and payables as the mapping reads them, and ticks that each reads correctly (decision log, 12 December).

Claude wrote six tests first (five failed, one already passed because it only shows the gap), then the code: `mappingCheck` and `confirmMapping` on the door, and `confirmSource` now refuses until the mapping is ticked. A changed mapping must be ticked again. `npm test`: **124 pass, 32 fail** (our own ledger and the worker, not built yet). Two more guards broken on purpose, each caught. Runs are in `evidence/door-2026-12-12/`.

- **One more committed test changed:** case 8's "export confirmed, then signed" test now ticks the mapping first, because the new rule requires it.
- **Assumption by Claude:** the three accounts are 10100, 11000 and 20000 unless the client's settings say otherwise. The tick proves only that a person looked; it does not prove the balances are right.

### Stage 4, second part: our own ledger (12 December 2026)

Claude built the ledger I chose: tables and guards in `venture/product/src/dsor/adapters/native/schema.sql`, and the adapter in `native-neon.ts`, which only reads and inserts. It passes the same contract as the fake and the export reader.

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

Claude built the close worker: one Durable Object per conversation on Pi Durable (`venture/product/src/worker/close-worker.ts`), with the ten tools defined once in `src/tools/index.ts`. Every tool goes through the door. Pi's and Lifecycle's installed documentation was read first.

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

**Assumed by Claude, for me to confirm or change:**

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

Each exception now gets its own signed link, beside the one link for the batch. Claude built it tests first (`evidence/exception-links-2026-12-12/`).

- **Tests:** 163 in the Workers run and 32 on our own ledger, all passing. Six tests were written first and seen failing.
- **What the links do:** the batch link decides only the batch; an exception's link decides only that entry; each is one-use; at the deadline the alarm marks what nobody decided as expired, through the door.
- **Guards broken on purpose:** seven, all caught.
- **A real catch on the way.** A reply still carried the recorded model's "sent to the books" beside a tool's "not approved". The rule is now stricter: when any tool reports a fact, the facts are the whole answer and the model's sentence is dropped.
- **A test I corrected:** I had guessed the made-up exception's ID as `prop_2`; it is `prop_3`. Only the ID in the test changed.

**Not built, and waiting on a decision of mine:** the page a reviewer's link opens. Until sign-in exists (step 20), a route cannot know who is following a link. Whether the link alone is enough, or the reviewer must also be signed in, is my choice to make.

### Stage 7: one made-up QuickBooks export through the export reader (12 December 2026)

At my request Claude opened Intuit's own sample company in my Chrome and exported four reports as CSV, as of 30 November 2026: Trial Balance, General Ledger, A/R Aging Detail and A/P Aging Detail. I signed in myself. The reader was then built against the real Trial Balance layout, tests first (`evidence/quickbooks-export-2026-12-12/`).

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

**Assumed by Claude, for me to confirm or change:**

1. In an export with no account numbers, the account's full name is its ID (`Truck:Original Cost` style). So each client needs its own list of which account each of the twelve reconciliations proves. Today the documents carry that; there is no per-client setting yet.
2. A new refusal reason, `WRONG_EXPORT`, reaches the caller as `VALIDATION_FAILED` with the reason in words.

**Not done, and not claimed:**

1. **The General Ledger report is not read yet.** It is refused with a plain reason. Its sub-accounts are nested and its amounts need each account's type for their sign.
2. Nothing was written to any QuickBooks company of mine or a client's.

### Stage 7, continued: aging reports, account numbers and Neon (12 December 2026)

I asked why the aging reports, the General Ledger, account numbers, Intuit's connector and Neon were left out. Claude's answer: my Done when did not need them, so it kept to the slice. I said we need them, so:

- **Aging reports: read.** The A/R and A/P Aging Detail reports are read item by item and checked against their own TOTAL row. Days past due are counted in code to the month's last day; the report's own "Past due" column counted to the export day. Intuit's sample files tied to the Trial Balance: 20 receivable items and 5 payable items.
- **Account numbers: seen and handled.** Claude turned account numbers on in Intuit's sample company and numbered its bank account. QuickBooks prints `10100 Checking` in one cell and leaves an unnumbered account's name alone. The reader keeps the whole label as the account's ID and never splits it by guess, because a name can itself begin with digits.
- **Our ledger's guards on Neon: 12 of 13 held** (`evidence/neon-2026-12-12/ledger-guards-on-neon.txt`). The schema is on the `dev` branch of my `ledger-desk` project. The one that did not hold is a finding: on Neon the owner role bypasses row-level security even when it is forced. Both walls hold for `ledger_app`, the role the Worker uses.
- **Tests:** 182 in the Workers run and 32 on our own ledger. Fifteen guards of the reader broken on purpose in all.

**What Claude changed outside the repo, at my request:**

1. In Intuit's sample company: account numbers turned on, and the bank account given the number 10100. The sample company is Intuit's and resets itself.
2. On Neon's `dev` branch: six ledger tables, four functions, the triggers, the policies and the role `ledger_app`. No rows.
3. Six files in my Downloads folder. One, the chart of accounts export, was downloaded by a mis-click on the wrong icon; it turned out to be useful.

**Still open:**

1. **The General Ledger reader.** What it needs is now known: the nested layout, and the chart of accounts export for each account's type.
2. **Intuit's connector: read once, not wired.** I confirmed its company holds only made-up data. Claude made five reads and no writes (`evidence/intuit-connector-2026-12-12/what-the-connector-gives.md`). Both aging reports tied to the Trial Balance. It gives each account an ID and a type, which the export lacks. Its company has no November activity and no bank balance, so it cannot replace the made-up client. A connector adapter behind the door is not built.
3. **The Worker on Neon:** a connection string in my own environment, tables for the door's records, and the 32 ledger tests run against Neon.
4. Each client still needs its own list of which account each reconciliation proves.
