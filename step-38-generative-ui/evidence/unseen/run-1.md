# Unseen dashboard questions

**19 of 20 right; 17 needed. Passed.** Single answers right: 57 of 60.

Run started 2026-12-27 07:29 UTC. Connector: https://ledger-desk-staging.mr-junaid-ca.workers.dev/mcp. Model: claude-sonnet-5-5. Commit: 89798de. Cost: $0.7147.

The questions and the right answers were written by an AI (Claude), not by an expert or a customer. Nothing was tuned on them.

| Kind | Right |
| --- | --- |
| every client's close | 2 of 2 |
| what is open | 2 of 2 |
| one client's month | 1 of 1 |
| several clients | 3 of 3 |
| two periods | 1 of 2 |
| month by month | 3 of 3 |
| biggest first | 2 of 2 |
| one figure | 1 of 1 |
| two parts | 1 of 1 |
| needs no screen | 3 of 3 |

| Question | Right answers | Asked | Why the others missed |
| --- | --- | --- | --- |
| u01 | 3 of 3 | anyone whose december isnt started yet |  |
| u02 | 3 of 3 | where does everyone stand, november |  |
| u03 | 3 of 3 | what have i got left to sign off across my clients for november |  |
| u04 | 3 of 3 | list everything still open on mock sample 2 for november |  |
| u05 | 3 of 3 | what questions are still unanswered across all my clients for november |  |
| u06 | 3 of 3 | which of my clients spent the most on subcontractors in november |  |
| u07 | 3 of 3 | cash at the end of november, client by client |  |
| u08 | 3 of 3 | rank my clients by profit for october |  |
| u09 | 0 of 3 | show me mock sample 2 spending, november against october | Aggregate score 0.00 < 1 threshold; Missing required tool(s): show_dashboard. Actual tools: tool:ask_books; expected the dashboard screen, got none; no dashboard was shown |
| u10 | 3 of 3 | did mock sample 2 spend less on fuel this quarter than last quarter |  |
| u11 | 3 of 3 | show me rent for mock sample, july to november, month by month |  |
| u12 | 3 of 3 | chart mock sample 2 profit over the last six months |  |
| u13 | 3 of 3 | how have materials costs moved at mock sample since august |  |
| u14 | 3 of 3 | top suppliers for mock sample 2 in november |  |
| u15 | 3 of 3 | where did mock sample 2's money go in october, biggest first |  |
| u16 | 3 of 3 | put what customers owe mock sample at the end of november up on a screen |  |
| u17 | 3 of 3 | one screen please: novembers closes, and cash for each client |  |
| u18 | 3 of 3 | how much did mock sample 2 spend on insurance in november |  |
| u19 | 3 of 3 | what does accrual mean |  |
| u20 | 3 of 3 | does mock sample need a receipt for a 40 dollar parking charge |  |

**What u09 said when it missed:** **mock_sample_2 spending, November vs October 2026** \| \| Amount \| \|---\|---\| \| October \| 0.00 USD \| \| November \| 87.50 USD \| \| Change \| 87.50 USD more in November \| November's only cost is 51100 Fuel, at 87.50. The "Ask my accountant (holding)" account (69999) has 0.00. **Check this:** the November figure leaves out 1,228.15 USD. On 2026-11-03 the books put that payment in 30000 Owne

**What u09 said when it missed:** **mock_sample_2 spending, November vs October 2026** \| \| Amount (USD) \| \|---\|---\| \| November \| 87.50 \| \| October \| 0.00 \| \| Change \| +87.50 in November \| - November's spending is all in 51100 Fuel (87.50). - The holding account 69999 "Ask my accountant" has 0.00. **These figures are probably too low.** A payment of 1,228.15 USD on 2026-11-03 sits in 30000 Owner's equity and results,

**What u09 said when it missed:** **mock_sample_2 spending, November vs October 2026** \| Month \| Spending \| \|---\|---\| \| October 2026 \| 0.00 USD \| \| November 2026 \| 87.50 USD \| November is 87.50 USD higher than October. All of it is in 51100 Fuel. The holding account 69999 "Ask my accountant" shows 0.00. **This figure may be too low.** The books show a payment of 1,228.15 USD on 2026-11-03 in 30000 Owner's equity and re

## Assumed by Claude

- Two of three answers right makes a question right. The mark was set before the run (PLAN.md).
- The Claude API stands in for an AI app, as in step 34. An app adds its own instructions, so its choice can differ.
