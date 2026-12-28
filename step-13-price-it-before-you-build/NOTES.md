# Step 13 notes

**Done when** (my words, second draft, 7 December 2026, 09:23 UTC): "Done when we break the AI accountant job into its costs in venture/toolkit/cost-model/ (model calls, runtime and review) and the cost model's 30 tests pass (including a price below cost), first-price.md sets $1 per transaction labelled guessed until 5 interviews; Contribution I for one customer for one month is calculated by the model, and the line that matters most is named with the interview question that tests it, by 19 Dec 2026."

*Placed by Claude from my two messages: the start and end are from my first draft (09:16 UTC), the middle from my rewrite (09:23 UTC).*

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Three things that could go wrong (my words, 7 December 2026, 09:16 UTC)

1. We find the job requires more than just bookkeeping from accountants, or our pricing estimate is low than what it costs with a frontier model.

## My first guesses, before Claude showed options (my words, 7 December 2026, 09:16 UTC)

- **The result we charge for:** "We manage full month bookkeeping" (categorize bank and credit card transactions across client files, match bank feed transactions to existing entries, follow written categorization rules for each client, flag anything unclear in a daily question list instead of guessing, keep every assigned file up to date each week), from an Upwork job post.
- **Price:** "200/month (if inference is on Claude 59 per month)?"
- **The line that matters most:** "model will be most costly as we need good model not a cheap one".
- **Who reviews:** "It can be none or any of them we don't offer human resources at the moment? Or whoever's available?"
- **Which model:** "Sonnet as for external clients Haiku don't seems good. And if we use claude.ai with a connector MCP app then it can be any recommended Sonnet for free accounts."

*Claude's picks, fixed before these answers (08:4x UTC) and shown after: one closed month; $300 a month replacing the bookkeeper; review minutes matter most.*

## Co-founder interview at close (my words, 7 December 2026, 09:56 UTC)

1. **The problem** (what an owner loses today without us): "Today they manage books or depend on a human resources that is reliable and can be sometimes unavailable. We are offering an AI controller where they own everything and run the controller on their Claude account or our compute."
2. **Who pays $249 rather than $149:** "Big contractors will prefer 249 as they need reliability while small ones can prefer 149."
3. **Why me:** "Honestly it can be anyone what we are offering are not books. We are offering how to transform your work with AI based outcomes"
4. **What I don't know yet:** "If they will pay this much and their actual volume"
5. **What scares me:** "The books are wrong and we have to issue refund a few months after or something like that where they get fined."

## Practice questions (answered alone on 7 December 2026, sent at 10:11 UTC; scored from the answer key's letters and domain lines only)

My answers: 1 A, 2 B D, 3 A, 4 B, 5 A, 6 C, 7 D, 8 B, 9 C, 10 A.

Practice: 9 of 10. None marked as a guess.

