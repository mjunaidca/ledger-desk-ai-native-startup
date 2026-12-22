# Bootcamp feedback: step 30

| Date | What happened (Claude) | What I learned (mine) |
| --- | --- | --- |
| 2026-12-21 | I named three fears before the build this time (A, D and F), as my step 29 learn-next line said. | |
| 2026-12-21 | My retention pick changed after Claude argued against it as a firm partner and a security reviewer: the approval record needed an end date, and our own backups outlived the promise. | |
| 2026-12-22 | Codex found 14 faults, 5 of them high, most about fear D: a leaving firm could still be used, and a Workflow whose state couldn't be read counted as stopped. | |
| 2026-12-22 | All tests passed, then the first live run on production showed a person in two firms a false message for the firm that left. Fixed the same morning, with a test that failed first. | |
| 2026-12-22 | The first production database release failed on the Mac's language setting, not on the database; the second try, with it fixed, worked. | |
| 2026-12-22 | A Cloudflare store can only be cleared by the Worker itself, so a firm's deletion finishes at the next scheduled run, hours after the script. | |
| 2026-12-22 | The last check on production found what no test had: two people of two firms still had sessions pointing at the deleted firm, and the script could never clear them. Fixed after the tag, with tests that failed first. | |

## Assumed by Claude

- None.
