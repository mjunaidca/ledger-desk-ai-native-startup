# The first release of 27 December 2026

*A second one followed the same day: [its record](release-27-dec-second.md).*

*Written by Claude from the reports of the release.*

**What changed in the product:** the repairs found on 26 December in steps 23, 30, 37, 43, 44 and 47, and the pages for connecting QuickBooks (step 45). Billing, filing counts, QuickBooks, corrections by chat and webhooks are off on production.

| What | Result |
| --- | --- |
| Commit and build stamp | `398c0bc5` (pull request 51), `44e004d2e7eb21f4ab6215030b04c1e5` |
| Version on production | `a06565d8-e6ba-42b1-bdca-95831cbd8566`, live since 14:00:56 UTC. Way back: `13aab63e-f802-4de1-a31a-3234de2fb90f` |
| Version on staging | `9b1a4ca6-c8f8-4d33-8ed9-4097f8eb2da2`, since about 11:15 UTC, from commit `e0f1ccbd`, the same build |
| Database | Three parts added by the founder's own command, after a rehearsal and a backup proven by restoring it (114 of 114 tables) |
| What staging showed, and what it didn't | [Record](../../venture/evidence/staging-2026-12-27/README.md) |
| Automatic tests | [Both suites, on the merged commit](tests-398c0bc5.txt) |
| Connector check, with a real model | 40 of 40 on GitHub, on its second try. The first was cut off by our own monthly spending limit ([step 34](../../step-34-every-client-every-release/NOTES.md#live-checks-that-have-already-run-25-december-2026)) |

**One firm can't reach another's data: 84 checks on this version, 14:04 to 14:06 UTC, none wrong:** [every check](production-cross-tenant-a06565d8.txt). It was the second try. The first stopped at sign-in at 14:02, before any check, because the release folder on the Mac had no file with the made-up accounts. Nothing was changed by it.

**Also on production:** the QuickBooks addresses answer 404, a customer's owner can't open our workers' page, and one ordinary question about a made-up client was answered for $0.034. That shows that the key works, not that answers are right ([record, with its limits](../../venture/evidence/production/release-2026-12-27/README.md)).

**What the checks of this release cost at the Claude API: $1.41.** Three connector checks on GitHub $1.2634, two whole months on staging $0.0695, two runs of step 43's gate check $0.0409, one question on production $0.0342 and one learning run $0.0043. A first month on staging that our own script stopped is not in the sum, because its cost was not reported.

**Defence 7 was recorded on 26 December, on an earlier build.** It doesn't show this one.

**The release before it:** [26 December, the support form](release-26-dec.md).

## Assumed by Claude

- None
