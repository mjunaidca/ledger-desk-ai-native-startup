# The status board on staging, 26 December 2026

Milliseconds for `show_dashboard`, the status board with all clients, measured from the Mac by the thread that released the design to staging. Made-up firms only. "Done when" asks for under 3,000 with three clients.

| Who | Clients | Before, 05:42 UTC | After, 05:45 UTC |
| --- | --- | --- | --- |
| A preparer at one made-up firm | 3 | 7,096 and 6,126 | **5,812 and 5,350** |
| The test firm's reviewer | 2 | 2,586 and 1,965 | 1,780 and 1,294 |

"Before" and "after" here are the design release. With three clients neither met it. A faster board (commit "Status board: read each month's brief, links, pages and marks once") went on staging with this step the same day.

## With the faster board, 26 December 2026, after 09:06 UTC

Commit `509ebea2`, build stamp `8e43d8c7`, version `0e501586`. The same script, from the Mac. The "before" is a fresh run just before the release.

| What, three clients | Before | After, three runs |
| --- | --- | --- |
| The status board | 6,074 | **1,768, 1,607 and 1,779** |
| The action list | 4,575 | 1,659, 1,364 and 1,500 |

**Met on staging: each of the three runs is under 3,000.** The log shows three requests to the firm's coordinator for a board, one for each client, as planned.

What this doesn't say: more than three clients, a real firm, production, or how fast it is inside Claude or ChatGPT, which add their own time.

**Which version:** version `0e501586` (commit `509ebea2`), before the repairs that followed Codex's third reading. The repaired version has to be measured again: its board asks the firm's coordinator once more for each month that waits for a person.

## Assumed by Claude

- The numbers are copied from that thread's record of the run, which is kept outside this repository, and those of 09:06 UTC from the report of the thread that works on the Mac.
