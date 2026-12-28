# The first release of 28 December 2026

*A newer one is live now: [the last release](last-release.md).*

*Written by Claude from the reports of the release. Times are UTC; in Pakistan it was already 28 December when the work began.*

**What changed in the product:** every call to an AI model is saved with its worker's name; the weekly learning's calls had none. Beside a sales tax balance, our tool tells the AI app to give no amount. For a month nobody has started, it tells the app to ask the person first. The setting `nodejs_compat` was taken out, because Cloudflare switches it on by itself. The plugin's files hold the approved month-close guide; the plugin is released nowhere. No screen, database part or secret changed. Billing, filing counts, QuickBooks, corrections by chat and webhooks are off on production.

**One of the two repairs to the guide didn't work.** On staging, Claude Code read "Don't call start_month in this turn" and called it anyway. Our server's own question stopped it ([step 39](../../step-39-skills-over-mcp/NOTES.md#the-month-close-guide-in-an-ai-app-27-december-2026)). The founder was told before the release. It went out with this fault, because this part is no worse than on the version before.

| What | Result |
| --- | --- |
| Commit and build stamp | `e24e4226` (pull request 60), `59bb288abab542654a94675bc6fa9efb` |
| Version on production | `709df63d-5a9c-463a-8b62-5dab49954a58`, live since 00:35:29 UTC. Way back: `680dc900-7a38-4aff-b3c6-881520161ab1` |
| Version on staging | `ae5487cc-d3a4-4331-a194-05f7d1e36724`, since 23:14:19 UTC on 27 December, from commit `a71b28ae`, the same build |
| Database | Nothing to add |
| What staging showed, and what it didn't | [Record](../../venture/evidence/staging-2026-12-27/a71b28ae/README.md) |
| Automatic tests | [Both suites, on the merged commit](tests-e24e4226.txt) |
| Connector check, with a real model | 40 of 40 on GitHub, on the pull request and again on the merged commit |

**The first try to deploy was refused, and we don't know why.** From 00:15:50 to 00:16:25 UTC Cloudflare answered "Script startup exceeded CPU time limit" (10021). Nothing went live, and production kept answering on the version before. The same files were accepted on the next try, with a startup time of 309 ms. So a deploy can be refused now and then. That is open.

**Known and not repaired in this release:** a month can be signed while a question about one of its papers has no answer. The question shows in "What needs me?", but it doesn't hold the signature. Our own test of five whole months found it on 27 December ([step 25](../../step-25-measure-before-launch/evidence/whole-months/README.md)). *(It waited for the next release, and is repaired in [it](last-release.md).)*

**One firm can't reach another's data: 84 checks on this version, 00:35 to 00:38 UTC, none wrong:** [every check](production-cross-tenant-709df63d.txt).

**What else was looked at on production:** [the record, with its limits](../../venture/evidence/production/release-2026-12-28/README.md).

**What the checks of this release cost at the Claude API:** two connector checks on GitHub, $0.9612. The three questions on staging were asked through Claude, on the plan of the person asking. Step 44's two small runs cost $0.0077 more ([record](../../step-44-releases-and-typed-tools/evidence/golden-set-runs-27-dec/README.md)).

**Defence 7 was recorded on 26 December, on an earlier build.** It doesn't show this one.

**The releases before it:** [the second](release-27-dec-second.md) and [the first of 27 December](release-27-dec-first.md), and [26 December, the support form](release-26-dec.md).

## Assumed by Claude

- "The same build" rests on the stamp, which covers the product's code and settings, not its documents.
