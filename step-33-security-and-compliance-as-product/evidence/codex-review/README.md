# The second review by Codex, 23 December 2026, and what was done

Codex read the code and the documents without our own opinion of them. Its reports are [code.md](code.md) and [docs.md](docs.md). Line numbers in them are from before the fixes.

## Code: 11 points

| Point | Done |
| --- | --- |
| Someone holding the service's own database login could name any firm and read its log | **Not changed.** True, and true of every table since step 18: the service names the firm, and the database trusts it. The login is a secret kept by Cloudflare. A separate login for this log is possible later |
| Deleting a refresh token deletes its access tokens too | Fixed, with a test that failed first |
| A document opened in the chat or an AI app is not logged by name | Fixed the same way. If the log can't be written, the document is not shown |
| A stop or pause pressed while the database is down is not in the log | **Not changed.** The stop must work at once, and it is kept in the firm's own coordinator |
| Addresses told of a ready month are not logged | Fixed for the ones an owner adds. An AI app's own subscription lasts a day at most and is not logged; the app's connection is |
| Exports and deletions have no full record in the log | Exports: there is no export tool. The words for a deletion now say it began, not that it finished |
| A sign-in where no firm is chosen is not logged | **Not changed**, and now said on the security page: it belongs to no firm's log. "Signed in" now reads "started working in this firm" |
| A role change does not say who made it; a cancelled invitation is missing | The cancelled invitation is fixed, and removing someone by email now records who was meant. Who asked is on the line before the change |
| No message to the owner about the monthly list; a key's clients are missing | The clients are added. No message is sent: showing it on the page was the founder's choice |
| An owner of two firms could confirm the wrong firm's list | Fixed, with a test that failed first |
| A weak test of the wall between firms (low) | Fixed: each firm's rows are now named and compared both ways |

## Documents: 12 points

Ten are corrected in the security page, the questionnaire, the supplier list, the SOC 2 page, the retention page and the privacy notice. In one part Codex was wrong: Neon's compliance page does say it keeps its own backups for 30 days (opened again 23 December 2026, <https://neon.com/docs/security/compliance>). The eleventh lists what is left before the step closes. The twelfth is about the academy's own README, which we don't change, and the setting used for the filter's score, which is now named.

## Assumed by Claude

- Which points matter for this step's rubric is Claude's choice.
