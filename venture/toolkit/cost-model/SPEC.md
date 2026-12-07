# SPEC: Ledger Desk cost model

*Drafted by Claude, confirmed by me, on 7 December 2026 from my choices in this step's thread (price per transaction, review as scenarios, a second "owner's own Claude" scenario, then the plans I picked). Updated 10:3x UTC after the Codex review: support time, refunds and data added; the reviewer's rate given its own source; the Books plan given a 30-minute spot check.*

## What it answers

For one customer for one month: what the work costs us, what we earn, and **Contribution I** (revenue from that customer minus the costs that customer causes). Then, for every input, how far Contribution I moves when that input is halved and doubled, so the line that matters most is visible.

## One job = one month of books for one HVAC firm

| Kind of work | Items per month | Done by | Tokens per item (in / out) | Label |
| --- | --- | --- | --- | --- |
| Categorize bank and card lines | lines (400) | Sonnet 5.5 | 1,653.5 / 199.3 | **measured** (step 6, average of 30 Sonnet cases) |
| Match bank lines to existing entries | lines | plain code (step 3 `match-bank-line`) | 0 | **measured** (no model call) |
| Match the ones code can't (unmatched share 20%) | lines × 0.20 | Sonnet 5.5 | 2,500 / 300 | **guessed** |
| Read receipts the owner sends by chat | 60 | Sonnet 5.5 | 1,800 / 200 | **guessed** |
| Owner questions instead of guessing (5% of lines) | lines × 0.05 | Sonnet 5.5 | 2,000 / 300 | **guessed** |
| Reconcile each account | 4 accounts | plain code | 0 | **guessed** (count) |
| Month-end report pack | 1 | Sonnet 5.5 | 20,000 / 3,000 | **guessed** |
| Weekly cash note | 4 | Sonnet 5.5 | 8,000 / 1,000 | **guessed** |
| Retries and extra turns | × 1.25 on all model tokens | | | **guessed** |

Other costs the customer causes:

| Line | Default | Label |
| --- | --- | --- |
| Runtime (Cloudflare Workers Paid $5 a month minimum, shared by 10 customers) | $0.50 a month | **guessed** (share), price **quoted** (S9) |
| Data and storage (database, receipts, messages) | $1 a month | **guessed** |
| Our support time (answering the owner, onboarding spread over the months) | 20 minutes a month at $24.36 an hour | minutes **guessed**, rate **quoted** (S6) as a stand-in |
| Refunds and free redos when a month is wrong | 5% of revenue | **guessed** |
| Review by a person | scenarios 0, 15, 30, 60 minutes a month at $6 (S11), $24.36 (S6) or $40.23 (S7) an hour | minutes **guessed**, rates **quoted** |
| Card payment fee on the monthly bill | 2.9% + $0.30 | **quoted** (S15, Stripe) |

Revenue: **$1 per transaction** × lines (my first guess, **guessed** until 5 interviews). Third pricing, my choice z then q on 7 December 2026: **$249 a month for up to 400 transactions, then $0.25 for each extra one** (**guessed**). Second scenario: **$59 a month flat, the owner's own Claude plan pays for the model** (model cost to us $0; everything else stays).

Every input carries its label (`measured`, `quoted` or `guessed`) and a source that names a source row (S1 to S21 in `venture/evidence/research/step-13-price-sources.md`), a step, or my decision. Model prices live in one object with the date read (S1, 7 December 2026).

## Tests I want

1. **Hand-worked example.** The default customer (400 lines, Sonnet, 30 review minutes at $24.36, $1 per line) gives, worked out by hand: model $4.2625, runtime $0.50, data $1, review $12.18, support $8.12, refunds $20, card fee $11.90, total cost $57.9625, revenue $400, Contribution I $342.0375.
2. **Cost is the sum of its parts.** Total cost equals model + runtime + data + review + support + refunds + payment fee, and model equals the sum of its kinds of work, at 150, 400 and 900 lines.
3. **A price below cost shows a negative contribution.** At $0.01 per line the contribution is below zero; so is a $5 flat price with 60 review minutes at $40.23.
4. **One change, one effect.** Changing review minutes or the reviewer's rate changes only the review line; support minutes only support; data only data; refund share only refunds; the Sonnet price or retries only model cost; receipts only the receipts line; the price per line only revenue, fee and refunds; the line count moves categorize, match, questions, revenue, fee and refunds, and nothing else.
5. **Every input is labelled** measured, quoted or guessed, with a source that names a source row, a step or my decision; at least 20 inputs; at least one measured; every model price has a link and a date read.
6. **Sensitivity.** Halving and doubling each input gives a table sorted by how far Contribution I moves; the biggest mover is named. Per-token model prices are not halved and doubled; the Haiku and Opus scenarios cover them.
7. **Owner's own Claude scenario.** Model cost is $0 and runtime, data, review, support, refunds and fee still count.
8. **Bad input is refused.** A negative count, a missing model price, or a share above 1 (unmatched, questions, card fee, refunds) throws an error that says which input is wrong.
9. **Monthly price up to a limit.** 100 and 400 lines bill $249, 401 lines $249.25, 800 lines $349; changing the extra price changes nothing at or under the limit.
10. **The two plans** (my final pick, 09:45 UTC; spot check from my cards, 10:27 and 10:29 UTC): Books, $149 up to 400 lines then $0.25, with a 30-minute spot check at $24.36 an hour (review $12.18); Books checked, $249 with 60 minutes of a vetted accountant at $40.23 an hour, whose rate carries its own source (S7, not S6). The two differ only in price, review, refunds and card fee.
11. **Practices** (my pick on a card, 10:21 UTC): a client file is $25 a month up to 400 lines, then $0.25 a line, with no review by us and 5 minutes of our support; it differs from Books only in price, card fee, refunds, review and support, and its contribution stays above zero and is $14.93 at 400 lines, worked by hand (so a plan that falls back to Books fails).
