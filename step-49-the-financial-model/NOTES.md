**Done when:** the model runs on my figures and its tests pass. *(Picked by me on 26 December 2026 from options Claude worded.)*

# Step 49 notes

## Before the numbers: the milestone and the share

*(I did not write these first. I asked Claude for its recommendation and to use it, 24 December 2026. They are in [`raising.md`](../venture/docs/finance/raising.md): no raise now, and at most 20 percent to an investor in one round. The lines stay open for my own answer.)*

The milestone I would raise money for, if any:

The share of the company I would accept giving up for it:

## What we did

*Drafted by Claude, 24 December 2026, while I was away.*

A twelve-month plan for Ledger Desk's money, on assumptions, because there are 0 customers.

| What | Where |
| --- | --- |
| The model and its tests | [`financial-model.ts`](../venture/product/reports/financial-model.ts), [44 tests](../venture/product/test/reports/financial-model.test.ts) |
| Every assumption, each with a label | [`financial-assumptions.ts`](../venture/product/reports/financial-assumptions.ts) |
| Everything it prints | [`model-output.md`](../venture/docs/finance/model-output.md) |
| Fleet, price, and build or rent | [`fleet-and-price.md`](../venture/docs/finance/fleet-and-price.md) |
| Three scenarios, runway, and bootstrap or raise | [`plan.md`](../venture/docs/finance/plan.md) |
| Dilution, and the signs not to raise | [`raising.md`](../venture/docs/finance/raising.md) |
| The First Reference Worker and its limits | [`reference-worker.md`](../venture/docs/finance/reference-worker.md) |

To print the model again, in `venture/product`: `bash scripts/financial-model.sh`. It uses no key and spends nothing.

**What the numbers say:** 103 files pay everyone, 33 pay all bills and the expert, 17 pay all bills, and 7 pay the bills apart from my $220 Claude plan. We have 0. The $500 I can commit for the year pays for a year of searching ($280.56). It does not pay for the month a first firm starts: about $1,150, with a company and a lawyer at $500 each, both assumed. I chose that the $500 counts everything paid out, and that the lawyer waits until a firm is close to signing.

## Tested

- The 44 tests pass. The first 29 were seen [failing first](evidence/failing-first.txt), and so was the one for break-even. That first record shows only a missing file, not 29 answers that were wrong. The others were added after the code, ten of them after Codex's review and one on 25 December, for my Claude plan. On 26 December the model was run again with my two figures, $220 a month for the Claude plan and $500 for the year, and with the lawyer moved to the month the first firm starts. No test changed for that: the rule that a cost starting now is paid in month 1 is tested on a made-up cost.
- [39 rules broken on purpose, 39 noticed](evidence/guards-broken.txt), run again on 26 December.
- The other report tests pass too, 88 in all with these, and so does the typecheck.

## Where this differs from the step

- **The lawyer and step 48.** Step 48 planned a lawyer's reading by 10 January. On 26 December I chose to wait until a firm is close to signing, so this plan pays the lawyer in the month the first firm starts. No firm's real books come before that reading.
- **The order.** I was away and asked for as much as possible to be done without me. So the model came before my "Done when", my three fears and my own assumptions. Every number I had not set is Claude's placeholder, labelled "assumed". 
- **Who picked.** I was asked for my own first pick on both main decisions. I asked for Claude's recommendation on every question and to use it, so both are Claude's suggestions I accepted, not my first picks. Claude's argument against each is on the same page as the decision.
- **The step says "customers from my funnel".** The funnel has none: 132 firms, 0 replies. The model shows that as its own line, "nobody buys", beside the three scenarios.
- **The step says "contribution from my statements".** There is no statement for a paying firm. The model uses step 13's estimates and shows what changes if the AI costs what the rehearsals did.

## Three things that could go wrong

*(Suggested by Claude at my request, after the build. They should have been mine, and come first.)*

| What could go wrong | What the model says |
| --- | --- |
| No firm ever says yes | A year costs $280.56 beyond the Claude plan |
| Firms bring one file each, not five | 8 firms are needed to cover the working plan's bills, not 2 |
| The founder or the expert can't go on unpaid | Paying both, and counting the Claude plan, takes the expected year from $1,746 to $25,444 |

## Codex's review, and what was done about it

*Drafted by Claude, 24 December 2026.* Codex gave 6 out of 10 and found nothing that fails the step outright. Its report quotes our finance figures, so it is kept outside Git until I say they may be public.

