# Which two of our own operations go to workers? The options

*24 December 2026. Facts gathered by Claude. No option is recommended: this is the step's main decision, so the founder picks first, with a reason, and only then does Claude argue against it.*

*25 December 2026: the founder picked all five, heard Claude's argument, and chose A and D. The page below is as it was before the pick.*

**The problem in plain words.** If you are gone for five working days, some things must still happen, and the hard ones must still reach a person in time. Which two would you hand over?

All five options would run on the same shared parts, which are built and tested ([internal-workers.md](../venture/product/docs/internal-workers.md)). The order below is by letter only.

| | A. Support triage | B. Three-month check | C. Monthly money report | D. Late-month watch | E. Friday list and monthly checks |
| --- | --- | --- | --- | --- | --- |
| **What it does** | Reads each message, gives it a severity by the [bug triage](../venture/docs/operations/bug-triage.md), sends it to the right person | Watches each firm against its [contract of success](../venture/docs/contract-of-success.md), prepares the talk, says when it is due | Puts together the contribution statement, bills paid and model cost, and points at what moved | Sees a late or stopped month, finds which of the runbook's cases it is, tells the right person | Lists Claude's small choices for Friday, and does the runbook's monthly checks |
| **How often there is work** | Each message. 0 from firms so far | Every three months for each firm. None due | Once a month. All zeros today | Only when a month goes wrong | Weekly and monthly, already today |
| **What it could do alone** | Set the severity; pass it on; send a fixed "we have it" note | Collect the counts; prepare the questions; remind | Make the report; mark a cost nobody measured | Sort the alert; pass it on | Make the list; run a check that only reads |
| **What it must ask a person** | Any answer in our own words; lowering a severity | Any message to a firm; a price; an extra month | Changing a bill; explaining a loss to anyone outside | Restarting or ending a month; what the firm is told | Changing any setting |
| **What must go to a person at once** | Severity 1, or anything it can't sort | A firm that says it will leave; a dispute | A figure that doesn't match the bills | Every unknown outcome; anything that may cross firms | A check that fails |
| **Customers' data it would need** | The message, which can hold a name or a figure. The largest of the five | Counts of months for each firm, no books | Totals of our own money, by firm | Which firm's month and at which step, no books | None |
| **What exists today** | The severity rules, the support form (nobody is told of a new message), feedback in the product | The counts in the weekly report, [renewal.md](../venture/docs/renewal.md) | The statement (`scripts/contribution.sh`), run by hand; the bills are made by code | A check every 30 minutes that emails the founder | The written lists; nothing runs them |
| **Is a model needed?** | Yes, to read the message | A little, to word the questions | Hardly: it is sums, which code must do | Hardly: the cases are fixed | A little, to sum up the list |
| **What would still be built** | A narrow way for our firm to read messages, the severity test on made-up reports | A count across firms, like the weekly brief's | A schedule, and a way to run the statement without the founder's password | A link from the check to our desk | A way to read the repo and the checks from outside the product |
| **What a real week would show** | Only made-up messages, unless a stranger writes | Nothing is due, so only a made-up firm | Something only if the week holds the 1st of a month | Only a made-up late month | Real work: one Friday list |
| **Bottleneck map** | Rank 4, and it brings rank 1 to a person | Rank 9 | Rank 10 | Rank 3 | Ranks 8 and 11 |

The academy's README names support triage, renewal tracking and a monthly finance report as examples, not as a rule.

## What I need from you

1. **Your two letters, and one reason for each.**
2. **Three things that could go wrong** when a worker does these two while nobody is looking.

Then I argue against your pick, you make the final one, and you write each worker's role contract in the frame in `internal-workers.md`.

## Assumed by Claude

- These five are the operations found in the audit, the runbook and the renewal page that a worker could do at all. You may name another.
- "Hardly" and "a little" are Claude's judgment of how much of the work needs reading and wording, not a measurement.
