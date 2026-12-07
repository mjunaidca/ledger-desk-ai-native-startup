# Step 13 notes

**Done when** (my words, second draft, 7 December 2026, 09:23 UTC; spelling fixed only): "Done when we break the AI accountant job into its costs in venture/toolkit/cost-model/ (model calls, runtime and review) and the cost model's 30 tests pass (including a price below cost), first-price.md sets $1 per transaction labelled guessed until 5 interviews; Contribution I for one customer for one month is calculated by the model, and the line that matters most is named with the interview question that tests it, by 19 Dec 2026."

*Placed by Claude from my two messages: the start and end are from my first draft (09:16 UTC), the middle from my rewrite (09:23 UTC). First draft graded 5/10 by Claude ($0.01 per transaction against $200 a month; a Contribution of $250, above the price; a blank label).*

**How we worked on this step:** Claude and I worked on it together as co-founders. I made the decisions; Claude researched, drafted, built, checked and argued against my picks. Sections marked "my words" are mine, with only spelling fixed. Everything else was worked out between us and written down by Claude.

**Started before the prerequisite (drafted by Claude):** step 13 started on 7 December 2026 at 08:37 UTC with 0 of the 5 interviews the README asks for. Every price and every "what owners pay today" figure is labelled **guessed** (from public sources, not interviews) until five interview files exist; then `first-price.md` is revised with interview IDs. Outreach comes first each day.

## Three things that could go wrong (my words, 7 December 2026, 09:16 UTC; spelling fixed only)

1. We find the job requires more than just bookkeeping from accountants, or our pricing estimate is low than what it costs with a frontier model.

## My first guesses, before Claude showed options (my words, 7 December 2026, 09:16 UTC; spelling fixed only)

- **The result we charge for:** "We manage full month bookkeeping" (categorize bank and credit card transactions across client files, match bank feed transactions to existing entries, follow written categorization rules for each client, flag anything unclear in a daily question list instead of guessing, keep every assigned file up to date each week), from an Upwork job post.
- **Price:** "200/month (if inference is on Claude 59 per month)?"
- **The line that matters most:** "model will be most costly as we need good model not a cheap one".
- **Who reviews:** "It can be none or any of them we don't offer human resources at the moment? Or whoever's available?"
- **Which model:** "Sonnet as for external clients Haiku don't seems good. And if we use claude.ai with a connector MCP app then it can be any recommended Sonnet for free accounts."

*Claude's picks, fixed before these answers (08:4x UTC) and shown after: one closed month; $300 a month replacing the bookkeeper; review minutes matter most.*

## Co-founder interview at close (my words, 7 December 2026, 09:56 UTC; spelling fixed only)

1. **The problem** (what an owner loses today without us): "Today they manage books or depend on a human resources that is reliable and can be sometimes unavailable. We are offering an AI controller where they own everything and run the controller on their Claude account or our compute."
2. **Who pays $249 rather than $149:** "Big contractors will prefer 249 as they need reliability while small ones can prefer 149."
3. **Why me:** "Honestly it can be anyone what we are offering are not books. We are offering how to transform your work with AI based outcomes"
4. **What I don't know yet:** "If they will pay this much and their actual volume"
5. **What scares me:** "The books are wrong and we have to issue refund a few months after or something like that where they get fined."

## Practice questions (answered alone on 7 December 2026, sent at 10:11 UTC; scored from the answer key's letters and domain lines only)

My answers: 1 A, 2 B D, 3 A, 4 B, 5 A, 6 C, 7 D, 8 B, 9 C, 10 A.

