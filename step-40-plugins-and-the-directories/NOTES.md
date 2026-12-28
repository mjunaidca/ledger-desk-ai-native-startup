**Done when** (my pick, 24 December 2026): Done when the plugin installs and both commands work for a made-up firm, an unpaid firm gets no paid work in 10 of 10 tries, and a screenshot shows that Claude's form accepted our submission. I will submit to ChatGPT by 31 January 2027, because OpenAI refuses trial or demo plugins, and today a stranger can only use our made-up client.

*I changed this sentence on 24 December. It asked for both directories before. The earlier wordings are in this file's Git history.*

# Step 40 notes

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Before the build (my answers, 24 December 2026)

**Main decision, first pick:** Claude and ChatGPT, as soon as the packages are ready. "this means we make all public pages as well". **Final pick:** the same. "we submit now and that is all". The options and Claude's argument are in the [decision log](../venture/docs/decision-log.md).

**What stays free:** the sample client and a firm's first signed month, as today.

**What could go wrong**:

| My worry | What the reviews and the walk-through found |
| --- | --- |
| "You submit and miss something" | It nearly happened: Codex found that a typed owner's email would have opened real books, two people at the same moment could pass the limit, and the rules tables were out of date |
| "Getting live takes time" | It did: two production releases, and a form filled in twice. Submitted on 25 December; the form says a review can take a few weeks |
| "We don't know how to rank or show value to customers who land on their own" | Still open. The directory shows health, rank and usage only once the listing is live |

## Where it stands (25 December 2026)

**Live:** https://ledger-desk-prod.mr-junaid-ca.workers.dev (version `a7ba3d74`, commit `cd3a365`, released 25 December 2026, 02:21 UTC)

| Part of the step | Now |
| --- | --- |
| Both directories' rules | Read by Claude on 24 December: [Claude](../venture/docs/listing/claude/rules.md), [ChatGPT](../venture/docs/listing/chatgpt/rules.md) |
| Plugin | [First version](../venture/plugin/) with a `get-started` skill that walks a new person through one month, two commands and the connector. `claude plugin validate` passes. On 24 December it still named the privacy page as missing; checked on 25 December 2026, it no longer does: [`plugin.json`](../venture/plugin/.claude-plugin/plugin.json) gives the live privacy page's address. Tried on staging in Claude Code on 24 December, from a folder on this computer: it installs, and [both commands and the skill work](evidence/staging/plugin.md) for made-up firms |
| Licence of the plugin | `plugin.json` says MIT, and the plugin's folder holds no licence text of its own. Before the plugin gets a public repository it needs one, with the owner's name, which is mine to give. *(Row added on 28 December 2026.)* |
| Shared skill in the plugin | **In it since version 0.2.0, 28 December 2026.** Our expert approved the text on 27 December, as I reported ([step 39](../step-39-skills-over-mcp/NOTES.md)). The plugin holds an exact copy, and a test compares it with the approved text ([changelog](../venture/plugin/CHANGELOG.md)). Version 0.2.0 was not tried in an AI app and is released nowhere. The marks below are from before it |
| ChatGPT package | **Built and checked against OpenAI's written limits, not submitted, and never tried in ChatGPT** ([what was checked](evidence/chatgpt-package-27-dec.md)). It still needs the video's address and the countries. The account for OpenAI's reviewer has its [steps](../venture/docs/listing/chatgpt/reviewer-account.md) and isn't made |
| Paid check | Unpaid firms are refused by the server in both apps ([tests](../venture/product/test/api/billing.test.ts)). In ChatGPT the refusal carries no payment link, because its rules forbid one. The step asks for the link; Claude's app still gets it. [One test](../venture/product/test/billing/every-tool.node.ts) calls every tool ten times as an unpaid firm (no month started, nothing drafted) and once as the same firm after it paid (both work). It is a test with a made-up firm on this computer, not yet a try with the installed plugin |
| Open sign-up, made-up client only | On for staging and production since 24 December ([first release](evidence/production-deploy.txt); [second release](evidence/production-deploy-2026-12-25.txt), 25 December, with steps 42 and 43; after it, [84 of 84 checks that one firm can't reach another's data](../venture/evidence/production/cross-tenant-2026-12-25.txt) held). Opening a new account was tried on staging only. [A stranger went from sign-up to a signed month](evidence/staging/stranger-one-month.txt), and [a second firm and real books were refused](evidence/staging/stranger-refused.txt) |
| Public pages | Four [pages](../venture/product/web/public/), live on production. Support has a contact form, the founder's pick on 24 December instead of an email address; he reads its messages with `node scripts/support-inbox.mjs` |
| New guards taken out on purpose | [27 of 27 made a test fail](evidence/guards-broken.txt) |
| Four deliverables | [`distribution.md`](../venture/docs/distribution.md) |
| Listing texts, customer setup | Drafted by Claude; the Claude listing and the setup page are confirmed by me: [Claude](../venture/docs/listing/claude/listing.md), [ChatGPT](../venture/docs/listing/chatgpt/listing.md), [setup](../venture/docs/customer-setup.md). Walked through on staging in part. No screenshots or video yet |
| Second review | [What Codex found](evidence/codex-review/round-1.md) and [what we did](evidence/codex-review/what-we-did.md), with each finding checked again against the files on 25 December |
| Billing on production | Off. Until it is on, an unpaid firm is refused in tests only, so the 10 of 10 in my "Done when" can't be shown live |
| Submitted | Yes, to Claude's directory, by the founder, on 25 December 2026 at about 02:40 UTC. It was "In review" that minute ([screenshot](evidence/claude-submission-2026-12-25.png)). He ticked the seven policy boxes himself. The form was first filled in on 24 December and held back, because our live tool descriptions broke one of its rules; [the fix](../venture/docs/listing/claude/rules.md) went live first. My "Done when" counts our submission, not their approval: "we just submit, not wait to be approved" (24 December). The plugin itself has not been submitted. ChatGPT is due by 31 January 2027 |
| Gilsdorf round 1 against the rubric (graded by Claude, 25 December) | 8.5 out of 10. Evidence 1.5 of 2: the submission is real, but no real firm has tried the plugin. Builds the step 1.5 of 2: the plugin isn't in a directory yet, and it leaves out the shared skill. Tested 1.5 of 2: both testing targets pass, but the unpaid firm was refused in tests, not through the installed plugin. Honest reasoning 1 of 1. Safety 2 of 2: 84 of 84 on production, 27 of 27 guards. Notes 1 of 1. Codex graded it below the pass mark before its findings were fixed, and has not graded again |
| How to submit to ChatGPT | [Step by step](../venture/docs/listing/chatgpt/how-to-submit.md) |

