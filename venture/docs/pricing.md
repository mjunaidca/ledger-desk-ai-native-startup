# Pricing

*Step 37, 23 December 2026. The model and the six rules are the founder's picks ([decision log](decision-log.md), step 37). The wording is drafted by Claude, confirmed by the founder on 23 December 2026 ("approved").*

> **These are practice prices.** The founder picked them on 23 December 2026 in step 36: "$25 for small files and $37 for bigger ones", with "bigger" meaning above 200 transactions. All of it is one setting, `OFFER` in `venture/product/src/billing/rules.ts`. No firm has paid, and none has agreed to pay.

## What a firm pays

A firm pays for **each client month its reviewer signs**. Everyone at the firm uses Ledger Desk free.

| Part | Rule |
| --- | --- |
| Price | **$25.00** for each signed client month of up to 200 bank and card transactions, **$37.00** above 200, in US dollars |
| Included | 400 transactions in that month |
| Above 400 | **$0.25** for each extra transaction. It stays on top of the $37.00 |
| First month | The firm's first signed client month is free. If a signature reaches our records late, the first one recorded is the free one |
| Bill | One bill a month, made on the 1st, for every month signed in the calendar month before |
| Due | 14 days after the bill is made |
| Late | New months stop 14 days after the due date. The firm can still read everything, and finish and sign months it had started |
| Dispute | Within 30 days of signing. The founder decides. If the firm is right, the month is credited in full |

A month the reviewer rejects or never signs costs nothing. The sample client costs nothing.

## Three examples

| What was signed in November | Sum | Bill on 1 December |
| --- | --- | --- |
| One month, the firm's first | free | no bill |
| Three later months: 90, 200 and 201 transactions | $25.00 + $25.00 + $37.00 | $87.00 |
| One later month with 520 transactions | $37.00 + 120 x $0.25 | $67.00 |

Every client file here has 400 transactions, so the chosen price is $37.00.

## The four models compared

Two made-up firms, each with three people. The cost is [first-price.md](first-price.md)'s calculated $10.07 a client month at 400 transactions, built on guesses. The per-person, per-firm and subscription prices are made up here only to compare the shapes. There is no pilot customer's last month to use: no pilot has run.

| Model | Firm with 3 client files (cost $30.21) | Firm with 30 client files (cost $302.10) | What it shows |
| --- | --- | --- | --- |
| Per person, $40 each | $120.00, leaves $89.79 | $120.00, **loses $182.10** | Our cost follows files, not people |
| Per firm, $150 flat | $150.00, leaves $119.79 | $150.00, **loses $152.10** | The busiest firm costs us most and pays the same |
| Subscription, $300 with 10 months, then $37 each | $300.00, leaves $269.79 | $1,040.00, leaves $737.90 | Works, but a small firm pays for months it doesn't use |
| **Per signed client month (chosen)** | $111.00, leaves $80.79 | $1,110.00, leaves $807.90 | Price and cost move together |

These figures leave out payment fees and support time.

## Limits

- **The prices rest on an estimated cost.** The founder's floor is a 70% margin (step 36). On step 13's estimate that needs $36.61 at 400 transactions. No real firm's cost has been measured.
- **The 201st transaction costs a firm $12.** A client near the line may cost $25 one month and $37 the next. A firm may ask why.
- **The bill changes each month.** A firm that wants a fixed budget may dislike that. No firm has been asked.
- **Transactions are counted only for books on our own ledger.** For books kept elsewhere there is no count, so every such month is $25.00, and we undercharge a large client.
- **We are paid after the work.** A month signed on the 1st is due up to 45 days later, and new months stop 14 days after that.

## Unverified

| Belief | What checks it |
| --- | --- |
| A firm accepts paying per signed month | The first real pilot's answer |
| Most client files are under 200 transactions, or over | A real client's month |
| A firm sees the value at this price | Asking a sponsor to compare it with the hours saved |

## Assumed by Claude

- "Made on the 1st" is when the daily run makes the bill, at 03:00 UTC.
- The $40, $150 and $300 comparison prices are made up by Claude.
- The per-model table replaces "what each would have charged my pilot customers", because there are none.