Score: 9 of 10. None marked as a guess. Miss: question 3, Domain 7 (7.1 Pricing per Result and Getting Paid); re-read [Key concepts](README.md#key-concepts).

## What we did

- **Sources first.** 20 sources in `venture/evidence/research/step-13-price-sources.md`: model prices read on 7 December 2026, step 6's measured tokens, public bookkeeping prices, BLS pay, Stripe and Cloudflare prices, and Upwork posts (my find, a US firm paying $6 an hour for our duty list, led to 15 more posts and 10 reviewer profiles). No interview yet, so nothing is "quoted by an interviewee".
- **The cost model** in `venture/toolkit/cost-model/`: `SPEC.md` (the parts of one month and the tests), `model.test.ts` written first and shown failing (`evidence/failing-first*.txt`), then `model.ts` until all passed: 41 for the owners' plans, 44 with practices, 50 after the Codex fixes (`evidence/passing.txt`). 6 guards broken on purpose, each caught (`evidence/broken-guards.txt`), then 3 more after the Codex fixes (`evidence/broken-guards-codex-fixes.txt`: one was not caught at first, so a test was added) and 1 after the second Codex pass (`evidence/broken-guards-codex-pass-2.txt`). `npm test` on my Mac at 14:54 PKT: 41 passed; type check clean; again at 15:39 PKT after the Codex fixes, and at 15:46 PKT after the second Codex pass: 50 passed. `npm run report` prints every table.
- **The price.** Two plans, guessed until 5 interviews: Books $149 a month up to 400 transactions then $0.25 each, with a 30-minute spot check (Contribution I $110.87 at 400), and Books checked $249 with a vetted accountant ($174.92). Each month now also carries our support time, refunds and data. Main decision in the decision log with my first picks, Claude's argument and my final pick.
- **Practices** (second buyer): $25 a client file up to 400 transactions, then $0.25 each; Contribution I $14.93 a file at 400.
- **The line that matters most:** the monthly price, then the number of transactions; the model itself moves a month by about $4, and the person's time (spot check and support, about $20) is the biggest cost we control. The question that tests it: "Last month, roughly how many bank and card transactions did the business have, and what did you pay, in total, to get them recorded?"
- **Legal questions** for a qualified adviser and the reviewers' rates are in `venture/docs/first-price.md`.

## Gilsdorf round (graded by Claude, 7 December 2026, 10:05 UTC, against the rubric)

| Rubric line | Points | Grade | Evidence | Held back by |
| --- | --- | --- | --- | --- |
| Real evidence | 2 | 1 | 20 sources with links and how each was read; step 6 tokens measured | 0 interviews, so the price isn't set from what interviewees spend (README); the Chrome tick column in the sources file is empty |
| Builds what the step asks | 2 | 2 | SPEC, model, tests, `first-price.md`, sensitivity, the line that matters most and its question | |
| Tested and measured | 2 | 2 | 41 tests on my Mac, failing first, 6 guards broken on purpose | Model work beyond categorizing is guessed until steps 16 and 18 |
| Honest reasoning | 1 | 1 | Every input labelled; Claude's pick shown after mine; the price sits above step 9's pain, and the file says so | |
| Safety, isolation, privacy, spend | 2 | 2 | Secret scan clean; no names from Upwork in Git; no paid model calls this step | No tenants in this step |
| NOTES in my own words | 1 | 0 | Done when, guesses and interview are mine | Deviation paragraph and three reflection lines not written yet |
| **Total** | **10** | **8 now, 9 when my lines are in** | | |

## Codex review (run by me in the Codex app, 7 December 2026, before 10:27 UTC)

Codex graded the step **6/10** before fixes. What it found and what we did:

| # | Finding | What we did |
| --- | --- | --- |
| 1 | Books with nobody checking breaks the step 7 rule (a qualified person checks each close) | My card at 10:27 UTC, then "30 minutes" at 10:29: Books has a 30-minute spot check (decision log) |
| 2 | Customer costs missing: support time, refunds, data | Added as guessed lines (20 minutes of support, 5% refunds, $1 data), tests first |
| 3 | `first-price.md` said what buyers "spend" when the sources are offers and job budgets; "$149 just above the offshore person" | Reworded to what buyers are offered; $149 falls inside the $130 to $195 one contractor offered |
| 4 | Labels and source rows loose (step 9 pain called measured; add-on rates not all in S12; the liability cap unlabelled) | Pain labelled an estimate with its own row (S21); S12 carries every add-on rate; cap labelled a guessed proposal; calculated figures labelled calculated; every source in the code names a row, a step or my decision, and a test checks it |
| 5 | The Books-checked test was weak | It now checks the accountant's minutes, rate, review cost and that the rate's source is S7, not S6 |
| 6 | Where the reviewer's $40.23 comes from was unclear | Its own source in the code (S7, with S17's Upwork range) |
| 7 | Reflection lines missing | My lines are below |

