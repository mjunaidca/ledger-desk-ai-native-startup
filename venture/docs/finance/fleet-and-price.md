# Fleet, price, and build or rent

*Step 49, 24 December 2026. Drafted by Claude. Every sum is printed by `venture/product/scripts/financial-model.sh` ([output](model-output.md), with the list of every assumption and its label). The costs are those of selling to US practices.*

> **Ledger Desk has 0 customers.** 132 firms were written to and 0 replied ([funnel.md](../funnel.md)). Nothing here is measured on a paying client. The prices are the founder's. The costs are step 13's estimates.

## The fleet: three sizes of client file

The book's lesson 37.6 plans a fleet of light, medium and heavy workers. For Ledger Desk a "worker" is one client file for one signed month, and its size is the number of transactions.

| File | Price | Work it costs us | Refunds and fees | Left for us | Margin |
| --- | --- | --- | --- | --- | --- |
| Small, 100 transactions | $25.00 | $5.07 | $2.38 | $17.55 | 70.2% |
| The top of the $25 price, 200 | $25.00 | $5.98 | $2.38 | $16.65 | 66.6% |
| Bigger, 400 | $37.00 | $7.79 | $3.37 | $25.84 | 69.8% |
| Biggest, 800 | $137.00 | $13.45 | $11.67 | $111.88 | 81.7% |

The work is model calls, runtime, database and five minutes of our support (ten at 800 transactions, as in step 13). The accountant's own checking is not in it: the firm pays that itself, about $12.18 a file at step 13's guess of 30 minutes.

**Three things this table shows:**

- **A file of 200 transactions is further under the floor than the $37 one.** It pays the same $25 as a file of 100 and leaves 66.6 percent. Keeping 70 percent there would need $28.95. The decision to keep the prices was made without this row, so it is one more thing to look at after the first real month.
- **The $37 file is just under the founder's 70 percent floor.** Stripe takes 0.4 percent for invoicing ([its price page](https://stripe.com/pricing), opened 24 December 2026), which steps 13 and 36 left out. With it, 70 percent needs $37.30. The working plan keeps $37 (Claude's recommendation, used at the founder's request): the gap is 0.2 of a point, on costs that are still estimates, and nobody has paid the price yet. It is looked at again after the first real month.
- **One file of 800 transactions leaves as much as about five average ones.** Nobody has offered us one.

If a real month's AI costs what the rehearsals did (under $0.05, on small made-up books), the small file leaves $19.05 and the bigger one $30.05.

## The price, worked out both ways

Lesson 37.6 takes the price from what the work is worth to the buyer, and uses the cost only as a floor.

| | Small | Bigger |
| --- | --- | --- |
| **Floor:** the lowest price that keeps 70 percent | $24.77 | $37.30 |
| **Price today** | $25.00 | $37.00 |
| **Value:** what it saves the firm | not known | not known |

So today's prices sit on the floor. They were built up from cost, not from value. The number that is missing is the hours one firm spends on one client's month, and only a firm can give it. Until then nobody can say if $25 is too low.

## How many files must we have?

One file brings $31.00 and leaves $21.69 on average, if half are small and half are bigger.

| Who gets paid | Fixed costs a month | Files to break even |
| --- | --- | --- |
| The bills, apart from the Claude plan (the working plan) | $134.55 | 7 |
| All bills, with the $220 Claude plan | $354.55 | 17 |
| All bills and the expert | $703.21 | 33 |
| All bills, the expert and the founder | $2,219.88 | 103 |

Of the $134.55, only $5.00 is measured. $37.00 is quoted and $92.55 is estimated. The $220.00 Claude plan is the founder's own figure (26 December 2026). The expert's and the founder's pay are estimates.

The step counts the founder's pay as a cost, so **103 files** is the honest break-even. It uses the founder's own $5 an hour for 70 hours a week. At a higher wage it is more.

**How many firms that means depends on a number nobody has told us:** how many client files a small firm would give us.

| Files at each firm | Left a month from one firm | Firms to cover the working plan | Firms to cover all bills | Firms to cover the expert too | Firms to cover the founder too | Paid months to earn back each $100 spent to win a firm, its set-up and its free month |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | $17.55 | 8 | 21 | 41 | 127 | 6.7 |
| 2 | $43.39 | 4 | 9 | 17 | 52 | 3.0 |
| 5 | $104.33 | 2 | 4 | 7 | 22 | 1.6 |
| 10 | $216.94 | 1 | 2 | 4 | 11 | 1.0 |
| 20 | $433.88 | 1 | 1 | 2 | 6 | 0.8 |

