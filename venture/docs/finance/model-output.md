# The financial model, as printed

*Step 49. Printed by `venture/product/scripts/financial-model.sh`. **A plan on assumptions, not a record: Ledger Desk has 0 customers.** The costs are those of selling to US accounting practices.*

## One signed month of one client file

| Transactions | Price | Work | Refunds and fees | Left (Contribution I) | Margin | Lowest price for 70 percent | Left if the AI costs what rehearsals did |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 100 | $25.00 | $5.07 | $2.38 | $17.55 | 70.2% | $24.77 | $19.05 |
| 200 | $25.00 | $5.98 | $2.38 | $16.65 | 66.6% | $28.95 | $19.05 |
| 400 | $37.00 | $7.79 | $3.37 | $25.84 | 69.8% | $37.30 | $30.05 |
| 800 | $137.00 | $13.45 | $11.67 | $111.88 | 81.7% | $63.36 | $119.72 |

## A fleet of client files

| Fleet | Revenue a month | Left before fixed costs | Margin |
| --- | --- | --- | --- |
| 1 small, 1 bigger | $62.00 | $43.39 | 70.0% |
| 10 small, 10 bigger | $620.00 | $433.88 | 70.0% |
| 50 small, 50 bigger | $3,100.00 | $2,169.39 | 70.0% |
| 45 small, 45 bigger, 10 with 800 transactions | $4,160.00 | $3,071.26 | 73.8% |

## Fixed costs and break-even

| Cost | A month | Starts | Who is paid |
| --- | --- | --- | --- |
| Cloudflare Workers plan | $5.00 | now | bills |
| Claude plan for building | $220.00 | now | plan |
| Claude API for building and testing | $18.38 | now | bills |
| Database on a paid plan | $19.35 | with the first firm | bills |
| Privacy filter awake all month | $27.74 | with the first firm | bills |
| Errors and omissions insurance | $37.00 | with the first firm | bills |
| Company upkeep, set aside | $27.08 | with the first firm | bills |
| The expert's review time | $348.66 | with the first firm | expert |
| The founder's pay | $1,516.67 | now | founder |

One file brings $31.00 and leaves $21.69 on average, when half are small and half are bigger.

| Paying | Before any firm | Once a firm has started | Files to break even | Firms, at 5 files each (3 small, 2 bigger) |
| --- | --- | --- | --- | --- |
| Bills, apart from the Claude plan | $23.38 | $134.55 | 7 | 2 |
| All bills | $243.38 | $354.55 | 17 | 4 |
| All bills and the expert | $243.38 | $703.21 | 33 | 7 |
| All bills, the expert and the founder | $1,760.05 | $2,219.88 | 103 | 22 |

## How many files a firm brings

Nobody has told us how many client files a small firm would give us, so this shows the answer for each. Half the files are small, and an odd one is small too.

| Files at each firm | Left a month from one firm | Firms to cover: bills, apart from the claude plan | Firms to cover: all bills | Firms to cover: all bills and the expert | Firms to cover: all bills, the expert and the founder | Paid months to earn back each $100 spent to win a firm, its set-up and its free month |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | $17.55 | 8 | 21 | 41 | 127 | 6.7 |
| 2 | $43.39 | 4 | 9 | 17 | 52 | 3.0 |
| 5 | $104.33 | 2 | 4 | 7 | 22 | 1.6 |
| 10 | $216.94 | 1 | 2 | 4 | 11 | 1.0 |
| 20 | $433.88 | 1 | 1 | 2 | 6 | 0.8 |

## Build or rent the harness

Between our own harness and a rented one, one file's month differs by $2.10 at most (venture/docs/foundation-memo.md). An hour of the founder is $5.00.

| Hours a month spent running our own | What the hours cost | Files needed before our own pays for them, at best |
| --- | --- | --- |
| 1 | $5.00 | 3 |
| 5 | $25.00 | 12 |
| 20 | $100.00 | 48 |

## Twelve months, three scenarios

The working plan pays the bills apart from the Claude plan. The expert and the founder are unpaid, and the founder pays the Claude plan anyway.

