# The last production release, 27 December 2026

Written by Claude from the Mac's report. All people, firms and clients here are made up. Times are UTC.

| What | Result | File |
| --- | --- | --- |
| Commit | main `af88bb01fc1591419319f84d9c07f866db686fcc`. The release gate said "All checks passed on af88bb0" | `deploy.txt` |
| Deploy | 17:06:40 to 17:07:33, version `680dc900-7a38-4aff-b3c6-881520161ab1` | `deploy.txt` |
| Way back | version `a06565d8-e6ba-42b1-bdca-95831cbd8566`, read as running just before the deploy | |
| Build stamp | `6a2b98c66c8bdcb329cd2e0de6671481`, the same as on staging | `parts-off.txt` |
| Database, new secrets | none | |
| New parts | off: `/api/v1/quickbooks`, `/connect/quickbooks/back` and `/events/stripe` answer 404 | `parts-off.txt` |
| Between firms | 84 checks, 0 not as they should be, no retries | [every check](../../../../step-51-capstone-demo-day/evidence/production-cross-tenant-680dc900.txt) |
| Step 46's check, 17:10:22 | PASS: a customer's owner gets their own firm (200) and not our workers' page (404) | `shut.txt` |
| Http and https | Pages and the API asked for over plain http are sent on to https (308). Five of five things sent over plain http were refused (403) | `http-https.txt` |
| Speed, middle of five | a script file 75 ms, the sign-in page 273 ms, the first page 277 ms | `speed.txt` |
| Log, 17:07:35 to 17:10:12 | 396 events, no warning, no error, no 5xx | `log-summary.txt` |

## Limits

- **Files under `/assets/` still answer over plain http, on purpose.** They are the public scripts and styles of our pages and hold no customer data. Sent through our program, one took 904 ms on staging instead of 71, so they stay with Cloudflare near the visitor.
- **Pages are slower than before.** Each now goes through our program first, so that it can insist on https. On staging the sign-in page took 34 ms before and 264 after. On production only the time after was measured.
- The log covers under three minutes. No night run is in it.
- Two things were not tried on production: the sales tax question and "What needs me?" in Claude Code. Both were tried [on staging](../../staging-2026-12-27/last-round/README.md), with the same files.
- The 84 checks call no model and use two rehearsal firms.

## Assumed by Claude

- The times are the Mac's, from one place.
- Under three minutes of log is enough for a first look.
