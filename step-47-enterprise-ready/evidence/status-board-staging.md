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

**Which version:** version `0e501586` (commit `509ebea2`), before the repairs that followed Codex's third reading. The repaired version is measured below.

## The repaired version, 26 December 2026, 10:12 to 10:13 UTC

Version `667f0eaf`. Made-up firms, from the Mac.

| Who | Clients | The status board, three runs |
| --- | --- | --- |
| A preparer at one made-up firm | 3 | **2,017, 1,383 and 1,289** |
| The other firm | 2 | 1,172, 1,234 and 1,863 |

**Met again: under 3,000 each time.** The log shows three requests to the firm's coordinator for three clients.

Two things this leaves open:

- The repaired board asks once more for each month that waits for an approval or a signature. **No month there waited for one**, so that extra request is covered by tests only and its time isn't measured.
- **A screen that asks for four parts at once took 3.0 to 3.6 seconds** inside the server. That isn't what "Done when" names, but it is over 3 seconds.

## Assumed by Claude

- The numbers are copied from that thread's record of the run, which is kept outside this repository, and those of 09:06 and 10:12 UTC from the reports of the thread that works on the Mac.
