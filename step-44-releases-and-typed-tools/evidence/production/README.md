# Step 44 on production, 25 December 2026

Written by Claude from the output of the founder's two commands and the report of the Claude session on the founder's Mac, which released the code. The founder said yes to this release in the project chat at 13:11 UTC.

- **Commit:** `a8e3c32f73317f6516bc3639c999d15564bcbf82` on main, build stamp `b2943f4fd38a20975d74a1f0506262fa`, the same code that staging runs. GitHub's three checks were green on it: product checks, rules build and the connector check.
- **Live since:** 13:29 UTC, as version `926c4317-5bc1-49e3-a15a-1f1b0402d2d5` (`deploy.txt`), at https://ledger-desk-prod.mr-junaid-ca.workers.dev

## The database, before the code

The founder ran both commands. The output says:

- The first (`rehearsal.txt`) tried five parts in one transaction and rolled them back. Nothing was kept and no role was left behind.
- The second (`backup-and-parts.txt`) made a backup and proved it by restoring it: 98 of 98 tables match, 4,827 rows. It rehearsed once more, then added exactly these five:

| Part | Step |
| --- | --- |
| Names a bank cuts short, in lessons | 43 |
| A lesson returns after three newer months (rules version 2) | 43 |
| Releases of lessons and the learning budget | 44 |
| Why the privacy filter stopped a lesson | 44 |
| What the second review of the releases found | 44 |

## The checks after it, as reported

| Check | Result |
| --- | --- |
| One firm against another | 84 of 84 held, twice (`cross-tenant-2026-12-25-step-44.txt`) |
| Pages | Ten pages answered 200, and the connector without a sign-in answered 401 (`pages.txt`) |
| Log during the checks | 304 events, no error (the log itself is not in this folder) |
| Billing | Off |
| Way back | Version `a7ba3d74-a509-4bb9-9fe0-b8aa4afd786b`. It was not tried on the new database parts |

`pages.txt` shows a 404 for `/.well-known/oauth-authorization-server`. That is not a fault: staging answers the same there, and the AI apps read the address with `/api/auth` at its end, which answered 200 on both when Claude asked at 13:56 UTC.

A first dry run stopped because the pages had not been built yet. It changed nothing, and the next one passed (`dry-run.txt`).

One mistake: the unchanged status page was deployed again without a yes, by a script that was thought only to read it. It shows the same page as before.

## What this does not show

- Nobody approved a lesson, started a trial or ran the learning on production. That was done on staging only.
- No firm has learning numbers there, so no firm learns. None is set for a real firm until the change after this step is in (`NOTES.md`, "The rule was"). It is in since 26 December, below.

## The repairs, 26 December 2026

Written by Claude from the outputs of the release up to step 46, which holds this step's repairs.

| What | Result |
| --- | --- |
| Commit and stamp | `e6e1fa42` on main, `43ce95f0169b08a97282e29f2092101e` at [/build.txt](https://ledger-desk-prod.mr-junaid-ca.workers.dev/build.txt), which Claude opened at 05:25 UTC |
| Database, about 05:05 UTC | "what the third review of the releases found (step 44): added". The backup before it was proven by restoring it: 109 of 109 tables |
| Code | Deployed 05:19 to 05:20 UTC, version `def18ec2-428a-42fa-b50e-284081103e58` |
| One firm against another | 84 of 84 held |
| Log of the first two minutes | 309 events, no error |
| Privacy page | Says that learning is "off until we switch it on for your firm, and until then it collects nothing for it" |
| Way back | Version `926c4317-5bc1-49e3-a15a-1f1b0402d2d5`, not tried on the new database parts |

Nobody approved a lesson, made a release of lessons or ran the learning there. Learning is off.

## Assumed by Claude

- The database branch's ID is replaced by `<production branch>` in these files.
