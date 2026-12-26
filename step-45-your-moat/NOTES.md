# Step 45 notes

**Done when** (mine, picked on 25 December 2026 from options Claude wrote):

- I can say with evidence whether users would stay if a rival copied us, even if the answer is no.
- Our worker and plain Claude have answered the same 20 or more hard cases, and the result is written down whoever wins.

> **Not tagged yet.** Claude built the parts that need neither me nor my expert on 24 December 2026, while I was away. **It started before I had given my "Done when", my three risks or my first pick.** I gave the "Done when" the day after, when some of the results were already in.

## Three things that could go wrong

*Proposed by Claude at my request, 25 December 2026. I agreed at 14:08 UTC.* *They were meant to be mine and written before the build. They came after it, and two had already happened or been found by then.*

| What could go wrong | What the review and the tests found |
| --- | --- |
| An entry goes to the wrong client's books | Codex found a way it could, before anything was live. Fixed, and tested by taking the guard out |
| Plain Claude does as well as our worker | It has happened, on both sets of AI-written cases |
| Nobody gives us a real case | Still true |

## My guesses and scores

- **The loops I believe drive our growth** (mine, picked from options): an accountant signs a month and then brings another client; and corrections make the next month's work better, so firms stay. Neither is turning yet.
- **The platform to rehearse losing:** Claude's app. *Proposed by Claude at my request, 25 December 2026. I agreed at 14:08 UTC.*
- **Five moat scores, 0 to 3:** niche 1, data 0, workflow 1, distribution 0, choice of model 1. *Proposed by Claude at my request, 25 December 2026. I agreed at 14:08 UTC.*

**Where this differs from the step.** The step asks me to score first, before I see Claude's view, so that Claude's view can't steer mine. I asked Claude to pick instead, and then agreed. So these scores are Claude's reading of the evidence with my yes on it, not an independent second view. The reasons are in [the moat page](../venture/docs/moat.md).

## What was built

*Written by Claude, 24 December 2026, from main `d645ba7`. Nothing is committed, deployed or connected to a real company.*

