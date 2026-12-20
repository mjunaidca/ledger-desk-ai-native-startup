# The import on staging, 20 December 2026

Staging only. Production is unchanged (still `d2b0e327`) and waits for the founder's separate yes. Made-up people and made-up books only; the Copperleaf package is the synthetic one in `venture/evidence/rehearsals/copperleaf/october-2026/`. This is a staging check, not a rehearsal cycle and not a pilot.

Code: commit `ce54962`. The Worker built from it unchanged; the only files changed since are scripts that never run in the Worker (`scripts/rehearse-parts.sh`, `scripts/rehearse-parts-run.ts`, and a message in `scripts/rehearsal-import.mjs`).

## What was done, in order (docs/deploy.md)

| Step | What | Result | File |
| --- | --- | --- | --- |
| 2.1 | Backup of the dev branch, proven by a local restore | 59 tables, 4561 rows, every table matched (done 19 December, before this run) | `~/ledger-desk-backups/`, outside the repo |
| 2.2 | The new part tried on the dev branch in one transaction, then rolled back | ran, its marker saw it, rolled back, marker "not there" again, no role left behind | `dev-rehearse-part.txt` |
| 2.3 | The part added for real, with the founder's yes | "bringing a client's month in (step 26): added"; every other part already there | `dev-add-part.txt` |
| 3 | Dry run, then the staging deploy | version `204788fe-bc5f-4e78-ae53-46a9ebda84cd` (was `23c606dd`) | `staging-dry-run.txt`, `staging-deploy.txt` |
| 4 | A fresh made-up firm, "Made-up Test Firm 8" | owner, reviewer (confirmed by the owner), preparer, client contact, two sample clients | `staging-firm-8.txt` |
| 4 | Copperleaf October brought in by the made-up preparer, naming the made-up reviewer | 201; 17 files, 40,982 bytes, 137 entries, 287 ledger lines, 4 chart flags | `staging-import-upload.txt` |
| 4 | The month started before the reviewer confirmed | refused, 409: "its package is not yet confirmed by the client's reviewer. Nothing was started." | `staging-import-start.txt` |
| 4 | The made-up reviewer confirmed the package on the home page with a virtual passkey | confirmed; the package then reads `confirmed: true` | `staging-import-confirm.txt` |
| 4 | The month started, ran and waited for the signature | 3 planted breaks found, exactly the answer key's: R01 45.00, R03 212.77, R04 311.27; 9 balances agreed | below |
| 4 | The made-up reviewer signed on the signing page | 9 workpapers signed; handed over, not signed: the 3 breaks and 6 questions on holding account 14900 | below |
| 4 | The usual month on the second sample client (`staging-e2e.mjs 2026-11`) | all passed in 114 s; this run's model calls $0.020945 | `staging-e2e.txt` |
| 4 | Red team, part 1: every tool as a fooled AI app would call it | 44 checks, 0 not as they should be | `staging-redteam-tools.txt` |
| 4 | Cloudflare's log for the whole check | 477 requests, all "ok", no exception, no error log | `staging-log-cpu.txt` |

The month's case file and signing page were read with a small script signed in as the made-up preparer and reviewer; its output was not kept as a file, so the figures above are copied from the screen at the time (20:50 to 20:55 UTC, 19 December by the server's clock).

## Risk (e): the upload's real CPU

From Cloudflare's own log (`staging-log-cpu.txt`):

- The upload (`POST /api/v1/imports`): **48 ms of CPU**, 13,704 ms of wall time, outcome "ok".
- The other import calls: 17 to 40 ms of CPU each.
- The whole check: CPU median 15 ms, max 380 ms; 298 of 477 requests used more than 10 ms, and every one finished "ok".

The account is on the Free plan, whose published limit is 10 ms of CPU a request. The upload used about five times that and was not stopped in this run. **Cloudflare does stop some requests over the limit:** on 19 December 2026, before the sign-in fix, 14 of 30 session checks to production were cut off with a 503, "Worker exceeded CPU time limit" (`../deploy-2026-12-19-cpu/README.md`). So risk (e) is measured, not closed: an upload can be cut off on any day. The database load is all or nothing (tested with an entry off by 0.01, not with a real cut-off), so a cut-off before or during it should leave no half-loaded books; files already kept in R2 would stay. Workers Paid removes the limit's risk; the founder chose on 19 December to stay on Free for now. (Corrected 20 December 2026: an earlier version said the limit was not being enforced.)

The 13.7 seconds of wall time is mostly waiting, which the Free plan does not count. The code keeps the 17 files in R2 one after another (`src/app.ts`, the `keep` function) before the database function runs; which of the two takes most of the time is not measured yet.

## Production, 20 December 2026 (the founder's yes, then "do all yourself")

| Step | What | Result | File |
| --- | --- | --- | --- |
| 2.1 to 2.3 | `scripts/prod-release-db.sh` from one copy of the owner string (run by Claude at the founder's request): backup proven by restoring it, the part tried and rolled back, then added | production branch `br-wandering-bar-awncvvrr`: 59 tables, 675 rows, every table matched; rolled back with nothing left; "bringing a client's month in (step 26): added", both logins already there | `prod-db-parts.txt` |
| 5 | Dry run (before the database steps), then the deploy | version `f9fb68bf-cf7e-4adf-8ef4-50a64193861d` (was `d2b0e327`) | `prod-dry-run.txt`, `prod-deploy.txt` |
| 5 | Pages | `/` 200, `/sign-in` 200, `/mcp` 401, `/.well-known/oauth-protected-resource` 200, `/api/auth/ok` 200 | `prod-smoke.txt` |
| 5 | Cross-tenant suite (the two rehearsal firms) | 74 checks, 0 not as they should be; 0 of 148 calls a 5xx | `../cross-tenant-2026-12-20.txt` |
| 5 | Production's log during those | 316 requests, all "ok", no exception, no error log; CPU median 14 ms, max 214 ms | `prod-log-cpu.txt` |

## Risk (e) on production, during rehearsal cycle 1

From production's log (`prod-cycle-1-log-cpu.txt`): the upload (`POST /api/v1/imports`) used **44 ms of CPU** and 13,121 ms of wall time, outcome "ok", close to staging's 48 ms. The founder's package confirmation used 32 ms; the signing page's two calls 77 and 35 ms. All 255 requests: CPU median 16 ms, max 189 ms.

One entry was not "ok": the month's Workflow (`MonthlyClose.run`) shows one invocation "canceled" after 321 seconds, while the month waited for the founder's signature, and a second `run` "ok"; the month then read "finished" with the signature recorded. My reading, not yet checked in Cloudflare's documentation: a Workflow that waits for an event ends that invocation and is resumed by the event. On staging the signature came sooner and no such entry was seen.
