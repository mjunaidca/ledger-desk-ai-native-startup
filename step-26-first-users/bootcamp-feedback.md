# Step 26: bootcamp feedback

| Date (UTC) | What happened (Claude) | What I learned (mine) |
| --- | --- | --- |
| 2026-12-19 | The step asks for two pilot companies with signed contracts of success, and says nothing about a founder who has no firm yet. We rehearsed with AI-played firms, labelled "not a pilot". The step could say what a rehearsal may and may not stand in for. | |
| 2026-12-19 | On the Workers Free plan, production cut off 14 of 30 sign-in checks with a 503, because building the sign-in library on every request went over 10 ms of CPU. Building it once per Worker fixed it (0 of 60). A line about the Free plan's CPU limit in the deploy checklist would have saved the time. | |
| 2026-12-19 | Restoring a Neon backup on a local PostgreSQL 17 gave 0 tables until Neon's own column setting (`pg_attver`) was left out of the dump. The backup only counted once it had been restored and every table's rows compared. | |
| 2026-12-19 | A test for "all or nothing" found that the import let in an entry off by 0.01: the balance check runs at commit, and the function had already cleared the client it needed to see the rows. Reading the code had not shown it. | |
| 2026-12-19 | In rehearsal cycle 1 the founder signed in as the reviewer and saw nothing to do: the home page opened on November, and the month waiting was October. The scripts had passed because they went straight to the right month. | |
| 2026-12-20 | On one network, Chrome failed to load our `workers.dev` address about half the time, while other sites loaded and Node reached it every time. The cause is not known. The step could advise a domain of your own before a real pilot. | |
| 2026-12-20 | The checklist asks for a practice score "out of ten", but the step has 11 questions. | |

## Assumed by Claude

- Dates are the server's clock (UTC); in the founder's local time the last hours of 19 December are 20 December.