| Part | Where | State |
| --- | --- | --- |
| Edge-case suite: runner, checks and process | `venture/product/test/edge-cases/`, [how one gets in](../venture/product/docs/edge-cases.md) | Works. **56 hard cases written by an AI playing a CA, checked by a separate AI, and run against plain Claude. Real cases from a working accountant: 0 of 20.** |
| QuickBooks Online adapter | `venture/product/src/dsor/adapters/quickbooks-online.ts` | Passes the shared contract **on our own fake. All 17 checks have also passed in Intuit's sandbox, the last 4 on 26 December 2026** (the version before [the last repair](#codexs-last-review-26-december-2026)) |
| "Month ready to sign" message | `venture/product/src/platform/webhook.ts` | Works, signed, one client's accountant at a time |
| Mirror rule | [architecture](../venture/product/docs/architecture.md) | Written: we mirror nothing |
| Drafts | [integration audit](../venture/docs/integration-audit.md), [growth and platform risk](../venture/docs/growth-and-platform-risk.md), [moat](../venture/docs/moat.md) | Drafts, with my answers of 25 December 2026 in them |
| For me to send | [the expert's sheet](for-the-expert.md) | Not sent |
| For me to decide | [the main decision](main-decision.md) | Decided on 25 December 2026: the hard cases first, then the reviewers' corrections. After the paid test I asked Claude to choose, and it kept that order but counts only real cases. My reason is in it ([decision log](../venture/docs/decision-log.md)) |

## Checks

Run in the cloud on 24 December 2026, on a copy of the code that is not committed.

| Check | Result |
| --- | --- |
| Tests in the Worker's own runtime | 2,192 passed in the full run. One was added after it, and its file passes (24 of 24) |
| Tests on a real database | 870 tests: 868 passed in the full run. The other two passed after a fix, below |
| The whole set again on 25 December 2026, with the block on a second firm, on main `cd3a365` without step 44 | 2,248 Worker tests and 967 database tests, all passed. So did types, architecture, privacy scan and the evaluation tests |
| Architecture check, and the tests that break its rules | Passed, 30 of 30 |
| Connector checks and release gate, no model called | 27 of 27 |
| Types, product and web page | Clean |
| Guards taken out on purpose | [115 of 115 caught](evidence/break-guards.txt), all run again on 26 December 2026 after the last repairs. The first run caught 32 of 34, so two tests were added. Three guard a fix made after a second look: an entry changed in QuickBooks before a lost answer is settled is no longer recorded as posted. Sixteen guard the fixes made after Codex's review, below. Eleven guard my decision that one company serves one firm; [this is its test failing](evidence/two-firms-test-failing.txt) with the guard taken out |
| Hard cases from the AI expert, on a real AI, 25 December 2026 | **Our worker loses to plain Claude: 5 of 26 right, against 20.** It drafted nothing: it asked in all 10 cases that needed an entry, and in 5 of those the whole right entry is inside its question (a separate count, which doesn't change the score). The chat can only draft purchases. The first run of our worker, 0 of 26, was invalid because the test set-up was broken. $2.49 for the three runs. [The score, the cause and what would prove a fix](evidence/hard-cases/README.md). No real cases yet |
| Edge-case suite after the simulated cases got their own place, 25 December 2026 | 48 of 48 passed, then 52 of 52 after the set-up was fixed, and [its first 17 guards caught](evidence/break-guards.txt), with 6 more on the paid run's limit and marks. The marks for the paid comparison were fixed [before any run](../venture/product/docs/edge-cases.md#what-counts-as-beating-plain-claude). It holds 26 cases from the AI expert: 20 our worker can be tested on, 6 our product can't answer yet. Six more are [held out, because our rulebook gives another answer](simulated-cases-vs-rulebook.md). |
| The freed worker, 25 December 2026 | My pick: the worker sees the booked entries, does the accounting and proposes any entry; code guards only safety; a person approves. Built with no AI spend. 2,543 Worker tests passed, and [19 of 19 safety checks caught](evidence/freed-worker/README.md) when taken out. A real AI then used it on 30 new cases, next row |
| Three-way test, 25 December 2026, 30 new cases from the AI expert, $2.96 of the $7.50 I allowed | **Unclear: no sign that our rules help.** Our worker with our rules 29 right, without them 30, plain Claude 30. The cases were too easy for a win. [Result and limits](evidence/three-way-test/README.md) |
| Our worker on a model that isn't Claude, 25 December 2026, GLM-5.3 | **Nothing shown.** Of 30: 8 right, 17 wrong, 1 no answer, 4 not reached. The model never saw the papers, because we hand them over in a form only Claude takes. [What happened, and what it tells us](evidence/second-model/README.md) |
| Losing Claude's app, on staging, 25 December 2026 | **The month finished on our own pages** in under two minutes, with the app refused. It was signed with three open items, one of them a question nobody answered. A person still can't add a client or answer a question there. [What was tried and what was only read](../venture/docs/growth-and-platform-risk.md#the-rehearsal) |
| Moving a booked entry by chat, on staging, 25 December 2026 | **Failed, three tries of three: nothing was proposed.** Our tool asked for a paper's fingerprint that nobody had, and the chat didn't tell the AI which client it was about. Fixed the same day, then repaired on 26 December after Codex's review. **Not yet shown with a real AI on staging.** [What happened](evidence/move-by-chat/README.md) |
| After the repairs of Codex's last review, 26 December 2026 | 2,987 of 2,987 Worker tests pass, and types and the architecture check. The database tests: 1,137 of 1,139 pass on the cloud computer. The other two are script tests that fail there without this change too, and one more test is skipped. The new tests ran on the old code first, and 59 of 314 failed |
| Intuit's sandbox | **Passed 8 of 8 on 25 December 2026, on the second run.** The first got 4 of 8: QuickBooks writes ten cents as `-.10` and we refused that. Fixed, with tests that failed first. A third run then put the whole shared contract there: 13 of 17 checks pass, and the other 4 need two clients with a company each. **With a second practice company all 17 passed on 26 December 2026**: 19 of 19 tests, one run, none skipped, by the bar fixed before it. [All runs, the fault and what is still unproven](evidence/sandbox/README.md) |

The two failures: the built screens were out of date because of files changed here, so they were built again (only their stamp changed); and the test user could not write to a folder on the cloud machine.

**What a preparer can and can't do in our chat, since that fix:**

- **Can:** ask to move an amount of one booked entry from one cost account to another, in a month that is still open. The worker asks back with the exact amount and both accounts, and files it only after a typed "yes". The reviewer decides, and reads "No document", the question, the yes and the preparer's own words.
- **Can't:** correct a month that is signed, approve or book anything, or touch any account that isn't a cost: the bank, a card, undeposited funds, sales tax, loans, what customers owe or what is owed to suppliers.
- **What the preparer says is only a request.** Rule D3.16 asks for evidence of the right treatment, and nothing here claims that a person's word is that evidence. The reviewer must judge it. No accountant has looked at this procedure yet.

## Where this differs from the step

The step says to build the adapter against the vendor's sandbox. There was no Intuit account then, so it was built against a fake we wrote from Intuit's own pages. A fake repeats our reading of those pages, mistakes included. So passing on it proves our side of the door, and nothing about QuickBooks. On 25 December 2026 the shared contract ran in Intuit's sandbox, on Intuit's sample books: 13 of its 17 checks passed. The other 4 need two clients with a QuickBooks company each. On 26 December 2026, with a second practice company, [all 17 passed](evidence/sandbox/README.md#two-companies-all-17-checks). That run was made with the adapter as it was before Codex's last review. One check was added to the adapter after it, so the last version has met only the fake.

**The hard cases.** The step asks for at least twenty real edge cases from the domain expert. On 25 December 2026 I decided to have an AI play the expert, in a separate project, with a second AI checking each case, instead of waiting for a person. Those cases are kept in a file of their own, labelled "AI-simulated expert, not reviewed by a person". They have their own count and never enter the real one, which stays at 0 of 20. In one line: **56 hard cases written by an AI playing a CA, checked by a separate AI, and run against plain Claude. Real cases from a working accountant: 0 of 20.** They can show where our worker and a plain model differ from what an AI expects, but not that either is right, or that a real accountant has met the situation. An AI's cases may also be easiest for an AI, so a good score on them could flatter us. **On 25 December 2026 our worker did worse on them than plain Claude: 5 right of 26, against 20.** So today I can't claim that the hard cases set us apart. This part of the step is therefore not met. A real expert can confirm any of them later, and only then does it count.

## Not done yet

| What | What it waits for |
| --- | --- |
| 20 real cases, and our worker compared with a plain model on them | Working accountants. The comparison is done on the 56 AI-written cases only |
| Rules or skills added for each case we fail | Those cases, then the expert's approval |
| One made-up company switched to QuickBooks | The connect page, and the list below |
| The shared checks at Intuit once more, with the adapter's newest version | One free run on the Mac, before QuickBooks is switched on |
| The page where an owner connects a company | Not built. Nobody can connect QuickBooks today |
| Intuit's production review | Date set: ask Intuit by 5 January 2027 whether a founder in my country may apply. If yes, start by 30 January 2027 |
| A second model that may do our main work | A way to give our papers to a model that isn't Claude. The one run we made couldn't show anything without it |
| Corrections feeding the learning loop | Step 43 |
| The page where a reviewer says what became of an entry that can't be found in QuickBooks. The part of the door behind it is built and tested | Must exist before the adapter is switched on |
| A real AI filing a move that a preparer asks for in the chat | One run on staging, after the repaired version is there |
| Correcting a month that is already signed, by chat | Not built. The reviewer must say how |
| My own grade | The close. Codex's last review is below |

## Codex's review, and what was done about it

Codex read this step on 24 December 2026, before the fixes below, and graded it **3.5 out of 10**. It found three ways an entry could go wrong that would each fail the step outright. The adapter was switched off then and still is, so none of it was ever live. Claude made one round of fixes the same day. Its next look is [below](#codexs-last-review-26-december-2026).

| # | What Codex found | What was done |
| --- | --- | --- |
| 1 | Connecting the client to another QuickBooks company could send an approved entry there | **Fixed.** The company is kept with the draft and with the record made before sending. Every call checks it, the later lookup included |
| 2 | An approval could run out, or its reviewer be removed, while the books were being read | **Fixed.** Both are checked again after the last read, right before the entry is sent |
| 3 | An entry someone had renumbered was recorded as "not posted" | **Fixed.** An entry that can't be found stays "not known". Only a reviewer can settle it, after looking in QuickBooks |
| 5 | The amounts in QuickBooks' first answer were never compared with what was approved | **Fixed.** What QuickBooks says it kept is what is compared. An amount its number format would change is not sent |
| 8 | The duplicate check skipped the middle months of a long window | **Fixed.** Every month in the window is read |
| 9 | A removed address could still get a message, and "never acted on twice" was too strong | **Mostly fixed.** The address is looked up again before every message, and the audit now says the receiver must drop repeats |
| 11 | A real case could rest on an old wording of a rule, and the spend cap was not checked inside a case | **Fixed, one part unproven.** The cap is tested without a model. That it also holds for our worker's own calls must be watched on the first paid run |
| 12 | Three facts in the drafts did not match their sources | **Fixed** |
| 6 | Two firms could connect the same QuickBooks company | **Fixed on 25 December 2026, by my decision: block it.** One company serves one firm at a time, below |

**One of these fixes brought a new fault, found the same evening by the whole test set and put right.** With the new check in place, an approved entry could have gone to other books if the client's settings changed in the middle of a post. An older test failed on it. Now the entry goes to the books it was approved for or nowhere, and that test moves the client after every look at the settings, not only one. The made-up books used in tests also had to say that they have no company. It was never live.

Not fixed, and why:

| # | What Codex found | Why it stays |
| --- | --- | --- |
| 4 | The record made before sending and the proposal are saved one after the other, so they could disagree | True, and older than this step: our own books have it too. It needs a change to the door's storage for every adapter. **To be done before the adapter is switched on** |
| 7 | A renewed key can be lost if saving it fails | Known, and it fails safely: the next call is refused and the owner is asked to connect again |
| 9 | Registering an address twice after a lost answer makes two registrations | It stayed at first. **Repaired on 26 December 2026**, below |
| 10 | The sandbox test is smaller than the shared contract | True then. Since 26 December 2026 the whole contract has passed there, 17 of 17 |
| 10 | The first guard could not have been found by the script | Not so. The script finds it in `api.ts`, and the guard is caught |

## Codex's last review, 26 December 2026

Codex read the whole release on 26 December 2026 and held it. **Step 45 got 4.5 out of 10, or 5.5 with my own lines filled in.** That is below the pass mark of 7, and it is about the code before the repairs below. Codex has not looked again.

Claude checked each finding in the code. The five that held the release were real. Each repair has tests that failed on the old code first.

| What Codex found | What was done |
| --- | --- |
| A correction could be filed in the preparer's name without them asking for it | **Repaired.** The worker asks with the exact amount and accounts. Only a typed "yes" in the very next message files it |
| Accounts that need a form or their own procedure could be moved, and our instructions said that a person's word satisfies rule D3.16 | **Repaired.** Only cost accounts can be moved. The claim is taken out |
| One correction could be drafted twice, by chat and from a paper, and approved twice | **Repaired.** One booked entry has one such correction, however it is drafted. The door checks that, and the booked entry itself, again just before posting |
| A purchase the AI worked out for itself could ride in the batch | **Repaired.** Nothing the AI drafts in our own chat is in the batch any more |
| The same address registered twice got each message twice. Codex says this meets an automatic fail | **Repaired.** The second registration is refused, also when both arrive at the same moment |
| An amount missing from QuickBooks' answer counted as zero | **Repaired for the answer to a post.** The ledger report is on the list below (10) |
| A paper with several entries could be left half drafted, and nobody would see it | **Repaired.** The approval page says how many of its entries are missing |
| A company handed from one firm to another | **Open**, items 8 and 9 below. QuickBooks is off |

**What the repairs cost.** Every expense told in our own chat, and every paper sent there, now needs its own approval. An owner who hasn't saved the secret of a new address must remove the address and add it again.

**Left open, and why:**

| What | Why it can wait |
| --- | --- |
| A reviewer can sign in the moment while the chat is still drafting | The draft stays in the signed month, where nothing can post it |
| The proposal and the record made before sending are two saves, so a crash between them can leave them apart | Nothing is sent again. The entry stands as "not known" until it is looked up. It needs a change to the door's storage, before QuickBooks is switched on |
| An entry from a person's own AI app, or from the month's own worker, can still be in the batch when its rule allows it | The reviewer sees each line of the batch. The server can't tell what an AI read from what it worked out |
| Addresses already registered twice stay so | The owner removes one by hand on their page |
| A message already on its way can't be called back when its address is removed | True of any message |
| A real second correction of the same size, between the same accounts, may be refused | Refusing is safer than booking twice. The reviewer can still make it in the books themselves |


## One QuickBooks company, one accounting firm at a time

My decision of 25 December 2026, in [the decision log](../venture/docs/decision-log.md): a second firm is blocked.

| What happens | What our product does |
| --- | --- |
| A second firm tries to connect a company another firm has | Refused, and nothing is changed. It is told that another firm has it, never which one |
| Two firms connect one company at the same moment | The database lets one in. Tried ten times, with separate connections: one firm each time |
| A client changes firms | The old firm disconnects first, or someone at the client removes Ledger Desk in QuickBooks. Then the new firm can connect |
| Intuit does not answer while a firm disconnects | We delete our copy of the sign-in and free the company anyway, and say that Intuit did not confirm |

What it costs, and what it does not cover:

- An old firm that won't disconnect can only be passed by someone at the client removing Ledger Desk inside QuickBooks. We notice that only when the old firm next calls QuickBooks through us. If it makes no call, the new firm waits until we free the company by hand. No page or script for that exists yet.
- It stops two firms that both use Ledger Desk. It can't stop another firm, or the client, typing into QuickBooks directly.
- An entry already on its way when the old firm disconnects still lands, once.
- No page calls any of this yet, and the adapter is still switched off.

**Before QuickBooks is switched on** (1 to 7 from a second Claude reading, 25 December 2026; 8 to 11 from Codex, 26 December 2026. Each was checked in the code by Claude, and none can happen while the adapter is off):

1. Look at the connection and at who holds the company as the very last step before an entry is sent. Today there is a moment between that look and the sending.
2. Stop, or warn about, a disconnect while entries are approved, on their way or with an unknown outcome. Today an entry with an unknown outcome is left behind. It stays unknown until a reviewer has looked in QuickBooks.
3. Compare the company again when a person signs, not only its number in the settings, and cancel old approvals when a firm disconnects.
4. Keep a lasting record of which firm held a company, and when.
5. Give us a way to free a company by hand, also when the firm itself is leaving.
6. End our permission at Intuit when a client's company is replaced by another one.
7. Say on the approval page which company an entry goes to.
8. Stop the old firm's last call at a handover. A call that already holds the old sign-in can still send after the firm has let the company go (`api.ts`, `connection.ts`).
9. Free a company whose access was ended inside QuickBooks, also when the old firm never calls again. Today the new firm would wait for ever.
10. Look at how Intuit writes a voided line, then decide what an empty amount in the ledger report means. Today it counts as zero, and only a report that no longer balances is refused.
11. Close the moment between our last look at a booked entry and the sending of its correction. Someone could change it in QuickBooks in between.

**Before this step is released**, one new part must be run on the database: `venture/product/src/dsor/one-firm.sql`, by the usual set-up script. It adds one table and changes no old one.

## The interview (mine)

*25 December 2026. My picks from options Claude wrote out of this step's events.*

1. **The problem this step solves:** we believed we were better than plain Claude and had never tested it.
2. **Which firm has that problem:** none I can name yet. We wrote to 117 firms and nobody replied.
3. **Why they would pick us over Claude with QuickBooks:** today they wouldn't, for the accounting itself.
4. **What I don't know that could change the plan:** whether real, messy work shows a difference between us and plain Claude.
5. **What scares me most:** that I keep building instead of getting one real firm.

**What we agree on** (Claude's summary): 1. We have no moat today. 2. Only real cases count from now on. 3. One firm finishing one real month matters more than more building. 4. We stay inside QuickBooks and the AI apps for now. 5. Our weakest point is data: no real client, so no real corrections.

**The three biggest unknowns** (Claude's summary): whether real work shows any difference; whether any firm would pay for proof of who approved what; whether Intuit lets in a founder from my country.

## What this step cost

| What | Real money | Source |
| --- | --- | --- |
| Hard cases, three runs on 26 cases | $2.49 | [The runs' own count](evidence/hard-cases/README.md) |
| Three-way test on 30 cases | $2.96 | [The runs' own count](evidence/three-way-test/README.md) |
| Intuit's sandbox | $0 | Practice companies are free |
| Second model, three examples and 30 cases | $2.50 of the $3, from the Cloudflare account | [The runs' own count](evidence/second-model/README.md) |
| **Paid in all, with the rehearsal below** | **$7.98** | Worked out by our code from the tokens used and the public prices. The bill itself was not opened for this |
| Cut-off rehearsal on staging | $0.03 of the $1 | [The run's own count](evidence/cut-off-rehearsal/run-2026-12-25.txt) |

The building, the reviews and the AI that wrote the cases ran inside my Claude and ChatGPT plans. What that would have cost by itself: not recorded.

## Practice questions

Practice: 11 of 14 (25 December 2026; my answers, marked by Claude from the key). Missed: 3, 10 and 14, all Domain 3, objective 3.2, The Moat.

## Grades

Not graded yet. A grade now would only measure the half that is built.

## Assumed by Claude

- A case the simulated expert drafted doesn't turn CI red when our worker misses it, because no person has said its answer is right.
- A QuickBooks company is told apart by its number and by which Intuit service it is on, sandbox or live.
- A reviewer who has looked in QuickBooks may settle an unknown outcome alone. The page can ask for a second person if I want one.
- "Max work" (my words, 24 December 2026) covers building before my "Done when". The step's decisions stay mine.
- The decision log has eight rows for this step, all of 25 December 2026.
- "picks ok" covers all of Claude's picks in one list: the risks, the platform, the scores, the weakest moat, the thresholds, the pivot, the answer to the rival and the date for Intuit.
- "Block" also covers a client's own two entries in one firm, which was refused already.
- Removing Ledger Desk inside QuickBooks counts as disconnecting the old firm.
- A typed "yes" to our exact question shows that the preparer asked for that move, and nothing about whether it is right.
- Cost accounts are the ones numbered 5, 6 or 7, as in our own chart.
- Codex's score of 4.5 stands until Codex looks again. Claude did not regrade its own repairs.

## Reflection

*I chose these three lines, and my journey line, on 25 December 2026 from options Claude offered.*

- What I learned: I used to think our rules were the moat. Now I think the moat is what real firms teach us, and no firm has taught us anything yet, because the worker did as well without them.
- What was hard and how I got past it: Seeing our worker lose 5 to 20. I got past it by asking why it lost instead of defending it, and freeing the worker.
- What I will learn next on my own: I will get one firm to finish one real month by 30 January, and I'll know it worked when the firm asks for a second month.
