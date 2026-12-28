# The release of 26 December 2026, the support form

*Written by Claude from the reports of the release.*

**The releases after it, of 27 December, are on [their](release-27-dec-first.md) [own pages](release-27-dec-second.md).** Where this page says "on production" or "on staging", it is about 26 December.

**What changed in the product:** one file, the public support form. Codex found that the same message could be kept twice and alert twice. The month, the books, the screens and the sign-in are the same as in the release before it.

| What | Result |
| --- | --- |
| Commit and build stamp | `1d921d89` (pull request 47), `e23dd5740ceceef50e81bd2816578ff8` |
| Version on production | `13aab63e-f802-4de1-a31a-3234de2fb90f`, deployed 16:46:57 to 16:47:37 UTC. Way back: `eed0394b-e81d-49f8-986b-04833f0bc5b3` |
| Version on staging | `e736dc19-e269-4a6e-938b-628d86f6e0cb`, since about 16:19 UTC, from commit `3be5bc6f`, the same build. Way back: `667f0eaf-4071-4be7-980b-48866d7b6414` |
| The support form on staging | The same message sent four times, and once from a second address, left exactly two |
| Automatic tests | [Both suites, on the merged commit](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51976132702/job/160701800471) |
| Connector check, with a real model | Passed on GitHub ([run](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51976132698/job/160701940234)) |

**One firm can't reach another's data: 84 checks on this version, 16:48 to 16:50 UTC, none wrong:** [every check](production-cross-tenant-13aab63e.txt). It is the stricter test: a month counts only when the answer names the person's own firm, client and month. The test browser on the Mac was limited to TLS 1.2 without QUIC, as a precaution. Nobody checked whether it was still needed.

**Step 46's settings came through the release:** the same 7 secrets and 28 settings, names only ([list](production-settings-13aab63e.txt)).

**Not done, and said plainly:** nobody sent a test message to production's own form, so "kept once" is proved on staging, on the same build. Staging's log was not watched for half an hour before the deploy.

**Staging until 16:18 UTC:** version `667f0eaf`, build `e2b036c3`. The recordings were planned for that build.

## Assumed by Claude

- "Exactly two" is right because an address of its own makes a message of its own.
