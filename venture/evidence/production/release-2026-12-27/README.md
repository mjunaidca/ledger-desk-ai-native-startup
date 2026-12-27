# Production release, 27 December 2026

All people, firms and clients here are made up. Times are UTC.

| What | Result | File |
| --- | --- | --- |
| Commit | main `398c0bc5c1ec9ea341b438b7b8a443f434e0c7aa`; "checks", "rules build" and "connector eval" had passed on it (`scripts/release-gate.mjs`) | |
| Database, run by the founder, finished 14:00 | exactly three missing parts tried and undone; backup restored on the Mac, 114 of 114 tables match (5460 rows); then the three parts added | `rehearsal.txt`, `backup.txt`, `parts.txt` |
| Deploy, 14:00:56 | version `a06565d8-e6ba-42b1-bdca-95831cbd8566` | `deploy.txt` |
| Way back | version `13aab63e-f802-4de1-a31a-3234de2fb90f` | |
| Build stamp | `/build.txt` = `44e004d2e7eb21f4ab6215030b04c1e5`, as worked out from the commit | |
| New parts | BILLING, COUNT_FILINGS, QUICKBOOKS, CHAT_CORRECTION and WEBHOOKS are "off" in the deploy's list | `deploy.txt` |
| QuickBooks addresses | `/connect/quickbooks/back` and `/api/v1/quickbooks` answer 404. `/connect/quickbooks` answers 200, with the same page as any unknown address | |
| Signed out | `/mcp` and `/api/v1/clients` answer 401 | |
| Between firms, 14:04 to 14:06 | 84 checks, 0 not as they should be; no retries in 158 calls | [every check](../../../../step-51-capstone-demo-day/evidence/production-cross-tenant-a06565d8.txt) |
| Step 46's check, 14:06:29 | PASS: a customer's owner gets their own firm (200) and not our workers' page (404) | `shut.txt` |
| Production's Claude key | accepted: one ordinary question, asked once by a made-up preparer about a made-up client, was answered. Two Claude calls, both 200, $0.034179 in all | `ask-once.txt`, `model-calls.txt`, `ask-once.mjs` |
| Log, 14:00:56 to 14:07 | no errors; 2 warnings, both explained below | `log.txt` |

## The first try of the two checks stopped

At 14:02 both checks stopped at sign-in, before testing anything. The release folder on the Mac had no copy of the git-ignored file that holds production's made-up accounts, so the script invented a new password for `ld-rehearsal-firm1-owner@example.test`. Production refused it: "Invalid password" twice in the log, then "User already exists". No account was made or changed. The folder was pointed at the right file and both checks were run once more. This was a mistake in the set-up, not in the release. Files: `cross-first-try-stopped.txt`, `shut-first-try-stopped.txt`.

## Limits

- The 84 checks call no model and use two rehearsal firms.
- One question shows that the key was accepted at 14:06, not that every answer is right.
- The answer in `ask-once.txt` is cut at 1500 characters. It was not kept in full.
- The database step's closing line "Done" is not saved in a file. The founder reported it done, and the saved output shows each part.

- The names of the secrets and settings were not compared again with the list of 26 December. The deploy's own list shows the settings.
- Left out of Git: the Mac's one-off script for the database step. The path of a temporary folder on the Mac was cut out of three files; nothing else in them was changed.

## Assumed by Claude

- The three check results on GitHub are read from its public API at the time of the deploy.
- The sums in `model-calls.txt` are the gateway's own cost figures.
