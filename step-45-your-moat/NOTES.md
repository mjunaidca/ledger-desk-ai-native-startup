# Step 45 notes

**Done when** (mine):

> **Not finished, and not to be tagged yet.** Claude built the parts that need neither me nor my expert on 24 December 2026, while I was away. It started before I had given my "Done when", my three risks or my first pick.

## Before the build: three things I think could go wrong (mine)

1.
2.
3.

## My guesses, before reading Claude's drafts (mine)

- The loop I believe drives our growth:
- The platform I would least like to lose:
- My five moat scores, 0 to 3: niche, data, workflow, distribution, choice of model:

## What was built

*Written by Claude, 24 December 2026, from main `d645ba7`. Nothing is committed, deployed or connected to a real company.*

| Part | Where | State |
| --- | --- | --- |
| Edge-case suite: runner, checks and process | `venture/product/test/edge-cases/`, [how one gets in](../venture/product/docs/edge-cases.md) | Works. **0 of 20 real cases** |
| QuickBooks Online adapter | `venture/product/src/dsor/adapters/quickbooks-online.ts` | Passes the shared contract **on our own fake. In Intuit's sandbox, 13 of its 17 checks pass, and the other 4 can't be shown there** |
| "Month ready to sign" message | `venture/product/src/platform/webhook.ts` | Works, signed, one client's accountant at a time |
| Mirror rule | [architecture](../venture/product/docs/architecture.md) | Written: we mirror nothing |
| Drafts | [integration audit](../venture/docs/integration-audit.md), [growth and platform risk](../venture/docs/growth-and-platform-risk.md), [moat](../venture/docs/moat.md) | Drafts. My parts are empty |
| For me to send | [the expert's sheet](for-the-expert.md) | Not sent |
| For me to decide | [the main decision](main-decision.md) | Decided on 25 December 2026: the hard cases first, then the reviewers' corrections ([decision log](../venture/docs/decision-log.md)) |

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
| Guards taken out on purpose | [65 of 65 caught](evidence/break-guards.txt), run again on 25 December 2026. The first run caught 32 of 34, so two tests were added. Three guard a fix made after a second look: an entry changed in QuickBooks before a lost answer is settled is no longer recorded as posted. Sixteen guard the fixes made after Codex's review, below. Eleven guard my decision that one company serves one firm; [this is its test failing](evidence/two-firms-test-failing.txt) with the guard taken out |
| Hard cases from the AI expert, on a real AI, 25 December 2026 | **Our worker loses to plain Claude: 5 of 26 right, against 20.** It drafted nothing: it asked in all 10 cases that needed an entry, and in 5 of those the whole right entry is inside its question (a separate count, which doesn't change the score). The chat can only draft purchases. The first run of our worker, 0 of 26, was invalid because the test set-up was broken. $2.49 for the three runs. [The score, the cause and what would prove a fix](evidence/hard-cases/README.md). No real cases yet |
| Edge-case suite after the simulated cases got their own place, 25 December 2026 | 48 of 48 passed, then 52 of 52 after the set-up was fixed, and [its first 17 guards caught](evidence/break-guards.txt), with 6 more on the paid run's limit and marks. The marks for the paid comparison were fixed [before any run](../venture/product/docs/edge-cases.md#what-counts-as-beating-plain-claude). It holds 26 cases from the AI expert: 20 our worker can be tested on, 6 our product can't answer yet. Six more are [held out, because our rulebook gives another answer](simulated-cases-vs-rulebook.md). |
| Intuit's sandbox | **Passed 8 of 8 on 25 December 2026, on the second run.** The first got 4 of 8: QuickBooks writes ten cents as `-.10` and we refused that. Fixed, with tests that failed first. A third run then put the whole shared contract there: 13 of 17 checks pass, and the other 4 need two clients with a company each. [All runs, the fault and what is still unproven](evidence/sandbox/README.md) |

The two failures: the built screens were out of date because of files changed here, so they were built again (only their stamp changed); and the test user could not write to a folder on the cloud machine.

## Where this differs from the step

The step says to build the adapter against the vendor's sandbox. There was no Intuit account then, so it was built against a fake we wrote from Intuit's own pages. A fake repeats our reading of those pages, mistakes included. So passing on it proves our side of the door, and nothing about QuickBooks. On 25 December 2026 the shared contract ran in Intuit's sandbox, on Intuit's sample books: 13 of its 17 checks passed. The other 4 need two clients with a QuickBooks company each and have passed only on the fake, so this part of the step is met in part.

**The hard cases.** The step asks for at least twenty real edge cases from the domain expert. On 25 December 2026 I decided to have an AI play the expert, in a separate project, with a second AI checking each case, instead of waiting for a person. Those cases are kept in a file of their own, labelled "AI-simulated expert, not reviewed by a person". They have their own count and never enter the real one, which stays at **0 of 20**. They can show where our worker and a plain model differ from what an AI expects, but not that either is right, or that a real accountant has met the situation. An AI's cases may also be easiest for an AI, so a good score on them could flatter us. **On 25 December 2026 our worker did worse on them than plain Claude: 5 right of 26, against 20.** So today I can't claim that the hard cases set us apart. This part of the step is therefore not met. A real expert can confirm any of them later, and only then does it count.

## Not done yet

| What | What it waits for |
| --- | --- |
| 20 real cases, and our worker compared with a plain model | The expert, then my yes to a small paid run |
| Rules or skills added for each case we fail | Those cases, then the expert's approval |
| The last 4 of the 17 shared checks in Intuit's sandbox, and one made-up company switched to QuickBooks | A second practice company, and the connect page |
| The page where an owner connects a company | The same |
| Intuit's production review started, or a date set | Me |
| The cut-off rehearsal on staging | Staging free, and my yes |
| A second model that may do our main work | Real cases, then my yes to a paid run |
| My scores, thresholds, pivot decision, answer to the rival | Me |
| Corrections feeding the learning loop | Step 43 |
| The page where a reviewer says what became of an entry that can't be found in QuickBooks. The part of the door behind it is built and tested | Must exist before the adapter is switched on |
| Interview, grades | Me, at the close |

## Codex's review, and what was done about it

Codex read this step on 24 December 2026, before the fixes below, and graded it **3.5 out of 10**. It found three ways an entry could go wrong that would each fail the step outright. The adapter was switched off then and still is, so none of it was ever live. Claude made one round of fixes the same day. Codex has not looked again.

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
| 9 | Registering an address twice after a lost answer makes two registrations | The owner sees both and can remove one. The receiver gets each message twice until then |
| 10 | The sandbox test is smaller than the shared contract | True then. Since 25 December a second file runs the whole contract there: 13 of 17 pass, 4 can't be shown |
| 10 | The first guard could not have been found by the script | Not so. The script finds it in `api.ts`, and the guard is caught |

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

**Before this step is released**, one new part must be run on the database: `venture/product/src/dsor/one-firm.sql`, by the usual set-up script. It adds one table and changes no old one.

## Practice questions

Practice: 11 of 14 (25 December 2026; my answers, marked by Claude from the key). Missed: 3, 10 and 14, all Domain 3, objective 3.2, The Moat.

## Grades

Not graded yet. A grade now would only measure the half that is built.

## Assumed by Claude

- A case the simulated expert drafted doesn't turn CI red when our worker misses it, because no person has said its answer is right.
- A QuickBooks company is told apart by its number and by which Intuit service it is on, sandbox or live.
- A reviewer who has looked in QuickBooks may settle an unknown outcome alone. The page can ask for a second person if I want one.
- "Max work" (my words, 24 December 2026) covers building before my "Done when". The step's decisions stay mine.
- The decision log has three rows for this step, all of 25 December 2026: one firm for each QuickBooks company, the main decision, and the AI that plays the expert.
- "Block" also covers a client's own two entries in one firm, which was refused already.
- Removing Ledger Desk inside QuickBooks counts as disconnecting the old firm.

## Reflection

- What I learned:
- What was hard and how I got past it:
- What I will learn next on my own:
