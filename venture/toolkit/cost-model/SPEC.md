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
| Refunds of a month's fee when a month is wrong (the cost of redoing the work is not in the model) | 5% of revenue | **guessed** |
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
6. **Sensitivity.** Halving and doubling each input gives a table sorted by how far Contribution I moves; the biggest mover is named. Per-token model prices are not inputs of `sensitivity()`; the report halves and doubles them itself, one price at a time. *Corrected by Claude on 10 December 2026, after Codex's second review: this line first said the Haiku and Opus scenarios cover them. They don't. A change of model is a different question, as the last paragraph of this file explains.*
7. **Owner's own Claude scenario.** Model cost is $0 and runtime, data, review, support, refunds and fee still count.
8. **Bad input is refused.** A negative count, a missing model price, or a share above 1 (unmatched, questions, card fee, refunds) throws an error that says which input is wrong.
9. **Monthly price up to a limit.** 100 and 400 lines bill $249, 401 lines $249.25, 800 lines $349; changing the extra price changes nothing at or under the limit.
10. **The two plans** (my final pick, 09:45 UTC; spot check from my cards, 10:27 and 10:29 UTC): Books, $149 up to 400 lines then $0.25, with a 30-minute spot check at $24.36 an hour (review $12.18); Books checked, $249 with 60 minutes of a vetted accountant at $40.23 an hour, whose rate carries its own source (S7, not S6). The two differ only in price, review, refunds and card fee.
11. **Practices** (my pick on a card, 10:21 UTC): a client file is $25 a month up to 400 lines, then $0.25 a line, with no review by us and 5 minutes of our support; it differs from Books only in price, card fee, refunds, review and support, and its contribution stays above zero and is $14.93 at 400 lines, worked by hand (so a plan that falls back to Books fails).

## Not in the model (added by Claude on 10 December 2026, after Codex's review)

Three costs have no input in `model.ts`: redoing a wrong month (only the refunded fee is counted), onboarding a new customer (it has no minutes of its own: the support line above is a guess meant to cover it, with no onboarding time or number of months behind it), and review or support time that grows with the number of transactions (both stay the same at any volume). `npm run report` prints a what-if table for each. The amounts in those tables are Claude's illustrations. A line in the model needs my own assumption and a test first. *Later on 10 December 2026 (Claude): the three assumptions were set that day, as Claude's picks as my developer, which I went through in chat on 10 December 2026, and are applied beside the model, not as lines in it. See "The three assumptions, set on 10 December 2026" below.*

What each table counts (added by Claude on 10 December 2026, after Codex's second review):

- **Redoing a wrong month.** One more pass of the model work, the review and our support time, for the refunded share of months. Runtime and the data and storage line are held flat and no second card fee is added, so it is less than a whole second month.
- **Onboarding.** The table puts the onboarding minutes in the first month, on top of the support minutes, as if those minutes covered none of it. The support line above says the opposite: that the minutes are meant to cover it. If they already cover some onboarding, the table counts that part twice. Which reading is right needs my own assumption (how many onboarding minutes, spread over how many months), and none is set. The table's last column shows the other reading: the same minutes spread over 12 months, and how far that is over or under the plan's support minutes a month. *Later on 10 December 2026 (Claude): one is set now, as Claude's pick, not mine. See below.*
- **Time in step with volume.** Review and support minutes are multiplied by the number of transactions divided by the plan's 400.

Tests added by Claude on 10 December 2026, after Codex's second review: the sums behind the three tables now live in `whatif.ts`, and `whatif.test.ts` checks them against numbers worked by hand in the test (for example, a redo adds $1.23 a month to Books, and 60 minutes of onboarding cost $24.36). In `model.test.ts`, test 5 now reads the source register and fails when an input cites a row that isn't there, when a quoted figure isn't in its row, or when a model price's link, amounts or date (year included) doesn't match row S1 (the amounts and the year were added later that day, after Codex's third review); and a new group, 6b, checks rows of each chosen plan's sensitivity table against sums done by hand. These tests check the arithmetic, not whether the illustrated amounts are right, and no number or formula in `model.ts` changed.

## The three assumptions, set on 10 December 2026 (Claude's picks as my developer, which I went through in chat on 10 December 2026; this section is Claude's wording)

Claude built this with me as my developer on 10 December 2026. The three assumptions below were Claude's picks first; I went through them in chat on 10 December 2026 and kept all three. Each is a guess, not evidence, and a timed pilot (step 26) replaces it. The text above stays as it was written, as the record of what was open before.

1. **Redoing a wrong month: 5% of months.** One month in twenty is done a second time at our cost, whether or not the fee is refunded. The refund share stays its own input. A redo is one more pass of that month's model work, review and our support time, which is how the redo table above counts a pass. The other option looked at: 10%.
2. **Onboarding: 120 minutes of our time for a new owner on Books or Books checked, and 30 minutes for each new practice client file,** at the support rate, spread over 12 months, on top of the plan's support minutes. Twelve months assumes a customer stays a year, and nothing shows that yet. The support line above was written as a guess meant to cover onboarding, and this pick counts onboarding on top of it: if the support minutes already cover some onboarding, that part is counted twice. Nobody has timed either. The other option looked at: all of it in the first month.
3. **Time that grows with volume.** Review and support minutes grow in step with transactions above the plan's 400, so 800 transactions take twice the minutes. At or below 400 they stay as the plan has them. The other option looked at: hold them flat at any volume, as the model does.

How the three combine is Claude's reading, which the picks don't settle on their own: a redone month repeats that month's own minutes, grown ones included; onboarding happens once, so it does not grow with volume and is not repeated in a redo.

No number or formula in `model.ts` changed, and the model's own figures stand. `withThreeAssumptions()` in `whatif.ts` applies the three beside them, and `npm run report` prints them under "With the three assumptions (Claude's picks, 10 December 2026; guesses)". Contribution I for one customer for one month, **calculated** from guesses:

| Plan | Model, at 400 transactions | With the three, at 400 | Model, at 800 | With the three, at 800 |
| --- | --- | --- | --- | --- |
| Books | $110.87 | $105.58 | $199.34 | $172.56 |
| Books checked | $174.92 | $168.23 | $263.39 | $205.75 |
| Practice client file | $14.93 | $13.60 | $103.41 | $99.77 |

Worked by hand for Books at 800 transactions: the model leaves $199.3415. Twice the minutes add $12.18 + $8.12 = $20.30. One more pass is $7.8875 + $24.36 + $16.24 = $48.4875, and 5% of it is $2.424375. Onboarding is 120 minutes at $24.36 an hour, $48.72, which is $4.06 a month over 12 months. $199.3415 - $20.30 - $2.424375 - $4.06 = $172.557125.

Tests, written first by Claude and shown failing before the code existed (`evidence/failing-first-three-assumptions-2026-12-10.txt` and `evidence/failing-first-report-table-2026-12-10.txt`): group 4 of `whatif.test.ts` works every figure by hand from the rates and minutes. It includes all three switched off (the model's own figure comes back, at 400 and at 800), each one on its own, the three options not chosen, and a case that goes below zero: a practice client file that took 120 minutes to set up and left after 3 months loses $1.62 in each of them. A new file, `report.test.ts`, runs the report and checks the new table, the line of options not chosen and the token-price table against hand-worked figures. `npm test` passes 142 tests (it was 112) and the type check is clean (`evidence/passing-142-2026-12-10.txt`). Each new guard was broken on purpose on a copy, 26 in all, and every one was caught (`evidence/broken-guards-2026-12-10.txt`, entries 21 to 46). The tests check the arithmetic, not whether the picks are right.

## Test 6 and the per-token prices (heading added by Claude on 10 December 2026 so this paragraph stays apart from the section above; its words are unchanged)

Test 6's own checks are unchanged. Since 10 December 2026 the report also halves and doubles the per-token prices itself, outside `sensitivity()`, one price at a time. The Haiku and Opus scenarios answer a different question, what another model would cost: Opus's prices are exactly double Sonnet's, Haiku's are a twentieth of Sonnet's, not half, and a change of model moves the input and output price together.
