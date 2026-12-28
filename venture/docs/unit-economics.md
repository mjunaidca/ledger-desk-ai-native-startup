# Unit economics

*Step 36, 23 December 2026. Written up by Claude, the founder's developer. The price floor is the founder's decision. The first cost to work on was Claude's suggestion, which the founder accepted.*

> **No real firm has used Ledger Desk.** There is no pilot month, no revenue and no customer. So there is no measured contribution, CAC, LTV or payback. Below, each figure says whether it was **measured** in a rehearsal with AI-played firms, or **estimated** in step 13. The made-up month that shows the report working is kept apart, in [`simulated-statement.md`](../../step-36-know-your-numbers/evidence/simulated-statement.md), and no figure here comes from it.

## The statement for the last pilot month

There isn't one: 0 pilot firms, 0 signed client months of a real client. The report ran on production for December's rehearsal firms instead: 5 client months signed by us or by AI-played people, $0.23 of model calls. It shows no contribution, because nobody measured our support time.

## What one client month costs us

For an accounting firm's file at the planned $25 (a price on paper, which nobody has paid).

| Line | Estimated in step 13, 400 transactions | Known since |
| --- | --- | --- |
| Model calls | $4.26 | Measured in five signed rehearsal months on production: $0.033 to $0.046, on small made-up books (one had 137 entries). Production's total agrees with the bill |
| Runtime | $0.50 | Not measured |
| Database and storage | $1.00 | Not measured |
| Privacy filter container | Not in the estimate | Not measured. Worked out in step 31 at $0.038 or more for each hour it is awake |
| Our support, 5 minutes | $2.03 | Not measured |
| Refunds, 1 month in 20 | $1.25 | Not measured |
| Card fee | $1.03 | Not measured; no payment has been taken |
| **All** | **$10.07** | |

$25 less $10.07 leaves $14.93, an estimated margin of 60 percent. Sources: [`first-price.md`](first-price.md) and [the pilot log](../evidence/pilots/iteration-log.md).

**The firm's side.** Its accountant checks the month. At a guessed 30 minutes and $24.36 an hour, that is $12.18, on top of our $25. The wage is a US median for bookkeeping clerks, read on 7 December 2026 (S6 in `first-price.md`) and not opened again since. Nothing records minutes worked yet.

### What three firms' people told us since (added by Claude, 27 December 2026)

The 30 minutes above was a guess. [Three newer talks](../evidence/interviews/synthesis-2.md) with people at local accounting firms give the first reported times. They are the people's own estimates, nobody timed them, and three talks are few.

| Talk | Preparing the month | Checking it | The month was spread over |
| --- | --- | --- | --- |
| [INT-06](../evidence/interviews/INT-06.md) | Hours not known | 15 to 20 minutes | "Three days maybe" |
| [INT-07](../evidence/interviews/INT-07.md) | About 20 hours | Not split out: 2 to 3 hours on the whole month | Over a week, waiting for papers |
| [INT-08](../evidence/interviews/INT-08.md) | 6 to 7 hours | 10 to 15 minutes | About ten days, waiting for answers |

**What it does to our sums.** At the same $24.36 an hour, which is a US wage and not what these firms pay:

| Checking takes | The firm's checking cost | With our $10.07 |
| --- | --- | --- |
| 10 minutes | $4.06 | $14.13 |
| 20 minutes | $8.12 | $18.19 |
| 30 minutes, our guess | $12.18 | $22.25 |

1. **Even if we removed all of the checking, a firm like INT-06's or INT-08's would save at most $4.06 to $8.12 a month.** That is less than our $25, so faster checking alone can't pay for us.
2. **The hours are in the preparing.** If $25 is worth paying, it is because of the 6 to 20 hours before the check. How many of them we would really take away, nobody has measured.
3. **The days are lost in waiting for the client,** in all three firms. We don't shorten that today.

**What this puts in question:** the choice below to work on checking time first. The founder accepted it on 23 December, when 30 minutes was all we had. It is not changed here. The question for the founder: is it still checking, or is it now the preparing hours that a firm would pay us for? A made-up month prepared by hand and by us, with both timed, would be the cheapest first answer.

## What we were really billed, 1 to 23 December 2026

Read by Claude on the providers' own billing pages on 23 December 2026. The month is not over. The bills are not in the repo.

| Provider | Billed | What it was |
| --- | --- | --- |
| Anthropic | $13.87 | All keys. Production's own key: **$0.23**. The rest was testing, staging and earlier steps. The page says its breakdown can lag the total by a few hours |
| Cloudflare | $5.00 | The Workers plan. Everything used was inside what the plan includes: $0.00 (its cycle, 13 to 23 December) |
| Neon | $0.00 | The free plan |

