# The first production release of 28 December 2026

*A second one followed the same day: [its record](../release-2026-12-28-signature/README.md).*

Written by Claude from the Mac's report. All people, firms and clients here are made up. Times are UTC.

| What | Result |
| --- | --- |
| Commit | main `e24e422653a1aa6b6b9c04db52bfd16ce1c24680`. The release gate passed |
| Deploy | 00:34:52 to 00:35:29, version `709df63d-5a9c-463a-8b62-5dab49954a58` |
| Way back | version `680dc900-7a38-4aff-b3c6-881520161ab1` |
| Build stamp | `59bb288abab542654a94675bc6fa9efb`, the same as on staging |
| Database, new secrets | none |
| New parts | off: `/api/v1/quickbooks`, `/connect/quickbooks/back` and `/events/stripe` answer 404 |
| Between firms | 84 checks, 0 not as they should be, no retries: [every check](../../../../step-51-capstone-demo-day/evidence/production-cross-tenant-709df63d.txt) |
| Step 46's check | PASS: a customer's owner gets their own firm (200) and not our workers' page (404) |
| Http and https | Pages and the API asked for over plain http are sent on to https (308). Five of five things sent over plain http were refused (403). Files under `/assets/` still answer over plain http, on purpose |
| Speed, middle of five | a script file 83 ms, the sign-in page 264 ms, the first page 254 ms. One of the five first pages took 991 ms |
| Log, 00:15 to 02:06 | 704 events, no 5xx. No warning and no error. 190 requests to the connector ended as "canceled". All came from "Claude-User" and had been open for about 100 minutes. At least 173 of the same kind are in the log from 20:00 to 00:15, before the release, so this version did not start them. It fits an AI app's waiting connection being closed after 100 minutes; which side closes it was not checked |

**Files:** [the deploy](deploy.txt), [the refused first try](deploy-first-try-failed.txt), [new parts](parts-off.txt), [step 46's check](step-46-check.txt), [http and https](http-https.txt), [speed](speed.txt), [log](log-summary.txt), [the canceled requests](log-canceled.txt), [way back](way-back.txt).

## The first try was refused

From 00:15:50 to 00:16:25 Cloudflare refused the deploy with "Script startup exceeded CPU time limit" (10021). Nothing went live, and production kept answering on `680dc900`. The same files were tried once more and accepted, with a startup time of 309 ms. Staging's deploy of the same files took 421 ms, and the production release before it 676 ms. The figure moves a lot between deploys and can pass the limit. **The cause is not known, so a deploy can be refused now and then. This is open.**

## Limits

- Not tried on production: the three questions in Claude Code. They were asked [on staging](../../staging-2026-12-27/a71b28ae/README.md), with the same files.
- The 84 checks call no model and use two rehearsal firms.
- On this version a month can be signed while a question about a paper has no answer. The [release after it](../release-2026-12-28-signature/README.md) repairs that ([open list](../../../../step-46-the-company-runs-on-workers/evidence/codex-release-review/open-list.md)).

## Assumed by Claude

- The times are the Mac's, from one place.