### Slow

| Month | Firms | Files | Services | Recurring | Training | Left before fixed costs | Fixed and one-off | Cash this month | Cash so far, the working plan | Money spent so far, the working plan | Cash so far, everyone paid |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0 | 0 | $0.00 | $0.00 | $0.00 | $0.00 | $23.38 | -$23.38 | -$23.38 | $23.38 | -$1,760.05 |
| 2 | 0 | 0 | $0.00 | $0.00 | $0.00 | $0.00 | $23.38 | -$23.38 | -$46.76 | $46.76 | -$3,520.10 |
| 3 | 0 | 0 | $0.00 | $0.00 | $0.00 | $0.00 | $23.38 | -$23.38 | -$70.14 | $70.14 | -$5,280.15 |
| 4 | 1 | 1 | $0.00 | $0.00 | $0.00 | -$17.25 | $1,134.55 | -$1,151.80 | -$1,221.94 | $1,221.94 | -$8,517.28 |
| 5 | 1 | 2 | $62.00 | $0.00 | $0.00 | $31.21 | $134.55 | -$159.60 | -$1,381.54 | $1,381.54 | -$10,762.21 |
| 6 | 1 | 2 | $62.00 | $0.00 | $0.00 | $43.39 | $134.55 | -$91.16 | -$1,472.70 | $1,528.96 | -$12,938.70 |
| 7 | 1 | 2 | $0.00 | $62.00 | $0.00 | $43.39 | $134.55 | -$91.16 | -$1,563.86 | $1,676.37 | -$15,115.19 |
| 8 | 1 | 1 | $0.00 | $0.00 | $0.00 | -$17.25 | $134.55 | -$95.55 | -$1,659.41 | $1,828.18 | -$17,296.07 |
| 9 | 1 | 2 | $62.00 | $0.00 | $0.00 | $31.21 | $134.55 | -$159.60 | -$1,819.01 | $1,987.77 | -$19,541.00 |
| 10 | 1 | 2 | $62.00 | $0.00 | $0.00 | $43.39 | $134.55 | -$91.16 | -$1,910.17 | $2,135.19 | -$21,717.49 |
| 11 | 1 | 2 | $0.00 | $62.00 | $0.00 | $43.39 | $134.55 | -$91.16 | -$2,001.34 | $2,282.61 | -$23,893.99 |
| 12 | 1 | 1 | $0.00 | $0.00 | $0.00 | -$17.25 | $134.55 | -$95.55 | -$2,096.88 | $2,434.41 | -$26,074.86 |

The year: $372.00 of revenue (services $248.00, recurring $124.00, training $0.00).

### Expected

| Month | Firms | Files | Services | Recurring | Training | Left before fixed costs | Fixed and one-off | Cash this month | Cash so far, the working plan | Money spent so far, the working plan | Cash so far, everyone paid |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0 | 0 | $0.00 | $0.00 | $0.00 | $0.00 | $23.38 | -$23.38 | -$23.38 | $23.38 | -$1,760.05 |
| 2 | 0 | 0 | $0.00 | $0.00 | $0.00 | $0.00 | $23.38 | -$23.38 | -$46.76 | $46.76 | -$3,520.10 |
| 3 | 1 | 1 | $0.00 | $0.00 | $0.00 | -$17.25 | $1,134.55 | -$1,151.80 | -$1,198.56 | $1,198.56 | -$6,757.23 |
| 4 | 1 | 2 | $62.00 | $0.00 | $0.00 | $31.21 | $134.55 | -$159.60 | -$1,358.16 | $1,358.16 | -$9,002.16 |
| 5 | 2 | 4 | $87.00 | $0.00 | $0.00 | $31.51 | $134.55 | -$125.67 | -$1,483.83 | $1,540.08 | -$11,213.16 |
| 6 | 2 | 6 | $62.00 | $124.00 | $0.00 | $105.80 | $134.55 | -$118.63 | -$1,602.46 | $1,737.59 | -$13,417.12 |
| 7 | 3 | 9 | $87.00 | $149.00 | $0.00 | $123.65 | $134.55 | -$56.15 | -$1,658.61 | $1,962.50 | -$15,558.60 |
| 8 | 3 | 11 | $62.00 | $273.00 | $150.00 | $281.80 | $134.55 | -$87.38 | -$1,745.99 | $2,263.90 | -$17,731.31 |
| 9 | 4 | 14 | $87.00 | $298.00 | $0.00 | $227.98 | $134.55 | $192.93 | -$1,553.06 | $2,519.61 | -$19,623.71 |
| 10 | 4 | 16 | $62.00 | $422.00 | $150.00 | $386.13 | $134.55 | $16.94 | -$1,536.12 | $2,851.82 | -$21,692.10 |
| 11 | 5 | 19 | $87.00 | $447.00 | $0.00 | $332.31 | $134.55 | $297.26 | -$1,238.86 | $3,138.34 | -$23,480.17 |
| 12 | 5 | 21 | $62.00 | $571.00 | $150.00 | $490.45 | $134.55 | $121.27 | -$1,117.59 | $3,501.35 | -$25,444.23 |

