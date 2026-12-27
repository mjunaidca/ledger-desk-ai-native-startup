# December's AI cost by worker, on production

**Our own use, on made-up clients. Not a customer's cost, and nobody paid.** Read from production's usage rows for 1 December to 27 December 2026, 14:30 UTC. The founder ran the read-only query on their Mac and pasted its output in the project chat. Claude copied the figures and did the sums. December is not over.

| Worker's name in the row | Kind of work | Job | Calls | Cost | First and last day |
| --- | --- | --- | --- | --- | --- |
| *none kept* | *none kept* | A month's close | 14 | $0.149963 | 19 and 20 December |
| `close` | Preparing the month | A month's close | 6 | $0.057750 | 23 December |
| `close` | Chat | A chat turn | 4 | $0.053565 | 21 to 27 December |
| *none kept* | Second check of a search answer | A connector call | 14 | $0.003415 | 23 December |
| `support_sort` | Sorting a support message | A chat turn | 2 | $0.000288 | 26 December |
| *none kept* | Turning text into search numbers | Taking in a document | 4 | $0.000014 | 23 December |
| *none kept* | Turning text into search numbers | A connector call | 14 | $0.000014 | 23 December |
| **All** | | | **58** | **$0.265009** | |

## What can be said

| | Calls | Cost | Share of the cost |
| --- | --- | --- | --- |
| `close`, by name | 10 | $0.111315 | 42.0 percent |
| `support_sort`, by name | 2 | $0.000288 | 0.1 percent |
| **No name in the row** | **46** | **$0.153406** | **57.9 percent** |

- **Most of December's cost can't be given to a worker.** The 14 closing calls of 19 and 20 December are $0.149963 of it. The kind of job is known, the worker's name is not, so they stay on their own line.
- **By kind of job, which every row has,** closing months cost $0.207713 of the $0.265009, or 78 percent.
- **It agrees with the earlier count.** On 23 December there were 54 calls, 46 of them without a name ([totals](december-rehearsal.md)). The four since then all carry one: two for a support message, and the two of the question asked after the release of 27 December ([record](../../venture/evidence/production/release-2026-12-27/README.md)).

## What it showed that we had wrong

The notes said that all 46 lack a name because names were not kept before step 29, whose code went live on 22 December. **That is true of 14 of them. The other 32 are from 23 December, after it.** They are the search's calls. In the code, search tells the gateway its name but leaves the name out of the row it saves (`src/search/check-model.ts` and `src/search/embed-spend.ts`, read on 27 December 2026).

So a later month would still have search calls without a name, until that is repaired. *(Repaired in the code later on 27 December 2026: from the release of 17:07 UTC that day on they are saved as `search`. Rows already saved stay as they are.)* They cost $0.003443 in December, a little over 1 percent.

## Assumed by Claude

- The seven rows in the chat are the query's whole output. They add up to the total it printed, in calls and in dollars.
