# The last production release, 28 December 2026: the signature repair

Written by Claude from the Mac's report. All people, firms and clients here are made up. Times are UTC.

| What | Result |
| --- | --- |
| Commit | main `17fd8bd2a86e9f18753fe02ad96846140252420f` |
| Deploy | 06:13:31 to 06:14:11, first try, startup time 415 ms, version `63575f48-a5a6-44ad-8015-752ebd05feb2` |
| Way back | version `709df63d-5a9c-463a-8b62-5dab49954a58` |
| Build stamp | `594d23935847eb6526ed1f501a888d3a`, the same as on staging |
| Database, new secrets | none |
| New parts | off: `/api/v1/quickbooks`, `/connect/quickbooks/back` and `/events/stripe` answer 404 |
| Between firms | 84 checks, 0 not as they should be, no retries: [every check](../../../../step-51-capstone-demo-day/evidence/production-cross-tenant-63575f48.txt) |
| Step 46's check | PASS: a customer's owner gets their own firm (200) and not our workers' page (404) |
| Http and https | Pages asked for over plain http are sent on to https (308). Five of five things sent over plain http were refused (403). Two files under `/assets/` still answer over plain http, on purpose |
| Log, 06:13:34 to 06:16:55 | 432 events, no warning, no error, no 5xx |

**Files:** [the deploy](deploy.txt), [new parts](parts-off.txt), [step 46's check](step-46-check.txt), [http and https](http-https.txt), [log](log-summary.txt), [way back](way-back.txt).

## Limits

- **The signing page with an open question was not tried on production.** It was tried [on staging](../../../../step-25-measure-before-launch/evidence/whole-months/signature-repair/README.md), with the same build stamp.
- The log covers less than four minutes, mostly our own checks. It says little about ordinary use.
- The 84 checks call no model and use two rehearsal firms.
- Speed was not measured again.

## Assumed by Claude

- The same build stamp means the same product code as on staging.
- Folder paths of the Mac are shortened in these files; nothing else in them was changed.