The year: $3,392.00 of revenue (services $658.00, recurring $2,284.00, training $450.00).

### Fast

| Month | Firms | Files | Services | Recurring | Training | Left before fixed costs | Fixed and one-off | Cash this month | Cash so far, the working plan | Money spent so far, the working plan | Cash so far, everyone paid |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | 1 | $0.00 | $0.00 | $0.00 | -$17.25 | $1,134.55 | -$1,151.80 | -$1,151.80 | $1,151.80 | -$3,237.13 |
| 2 | 2 | 4 | $87.00 | $0.00 | $0.00 | $19.33 | $134.55 | -$194.10 | -$1,345.91 | $1,345.91 | -$5,516.57 |
| 3 | 3 | 9 | $236.00 | $0.00 | $0.00 | $99.29 | $134.55 | -$170.39 | -$1,516.30 | $1,595.18 | -$7,772.29 |
| 4 | 4 | 16 | $236.00 | $211.00 | $150.00 | $294.32 | $134.55 | -$176.37 | -$1,692.67 | $1,985.56 | -$10,033.99 |
| 5 | 5 | 25 | $236.00 | $484.00 | $150.00 | $461.06 | $134.55 | $78.87 | -$1,613.80 | $2,456.84 | -$12,040.45 |
| 6 | 6 | 35 | $236.00 | $794.00 | $150.00 | $665.82 | $134.55 | $250.00 | -$1,363.80 | $3,004.63 | -$13,875.78 |
| 7 | 8 | 46 | $236.00 | $1,104.00 | $150.00 | $865.50 | $134.55 | $449.68 | -$914.12 | $3,634.01 | -$15,511.43 |
| 8 | 10 | 59 | $323.00 | $1,414.00 | $150.00 | $1,119.02 | $134.55 | $624.32 | -$289.80 | $4,370.02 | -$16,972.44 |
| 9 | 12 | 74 | $472.00 | $1,724.00 | $150.00 | $1,415.93 | $134.55 | $864.97 | $575.17 | $5,225.53 | -$18,192.80 |
| 10 | 14 | 91 | $472.00 | $2,245.00 | $300.00 | $1,827.89 | $134.55 | $1,075.93 | $1,651.10 | $6,286.48 | -$19,202.20 |
| 11 | 16 | 110 | $472.00 | $2,828.00 | $300.00 | $2,211.57 | $134.55 | $1,548.11 | $3,199.21 | $7,492.66 | -$19,739.42 |
| 12 | 18 | 130 | $472.00 | $3,448.00 | $300.00 | $2,633.27 | $134.55 | $1,936.18 | $5,135.39 | $8,839.68 | -$19,888.57 |

The year: $19,530.00 of revenue (services $3,478.00, recurring $14,252.00, training $1,800.00).

## Money needed, and the month that breaks even

"Breaks even" is about the work: from that month it covers the fixed costs to the end of the year. "Cash holds" is about the bank account: from that month nothing more goes out than comes in. Customers pay a month later, so cash comes second.

