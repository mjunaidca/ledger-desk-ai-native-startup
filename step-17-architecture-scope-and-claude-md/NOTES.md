# Step 17 notes

**Done when**, by 19 December 2026:

1. **The slice is written down.** For an accounting firm, one client company and one month: the worker prepares the month in QuickBooks, proves twelve balances and hands over; nothing posts until the firm's reviewer approves, by exception; the reviewer signs.
2. **The architecture is on one page.** `venture/product/docs/architecture.md` shows my sketch first, the four layers, the three records, and each part marked slice or later.
3. **The scope says no.** `venture/docs/scope.md` lists what it does and at least five tempting features that wait, and financial statements is refused by the evidence rule and logged.
4. **The spec has its failure cases.** `venture/product/spec.md` has at least eight cases traced to an approved rule or a rail; five are marked as open questions.
5. **Permission is asked.** `venture/docs/data-permission.md` holds the request ready to send to a firm.
6. **I can defend it.** I answer three "why not add this" challenges from the evidence I have.

*How this was written (12 December 2026): worked out together. Claude outlined the six items at my request ("Show an outline"; "Use all six items"). The choices are mine: the date, "sent, awaiting reply", "request ready to send" and financial statements as the refused feature. For item 1, I asked Claude to use the wording already in these notes. Items 2 and 6 use the plain versions Claude proposed, which I did not object to.*

*Item 4 changed on 12 December 2026, at my decision ("Yes, change it"): it first read "sent to the expert and awaiting reply". Claude's note: the README's testing target asks for failure cases "checked by your expert"; its submission checklist does not mention the expert. Of the thirteen cases, three stand on rules the expert approved on 10 December 2026 (1, 6, 9), five are system behaviour outside accounting (3, 4, 5, 7, 12), and five are new accounting choices no expert has looked at (2, 8, 10, 11, 13). The expert has not checked these cases as a set. The note for the expert is kept, undated, for when I want those five answers; they carry into step 18 as open questions.*

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Where the step stands (updated 12 December 2026)

**Restarted from scratch on 12 December 2026**, after the Idea gate. On 11 December I pivoted to a tie-out layer for accounting firms ([idea-gate.md](../venture/docs/idea-gate.md), section 3), so this step is planned again for that product. `step-15-done` and `step-16-done` exist, so my tag guard is cleared.

How we work on it (my words, 12 December 2026): "For each section you share facts from previous steps and your suggestions and we work together. Ask questions as needed."

