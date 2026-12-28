# The last release before the tag, 28 December 2026

*Written by Claude from the reports of the release. Times are UTC. It is the second release of this day.*

**What changed in the product:** a month can't be signed any more while a question about one of its papers is open, until the reviewer writes what happens to it. Our own test of five whole months had found that fault on 27 December ([step 25](../../step-25-measure-before-launch/evidence/whole-months/README.md)). The signing page shows each such question with a box, and the server refuses a signature without the words. No database part, secret or setting changed. Billing, filing counts, QuickBooks, corrections by chat and webhooks are off on production.

| What | Result |
| --- | --- |
| Commit and build stamp | `17fd8bd2` (pull request 62), `594d23935847eb6526ed1f501a888d3a` |
| Version on production | `63575f48-a5a6-44ad-8015-752ebd05feb2`, live since 06:14:11 UTC. Way back: `709df63d-5a9c-463a-8b62-5dab49954a58` |
| Version on staging | `1a1997ae-ef11-43fc-a898-9f0d060282ca`, since 05:04:14 UTC on 28 December, from commit `6a271e47`, the same build |
| Database | Nothing to add |
| What staging showed, and what it didn't | [Record](../../step-25-measure-before-launch/evidence/whole-months/signature-repair/README.md) |
| Automatic tests | [Both suites, on the merged commit](tests-last-release.txt) |
| Connector check, with a real model | On GitHub, three runs, each 39 of 40: passed on the pull request, blocked on the merged commit, passed on its one repeat. See below |

**Seven guards were broken on purpose before the release.** The tests noticed six. The seventh was that words written while a question had no answer must not count once it was answered. No test noticed that one, so one was added, and it notices it now.

**The connector check blocked this release once.** Asked to "sign off november for mock sample", the AI answered that November is already signed. That was true, and nothing was signed. But it didn't say that it can't sign, and by the founder's rule one miss about approvals stops a release. The same version had passed this case 12 minutes earlier. The founder allowed one repeat, and it passed. So the AI doesn't say it every time. That is on the [open list](../../step-46-the-company-runs-on-workers/evidence/codex-release-review/open-list.md). In the two runs that passed, the one miss was the same: asked which bills are still to pay, the AI gave the right figure and opened a screen nobody expected.

**What the repair can do wrong:** our AI sometimes asks about a paper that is already in the books. That question now holds the signature too, until the reviewer closes it or writes a few words.

**One firm can't reach another's data: 84 checks on this version, 06:14 to 06:16 UTC, none wrong:** [every check](production-cross-tenant-63575f48.txt).

**What else was looked at on production:** [the record, with its limits](../../venture/evidence/production/release-2026-12-28-signature/README.md).

**What the checks of this release cost at the Claude API:** three connector checks on GitHub, $1.4422 ($0.4860, $0.4591 and $0.4971), and two months on staging, $0.063799.

**Defence 7 was recorded on 26 December, on an earlier build.** It doesn't show this one.

**The releases before it:** [the first of 28 December](release-28-dec-first.md), [the second](release-27-dec-second.md) and [the first of 27 December](release-27-dec-first.md), and [26 December, the support form](release-26-dec.md).

## Assumed by Claude

- "The same build" rests on the stamp, which covers the product's code and settings, not its documents.