| Scenario | Bills, apart from the Claude plan: money needed | Bills, apart from the Claude plan: breaks even | Bills, apart from the Claude plan: cash holds | All bills: money needed | All bills: breaks even | All bills: cash holds | All bills and the expert: money needed | All bills and the expert: breaks even | All bills and the expert: cash holds | All bills, the expert and the founder: money needed | All bills, the expert and the founder: breaks even | All bills, the expert and the founder: cash holds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| nobody buys | $280.56 | not in 12 months | not in 12 months | $2,920.56 | not in 12 months | not in 12 months | $2,920.56 | not in 12 months | not in 12 months | $21,120.60 | not in 12 months | not in 12 months |
| slow | $2,096.88 | not in 12 months | not in 12 months | $4,736.88 | not in 12 months | not in 12 months | $7,874.82 | not in 12 months | not in 12 months | $26,074.86 | not in 12 months | not in 12 months |
| expected | $1,745.99 | month 8 | from month 9 | $3,757.59 | month 12 | not in 12 months | $7,244.19 | not in 12 months | not in 12 months | $25,444.23 | not in 12 months | not in 12 months |
| fast | $1,692.67 | month 4 | from month 5 | $2,713.80 | month 5 | from month 6 | $4,894.74 | month 7 | from month 8 | $19,888.57 | month 12 | not in 12 months |

## The $500 limit, read two ways

The founder can commit $500 for the whole year, on top of the Claude plan (26 December 2026). It can mean all the money we pay out, or the most we are out of pocket at once. **The founder chose reading 1 on 26 December 2026: everything paid out.** The working plan: bills, apart from the Claude plan.

| Scenario | Money spent in the year | Reading 1: money spent passes the limit | Most we are out of pocket at once | Reading 2: money out of pocket passes the limit | Most out of pocket if every customer pays a month later still | Then it passes the limit |
| --- | --- | --- | --- | --- | --- | --- |
| nobody buys | $280.56 | not in 12 months | $280.56 | not in 12 months | $280.56 | not in 12 months |
| slow | $2,434.41 | month 4 | $2,096.88 | month 4 | $2,153.14 | month 4 |
| expected | $3,501.35 | month 3 | $1,745.99 | month 3 | $2,001.71 | month 3 |
| fast | $8,839.68 | month 1 | $1,692.67 | month 1 | $2,163.95 | month 1 |

## Runway in whole months

The founder can commit $500 for the whole year, on top of the Claude plan (26 December 2026). The larger amounts are examples.

**Bills, apart from the Claude plan**

| Scenario | $500 | $1,000 | $3,000 | $10,000 |
| --- | --- | --- | --- | --- |
| nobody buys | 12 or more | 12 or more | 12 or more | 12 or more |
| slow | 3 | 3 | 12 or more | 12 or more |
| expected | 2 | 2 | 12 or more | 12 or more |
| fast | 0 | 0 | 12 or more | 12 or more |

**All bills**

| Scenario | $500 | $1,000 | $3,000 | $10,000 |
| --- | --- | --- | --- | --- |
| nobody buys | 2 | 4 | 12 or more | 12 or more |
| slow | 2 | 3 | 6 | 12 or more |
| expected | 2 | 2 | 6 | 12 or more |
| fast | 0 | 0 | 12 or more | 12 or more |

**All bills and the expert**

| Scenario | $500 | $1,000 | $3,000 | $10,000 |
| --- | --- | --- | --- | --- |
| nobody buys | 2 | 4 | 12 or more | 12 or more |
| slow | 2 | 3 | 4 | 12 or more |
| expected | 2 | 2 | 4 | 12 or more |
| fast | 0 | 0 | 2 | 12 or more |

**All bills, the expert and the founder**

| Scenario | $500 | $1,000 | $3,000 | $10,000 |
| --- | --- | --- | --- | --- |
| nobody buys | 0 | 0 | 1 | 5 |
| slow | 0 | 0 | 1 | 4 |
| expected | 0 | 0 | 1 | 4 |
| fast | 0 | 0 | 0 | 3 |

## What the expected case rests on, one change at a time

