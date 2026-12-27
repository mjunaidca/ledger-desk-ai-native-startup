# First price

*Step 13, 7 December 2026. The prices and plans are my decisions (decision log, step 13). The rest was drafted by Claude, confirmed by me, from the cost model in `venture/toolkit/cost-model/` and the sources in `venture/evidence/research/step-13-price-sources.md`.*

> **Every price here is guessed.** Step 13 started with 0 of the 5 interviews its README asks for. No interviewee has said what they pay today, so there are no interview IDs to quote yet. The anchors below are public prices and job posts, labelled **quoted (public source)**. Figures worked out by the model are labelled **calculated**: they are only as good as the guessed inputs under them. Once five interview files exist, this page is revised with their IDs, and the price changes if they say so.
>
> *Added on 25 December 2026 (from the files):* five interview files exist since 11 December 2026 ([INT-01](../evidence/interviews/INT-01.md) to [INT-05](../evidence/interviews/INT-05.md)). None records what the person pays today to get their books done, or how many transactions the business has in a month, and [synthesis 1](../evidence/interviews/synthesis-1.md) says no test in `problem.md` has moved. So there is still **no interview behind any price on this page**, and no interview ID is quoted. **What would change a price:** an answer to the question under "The line that matters most" (last month's transaction count and the total paid to get them recorded) from an owner or a practice in the written profiles, written up the same day; a timed check of a real month for the review minutes; and the pilot for refunds, redone months and onboarding (the "Checked by" column of the last table).
>
> *Added on 28 December 2026, Pakistan time (from the files):* eleven interview files exist now, and still **none is behind a price here**. Five of the talks say something about money, and none of it is the cost of getting books done:
>
> | Interview | What it says about paying |
> | --- | --- |
> | [INT-07](../evidence/interviews/INT-07.md) | The last thing paid for was, they think, the QuickBooks renewal. They don't know the cost |
> | [INT-08](../evidence/interviews/INT-08.md) | ChatGPT, $20 a month, on one login that everybody shares |
> | [INT-09](../evidence/interviews/INT-09.md) | The yearly renewal of ERP support. The cost wasn't given |
> | [INT-10](../evidence/interviews/INT-10.md) | The point-of-sale system, monthly. They don't know how much |
> | [INT-05](../evidence/interviews/INT-05.md) | An outside accountant reviews the books once a year. Whether they are paid isn't in the notes |
>
> INT-08's $20 is the only amount anyone named. It is what one firm pays for a tool, not what a finished month is worth to it, so no price rests on it. Every price stays **guessed**.

## The price per result

The result is **one month of books for one HVAC firm**: every bank and card transaction categorized and matched, receipts recorded, unclear items asked of the owner instead of guessed, the month closed with a report pack, and a cash note each week.

| Plan | Price (**guessed**, my decision) | Who checks the month |
| --- | --- | --- |
| **Books** | $149 a month for up to 400 transactions, then $0.25 for each extra one | A **30-minute spot check** of the flagged lines and the reconciliation totals (my cards, 10:27 and 10:29 UTC). Minutes **guessed**; cost at $24.36 an hour, **quoted** (S6, US bookkeeping clerks' median) as a stand-in for a reviewer nobody has agreed to be yet |
| **Books checked** | $249 a month ($149 + $100) for up to 400 transactions, then $0.25 for each extra one | A vetted accountant checks the whole month, about 60 minutes (**guessed**) at $40.23 an hour (**quoted**, S7) |

Step 7 promised that a qualified person checks each close before delivery. The Books plan keeps that promise only in a lighter form (a spot check, not a full check), and only once a real person takes the seat (step 8 has none yet).

## How the price was set

What buyers are **offered or asked to pay** today, from public sources only. These are list prices and job-post budgets, **not** what anyone was shown to pay; what owners really pay is step 12's question.

| What the money buys | Price | Label | Source |
| --- | --- | --- | --- |
| A US small business's "simple monthly" books by a freelancer (categorize, reconcile, P&L and balance sheet) | 2–4 hours a month at $10–15, about $20–$60 a month | quoted (a job-post budget seen in a live search on 7 December; the "2–4 hours" line wasn't found again on 10 December, so it is unverified today) | S16 |
| An offshore bookkeeper wanted by a US home improvement contractor, 5 hours a week (the post's duties were not recorded) | $6–$9 an hour, about $130–$195 a month | quoted (a job-post budget seen in a live search on 7 December, which the search no longer shows, so it is unverified today; the monthly sum is Claude's arithmetic) | S14 |
| An offshore assistant for a US bookkeeping firm, on duties that overlap ours but leave out reconciliations and the month-end close, checked by its senior bookkeepers | $6 an hour | quoted (a job-post budget) | S11 |
| Managed HVAC bookkeeping | from $300 a month | quoted (list price) | S3 |
| Typical small business bookkeeping | about $300 a month | quoted (a guide's average) | S5 |
| 400 bank and card lines, 40 bills, 4 payroll runs, 4 accounts | $450–$700 a month | quoted (a pricing guide's sample, read from a stored copy; the live page didn't open on 10 December) | S12 |
| HVAC contractors with $1M–$10M revenue | $1,000–$4,000 a month | quoted (one firm's page) | S4 |

**Books** at $149 falls inside the $130–$195 range one contractor offered an offshore bookkeeper (S14, a job post seen on 7 December that the search no longer shows). Books includes the close, the weekly cash note, questions instead of guesses and a spot check; S14 doesn't record what that contractor's hours cover, so "more" is not shown. **Books checked** sits below the full services and adds the person who checks. Step 9 **estimated** the owner's pain at about $1,000 to $1,400 a year (S21, a guess with Claude's arithmetic check, no interview behind it). Books is $1,788 a year and Books checked $2,988, so both are above that estimate.

## Contribution I for one customer for one month

400 transactions (**guessed**), on Sonnet 5.5, from `npm run report`. Every number in this table is **calculated**.

| Line | Books | Books checked |
| --- | --- | --- |
| Revenue | $149.00 | $249.00 |
| Model calls (Claude) | $4.26 | $4.26 |
| Runtime (Cloudflare share) | $0.50 | $0.50 |
| Data and storage | $1.00 | $1.00 |
| Review by a person | $12.18 (30 min) | $40.23 (60 min) |
| Our support time (20 min at $24.36 an hour) | $8.12 | $8.12 |
| Refunds (1 month in 20 refunded) | $7.45 | $12.45 |
| Card fee (Stripe) | $4.62 | $7.52 |
| **Total cost** | **$38.13** | **$74.08** |
| **Contribution I** | **$110.87** | **$174.92** |

At 100 transactions: $113.59 and $177.64. At 800: $199.34 and $263.39 (calculated).

## Accounting practices (second buyer, step 9)

> **Changed on 23 December 2026 (step 36, my pick):** $25 a month for a client file with up to 200 transactions, and **$37** for a bigger one. Each transaction above 400 still adds $0.25, so 520 cost $67 (my pick the same day, in step 37). The reasons and the 70 percent floor are in [`unit-economics.md`](unit-economics.md). The $25 figures in the rest of this page, and the sums made from them in `market.md`, are step 13's and are left as they were.

> **Two things learned since (added by Claude, 27 December 2026).** First, a closer price than any on this page: Double's Autoclose costs $500 a month for the whole firm on top of its plan for each client, so $35 to $75 a client for a firm with 20 and $20 to $60 for one with 50 ([the sum](market.md#8-read-again-on-27-december-2026)). Our $25 is below it for a small firm and may be above it for a big one. Second, a reason a firm might pay: two local firms put the preparing of a month at 6 to 7 hours and about 20 hours, and the checking at 10 to 20 minutes where it was given ([what that does to our sums](unit-economics.md#what-three-firms-people-told-us-since-added-by-claude-27-december-2026)). The price is still guessed: nobody at a firm has been asked about it.

A practice pays **$25 a client file a month for up to 400 transactions, then $0.25 for each extra one** (my pick on a card, 10:21 UTC, 7 December 2026; **guessed** until practices are interviewed). The practice checks the work itself, so we spend no review time; we spend about 5 minutes a month on its questions (**guessed**).

| Transactions in the file | Practice pays | Our cost | Contribution I per file |
| --- | --- | --- | --- |
| 100 | $25.00 | $7.35 | $17.65 |
| 400 | $25.00 | $10.07 | $14.93 |
| 800 | $125.00 | $21.59 | $103.41 |

All **calculated**. Anchor (**guessed**): S11's $6 an hour times S16's 2 to 4 hours a month gives about $12 to $24 a file (Claude's arithmetic across two different job posts: S11's work excludes reconciliation and the close, S16's is another business's books, so this is a scenario with no direct source for what a practice pays for a file); a full-time offshore bookkeeper is $2,500 a month (S10). The card fee is counted per file, which overstates it when a practice pays for many files in one bill. The margin is thin: at half the price ($12.50) a file earns $3.42. Question for practices: "Last month, how many hours did your team spend checking one client's books that someone else prepared?" (P5).

## The line that matters most

Halving and doubling every input in turn, Books plan (all **calculated**):

| Input | Label | Contribution at half | at double | Swing |
| --- | --- | --- | --- | --- |
| Monthly price ($149) | guessed | $42.25 | $248.10 | $137.23 |
| Transactions a month (400) | guessed | $112.68 | $199.34 | $88.47 |
| Transactions included (400) | guessed | $156.92 | $110.87 | $46.05 |
| Reviewer's hourly rate ($24.36) | quoted | $116.96 | $98.69 | $12.18 |
| Spot-check minutes (30) | guessed | $116.96 | $98.69 | $12.18 |
| Support hourly rate ($24.36) | quoted | $114.93 | $102.75 | $8.12 |

For Books checked, the monthly price ($249) swings $229.33, transactions about $88 and the accountant's rate $40.23. For a practice file, transactions swing about $88 and the $25 price about $23.

The six rows above are the biggest of 34 inputs. Every input for each of the three plans is in `venture/toolkit/cost-model/evidence/report-2026-12-10.md`, printed by `npm run report` on 10 December 2026 (until then the report printed six rows for Books, and a full table only for the $1-a-transaction price I dropped). The same file halves and doubles the model's token prices: Contribution I moves by $2.65 for input tokens and $1.61 for output tokens, on every plan. All **calculated**.

**For the two owner plans, the line that matters most is the monthly price, then the number of transactions. For a practice file the order is the other way round: transactions first, then the price** (the paragraph above). Both are guesses. Our own costs are small next to them: the model is under $8 a month even at 800 transactions, and choosing Haiku or Opus instead of Sonnet moves the month by about $4. The person's time (review and support) is the biggest cost we control.

**The question that tests it, for the next interview:** "Last month, roughly how many bank and card transactions did the business have, and what did you pay, in total, to get them recorded?" It asks about the last time, not a hypothetical, and gives both top lines in one answer. It matches step 9's O5 question ("Who did your books last month, and what did you pay?").

## Every assumption, labelled

| Assumption | Value | Label | Source |
| --- | --- | --- | --- |
| Model prices (Haiku, Sonnet, Opus) | $0.10/$0.50, $2/$10, $4/$20 per million tokens | quoted | S1, read 7 Dec 2026 |
| Categorizing: tokens per line | 1,653.5 in, 199.3 out | **measured** | step 6 eval report, 30 Sonnet cases (S2) |
| Matching done by plain code | 80% of lines, no model cost | guessed (share); code **measured** in step 3 | `match-bank-line` |
| Lines the model must match | 20%, 2,500 in / 300 out | guessed | none yet |
| Receipts a month | 60, 1,800 in / 200 out | guessed | none yet |
| Owner questions | 5% of lines, 2,000 in / 300 out | guessed | none yet |
| Month-end pack | 1, 20,000 in / 3,000 out | guessed | none yet |
| Weekly cash notes | 4, 8,000 in / 1,000 out | guessed | none yet |
| Retries and extra turns | +25% of model tokens | guessed | none yet |
| Accounts to reconcile | 4, plain code | guessed | S12 sample scope |
| Transactions a month | 400 | guessed | S12 sample scope |
| Runtime | $0.50 a month | guessed share of a quoted $5 minimum | S9 |
| Data and storage (database, receipts, messages) | $1 a month | guessed | none yet; step 18 measures it |
| Our support time | 20 minutes a month (5 for a practice file) at $24.36 an hour | minutes guessed; rate quoted as a stand-in | S6; my time log in the first pilot (step 26) checks it |
| Refunds of a month's fee (redoing the month not counted) | 5% of revenue (1 month in 20) | guessed | none yet; step 26 pilot checks it |
| Spot check (Books) | 30 minutes at $24.36 an hour | minutes guessed (my card); rate quoted as a stand-in | S6 |
| Accountant's time (Books checked) | 60 minutes at $40.23 an hour | minutes guessed; rate quoted as a stand-in (a US median wage, not a fee any reviewer has agreed to) | S7 (BLS accountants, May 2025); Upwork CPAs ask $12 to $75 an hour, US-licensed ones $33 and $75 (S17, a live search on 7 December; $33 and $75 were still shown on 10 December, and who holds which licence was not re-read) |
| Card fee | 2.9% + $0.30 | quoted | S15 (Stripe) |
| Prices: $149 and $249 up to 400, then $0.25; practice file $25 | | guessed | my decisions, 7 Dec 2026 |
| Months done a second time at our cost (beside the model, not a line in it) | 5% of months, refunded or not; one more pass of the model work, review and support | guessed | Claude's pick as my developer, which I went through in chat on 10 December 2026; none yet, a timed pilot (step 26) checks it |
| Onboarding time (beside the model) | 120 minutes for a new owner, 30 for each new practice client file, spread over 12 months, on top of the support minutes | guessed | Claude's pick as my developer, which I went through in chat on 10 December 2026; none yet, a timed pilot (step 26) checks it |
| Review and support minutes above 400 transactions (beside the model) | grow in step with transactions: twice the minutes at 800 | guessed | Claude's pick as my developer, which I went through in chat on 10 December 2026; none yet, a timed pilot (step 26) checks it |

## Not in this model yet

- What a reviewer would actually charge. $24.36 and $40.23 are US medians; nobody has agreed to either seat (step 8). The expert who wrote and approved the rulebook (decision log, 10 December 2026) did a different job from checking each customer's file, and no fee for either is recorded here.
- Onboarding a new customer as a one-off cost. It has no line of its own: the 20 support minutes a month are a guess meant to cover it, with no onboarding time or number of months behind them, so the first month's real cost can't be checked from this model. *10 December 2026:* the report now shows what onboarding would cost in the first month. 60, 120 or 240 minutes at the support rate is $24.36, $48.72 or $97.44. Counted on top of the support minutes, as if they covered no onboarding, that leaves Books $86.51, $62.15 or $13.43 in month one, and a practice file below zero in all three cases; if the support minutes already cover some onboarding, these figures count that part twice. Spread over 12 months, 120 minutes is 10 a month: 10 under Books' 20 support minutes, and 5 over a practice file's 5. The minutes are Claude's illustration; my own figure is not set. *Later on 10 December 2026:* a figure is set now, as Claude's pick as my developer, which I went through in chat on 10 December 2026, not mine (the paragraph under this list).
- Redoing a wrong month: the second review, the extra support and the processing are **not** in the model. Only the refunded fee is counted (5% of revenue, a guess). *10 December 2026:* if every refunded month also gets one more pass of the model work, the review and our support time (runtime, data and storage held flat, no second card fee), the report puts the extra cost at $1.23 a month for Books ($109.64 left), $2.63 for Books checked ($172.29 left) and $0.31 for a practice file ($14.62 left). One more pass for each refunded month is an illustration, not a measurement. *Later on 10 December 2026:* Claude's pick is that 5% of months are redone, refunded or not; at 5% the extra cost is the same $1.23, $2.63 and $0.31 (the paragraph under this list).
- Review and support time that grows with the number of transactions. The model keeps both the same at any volume, so going from 400 to 800 transactions adds $100 of revenue and about $11.53 of cost. If both grew in step with volume, Books at 800 transactions would leave $179.04, not $199.34, and Books checked $215.04, not $263.39 (the report's third what-if table, 10 December 2026; growing in step is Claude's illustration). Nobody has timed a check at any volume. *Later on 10 December 2026:* growing in step above 400 transactions is now Claude's pick (the paragraph under this list).
- A lost customer after a wrong month.
- Model prices inside the model's own sensitivity function: it halves and doubles the 34 inputs but not the per-token prices (SPEC test 6). Since 10 December 2026 the report works those out apart ($2.65 and $1.61 a month, above); the Haiku and Opus scenarios move the month by about $4 either way.
- Insurance: errors and omissions cover at about $37 a month (S18), a company cost, not per customer.

**With the three assumptions set: a scenario on guesses (Claude's picks as my developer, which I went through in chat on 10 December 2026; Claude's wording).** Claude built this with me as my developer on 10 December 2026. 5% of months are done a second time at our cost, refunded or not (one more pass of the model work, the review and our support time). Onboarding takes 120 minutes of our time for a new owner and 30 for each new practice client file, spread over 12 months, on top of the support minutes. Review and support minutes grow in step with transactions above the plan's 400. Applied together, beside the model (no number in the model changed), Contribution I at 400 transactions would be **$105.58** for Books (the model says $110.87), **$168.23** for Books checked ($174.92) and **$13.60** for a practice client file ($14.93). At 800 transactions it would be **$172.56** ($199.34), **$205.75** ($263.39) and **$99.77** ($103.41). All six are **calculated** from guesses. Nobody has timed a redo, an onboarding or a check at any volume. "12 months" assumes a customer stays a year, which nothing shows yet. If the plan's support minutes (20 a month, 5 for a practice file) already cover some onboarding, that part is counted twice. The prices do not change: $149, $249 and $25 stay guesses until five interviews say what buyers spend today. The table and the options not chosen (10% of months redone; all the onboarding in the first month; minutes held flat) are in the report, under "With the three assumptions", and a timed pilot (step 26) replaces the picks.

## If an owner asks for a price per extra service

What one pricing guide says the market charges per item (S12, stored copy, date unknown). Our own price for each is **not set**: it's decided after 5 interviews, if owners ask for it.

| Service | Market price (quoted, S12) | In our plans? |
| --- | --- | --- |
| Categorizing a bank or card line | $0.50–$1.50 a line | Yes, up to 400 a month, then $0.25 |
| Reconciling an account | $15–$50 an account a month | Yes (plain code, no model cost) |
| Coding a bill for approval | $1.50–$4 a bill | Not yet |
| Posting a payroll run | $5–$25 a run | Not yet |
| Journal entries | $5–$15 an entry | Not yet |
| Sales-tax filing, 1099s | $50–$150 a filing; $10–$20 a form | No: tax work stays with the owner's preparer |
| A person checking the month | no market figure found | Books checked, +$100 a month |

## What the offer has to say if a month is wrong (questions for a qualified adviser, not legal advice)

Drafted by Claude from public sources on 7 December 2026. A US lawyer or CPA in Florida and Arizona checks this before any owner signs. My decision: offer only work that needs no licence, and we are not insured yet.

| Point | What the sources say | What it could mean for the offer |
| --- | --- | --- |
| Our name and titles | In Florida, only a licensed CPA may use "certified public accountant", "public accountant" or "C.P.A."; non-CPAs may prepare "financial statements without expression of opinion" (S19). Arizona not checked yet | Never call Ledger Desk or its reviewer a CPA unless they hold the licence; describe the work as bookkeeping with no audit, review or opinion. "Vetted accountant" has to be true of a real person |
| Who pays an IRS penalty | The taxpayer stays liable; the penalty is 20% of the underpayment caused by negligence; relying on a competent professional helps only if three tests are met (S20, commentary) | The owner carries the penalty in law; whether Ledger Desk pays for its own mistakes is a promise we choose, so it must be written and priced. The model's 5% refund line covers only refunding that month's fee (guessed); redoing the month (more review, support and processing) is not modelled yet |
| Insurance | Errors and omissions cover for bookkeepers: median $37 a month for $1M (S18) | A fixed company cost (not per customer), so it isn't in Contribution I; one Books customer's contribution ($110.87, calculated) would cover it. We have none today |
| What we owe if we're wrong | No source yet | Options for the engagement letter (**proposed by Claude, guessed, no source**): redo the month free; refund that month's fee; a cap on liability, for example fees paid in the last 12 months |
| The owner's part | No source yet | The owner confirms the bank data is complete and answers the question list; the letter says the owner reviews the month before filing anything |

## Unverified beliefs that drive this price

| Belief | Checked by |
| --- | --- |
| A 5–20 staff HVAC firm (the size chosen in step 7) has about 400 bank and card transactions a month (**guessed**, S12's sample scope) | Step 12 interviews (the question above) |
| Owners pay $130 or more a month today for their books | Step 12 interviews (O5) |
| An owner will pay $100 more for a person to check the whole month | Step 12 interviews; step 14 prop |
| A 30-minute spot check catches the mistakes that matter | A timed check of a real month, step 16 or 18 |
| A vetted accountant can check a month in about 60 minutes | A timed check of a real month, step 16 or 18 |
| One month in 20 is refunded; and, as a second and separate guess, one month in 20 is redone at our cost. Whether the two overlap is not known | Step 26 pilot |
| Setting up a new owner takes about 120 minutes of our time, and a new practice client file about 30 (**guessed**; Claude's pick, 10 December 2026) | A timed onboarding in the step 26 pilot |
| A customer stays at least a year, so onboarding can be spread over 12 months (**guessed**; Claude's pick, 10 December 2026) | The step 26 pilot and the months after it; nothing shows it yet |
| Review and support minutes grow in step with transactions above 400 (**guessed**; Claude's pick, 10 December 2026) | A timed check of a real month at two sizes, step 16 or 18, then the step 26 pilot |
| The model work beyond categorizing costs what is guessed here | Steps 16 and 18 measure the real worker |

## Assumed by Claude (25 December 2026)

- (27 December 2026) Double's plan prices are those read on 10 December 2026; only the $500 was read again.
- "None records what the person pays" comes from reading INT-01 to INT-05 and synthesis 1 as they are in the repo; the five people were not asked again.
- (28 December 2026, Pakistan time) The table lists what the interview files say. Nobody was asked again.
