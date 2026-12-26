# The release up to step 46: staging and production, 26 December 2026

*Written by Claude from the outputs in this folder. The commands were run by the Claude session on the founder's Mac, and production's database step by the founder. Made-up firms only, on staging and on production.*

- **What went live:** the product fixes of steps 0 to 42, the stronger privacy filter, the repairs of step 44, and steps 45 and 46.
- **Commit:** `e6e1fa4247ce93fb1f1694afa99fa16ee9852aa8` on `main` ([pull request 36](https://github.com/mjunaidca/ledger-desk-ai-native-startup/pull/36)), build stamp `43ce95f0169b08a97282e29f2092101e`. Staging runs the same code.
- **Live since:** 05:20 UTC (the deploy ran from 05:19:37 to 05:20:15 UTC, by the Mac session's report), as version `def18ec2-428a-42fa-b50e-284081103e58` ([deploy](production-deploy.txt)), at https://ledger-desk-prod.mr-junaid-ca.workers.dev
- **The founder's yes:** "Yes, go when staging passes", 26 December 2026, 03:23 UTC. The card named Codex's last answer, which was "hold", and what was still open ([open list](../codex-release-review/open-list.md)). Codex has not read the last repairs.

## What is switched off on production

| Part | State |
| --- | --- |
| Billing, corrections by chat, webhooks | Off, each by its own setting ([deploy](production-deploy.txt)) |
| QuickBooks | Off. Nobody can connect a company |
| Our own two workers (step 46) | Off at the release. Switched on at 05:52 UTC the same day, by settings only ([steps](../production-steps.md), [what was seen](../production/README.md)) |
| Learning (steps 43 and 44) | Not active. No firm has been given learning numbers |

## Staging, before it

| Check | Result |
| --- | --- |
| Database parts | Both were already there ([output](staging-rehearsal.txt)) |
| The new way to upload | Four of four uploads were accepted and ran to the end ([uploads](staging-upload.txt), [runs](staging-upload-results.txt)) |
| Search by meaning | The six questions were answered as expected, and two of them with "the documents don't answer this". No client got another client's lines |
| Our own workers' record | The same before and after the deploy ([before](staging-look-before.txt), [after](staging-look-after.txt)) |

The four texts were the same as before, so each stayed at version 1. A changed text that becomes version 2 is **not shown on staging**. The database tests cover it (`venture/product/test/search/search.node.ts`).

## Production

| Check | Result |
| --- | --- |
| The founder's database step | Rehearsed and rolled back, then a backup proven by restoring it: 109 of 109 tables match. Then exactly two parts were added: "what the third review of the releases found" and "one company, one firm" ([rehearsal](production-database-rehearsal.txt), [backup](production-database-backup.txt), [parts](production-database-parts.txt)) |
| GitHub's checks on this commit | All green before the deploy, and the release gate agreed ([gate](production-gate.txt)) |
| One firm against another | 84 of 84 held, before the deploy and after it ([before](production-cross-tenant-before.txt), [after](production-cross-tenant.txt)) |
| Pages | Every page answered 200, and the connector without a sign-in answered 401 ([pages](production-pages.txt)) |
| Log | 309 events from 05:20:36 to 05:22:48 UTC, none with an error ([summary](production-log.txt); the log itself is not in this folder) |
| Way back | Version `926c4317-5bc1-49e3-a15a-1f1b0402d2d5` ([output](production-way-back.txt)). It was not tried |

## What this does not show

- On production, nobody tried an upload by the new way, a month, or a correction. QuickBooks can't be tried there.
- A real client's paper, a real passkey, or a real AI app on this version, on staging or production.
- A week without the founder. Our own workers were tried on production after this release, with two made-up messages ([record](../production/README.md)).
- That the privacy filter finds everything. It doesn't: see the open list.
- The four screens inside the AI apps. They are byte for byte the ones already on production, apart from the line that names their source files, so nobody looked again.

## Assumed by Claude

- The database branch's ID and the Cloudflare account's number are replaced in these files.