| Change | Files in month 12 | Revenue, the year | Left before fixed costs, month 12 | Money needed, the working plan |
| --- | --- | --- | --- | --- |
| as it is | 21 | $3,392.00 | $490.45 | $1,745.99 |
| nobody buys | 0 | $0.00 | $0.00 | $280.56 |
| only the first firm comes | 5 | $1,317.00 | $104.33 | $1,728.49 |
| twice the firms | 42 | $6,784.00 | $980.91 | $1,637.92 |
| each firm stays at 1 file | 5 | $1,075.00 | $159.43 | $2,082.61 |
| each firm leaves after 4 months | 6 | $1,154.00 | $105.80 | $1,997.83 |
| half the price | 21 | $1,921.00 | $200.22 | $2,176.27 |
| twice the AI cost | 21 | $3,392.00 | $433.57 | $1,832.28 |
| support takes 30 minutes a file, not 5 | 21 | $3,392.00 | $277.30 | $2,175.57 |

## Dilution: one round and two more

Round numbers that show the sums. They are not offers, market rates or advice.

| Owner | Today | After round 1 | After round 2 | After round 3 |
| --- | --- | --- | --- | --- |
| Founder | 100.0% | 70.0% | 54.4% | 42.3% |
| Round 1 | 0.0% | 20.0% | 15.6% | 12.1% |
| Option pool | 0.0% | 10.0% | 10.0% | 10.0% |
| Round 2 | 0.0% | 0.0% | 20.0% | 15.6% |
| Round 3 | 0.0% | 0.0% | 0.0% | 20.0% |
| Value after the money | not valued | $1,250,000 | $5,000,000 | $15,000,000 |

### What each value would need in sales

At 2.6 times a year's revenue (the founder's assumption in step 10) and $31.00 a file:

| Value before the money | Revenue a year | Client files | Firms, at 5 files each (3 small, 2 bigger) |
| --- | --- | --- | --- |
| $1,000,000 | $384,615.38 | 1,034 | 216 |
| $4,000,000 | $1,538,461.54 | 4,136 | 861 |
| $12,000,000 | $4,615,384.62 | 12,407 | 2,582 |

### What the example milestone would cost

6 months, with 3 firms of 5 files already paying (venture/docs/finance/raising.md).

| Part | For the six months |
| --- | --- |
| The expert's time, 2 hours a week | $2,091.96 |
| A part-time seller | not known: nobody has been asked |
| What the firms leave after the bills | $1,877.88 less $807.30 is $1,070.58 |
| **Still to find, without the seller** | **$1,021.38** |

## Every assumption