Tests after the fixes: 50 pass, written failing first (`evidence/failing-first-codex-fixes.txt`, `evidence/failing-first-spot-check.txt`).

## Gilsdorf round 2 (graded by Claude after the Codex fixes, 7 December 2026, 10:35 UTC)

| Rubric line | Points | Grade | Held back by |
| --- | --- | --- | --- |
| Real evidence | 2 | 1 | 0 interviews; the Chrome tick column in the sources file is empty |
| Builds what the step asks | 2 | 2 | |
| Tested and measured | 2 | 2 | 50 tests passed on my Mac at 15:46 PKT, after the second Codex pass |
| Honest reasoning | 1 | 1 | |
| Safety, isolation, privacy, spend | 2 | 2 | |
| NOTES in my own words | 1 | 1 | |
| **Total** | **10** | **9** (Codex gave 6 before the fixes; Claude's own grades ran high in earlier steps, so trust the lower one if they differ) | |

## Codex review, second pass (run by me after the fixes, 7 December 2026, 10:41 UTC)

Codex graded the step **7/10, a pass**: real evidence 1, builds 1.5, tested 1.5, honest reasoning 0.5, safety 1.5, NOTES 1. It confirmed 50 tests pass and the SPEC's hand-worked figures and the three plan contributions match the report. No personal details found. What it found and what we did:

| # | Finding | What we did |
| --- | --- | --- |
| 1 | No interview anchors the price | Can't be fixed in this step: 0 interviews. `first-price.md` says so, and is revised after five |
| 2 | The 5% refund line covers a refunded fee, not redoing a wrong month | `first-price.md` now says what the line covers; redoing a month is listed under "Not in this model yet" |
| 3 | The $12 to $24 practice anchor mixes two different job posts; the decision log called it what a practice pays and called step 9's pain "measured" | Labelled a guessed scenario in `first-price.md` and the decision log; pain called an estimate (S21) |
| 4 | The practice test once passed for the wrong reason and still only checked "above zero" | It now checks $14.93 worked by hand; broken on purpose (practice falls back to Books): 3 tests fail (`evidence/broken-guards-codex-pass-2.txt`) |
| 5 | Sensitivity leaves out the per-token model prices | Said in SPEC and `first-price.md`; the Haiku and Opus scenarios cover them |
| 6 | The 5–20 staff size had no label | Labelled (step 7's choice; 400 transactions guessed from S12) |

Third Codex pass (10:47 UTC): 7/10 again. It read the practice test before the fixed file reached my Mac (now at `model.test.ts` line 259, run at 15:46 PKT). Fixed: "refunds and free redos" renamed to refunds of a month's fee; the spot check is now called planned, not met, until a qualified reviewer takes the seat; S14's "no close" and "Books does more" removed, because S14 doesn't record the duties. Left open: no interviews; rework after a wrong month not modelled.

## Deviation (drafted by Claude at my request, 10:14 UTC; confirmed by me on the closing card, 10:39 UTC)

This step started on 7 December 2026 with none of the five interviews its README asks for as a prerequisite (it allows starting while waiting). So `first-price.md` quotes no interview IDs: the price comes from public prices, job posts and my own judgement, every price is labelled guessed, and the page is revised once five interview files exist. My "Done when" said 30 tests and $1 per transaction; after the model showed the costs and Claude argued against my picks, I chose two monthly plans ($149 and $249), and the suite grew to 41 tests to cover them, 44 when practices were added at $25 a client file, and 50 after the Codex review added support time, refunds, data and a 30-minute spot check for Books. The tests were run first in Claude's cloud copy, because Claude's shell on my Mac can't run its macOS packages, and then on my Mac (41 passed, type check clean; 50 passed at 15:46 PKT).

## Reflection (my words, 7 December 2026, 10:29 UTC; spelling fixed only)

- **What I learned:** What is cost modeling and how to do it for an AI startup, the costs breakdown into models inference, compute, human resources.
- **What was hard and how I got past it:** Hard was understanding how to breakdown, and I got past it by doing it with my coding partner.
- **What I will learn next** (10:40 UTC): Next I will learn cost modelling for AI employees the top 10 current research papers by 25 Dec 2026.