**Staging:** version `d4caeec5` since 24 December 2026, with step 39 and the contact form. Two made-up messages sent at the same moment both arrived, and one sent from another website was refused. Earlier the same day it was `f2315347`. The version before it was `d4bc9139` (step 39). The screens inside the AI apps are byte for byte step 38's, so step 38's looks in the three apps were carried over, not repeated.

## Practice

Practice: 7 of 11 (1 B, C · 2 D · 3 B · 4 C · 5 D · 6 A · 7 B · 8 A · 9 A · 10 A · 11 C)

Missed, all Domain 4 (4.11): 1 (the answer is A, C), 9 (D), 10 (C) and 11 (A). Re-read Key concepts and What you will build.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Calls to AI models and other paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Closing interview, 25 December 2026

*No real firm has used Ledger Desk, so each answer is a belief.*

1. *The problem: what was a firm that finds us trying to solve that day?* It's the first week of the month. A small accounting firm has several clients' books to close, and the slow part is finding why a balance doesn't agree and what is still missing.
   Claude's pushback: no firm that found us alone has told us this.
2. *Who has it?* The bookkeeper who prepares the month presses Connect. The owner pays, and the owner or a reviewer signs.
   Claude's pushback: the person who tries it can't buy it, so they need something to show the owner.
3. *Why you?* Other connectors answer questions about the books. Ours prepares the month, shows the document behind each balance, and never signs. I also decide every billing dispute myself.
   Claude's pushback: QuickBooks has its own connector and already holds the books. We don't connect to QuickBooks today.
4. *What don't you know yet?* Of the first 10 strangers who connect, how many finish the made-up month, where the others stop, and whether anyone asks to bring in real books.
   Claude's pushback: choose the worrying number now. Fewer than 3 of 10 finishing is Claude's suggestion, not a measured figure.
5. *What scares you?* A stranger types a real client's details into the made-up client, or signs a wrong month because it looked finished.
   Claude's pushback: we only ask people not to type real details. Nothing stops them.

**What we agree on**

1. The listing brings visitors, not proof.
2. The user and the buyer may be different people.
3. Our difference is the prepared month with its evidence.
4. The missing QuickBooks connection is our weakest point.
5. Real books stay closed until I approve the firm.

**The three biggest unknowns:** whether strangers find us, whether they finish the made-up month, and whether an owner will pay.

## What we would do differently

*Drafted by Claude, confirmed by Muhammad on 27 December 2026.*

We would read each directory's rules before writing the tool descriptions. We broke one, and that held back the form.

## Reflection

- What I learned: Packaging was the easy part. Letting strangers in safely was the work.
- What was hard, and how I got past it: I wanted both at once. I chose Claude first and kept a guide for ChatGPT.
- What I will learn next on my own: By 10 January 2027 I will watch 3 people try the setup skill and note where each one stops.

## Assumed by Claude

- (28 December 2026, Pakistan time) A plugin in a repository of its own needs its own licence text, because the one at the top of this repository would not go with it.
- (28 December 2026, Pakistan time) What the ChatGPT package holds and what was checked is taken from its evidence file; the check was not run again for these notes.
- "1b c" means both B and C were chosen for question 1.
- "approve all" (25 December) covers the five closing answers, the summary, `distribution.md`, `customer-setup.md` and the step 40 table in the founder journey.
- The plugin's privacy line was checked on 25 December 2026 by searching `venture/plugin/` for the word "missing" and reading `plugin.json`; Claude did not open the address that day.
