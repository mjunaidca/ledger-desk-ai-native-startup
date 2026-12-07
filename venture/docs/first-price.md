# First price

*Step 13, 7 December 2026. The prices and plans are my decisions (decision log, step 13). The rest was drafted by Claude, confirmed by me, from the cost model in `venture/toolkit/cost-model/` and the sources in `venture/evidence/research/step-13-price-sources.md`.*

> **Every price here is guessed.** Step 13 started with 0 of the 5 interviews its README asks for. No interviewee has said what they pay today, so there are no interview IDs to quote yet. The anchors below are public prices and job posts, labelled **quoted (public source)**. Figures worked out by the model are labelled **calculated**: they are only as good as the guessed inputs under them. Once five interview files exist, this page is revised with their IDs, and the price changes if they say so.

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
| A US small business's "simple monthly" books by a freelancer (categorize, reconcile, P&L and balance sheet) | 2–4 hours a month at $10–15, about $20–$60 a month | quoted (a job-post budget) | S16 |
| An offshore bookkeeper wanted by a US home improvement contractor, 5 hours a week (the post's duties were not recorded) | $6–$9 an hour, about $130–$195 a month | quoted (a job-post budget; the monthly sum is Claude's arithmetic) | S14 |
| An offshore assistant doing our exact duty list for a US bookkeeping firm, checked by its senior bookkeepers, no reconciliation or close | $6 an hour | quoted (a job-post budget) | S11 |
| Managed HVAC bookkeeping | from $300 a month | quoted (list price) | S3 |
| Typical small business bookkeeping | about $300 a month | quoted (a guide's average) | S5 |
| 400 bank and card lines, 40 bills, 4 payroll runs, 4 accounts | $450–$700 a month | quoted (a pricing guide's sample) | S12 |
| HVAC contractors with $1M–$10M revenue | $1,000–$4,000 a month | quoted (one firm's page) | S4 |

**Books** at $149 falls inside the $130–$195 range one contractor offered an offshore bookkeeper (S14). Books includes the close, the weekly cash note, questions instead of guesses and a spot check; S14 doesn't record what that contractor's hours cover, so "more" is not shown. **Books checked** sits below the full services and adds the person who checks. Step 9 **estimated** the owner's pain at about $1,000 to $1,400 a year (S21, a guess with Claude's arithmetic check, no interview behind it). Books is $1,788 a year and Books checked $2,988, so both are above that estimate.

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

A practice pays **$25 a client file a month for up to 400 transactions, then $0.25 for each extra one** (my pick on a card, 10:21 UTC, 7 December 2026; **guessed** until practices are interviewed). The practice checks the work itself, so we spend no review time; we spend about 5 minutes a month on its questions (**guessed**).

| Transactions in the file | Practice pays | Our cost | Contribution I per file |
| --- | --- | --- | --- |
| 100 | $25.00 | $7.35 | $17.65 |
| 400 | $25.00 | $10.07 | $14.93 |
| 800 | $125.00 | $21.59 | $103.41 |

All **calculated**. Anchor (**guessed**): S11's $6 an hour times S16's 2 to 4 hours a month gives about $12 to $24 a file (Claude's arithmetic across two different job posts: S11's work excludes reconciliation and the close, S16's is another business's books, so this is a scenario, not what any practice was shown to pay); a full-time offshore bookkeeper is $2,500 a month (S10). The card fee is counted per file, which overstates it when a practice pays for many files in one bill. The margin is thin: at half the price ($12.50) a file earns $3.42. Question for practices: "Last month, how many hours did your team spend checking one client's books that someone else prepared?" (P5).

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

**The line that matters most is the monthly price, then the number of transactions.** Both are guesses. Our own costs are small next to them: the model is under $8 a month even at 800 transactions, and choosing Haiku or Opus instead of Sonnet moves the month by about $4. The person's time (review and support) is the biggest cost we control.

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
| Accountant's time (Books checked) | 60 minutes at $40.23 an hour | minutes guessed, rate quoted | S7 (BLS accountants, May 2025); Upwork CPAs ask $12 to $75 an hour, US-licensed ones $33 and $75 (S17) |
| Card fee | 2.9% + $0.30 | quoted | S15 (Stripe) |
| Prices: $149 and $249 up to 400, then $0.25; practice file $25 | | guessed | my decisions, 7 Dec 2026 |

## Not in this model yet

- What a reviewer would actually charge. $24.36 and $40.23 are US medians; nobody has agreed to either seat (step 8).
- Onboarding a new customer as a one-off cost (the 20 support minutes spread it over the months, a guess).
- Redoing a wrong month: the second review, the extra support and the processing (only the refunded fee is counted).
- A lost customer after a wrong month.
- Model prices in the sensitivity table: it halves and doubles every input but not the per-token prices, which are covered instead by the Haiku and Opus scenarios (about $4 either way).
- Insurance: errors and omissions cover at about $37 a month (S18), a company cost, not per customer.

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
| One month in 20 is refunded or redone | Step 26 pilot |
| The model work beyond categorizing costs what is guessed here | Steps 16 and 18 measure the real worker |