| # | What it found | What was done |
| --- | --- | --- |
| 1 | The $2,600 stop rule (now my own $500 for the year, since 26 December) said "spend" and was tested on another number | **Fixed as far as Claude can.** The model prints both readings and a late-payment case. I chose on 26 December: everything paid out |
| 2 | The plan is priced for US practices, and step 48 starts nearby | **Fixed in part.** It is labelled the US plan, the lawyer was paid in month 1 (since 26 December, by my choice, in the month the first firm starts), and a table lists what we don't know about firms nearby. There is no local scenario, because no local price is set |
| 3 | Break-even and cash were mixed | **Fixed.** Two separate rows, and the bills-only cash month by month |
| 4 | The $5 Workers plan is counted twice, and some labels were too strong | **Labels fixed, the double count kept.** It is up to $0.50 a file and makes costs look higher. Changing it would change step 13's sums, which steps 36 and 37 also use |
| 5 | The tables that turn files into firms disagreed | **Fixed.** Every table uses three small files and two bigger ones: 22 firms to pay everyone, and 216, 861 and 2,582. Earning back a firm counts its set-up |
| 6 | The raising milestone had no cost | **Fixed in part.** $1,021.38 plus a seller nobody has priced, so the page now says the milestone does not pass its own test |
| 7 | The reference worker page said more than its evidence | **Wording fixed.** One demo to follow from start to end is not built |
| 8 | A wrong cash sum could pass the tests | **Fixed in part.** A real bill is followed from the work to the bank by hand, and dropping the fees fails a test. Codex's second look still got two wrong sums past the tests: a training session's cost, and the lawyer moved back to month 1. Both fail a test now. Still open: six printed assumptions are typed by hand, the three rounds among them |
| 9 | Price and rent comparisons used narrow examples | **Fixed.** The 200-transaction file is in the table, 800 transactions count ten support minutes, and the rent gap says what it rests on |
| 10 | Odd inputs gave odd answers | **Fixed.** They are refused |
| 11 | Two runs of the check script could delete each other's files | **Fixed** for the check script. The report script still writes one shared file, and only one person runs it |

## Grades

Claude's own grade, on the drafts only, before my part and before Codex's review. **Codex gave 6 out of 10** on 24 December, before the fixes above, **and 7 out of 10 on 26 December**, at the pass mark. Its second look found three numbers that disagreed and two wrong sums the tests let through. Those are repaired, and nobody has graded it since. Its reports quote our figures and stay outside Git.

| Rubric line | Points | Claude | Why |
| --- | --- | --- | --- |
| Real evidence | 2 | 1 | The costs have sources opened that day. Demand has none: 0 customers |
| Builds what the step asks | 2 | 1.5 | Every page exists, and both decisions are recorded, but as Claude's suggestions I accepted, not my own first picks |
| Tested and measured | 2 | 1.75 | Tests first and every break noticed. One test came after the code |
| Honest reasoning | 1 | 1 | Every number has a label, and the missing ones are named |
| Safety, isolation, privacy and spend | 2 | 2 | No personal or client data, no key, nothing spent. The product itself did not change |
| NOTES in my own words | 1 | 0.25 | "Done when", both reasons and the three reflection lines are picked from options Claude worded, not written by me |
| **Total** | **10** | **7.5** | **Just over the pass mark of 7. It leans on Claude's picks, and my own lines are still empty** |

## Not done yet

- The ten-run kill test, which I set for 15 January 2027
- A way to pay about $1,150 in the month a first real firm starts, or real quotes and an adviser's word that bring it down
- Six assumptions typed by hand in the printed list, the three rounds among them, which no test ties to the numbers the model uses
- Codex's findings 2, 4, 6, 7 and 11, open or partly open: no local scenario, the $0.50 and $0.30 counted for each file, the seller's cost, one assembled demo, and the report script writing one shared file
- A lawyer's real quote, asked for once a firm is close to signing. Step 48's date of 10 January no longer holds
- The co-founder interview

## What I would do differently

*(Mine.)*

## Practice questions

Practice: 11 of 12 (1 B, 2 B, 3 A, 4 C D, 5 D, 6 C, 7 A, 8 B, 9 A, 10 C, 11 A, 12 C), answers given 26 December 2026, marked by Claude from the README's key. Missed: question 11, Domain 7, Unit Economics, Pricing and Growth (7.4).

## Assumed by Claude

- The working assumptions behind the numbers are listed once, in `financial-assumptions.ts`.

## Reflection

*(All three picked by me on 26 December 2026 from options Claude worded.)*

- **What I learned:** A plan with 0 customers is a list of guesses with labels.
- **What was hard, and how I got past it:** Picking a limit, so I named a sum I can lose.
- **What I will learn next:** I will run the ten-run test that decides whether to keep our own system, by 15 January 2027.