So nearly all of the AI bill so far is what it costs to build and test, not to serve a firm. Runtime and database cost nothing extra at this size; that will not hold for many firms.

**Checked against our own rows** (23 December 2026, 17:23 UTC, on production, [totals](../../step-36-know-your-numbers/evidence/december-rehearsal.md)):

| Provider | Our rows | Billed | Difference |
| --- | --- | --- | --- |
| Anthropic, production's key only | $0.2305 | $0.23 | 0.2 percent. The page shows cents, so it can't be compared more finely |
| Cloudflare | $5.00, the plan, entered by hand | $5.00 | None. This only shows the plan was counted |
| Neon | $0.00, entered by hand | $0.00 | None |

**The Anthropic account as a whole does not agree with production's rows, and the reason is known:** of the $13.87, $12.80 is on other keys, for testing, staging and earlier steps, whose calls are not in production's usage rows. The last $0.84 was not split by key yet when the page was read.

## The biggest line

- **On our side, by the estimate:** model calls, $4.26 of $10.07. If a real month costs what the rehearsals did, our support time is the biggest instead, at $2.03.
- **For both sides together, by the estimate:** the accountant's checking, $12.18. Fewer wrong entries and fewer missed cases would shrink it.

Neither is known until a real month is closed.

**First to work on: the firm's checking time.** We don't pay it, but it is part of what a firm pays in all to use us. The first job is to record the minutes people really work, because 30 is a guess.

## Price floor

The lowest price that keeps the margin: (cost + $0.30) / (1 - margin - 2.9 percent card fee - 5 percent refunds).

| Cost used, before card fee and refunds | 50 percent margin | 70 percent margin |
| --- | --- | --- |
| $7.79, all from step 13's estimate | $8.09 / 0.421 = **$19.22** | $8.09 / 0.221 = **$36.61** |
| $3.576, the same with the highest rehearsal model cost ($0.046) | $3.876 / 0.421 = **$9.21** | $3.876 / 0.221 = **$17.54** |

**The founder's floor: 70 percent** (23 December 2026). In dollars that is $36.61 on step 13's estimate for 400 transactions.

**The planned $25 is below it.** $25 keeps 70 percent only if a client month costs us $5.22 or less before the card fee and refunds: $25 x 0.221 - $0.30. Hosting, data and support are estimated at $3.53, so model calls would have to stay under $1.69. Step 13 estimated $4.26; the rehearsals came to $0.046 at most, on small made-up books. Which one a real month is near is not known.

**The founder's price: $25 for small files, $37 for bigger ones** (23 December 2026). "Bigger" starts above 200 transactions a month. Above 400, each extra one adds $0.25, as before (decided in step 37 the same day). On step 13's estimate, $25 keeps 70 percent up to about 117 transactions, and about 67 percent at 200, so files between the two are a little under the floor. $37 keeps 70 percent up to about 409. With the AI cost measured below, $25 would keep about 77 percent, but on small made-up books. Both prices are guesses until a firm answers.

## CAC, LTV and payback

| Number | Value | How |
| --- | --- | --- |
| CAC | None | What was spent winning customers / customers won. No customer has been won, and dividing by zero gives no number |
| LTV | None | Contribution a month x months a customer stays. Neither is known |
| Payback | None | CAC / contribution a month |

What was done to win customers, counted from [the tracker](../evidence/discovery-tracker.csv) on 23 December 2026: 132 first messages sent (131 emails, 1 web form) and 5 conversations held. All 5 were warm introductions. The founder's hours were not logged, so no spend is given.

## After 23 December

*(Added on 27 December 2026.)* The figures above stop at 23 December, when the bills were read. By 27 December, 14:30 UTC, production's own rows held 58 calls for December, $0.265009 in all, every one our own use on made-up clients ([by worker](../../step-36-know-your-numbers/evidence/december-by-worker.md)). The supplier's bill was not read again, so this newer figure has not been compared with one.

## Assumed by Claude

- The step 13 estimate is still the best one for a real-sized month. It was made for an earlier version of the product.
- The card fee is Stripe's 2.9 percent and $0.30, as in `first-price.md`. Step 37 sets the real one.
- (27 December 2026) The reported times of INT-06 to INT-08 are used as the people gave them. INT-07's 2 to 3 hours is that person's whole time on the month, so no checking time is taken from it.
- "Sent" in the tracker means a first message went out; it does not mean anyone read it.
