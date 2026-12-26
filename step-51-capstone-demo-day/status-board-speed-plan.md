# Plan: a faster status board

*Step 51, 24 December 2026. Written by Claude. **This is a plan. No product code was changed.** The founder decided to look at the speed again on 27 December, and to fix it before a firm with more than eight clients starts.*

**Added on 25 December 2026:** change A below is built, and not yet released. On a local database it takes three clients from 156 transactions to 108. Staging has not been measured with it.

**Added on 26 December 2026:** with the new design and change A on staging, three clients took 5.4 to 5.8 seconds, so the target is not met ([runs](../step-47-enterprise-ready/evidence/status-board-staging.md)). A second fix came with step 47's release, live on production since 26 December. On staging the board took 1.3 to 2.0 seconds for three clients ([looks](../step-47-enterprise-ready/evidence/staging-26-dec.md)). It has not been timed on production.

## The problem

The status board shows how every client's month stands. On staging it took about 1.7 seconds for 2 clients in one firm and **6.1 seconds for 3 clients** in another ([measured 24 December](../step-38-generative-ui/evidence/staging-dashboard.txt)). For 20 clients it would be about 28 seconds, [worked out in step 38](../step-38-generative-ui/NOTES.md) and never measured. It must be fixed before a firm with more than eight clients starts.

**The founder's target:** under 3 seconds for 3 clients. **There is no target for 20 clients yet.**

## What was found

Claude ran the board's own code on a copy, against a made-up local database, and counted ([result](evidence/status-board/result.txt)).

| Clients | Database transactions | Statements sent |
| --- | --- | --- |
| 1 | 45 | 142 |
| 2 | 88 | 278 |
| 3 | 131 | 414 |
| 8 | 346 | 1,094 |

1. **Each client costs 43 transactions and 136 statements, one after another.** The board asks for four clients at a time, but one request has one database connection, and that connection does one transaction at a time ([code](../venture/product/src/db/records-connection.ts)). So the four wait in one line.
2. **The same month is read three times for each client.** That is 24 of the 43 transactions. Two of the three reads are repeats.
3. **The line is what makes it grow.** With a pretend 10 milliseconds added to each trip, 3 clients took 4.5 seconds over one connection and 1.5 seconds over three.

**What this doesn't prove:** staging's own split. The count leaves out the month's job, its open links and its case file, which also take time, and the test months were empty. The two staging firms also differ by more than their number of clients, and we don't know why.

## Measure first, on 27 December

| # | Measure | Why | Cost |
| --- | --- | --- | --- |
| 1 | On staging: transactions, statements and time for each part of the board | Shows if staging agrees with the count above | A staging release |
| 2 | Time for one trip from the Worker to the database | Says how much fewer trips can save | None extra |
| 3 | The board with 1, 3, 8 and 20 made-up clients, five runs each, first run kept apart | Replaces the 28-second estimate | Made-up clients on staging |
| 4 | The same with real-sized months: questions, entries and documents in them | Empty months flatter the result | As above |

Reads use no AI, so none of this should add to the AI bill. Every staging release needs the founder's yes.

## Ways to fix it

| | Change | What the count suggests | What could go wrong |
| --- | --- | --- | --- |
| A | Read each client's month once per request and reuse it | 43 transactions become about 27 | The answer could be slightly older than a second read, within the same request |
| B | Give the board up to four database connections | About three times faster for 3 clients in the local test | More connections for every open board. The database has a limit, and many firms at once could reach it |
| C | A lighter read for the board: counts only, for all the person's clients in one go | The largest saving, not measured | A second way to count. The board and the month screen could disagree |
| D | Keep a saved summary, updated when a month changes | Fastest to read | It can be out of date, and every change must remember to update it |
| E | Show each client's row as it arrives | Feels faster, does the same work | May not work in every AI app; to be checked |

**Claude's suggestion for the order:** A first, because it removes repeated work and adds no new way to be wrong. Then measure. B or C only if 3 seconds isn't reached, or 20 clients are too slow. This is a technical suggestion, and the founder may choose differently.

## What must not break

| Rule | How we will know |
| --- | --- |
| A person sees only their own firm and clients | The cross-tenant suite; and one test where a client is taken away between two boards |
| Role and assignment are checked for each client | Break the check on purpose: its test must fail |
| Someone who may see totals only never sees an entry or a question | The existing test for pay, run on the faster path |
| Each read of the books leaves a record | Count the records before and after. If A leaves fewer, say so in the notes |
| The board and the month screen agree | One test that compares both on the same client |
| A reused read never crosses two requests or two people | A test with two people at the same moment |

## Done when

*The founder writes this on the day, with the number for 20 clients.*

## Assumed by Claude

- The request's shared connection was read in the code (`src/app.ts`), not seen on staging.
- The local test used PostgreSQL 16; the product uses 17. The counts should not depend on that.
- "About 27" is 43 less two repeated reads of 8 transactions each. It was not built or run.