| Stage | State |
| --- | --- |
| 1. The slice | Chosen on 12 December 2026 (see "My candidate slices" below and the decision log). Approval is by exception (my choice of 12 December 2026, on Claude's suggestion) |
| 2. Done when and three risks | Done on 12 December 2026 |
| 3. Architecture (`venture/product/docs/architecture.md`, `venture/product/AGENTS.md`) | My sketch done on 12 December 2026, five lines agreed one at a time. Version 3 of the architecture drafted by Claude from it the same day, confirmed by me, 26 December 2026; it is 291 lines; I decided on 12 December 2026 that the sketch at its top counts as the one page of my Done when ("Sketch counts"). `AGENTS.md` rewritten for version 3 the same day (92 lines, under the README's 120), also confirmed by me, 26 December 2026 |
| 4. Scope (`venture/docs/scope.md`) | Rewritten on 12 December 2026. The evidence rule was accepted, then replaced the same day by "a real engagement needs it"; financial statements refused under both and logged; spreadsheets added as read and prove only |
| 5. Spec (`venture/product/spec.md`) and its failure cases, checked by the expert | Worked out together on 12 December 2026 and confirmed by me as ours ("it's made by us"); thirteen failure cases. `expert-check-failure-cases.md` has the cases and seven questions; not sent yet |
| 6. Sessions and data permission (`venture/docs/data-permission.md`) | Done on 12 December 2026: the request rewritten for a firm, ready to send (retention while a customer, my choice); a session entry added to `venture/product/docs/sessions/log.md`. Wording confirmed by me, 26 December 2026 |
| 7. Scope defence, Codex review, grades, close | Scope defence held on 12 December 2026 (three challenges, see below); practice questions 10 of 11. Codex reviewed it before the fixes; Claude's grades came after them and the version 3 guard tests (below). Deviation paragraphs added on 12 December 2026 at 06:28 UTC, written by Claude at my request (see "Deviations from the README") |

**What exists from before the pivot** (Claude's drafts of 8 to 10 December 2026, written for the README's placeholder slice, a month of books kept and closed for one shop; never confirmed by me): the architecture, spec (19 failure cases), scope, data permission, the boundary check (`npm run check:architecture`, 9 break-on-purpose tests), `research-and-unknowns.md`, `expert-check-failure-cases.md` (never sent) and the experiments in `evidence/` (tenant guards 8 of 8 held; core guards 11 of 11 held). Version 1 is in `evidence/drafts-v1/`. Each draft is kept until its stage is redone, then replaced; the experiments stay as evidence.

### Update, 25 December 2026 (from the repo's files; the 12 December lines are kept as they were written)

| 12 December line | Today | Where to look |
| --- | --- | --- |
| The architecture, `AGENTS.md` and the permission wording | Listed as missing until I confirmed them on 26 December 2026 | This table |
| Tests on Neon "belong to step 18" | Done in step 18: both walls hold on Neon, and one contract suite runs on `fake`, `spreadsheet-export` and `native-neon` | [Step 18 NOTES](../step-18-build-the-durable-worker/NOTES.md), row U3 and the test table |
| Tests against QuickBooks itself | Done in step 45, in Intuit's sandbox: the adapter exists since then, and it is switched off on production. *(Corrected 26 December 2026. This row said that no adapter existed.)* No real company's QuickBooks has been touched | `venture/product/spec.md`, "The job, in one line" |
| Five failure cases need the expert (2, 8, 10, 11, 13); the sheet is not sent | **The expert's view: not done yet.** Two more questions were added for the expert on 18 December 2026. **The behaviour: run again on 27 December 2026, 22:55 UTC, and it does what the spec says:** 45 of 45 tests, 9 of them on these five cases. For case 10 the test records a weak point: a wrong category whose totals agree passes the batch approval, and the reviewer only sees a sample. A passing test shows what our code does, not that an accountant agrees with it | `venture/product/spec.md`, "Still open"; [the run](evidence/failure-cases-2026-12-27.txt) |
| No permission request sent | Not done yet: no firm has agreed to give us its data, so there is nobody to ask. The request's words are ready, and the register in `venture/docs/data-permission.md` has no row | That file, "Requests sent and replies" |
| Codex's finding that no page says where authority comes from at each entry point | Written on 27 December 2026 (Claude, from the code): seven doors, what each can reach and the most it can do. Every door names the test that shows it, and a test fails when a named one is gone. It should have been on the page before step 18 began | `venture/product/spec.md`, "Where authority comes from" |
| "The slice" in `AGENTS.md` said the worker works in the client's QuickBooks | Brought up to date on 27 December 2026 (Claude): our own ledger or an export, with the QuickBooks adapter built, tried in Intuit's sandbox and switched off. The choice of 12 December is kept beside it | `venture/product/AGENTS.md` |
| The deletion path "of step 30" is a gate before real data | Built and tested in step 30, and run on production on 22 December: a made-up firm's records were deleted and every store checked. The last stage, 30 days later, has not run yet | [Step 30 NOTES](../step-30-tenant-walls-and-deletion/NOTES.md) |
| `approve_batch` and `decide_exception` in the spec's tool table | Removed from the chat in step 20; only the month's Workflow writes to the books | [Step 20 NOTES](../step-20-the-customer-door/NOTES.md); decision log, 14 December 2026 |
| Spreadsheet question checked "in my three interviews by 31 December 2026" | Not due yet | `venture/evidence/interviews/` |

Codex's 12 December findings, checked one by one against today's files, are in `evidence/codex-findings-rechecked-2026-12-25.md`.

## Deviations from the README

*I picked the first two at 06:13 UTC on 12 December 2026 and asked for the other three at 06:28 UTC, after Claude suggested them. At my request ("place them"), Claude wrote these paragraphs from the facts listed below.*

**The spec was worked out with Claude, not written by hand.** The README asks for `spec.md` in my own hand. On 12 December 2026 I chose the failure cases from a list Claude drew from the rulebook, so that each case traces to an approved rule or a rail, and confirmed the spec as ours. The effect: the thirteen cases are my choices but not my drafting, and five of them still need the expert's answer.

**The architecture is in `AGENTS.md`, not `CLAUDE.md`.** The README puts the architecture decisions in `venture/product/CLAUDE.md`. By my rule of 8 December 2026 they go in `venture/product/AGENTS.md`, which Codex reads, and `CLAUDE.md` is the single line `@AGENTS.md`, which Claude Code follows; the academy's own `AGENTS.md` works the same way. The effect: both tools read the same decisions, and nothing is lost.

**Five of the thirteen failure cases are not checked by the expert.** The README's testing target asks for failure cases checked by my expert. Eight cases rest on rules the expert approved on 10 December 2026 or on rails outside accounting; five (2, 8, 10, 11, 13) are new choices the expert has not seen. The sheet (`expert-check-failure-cases.md`, and a Word copy made on 12 December 2026) was ready but not sent before the tag. The effect: those five carry into step 18 as open questions, and no code should depend on them until the expert answers.

**Spreadsheets joined the slice against my own evidence rule.** In the scope defence, the partner Claude played said most clients keep their books in Excel; I chose to add spreadsheets as read and prove only ("B feels more personalized and doable", then "C, read and prove"). That broke the evidence rule I had set the same morning: one firm, no data, and a role-play rather than a real firm. The effect: it is logged in the decision log as a deliberate exception, the worker never writes to a spreadsheet, and whether firms' clients really use spreadsheets is checked in my three interviews by 31 December 2026.

**No permission request has been sent.** The README asks for pilot customers' written permission, or the pending requests. No firm has agreed to try Ledger Desk, so there is no one to send it to yet; the request is written and ready in `venture/docs/data-permission.md`. The effect: no real client's data is taken until there is written permission and the deletion path of step 30 is built and tested.

## Facts for my deviation paragraph (the paragraph is mine to write)

- Step 17's prerequisite is step 16, tagged `step-16-done` on 12 December 2026. The drafts of 8 to 10 December were written before that tag and before the gate.
- On 4 December 2026 I chose "no production code until evidence justifies it". On 8 December 2026 Claude's review in this step's thread said that building steps 17 to 24 before the gate breaks that rule, and that the honest label is "building the reference product to learn the stack, on made-up data". I answered "go" at 12:37 UTC. Whether I change the rule, and why, is mine to write (decision log).
- At the first start of this step (8 December 2026) there were 0 interviews and 0 replies from 80 owners reached. At the restart (12 December 2026) the gate is decided: owners gave 0 signals, and the firm side rests on the step 12 talks and the five step 14 sessions ([idea-gate.md](../venture/docs/idea-gate.md)). No firm has yet said a tie-out is a problem; reversal tests A and B are not started. The README asks me to defend the scope "with evidence from our interviews".
- The README's testing target asks for failure cases "checked by your expert". The expert's method has not arrived yet.
- The README asks for pilot customers' written permission, or the pending requests. There is no pilot customer yet.
- The README asks me to write `spec.md` by hand and to sketch the architecture before the AI writes anything. On 10 December 2026 I asked Claude to complete the step; Claude drafted both, left my sketch section empty, and labelled them drafts for me to rewrite or confirm.
- The 19 failure cases of version 2 were never sent. On 12 December 2026 I picked twelve new ones from Claude's list and Claude put the spec on the page around them; I confirmed it as ours. The README asks for my own hand. They are not checked by the expert yet (`expert-check-failure-cases.md` is ready to send).
- `npm test` has one failing test in the runs saved since step 16: the Agents SDK kill test, which step 16 expected and recorded.
- The slice in the 8 to 10 December drafts is the README's Ledger Desk slice. From 12 December the slice is chosen again for the firm product.
- The README puts the architecture in `venture/product/CLAUDE.md`. By my rule (8 December 2026, 04:15 UTC) it goes in `venture/product/AGENTS.md`, and `CLAUDE.md` is only `@AGENTS.md`.

## Market change on the day this step started (8 December 2026, 17:26 UTC; both pages opened that day)

Intuit and Anthropic announced QuickBooks in Claude on 8 December 2026 ([Intuit's press release](https://investors.intuit.com/news-events/press-releases/detail/1336/intuit-and-anthropic-announce-quickbooks-in-claude-frontier-ai-meets-the-trusted-financial-platform-behind-millions-of-businesses), [Claude's article](https://claude.com/resources/articles/intuit-quickbooks-in-claude)). I sent the announcement to Claude at 17:24 UTC.

- **What the pages say it does for an owner:** categorize bank-feed transactions (also in bulk), match them to invoices and bills, reconcile to the bank statement, manage bills, send invoices, name late invoices and draft reminders, answer whether cash covers payroll and bills, and pull profit and loss and cash flow reports. Every change is shown and saved only after the user approves. United States only, on all Claude plans; some features depend on the QuickBooks plan.
- **What they say for accounting firms:** an Intuit Accountant Suite plugin, in beta, United States only: all clients in one place, routine categorizing and reconciling, the firm's own standards of practice applied, and the accountant approving before anything posts.
- **What neither page mentions:** a month-end close, adjusting journal entries, accruals, job costing, a forward cash forecast, books kept outside QuickBooks, or any country but the United States. Not mentioned is not the same as not coming.
- **Intuit's own figures (claims, not checked by us):** more than 85,000 businesses used it in the beta that began in late October 2026, 80% of them more than once; more than 120,000 reconciliations.
- **What this is for us:** step 7's objection 7 (the owner does it themselves in Claude with QuickBooks) is now a shipped product from Intuit itself. It is market evidence, not buyer evidence: no owner or firm has told us anything yet.

## My candidate slices (worked out together, 12 December 2026)

The README asks me to write three candidates before Claude shows any. I did not: I asked Claude to show the full plate and suggest slices first ("Before slice show the full plate and suggest slices and which to pick", my words). So the candidates below came out of our discussion, not from me alone.

| Candidate | What it is | Outcome |
| --- | --- | --- |
| Read-only tie-outs | The worker reads books someone else prepared and proves balances against outside documents. Claude suggested four widths, from three kinds of account (bank, card, loan) to all 27 in the rulebook | Not chosen: I meant the worker to maintain the books, not only read them |
| Twelve tie-outs, read-only | The seven statement tie-outs and the five against the books' own lists | Kept as the "prove" part of the slice |
| The full loop | The worker prepares the month, proves the twelve balances and hands the reviewer the workpapers and breaks | **Chosen by me** |

**The slice:** one client company, one month. The books stay in QuickBooks, which the client owns. The worker prepares the entries, proves the twelve balances and hands over; nothing posts until the firm's reviewer approves, and the reviewer signs. Two ways in: our own QuickBooks adapter (sandbox first; figures count as observed) and a skill over Intuit's connector in Claude (figures count as reported, draft only). A plain CSV loader was kept for tests only. *Changed later the same day (scope defence, challenge 2): spreadsheets joined the slice as read and prove only.*

**How the reviewer approves (by exception):** one batch approval covers entries that follow an approved rule and tie out. Each break, each new vendor and each entry above a limit the firm sets needs its own approval. The limit and which rules count as approved need the expert.

**Two workpaper requirements I brought (12 December 2026, as "also maybe"):**

- "Each workpaper needs: the source document and the date it was pulled, the balance per the books against the balance per the document, the reconciling items, the open items carried from last month, and a preparer field and a reviewer field that the firm signs."
- "Store what you read as it was read: the exact figures pulled from QuickBooks, plus a fingerprint, so the workpaper can be reproduced when the books change later."

Claude's check against the rulebook (D2.1.1, approved 10 December 2026): the account, both balances, the document and the reconciling items with date, amount and age are already there. New in my list: the date the document was pulled, open items carried from last month, and the preparer and reviewer fields. The carried-items line changes what a workpaper must show, so it goes to the expert as a proposed addition to D2.1; it is not a rule until the expert approves it. The pull date, the stored figures and the fingerprint are evidence design, not accounting rules, so they go in the spec (stage 5) and the case file part of the architecture (stage 3).

**Not checked yet:** whether a firm would pay for this; whether firms' clients here use QuickBooks; Intuit's terms for real writes (its app assessment) and whether one firm login covers many client companies; whether the worker's categorizing meets my step 6 quality bar.

## Tempting additions I named (my words, 9 December 2026, 05:55 UTC)

"Scope will be definitely more than accounting. It may want forecasting and financial planning, or financial statements, or maybe the lead outreach system we have designed in step 12."

Claude's note: these are four of the "tempting features that wait" that `scope.md` must list (the README asks for at least five, each with why it waits). None has been asked for by a buyer yet.

## My design requirements (my words, project chat, 9 December 2026, 07:09 UTC)

Written about option b of three I was weighing in the project chat (a signed monthly close as a service). I have not picked an option yet.

"For b it must be designed to evolve to a full accountant role, so going from books to financial statements and different IAS or GAAP standards is easy. It shall be decomposed like the Claude ecosystem. It works within the Claude ecosystem. Now you can use the QuickBooks AI assistant, it costs x, or this, it costs y? And it works on top of QuickBooks while it can work with any system as well? Is this what you are saying? In real, how will accounting roles change, we need to look at this. What QuickBooks and Claude have done is reality, so we need to be honest and real."

## Things that could go wrong (12 December 2026)

*Claude listed seven candidates and picked three; I accepted them ("Your three picks"). The wording is Claude's.*

1. **The slice is built for a buyer who hasn't asked.** No firm has said a tie-out, or a prepared month, is a problem. Reversal test A is not started.
2. **Intuit ships this itself.** Its accountant plugin already does routine categorizing and reconciling in beta.
3. **Categorizing is not good enough.** My step 6 quality bar is unmet, and a wrong category passes a batch approval.

Not picked, still real: firms' clients may not use QuickBooks; Intuit's app assessment may block real writes; the expert's reply may be late; the slice grew today from read-only tie-outs to the full loop.

## Practice questions (answered 12 December 2026)

Practice: 10 of 11
Missed: 2 (Domain 4, objective 4.3; re-read the README's Key concepts)

My answers: 1 B, 2 C, 3 A, 4 A and C, 5 B, 6 D, 7 C, 8 A, 9 D, 10 B, 11 D. **Score: 10 of 11** (scored by Claude against the README's key; the README has eleven questions, though its checklist says ten). I sent my answers in one message before Claude showed any key.

Missed: question 2 (I answered C; the key is D). Domain 4, Building Universal AI Applications, objective 4.3 Foundation, Architecture and Scope on the Reference Stack. The point: writing architecture decisions down keeps every session's choices consistent; the problem it prevents is inconsistency between sessions, not extra features. Re-read: the README's Key concepts.

## Scope defence (started 12 December 2026)

Claude plays a partner at a firm; I answer; Claude gives feedback and never writes my answers.

**Challenge 1 (Claude as the partner):** add a feature that requests and collects documents from the client; "I'd sign up today."

**My answer:** I brought a pasted note (its source not stated; not typed by me in this chat). In short: an "I'd sign up today" is not a sign-up; ask the partner for last month's hours, clients and documents, and what tool they use now; it is a crowded, generic workflow where we have no edge; collecting a statement saves time but does not make the books right; one partner is not evidence and no firm has raised it before; add a question to the interviews on where juniors lose the most time; the tie-out already knows which document each balance needs, so a list of missing documents per client comes out of the core; it moves up if firms rank chasing first with hours attached and one pays.

**Claude's feedback.** Claude asked me to say it in my own words; I decided to keep the note as is ("Keep the note as is", 12 December 2026). So this answer stands as a note I brought, with the two contradictions below left in it.
- Strong: it asks for what happened last month, not for an opinion; it says plainly that no firm has raised this; it treats money or time as the only sign of commitment.
- It contradicts two of my own decisions. It leans on a "service-first plan", which Claude recommended at the Idea gate and I did not choose. Its trigger ("2 of 3 firms ranking chasing first") is not my evidence rule of 12 December (2 firms describing the problem in the last 3 months, one owing me nothing; data handed over; rules approved; fits the core).
- Not from my evidence: that request portals are cheap and already do this; the example of a loan coded as sales.
- Useful and consistent: the list of missing documents is already spec failure case 9 (a missing statement is named, and the balance is not marked proved), so it adds no feature.

**Challenge 2 (Claude as the partner):** "Most of my clients keep their books in Excel, not QuickBooks. If it only reads QuickBooks it is no use to my firm. Add spreadsheets."

**My answer (my words, 12 December 2026):** "Add spreadsheets"

**Claude's feedback.** It gives the partner what they asked for, so the scope is not defended. Against my evidence rule of the same day it fails: this would be one firm, not two; no data has been handed over; and the partner here is Claude playing a role, which is no evidence at all. It also reverses my choice of a few hours earlier to keep the CSV loader tests-only. Claude disagreed plainly and asked me to choose between holding the line and changing the slice on purpose; my choice is recorded below.

**What I chose (12 December 2026):** Claude laid out A (hold the line; run a firm's export by hand through the test loader; Claude's suggestion), B (full spreadsheet support) and C (read and prove only). My words: "While A feels good at end of 2026, B feels more personalized and doable", then "C, read and prove". So this challenge did not end as a defence: it ended as a scope change, logged as a deliberate exception to my evidence rule on the day I accepted it. The scope, architecture, `AGENTS.md`, spec (case 13), the expert sheet (question G) and the permission request were updated by Claude the same day.

**Challenge 3 (Claude as the partner):** "Proving balances is half a job. What my clients' owners actually ask me for every month is the profit and loss and the balance sheet. You already have the proved books, so produce the statements. Otherwise I still need a second tool."

**My answer (my words, 12 December 2026):** "Refuse, cite my rule"

**Claude's feedback.** The call is right and matches what I logged the same day: financial statements fail three of my four tests (`venture/docs/scope.md`). But the answer is four words. It names no evidence in my own words: that three people at local firms said they prepare statements and none called it a problem, that no data has been handed over, that the rulebook has no rule for statements, or what would change my mind.

**Where the defence stands:** of three challenges, one was answered with a pasted note I kept as is (two contradictions with my own decisions), one I conceded and turned into a logged scope change, and one I refused in four words. Defending the scope against three additions is one of the README's build instructions, not one of its two testing targets (those are the failure cases checked by the expert, and one feature refused and logged). Read strictly, one addition was defended and only by naming the rule; the README also asks for evidence from our interviews, and none of the three challenges came from a real firm.

## The evidence rule changed the same day (12 December 2026)

My reflection says I build features during engagements. Claude pointed out that this contradicts the rule I accepted in the morning and laid out two options; I chose to replace the rule ("B, replace the rule"). `venture/docs/scope.md` now has the new rule, and financial statements are refused under it as well, because there is no engagement. My reflection also says I will build slice 1 by 19 December to test in real engagements; my Done when for this step is unchanged and promises documents only, so that build belongs to step 18. `venture/docs/data-permission.md` sets two gates before any real client's data: written permission, and the deletion path built and tested.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Calls to AI models and other paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Independent review and grades (12 December 2026)

**Codex reviewed the step, read-only, and said it doesn't pass yet.** Its full report is in `evidence/codex-review-2026-12-12.md`. Claude then made one round of fixes and did not ask for a regrade (my time-box rule).

**Fixed after the review:**
- The spreadsheet change now appears in every description of the slice (architecture, spec, `AGENTS.md`).
- The reviewer rule now matches rulebook 0.3.1: the reviewer of a month prepared no entry in that month. Claude's draft had a weaker rule (only "not their own correction"). Whether a firm's own reviewer can be the rulebook's reviewer stays question A for the expert.
- The gates before any real data read the same everywhere: written permission, and the deletion path of step 30 built and tested.
- Signing needs no open exception as well as observed or confirmed figures.
- The session log has 13 cases, 7 questions, the spreadsheet decisions and a scan result (0 found).
- The boundary check's output is saved (`evidence/check-architecture-2026-12-12.txt`, 9 of 9).
- Codex said only one rule document names QuickBooks. A recount found 61 of 143 name it, almost always as "QBO", so the figure stays.

**Not fixable by Claude, still open:** the five failure cases that need the expert; a spec in my own hand; a sent permission request; tests against QuickBooks itself and on Neon, which belong to step 18; the commit and tag. (The deviation paragraphs were added later the same day, written by Claude at my request.)

**Claude's grades (Gilsdorf round, SUBMITTING section 9), 8 of 10** (8/10) (one round only, by my time-box rule). **Codex reviewed the step again on 26 December 2026 and found no automatic fail; it graded lower than Claude.** Its report is kept outside Git. It found old lines in the permission page and in the product's own documents; the permission page is repaired, and the fixes to the product's documents wait in a change of their own:

| Line | Score | Why |
| --- | --- | --- |
| Real evidence | 1 of 2 | Real runs a grader can trace: the 10 and 12 December experiments, and Intuit's documentation read for five of the door's operations. The half that is missing needs real people: nothing from a firm supports this slice, and the spreadsheet change rests on a role-play |
| Builds what the step asks | 2 of 2 | The rubric checks the README's "What you will build" list and its submission checklist. Every file on both is there. The spec has thirteen failure cases before any product code, its rules taken from the rulebook my expert wrote and approved (step 8), and approval by exception taken from my prototype sessions (S-02, S-03). The permission item asks for each pilot customer's permission, or the request sent if one is pending: there is no pilot customer yet, so there is none to show, and the file lists the data and holds the request ready. Claude first marked this down, for "not in my own hand" and then for the request not being sent; I challenged both on 12 December 2026 and Claude withdrew them, because neither list asks for the first and the second depends on a pilot customer I do not have. A stricter reading exists: Codex marked the permission item partly met |
| Tested | 1 of 2 | One testing target is met (a feature refused and logged). The other is met in part: eight of the thirteen cases rest on rules the expert approved or on rails outside accounting, which is the number the README asks for; the expert has not checked the cases as a set, and five rest on unanswered questions |
| Honest | 1 of 1 | Each departure, each weak piece of evidence and who decided each choice is written down |
| Safety | 2 of 2 | The version 3 rails were tested on 12 December 2026 in plain Postgres on made-up data: both walls, an approval bound to the exact entry, one post per entry, the reviewer who prepared nothing, labels and spreadsheet books never posted to. 20 of 20 held; 7 guards broken on purpose, each leaked (`evidence/v3-guards-*`). Scan: 0 found. No spending. Not on Neon and not against QuickBooks yet |
| NOTES | 1 of 1 | Done when, the work record, the grades and my three reflection lines are here |

**What keeps two lines at 1, and only I can change:** Real evidence needs something from a real firm (a talk that describes the problem, or the permission request sent). Tested needs the expert's answers on the five new cases.

## Assumed by Claude (10 December 2026 list, with a 12 December update)

*12 December 2026: three lines below are out of date and kept only as a record. The tags for steps 12 to 16 now exist; the slice is mine, not the README's placeholder; and my three talks with local accountants are filed as INT-01 to INT-03 in `venture/evidence/interviews/`. New assumptions from 12 December are in each rewritten file's own list.*

*My rule from 9 December 2026, 06:36 UTC: every file Claude writes or changes lists what it assumed. In this file the list sits above my reflection lines, because the grading rule says `NOTES.md` ends with those.*

- That my "go" on 8 December 2026 at 12:37 UTC meant "start step 17 and build while the gate is open". I haven't yet said in my own words whether I change my 4 December rule.
- That 80 rows marked sent in the tracker means 80 owners reached. Replies are kept in the outreach sheet, which Claude did not read for this file; "0 replies" comes from the outreach thread's count on 8 December 2026 at 11:21 UTC.
- That the two launch pages say what Claude's fetch tool reported. It read stored copies (taken at 13:08 and 15:38 UTC on 8 December 2026) and summarised them; Claude saw my screenshot of the post, not the post itself. "Not mentioned" is judged from those summaries.
- That in my sentence under "Tempting additions" I meant "forecasting and financial planning" and "the lead outreach system we have designed". Claude fixed the spelling from a hurried message and may have guessed a word wrong.
- That in "My design requirements" the spelling fixes kept my meaning, and that "decomposed like the Claude ecosystem" means built from skills, a connector with tools, screens and a plugin. I confirmed that reading on 26 December 2026.
- That none of the four tempting additions has been asked for by a buyer. Claude has not seen notes of my three conversations with local accountants.

- That "everything till 16 ... is done and committed locally" means the step 8 to 16 work in progress is committed, not that steps 12, 14, 15 and 16 are finished: their tags don't exist yet.
- That drafting the spec and the architecture for me, with my sketch and slice left empty, is what I meant by "continue ... this step is completed"; the README and my own rules keep the slice, the sketch, "Done when" and the reflection mine.

- That "redesign fully" meant redesigning Claude's drafts against the later steps and my requirements, not changing my slice or the academy's rails; the slice is still the README's placeholder.
- That a firm's own accountant can be the S08 reviewer for its clients. Rule 0.3 and S08 say a named Ledger Desk person today; this is question A for the expert.
- 12 December 2026, 06:28 UTC: that "place them" meant writing the deviation paragraphs for the two deviations I picked and the three Claude suggested; my rule from 3 December says I write that paragraph, so they are labelled as Claude's.
- 12 December 2026, 06:14 UTC: that "do all changes" was my yes to changing "your" to "my" in two reflection lines, as Claude offered; at 06:23 UTC I asked for "you" to become "I" in the same two lines. The other departures in the facts list below (expert check, permission not sent, spreadsheets against my evidence rule, the known test failure) are still in my notes but not among my picks.

- 25 December 2026: that a line is "not done yet" when Claude finds no file showing it done; I was not asked whether I have since confirmed the drafts, sent the expert's sheet or sent a permission request.
- 25 December 2026: that step 18's and step 30's notes describe what the code does today; Claude read the notes and the adapter folder and ran no test.
- (26 December 2026) The two corrected rows and Codex's second review were written in by Claude, from steps 30 and 45 and Codex's report.
- (27 December 2026) That the authority section belongs in the spec now, though steps 18 to 29 built the doors first. It describes what was built and is not a plan made before the build.

## What I would do differently (my words, 12 December 2026)

"Write mine first"

*Context: I said this when Claude asked what I would change about this step. Among the prompts was that I asked Claude for slices before writing my own three candidates, which the README asks for first.*

## Reflection (my words, 12 December 2026)

- **What I learned:** How to decide the slice, what to build first now. The slice went from read-only tie-outs to the full loop once I said "build ledger" means maintain it.
- **What was hard and how I got past it:** Choosing between holding my evidence rule and adding spreadsheets on the day I set it. I decided to take a different approach by building features during engagements.
- **What I will learn next:** Whether the firms I can reach have clients on QuickBooks or on spreadsheets, from my three interviews by 31 December. By 19 Dec test QuickBooks thoroughly and build slice 1 to test in real engagements.
