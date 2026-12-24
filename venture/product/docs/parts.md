# The approved screen parts (step 38)

> Drafted by Claude, confirmed by me on 24 December 2026. On 24 December 2026 I accepted all eight questions, which only the six-part choice (C) covers. After Claude's argument against it I kept all six; the reason is in the [decision log](../../docs/decision-log.md).

**No customer asked these questions.** The step wants the questions pilot customers asked that no screen answered. No real firm has used Ledger Desk, so there are none. The questions below are Claude's guesses at what a firm would type.

| | Question | Parts that would answer it |
| --- | --- | --- |
| a | how are all my clients doing this month | Status board |
| b | which close is furthest behind | Status board |
| c | whats waiting for me across everyone | List to act on |
| d | why did costs jump from last month | Comparison, two periods. It shows how much, not why |
| e | whats fuel looked like the last six months | Trend |
| f | which suppliers cost us most this quarter | Ranking, by supplier |
| g | whos got the least cash | Comparison, by client |
| h | how much are we owed | One figure, or a comparison by client. Never one total across clients |

## What each built part may show

Claude built the first four before my pick, because every option had them, and the trend and the ranking after it. The fixed lists are in `src/dashboard/layout.ts`.

| Part | Data it may show | Filters the AI may set |
| --- | --- | --- |
| Status board | How far each client's month is, and what is left | Month, clients |
| List to act on | Open questions, entries to approve, balances apart, new documents, balances to sign | Month, clients |
| Comparison | Spending, profit, cash, what customers owe, what is owed to suppliers | Clients or two periods; one of 14 named costs |
| One figure with its source | The same five | Client, period; one of 14 named costs |
| Trend | Spending or profit, one row a month | Client, 2 to 12 months; one of 14 named costs |
| Ranking | Spending: the ten biggest suppliers or kinds of cost, with the total | Client, period; by supplier or by cost; one of 14 named costs (by supplier only) |

- The AI sends no figure, no title and no words of its own. An extra field refuses the whole screen.
- A client the person is not assigned to refuses the whole screen.
- Nothing is added up across clients.
- A client that can't be read stays on the screen with the reason, never as zero.
- A ranking says how much the rows beyond ten come to, how much names no supplier, and that two spellings of one supplier show as two.
- A viewer gets no supplier's name, so no supplier ranking.
- A trend keeps a month it could not read in its place, with the reason, and marks each month that is not closed.
- Pay is not in the list of costs. It shows only inside a total.

## The three risks I accepted

1. The AI picks a part that fits badly, and the person trusts it because it looks finished.
2. A total across clients includes one the person isn't assigned to, or hides that one couldn't be read.
3. A screen looks current when the month is still open or the figures are old.

## Claude's argument against six parts

The trend and the ranking answer questions Claude guessed; no firm has asked them. A ranking is only as good as the supplier names in the books. More parts give the AI more ways to pick wrongly. The twenty questions in `evals/intents.jsonl` show which parts are picked, and wrongly picked, before release.

## Assumed by Claude

- "All accepted" means the six-part choice, because no smaller one covers all eight questions.
- Capitals and spaces do not make a second supplier; any other difference in a name does.

- The eight questions and the match between questions and parts.
- The limits: 4 parts, 20 clients a part, 30 items a list, and one quarter when clients are compared. On staging three clients took about 6 seconds; twenty would take about 28, worked out and not measured. To be fixed before a firm with more than eight clients starts; looked at again at step 51.
- The order on the board: could not be read, not started, then the most open items. No firm has checked it.
- The names of the 14 costs, matched to the approved chart's accounts.
