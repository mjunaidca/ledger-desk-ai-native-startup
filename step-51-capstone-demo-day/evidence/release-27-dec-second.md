# The second release of 27 December 2026

*Newer ones followed: [the first of 28 December](release-28-dec-first.md) and [the last release](last-release.md).*

*Written by Claude from the reports of the release.*

**What changed in the product:** repairs only. QuickBooks' reader accepts a line of 0.00 that names no account. The "What needs me?" answer reaches Claude Code again. A balance of sales tax is no longer given without a warning. A suggestion comes in time, or the question says that it didn't. Untrue messages were corrected in several places. **One thing is new for firms:** their AI app can load our approved month-close guide. **It went out as an exception to our own rule: two of its "must" checks had failed** ([step 39](../../step-39-skills-over-mcp/NOTES.md#the-month-close-guide-in-an-ai-app-27-december-2026)). Pages and the API now answer over https only: a read over plain http is sent on, and anything sent over plain http is refused. Before this release both sites also answered over plain http. The public script and style files under `/assets/` still do; they hold no customer data ([what was tried](../../venture/evidence/staging-2026-12-27/last-round/https.txt)). Billing, filing counts, QuickBooks, corrections by chat and webhooks are off on production.

| What | Result |
| --- | --- |
| Commit and build stamp | `af88bb01` (pull request 53), `6a2b98c66c8bdcb329cd2e0de6671481` |
| Version on production | `680dc900-7a38-4aff-b3c6-881520161ab1`, live since 17:07:33 UTC. Way back: `a06565d8-e6ba-42b1-bdca-95831cbd8566` |
| Version on staging | `2a80e1df-9167-4722-b551-870c7aed5094`, since about 16:35 UTC, from commit `12ebb293`, the same build |
| Database | Nothing to add |
| What staging showed, and what it didn't | [Record](../../venture/evidence/staging-2026-12-27/last-round/README.md) |
| Automatic tests | [Both suites, on the merged commit](tests-af88bb01.txt) |
| Connector check, with a real model | 40 of 40 on GitHub, on the pull request and again on the merged commit |

**One firm can't reach another's data: 84 checks on this version, 17:07 to 17:10 UTC, none wrong:** [every check](production-cross-tenant-680dc900.txt).

**What else was looked at on production:** [the record, with its limits](../../venture/evidence/production/release-2026-12-27-b/README.md).

**What the checks of this release cost at the Claude API: $1.06.** Two connector checks on GitHub $0.9572, one whole month on staging $0.0333, and two questions to the QuickBooks books $0.0695, neither of which gave a figure. The later questions that did were asked through Claude, and their model use is on the plan of the person asking.

**Defence 7 was recorded on 26 December, on an earlier build.** It doesn't show this one.

**The releases before it:** [the first of 27 December](release-27-dec-first.md), and [26 December, the support form](release-26-dec.md).

## Assumed by Claude

- "The same build" rests on the stamp, which covers the product's code and settings, not its documents.