What it costs to win a firm is **not known: none is won yet**, in any channel. The $100 is only a unit for the sum. On top of it, the last column earns back $12.18 to set up each file and the free first month.

## Build or rent the harness

The harness is the program that runs the worker: it keeps a conversation or a month alive, saves its place and starts again after a crash. We **built** on Pi Durable, which runs on our own Cloudflare account (the founder's pick in step 16). **Renting** means Anthropic's Managed Agents, where Anthropic runs that part.

**Money does not decide this at our size.** Between the two, one file's month differed by about $2.10 at most in the memo's sums ([foundation-memo.md](../foundation-memo.md)), for one mix of jobs on a file of 400 transactions. Another mix or size could give another gap. So our own harness has to save more than its running costs in hours:

| Hours a month spent on our own harness | Their cost at $5 an hour | Files needed to pay for them, at best |
| --- | --- | --- |
| 1 | $5.00 | 3 |
| 5 | $25.00 | 12 |
| 20 | $100.00 | 48 |

Nobody has timed those hours, and the $2.10 is the widest gap in that one comparison, not a known saving. So "files needed" holds only if a real month looks like the memo's.

**Lesson 37.7 names four reasons to build. Here is where each stands for us:**

| Reason | Where we are |
| --- | --- |
| Scale: enough work to pay for running it | 0 files |
| Data must stay where you say | On our own, a conversation stays in our Cloudflare account. Rented, Anthropic keeps the session's history. Either way the model reads the client's figures |
| Choosing a model for each job | We already use three (Sonnet, Haiku and Whisper). No open model did the main job as well ([model-trial.md](../model-trial.md)). Rented means Claude only |
| Owning what the worker learns | Built in steps 43 and 44: a correction can become a lesson a reviewer approves. Seen once on staging, with made-up books |

**What else weighs on it:**

- **It is already built.** What it took is spent either way. Moving to rent would mean moving the conversations, the budget limits, the tool checks and their tests, and nobody has sized that.
- **It runs the chats and the AI's part of a month.** The month's own order of steps, its waits and its postings run on Cloudflare Workflows, which would stay in both cases (`venture/product/src/month/monthly-close.ts`).
- **It is experimental.** Pi's stored conversations change one way with a new version, and the founder is the one who fixes it at night.
- **Managed Agents is in beta.**
- **One of the founder's own triggers was not found tested.** In step 16 the founder wrote: if Pi resumes fewer than 7 of 10 killed runs at step 29, move away from it. Claude found tests that kill one run and see it resume, but no count out of ten in step 29's files.

### The founder's decision

*(Claude's recommendation, used at my request on 24 December 2026: "Share your reca for each. And use them". I had not written a first pick of my own.)*

- **A. Keep our own harness**, and write down what would make me rent.
- **B. Rent**, and write down what would make me build again.
- **C. Keep our own until a date or a number I name**, then decide.

**Choice: C.** Keep our own for now, with two tests that decide:

1. **Before the first real firm starts:** kill ten runs. If fewer than seven resume, we move away from Pi. This is the founder's own rule from step 16.
2. **Every month after that:** if our own harness takes more than five hours a month, two months in a row, we price a move to renting.

**Reason (Claude's):** it is already built and tested, and at 0 files neither choice saves real money. Moving now would spend weeks on something no customer asked for.

**Claude's argument against it:** renting hands the night-time failures to Anthropic, and the founder's hours are the scarcest thing we have. The five hours is also a number nobody has measured, so without a time log this test never fires.

My reason: The gap is about $2 a file, so my hours decide. *(Picked by me on 26 December 2026 from options Claude worded.)*

## Not checked yet

| Belief | What checks it |
| --- | --- |
| Step 13's model cost for a full-size month | The first real month's usage rows |
| Five minutes of support a file | Timing it in the first pilot |
| Half the files are small | The first firm's list of clients, by size only |
| How many files a firm would give us | Asking a firm |
| Hours a month our own harness takes | The time log from step 42 |

## Assumed by Claude

- A client file for one signed month is the right unit for "worker" in the book's sense.
- Half the files are small, half bigger, and an odd one is small: five files are three small and two bigger.
- Up to $0.50 a file is counted twice: step 13's runtime is a share of the same $5 Workers plan that is in the fixed costs. It makes our costs look higher, not lower.
- The $0.30 card fee is counted for each file. A firm gets one bill, so a firm with several files would cost us less.
- The limit of five hours a month, two months in a row.
- The example hours of 1, 5 and 20 are placeholders.