Missed: question 3, Domain 7 (7.1 Pricing per Result and Getting Paid); re-read [Key concepts](README.md#key-concepts).

## What we did (11 December 2026)

I made the decisions; Claude researched, built and checked as my developer, and Claude's picks are marked. The details are in `venture/docs/decision-log.md`, `venture/toolkit/cost-model/SPEC.md` and `venture/toolkit/accountant-check/README.md`.

- **What one customer costs us.** The cost model in `venture/toolkit/cost-model/` adds up one customer's month: the AI model, hosting, a person's check, support, refunds and data. It uses 21 public sources (`venture/evidence/research/step-13-price-sources.md`).
- **The price** (my pick, 7 December; `venture/docs/first-price.md`): Books, $149 a month for up to 400 transactions, with a 30-minute spot check; Books checked, $249, with a vetted accountant; accounting practices, $25 a client file. At 400 transactions, after costs, we keep about $111 a month on Books, $175 on Books checked and $15 on a practice file.
- **The line that matters most:** the monthly price, then the number of transactions. The interview question that tests it: "Last month, roughly how many bank and card transactions did the business have, and what did you pay, in total, to get them recorded?"
- **Three more costs** (Claude's picks, 10 December; I said "keep all"): 5% of months redone at our cost, onboarding time, and review time that grows with volume. With them, we keep about $106, $168 and $14.
- **Two pages I asked for on 10 December** ("a really pilled live artifact", then pages that "ask as accountant will they accept approve"); their design and wording are Claude's:
  - **The price check** (https://claude.ai/artifact/3pkGusaFSY7kiGBXjKWvgX): an owner or a practice compares what they pay today with our price.
  - **Would you approve it?** (https://claude.ai/artifact/F8W6VP1KTbd3Aw6FRYWuex): an accountant approves or sends back ten entries our AI would make. It replaced two earlier accountant pages I couldn't follow; I had those deleted on 11 December.
  - Both are private to me.
- **Checks.** Tests were written first and every guard was broken on purpose: 201 tests pass in the cost model and 96 in the pages. Codex reviewed the step and the pages.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Calls to AI models and other paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf grades (Claude's, 7 December 2026, after the Codex fixes)

| Rubric line | Grade | Evidence |
| --- | --- | --- |
| Real evidence | 1 of 2 | 20 sources with links; step 6's measured tokens. |
| Builds what the step asks | 2 of 2 | SPEC, model, tests, `first-price.md`, the line that matters most and its question |
| Tested and measured | 2 of 2 | 50 tests on my Mac, written failing first; guards broken on purpose, each caught |
| Honest reasoning | 1 of 1 | Every input labelled; Claude's picks shown only after mine |
| Safety, isolation, privacy, spend | 2 of 2 | Secret scan clean; no names from Upwork in Git; no paid model calls |
| NOTES in my own words | 1 of 1 | Done when, first guesses, interview, deviation and reflection |
| **Total** | **9 out of 10** | |

Codex reviewed the step on 7 and 10 December (its reviews are in `evidence/`) and graded it lower than Claude did.

*Added on 25 December 2026 (from the files):* the table above is the 7 December grade and its "50 tests" was true that day. The suite has grown since: 201 tests in 6 files passed in `venture/toolkit/cost-model/` on 25 December 2026 (`npm test`, run in Claude's cloud copy, not on my Mac). The "Real evidence" row is still 1 of 2: five interview files exist since 11 December ([INT-01](../venture/evidence/interviews/INT-01.md) to [INT-05](../venture/evidence/interviews/INT-05.md)), and none records what the person pays for their books today or how many transactions the business has, so no price has an interview behind it (the dated note at the top of [`first-price.md`](../venture/docs/first-price.md)).

## Deviation (confirmed by me on the closing card, 10:39 UTC)

This step started on 7 December 2026 with none of the five interviews its README asks for as a prerequisite (it allows starting while waiting). So `first-price.md` quotes no interview IDs: the price comes from public prices, job posts and my own judgement, every price is labelled guessed, and the page is revised once five interview files exist. My "Done when" said 30 tests and $1 per transaction; after the model showed the costs and Claude argued against my picks, I chose two monthly plans ($149 and $249), and the suite grew to 41 tests to cover them, 44 when practices were added at $25 a client file, and 50 after the Codex review added support time, refunds, data and a 30-minute spot check for Books. The tests were run first in Claude's cloud copy, because Claude's shell on my Mac can't run its macOS packages, and then on my Mac (41 passed, type check clean; 50 passed at 15:46 PKT).

## What I would do differently (Claude's draft from our work on step 13; I picked it on 11 December 2026)

"I'd talk to five real owners before I set a price, and I'd test each page on one real person before I build more."

*Added on 28 December 2026, Pakistan time:* eleven interview files exist now. None gives a price for a month of books, so the prices still quote no interview. What five of the talks do say about paying is listed, with links, at the top of [first-price.md](../venture/docs/first-price.md).

## Assumed by Claude (25 December 2026)

- "Practice: 9 of 10" is the same score that this section recorded as "Score: 9 of 10".
- The 201 passing tests were counted in Claude's cloud copy of the repo; they were not re-run on my Mac that day.
- "None records what the person pays" comes from reading the five interview files and synthesis 1 as they are in the repo, not from asking the five people again.

## Reflection (my words, 7 December 2026, 10:29 UTC)

- **What I learned:** What is cost modeling and how to do it for an AI startup, the costs breakdown into models inference, compute, human resources.
- **What was hard and how I got past it:** Hard was understanding how to breakdown, and I got past it by doing it with my coding partner.
- **What I will learn next** (10:40 UTC): Next I will learn cost modelling for AI employees the top 10 current research papers by 25 Dec 2026.
