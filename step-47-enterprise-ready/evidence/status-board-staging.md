# The status board on staging, 26 December 2026

Milliseconds for `show_dashboard`, the status board with all clients, measured from the Mac by the thread that released the design to staging. Made-up firms only. Two runs before the design release and two after. "Done when" asks for under 3,000 with three clients.

| Who | Clients | Before, 05:42 UTC | After, 05:45 UTC |
| --- | --- | --- | --- |
| A preparer at one made-up firm | 3 | 7,096 and 6,126 | **5,812 and 5,350** |
| The test firm's reviewer | 2 | 2,586 and 1,965 | 1,780 and 1,294 |

**Not met yet.** The version measured after was commit `4ae5a64f`, without step 47. A faster board (commit "Status board: read each month's brief, links, pages and marks once") was joined to this step's release the same day. Its author expects about 1.5 seconds for three clients. That is an estimate from made-up delays, not a measurement; the board is measured again on staging before step 47 is called done.

## Assumed by Claude

- The numbers are copied from that thread's record of the run, which is kept outside this repository.
