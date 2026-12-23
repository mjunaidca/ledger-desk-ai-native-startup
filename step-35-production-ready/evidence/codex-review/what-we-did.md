# What we did about Codex's 12 findings

Written by Claude, 23 December 2026. One round. Each fix has a test that failed first ([`failing-first-after-review.txt`](../failing-first-after-review.txt)), except the runbook, the restore script's arguments and sign-in's own answer (6).

| # | Finding | What we did |
| --- | --- | --- |
| 1 | The load test could pass its $2.00 | Fixed: it now keeps room for months still running and questions with no answer. It starts no new questions near $2.00; the ten months themselves start before any check. The hard wall is each firm's $1.00 budget, so $5.00 for all, and the plan now says so |
| 2 | It could miss another firm's figures in plain words | Fixed for the chats: each firm's questions carry its own code word, and another firm's word in an answer is a leak. The five firms' sample books are still the same, so a leaked balance alone would look normal |
| 3 | The restore drill could pass on any branch | Fixed: it must be told the exact branch and snapshot, and refuses any other branch. That the branch came from that snapshot is the founder's word |
| 4 | Half an approval token in stored logs | Fixed later the same day, on the founder's word: the token is now behind the #, which a browser never sends. Links sent before still open. It was there before this step, and the half in the log opened nothing. Tests that failed first: [`failing-first-approval-link.txt`](../failing-first-approval-link.txt) |
| 5 | The runbook rolled back before stopping a leak between firms | Fixed: close the address first, and open it only after the reported case is refused |
| 6 | "Working" while nobody can sign in | Partly: sign-in's own answer to a visitor is checked too. A real sign-in from outside would keep a password at GitHub, so it is listed as a gap |
| 7 | An approved month whose next step never woke looks fine | Listed as a gap in `service-levels.md` |
| 8 | A month that stopped with a question was not counted | Fixed. After a day it still leaves the alert and stays on the firm's page, and that is now written down |
| 9 | Many visitors could start many checks | Fixed: one check at a time in each place the page runs; the others see the last result, up to five minutes old |
| 10 | The picture and the snapshot are a minute apart | Kept: a row written in that minute shows as a difference and is explained. It can fail a good restore, never pass a bad one |
| 11 | The load test ended well when the load failed | Fixed: anything that did not hold is listed and the run fails |
| 12 | The page promised that work was safe | Fixed: it now promises nothing it has not checked |

## Assumed by Claude

- One round is enough before the load test; the live runs on staging will be reviewed with the close.