| What | Value | Label | From |
| --- | --- | --- | --- |
| Customers today | 0 | measured | venture/docs/funnel.md |
| Price, up to 200 transactions | $25.00 | founder | venture/docs/pricing.md; nobody has paid it |
| Price, 201 to 400 transactions | $37.00 | founder | venture/docs/pricing.md; nobody has paid it |
| A firm's first signed month is free | 1 month | founder | venture/docs/pricing.md |
| Model calls, 100 transactions | $1.54 | estimated | venture/toolkit/cost-model; the rehearsals cost $0.05 at most, on small made-up books |
| Model calls, 400 transactions | $4.26 | estimated | venture/toolkit/cost-model; the rehearsals cost $0.05 at most, on small made-up books |
| Model calls, 200 transactions | $2.45 | estimated | a straight line between the two above |
| Runtime for one file a month | $0.50 | estimated | venture/docs/first-price.md; a share of the $5.00 Workers plan below, so it is counted twice |
| Database and storage for one file a month | $1.00 | estimated | venture/docs/first-price.md |
| Our support time for one file a month | 5 minutes at $24.36 an hour; 10 at 800 transactions | estimated | venture/docs/first-price.md; the wage is https://www.bls.gov/ooh/office-and-administrative-support/bookkeeping-accounting-and-auditing-clerks.htm |
| Refunds | 5 percent of the price | estimated | venture/docs/first-price.md |
| Card fee | 2.9 percent and $0.30, once for each file | quoted | https://stripe.com/pricing. Counting $0.30 for each file, not each bill, is ours |
| Invoicing fee | 0.4 percent of a paid bill | quoted | https://stripe.com/pricing; steps 13 and 36 left it out |
| Setting up a new file | 30 minutes at $24.36 an hour, once | estimated | venture/docs/first-price.md |
| Money arrives | the month after the work is signed | estimated | venture/docs/pricing.md: a bill on the 1st, due 14 days later |
| Size of the files | small and bigger by turns | assumed | no firm has told us |
| Cloudflare Workers plan | $5.00 a month | measured | December's bill, venture/docs/unit-economics.md |
| Claude plan for building | $220.00 a month | founder | the founder, 26 December 2026. Kept apart from the other bills, because the founder pays it anyway |
| Money the founder can commit | $500 for the whole year | founder | the founder, 26 December 2026: for the year, not counting the Claude plan |
| Claude API for building and testing | $18.38 a month | estimated | $13.64 billed on 1 to 23 December for keys other than production's, x 31/23; venture/docs/unit-economics.md |
| Database on a paid plan | $19.35 a month, from the first firm | estimated | 0.25 of a unit always on x 730 hours x $0.106, https://neon.com/pricing. $0 today, on the free plan |
| Privacy filter awake all month | $27.74 a month, from the first firm | estimated | $0.038 an hour x 730, venture/product/docs/privacy-filter-eval.md. It sleeps today |
| Errors and omissions insurance | $37.00 a month, from the first firm | quoted | https://www.insureon.com/finance-accounting-business-insurance/bookkeepers/cost: what US bookkeepers pay, not a quote for us. We have none |
| Company upkeep, set aside | $27.08 a month, from the first firm | estimated | our sum of three public prices, $325 a year: registered agent $100 (https://stripe.com/atlas), Delaware minimum tax $175 and report $50 (https://corp.delaware.gov/paytaxes/) |
| The expert's review time | $348.66 a month, from the first firm | estimated | 2 hours a week for a whole year. The expert agreed to that for two to three weeks only (venture/docs/founders.md). At $40.23, https://www.bls.gov/ooh/business-and-financial/accountants-and-auditors.htm. The expert stays unpaid for now (24 December 2026) |
| The founder's pay | $1,516.67 a month | estimated | $5 an hour (venture/docs/funnel.md) x 70 hours a week (venture/docs/founders.md), both set by the founder. Not paid today |
| Forming a US company | $500.00 once, when the first firm starts | quoted | https://stripe.com/atlas |
| A lawyer reads the terms | $500.00 once, when the first firm starts | assumed | no quote asked for yet. The founder chose on 26 December 2026 to wait with the lawyer until a firm is close to signing, so it is paid in the month the first firm starts. venture/docs/gtm/pipeline.md still names 10 January 2027 |
| Firms that start each month | slow 3, expected 5, fast 18 in the year | assumed | what we measured is 0 from 132 firms written to |
| Files a firm grows to | slow 2, expected 5, fast 10 | assumed | 5 is step 10's guess, venture/docs/market.md |
| How long a firm stays | slow 4 months, expected past the end of the year, fast past the end of the year | assumed | nothing shows it; "12 months" is a guess in venture/docs/first-price.md |
| When income counts as recurring | from a firm's 4th month | assumed | after the first three-month check in venture/docs/renewal.md |
| A training session | $150.00, costing $73.08 of our time (3 hours at $24.36) and $5.25 in fees, kept back when the firm pays | assumed | no price is set and nobody has asked for one |
| The founder's time selling | $0 | assumed | inside the founder's pay; no money for advertising or travel is counted |
| The three rounds | $250,000 at $1 million, $1 million at $4 million, $3 million at $12 million, each before the money | assumed | round numbers to show the sums, not offers or market rates |
| Option pool | 10 percent after each round | assumed | a round number to show the sums |
| A company's value | 2.6 times a year's revenue | founder | venture/docs/market.md, section 6 |

## Assumed by Claude

Every row above labelled "assumed", the example amounts of money and hours, five files at each firm (three small, two bigger) where files are turned into firms, and otherwise half of all files being small.
