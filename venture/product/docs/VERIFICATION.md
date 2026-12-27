# Verification: what was checked on each production release

Written by Claude, brought up to date on 27 December 2026. **Which version is on production, and what was tested on it, is in [step 51's notes](../../../step-51-capstone-demo-day/NOTES.md#tenant-isolation).** This file is released with the product, so it can't name the version it ships in: a version gets its number only when it goes live. Everything here was tried with made-up firms.

## The release of 27 December 2026 (commit `398c0bc5`)

It brought the repairs that a second AI's reading asked for in steps 23, 30, 37, 43, 44 and 47, and the pages for connecting QuickBooks. Billing, QuickBooks, corrections by chat and webhooks are off on production.

| Level | What was checked |
| --- | --- |
| 1. Source code | Typecheck and architecture check, in [GitHub's run](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/52101915775/job/161104640535): pass |
| 2. Automated tests | 3,380 tests in the Worker's own runtime and 1,348 on a real Postgres passed, 1 skipped (the same run) |
| 2. Connector check, with a real model | 40 of 40 on its second try. Our own monthly spending limit cut the first one off ([step 34](../../../step-34-every-client-every-release/NOTES.md#live-checks-that-have-already-run-25-december-2026)) |
| 2. One firm against another, on production | 84 checks, none wrong ([every check](../../../step-51-capstone-demo-day/evidence/production-cross-tenant-a06565d8.txt)) |
| 3. The running product | On staging: two whole made-up months and most of the repairs, with what was not shown ([record](../../evidence/staging-2026-12-27/README.md)). On production: refusals without signing in, and one question ([record](../../evidence/production/release-2026-12-27/README.md)) |
| 4. Right answers | **Not run again for this release** |

What comes after it is in [step 51's record of the last release](../../../step-51-capstone-demo-day/evidence/last-release.md).

## The two releases of 26 December 2026

The first brought step 47 and the faster status board. The second repairs step 47's support form and makes one check of the production test stricter. Its column says only what has to happen, because this file was written before it.

| Level | The release up to step 47 (commit `510d970c`) | The one after it: what must happen |
| --- | --- | --- |
| 1. Source code | Typecheck and architecture check, in [GitHub's run](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51934787383): pass | The same check must pass before it is merged |
| 2. Automated tests | 3,315 tests in the Worker's own runtime and 1,280 on a real Postgres passed, 1 skipped ([run on the same product files](../../../step-51-capstone-demo-day/evidence/tests-fe0e04d3.txt)) | All of them again, with the new ones |
| 2. Connector check, with a real model | Passed on GitHub ([run](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51934787389)) | Again, on GitHub |
| 2. One firm against another, on production | 84 checks, none wrong ([record](../../../step-47-enterprise-ready/evidence/production-26-dec.md)). One of them could have passed on an empty answer; see below | Again, with that check made stricter |
| 3. The running product in a browser | On staging: sign-in, eight pages and the status board ([looks](../../../step-47-enterprise-ready/evidence/staging-26-dec.md)). On production: the public pages, and refusals without signing in | The repaired form, on staging first |
| 4. Right answers | **Not run again for this release.** The ten answers were last compared on 23 and 24 December ([oracle](verification/oracle.md), [staging](../../../step-38-generative-ui/evidence/staging-oracle.txt)) | Not planned |

**What Codex found in the production test, and what changed.** The check "holds nothing of the other firm" only looked for the other firm's ID, so an empty page or an error would have passed it too. Now the answer has to be the month itself, with the person's own firm, client and month on it, before the other firm's ID is looked for. A client's contact has to get a refusal that gives its reason. Three breaks on purpose are each noticed by a test (`node scripts/break-guards-35.mjs "production suite"`).

## What these releases do not prove

- No real firm has used either, no outsider has tested the security, and no accountant has checked the ten answers.
- Nobody signed in through a real firm's own identity provider, on staging or on production.
- Both firms in the production test hold the same made-up sample. The answer now names whose month it is, but the figures in it are the same for both.
- The status board's time was measured on staging, for three clients.

## Assumed by Claude

- The looks and the tests of the second release go into step 51's notes on the day it goes live.

## Kept as it was: step 34, 23 December 2026

Written by Claude, 23 December 2026. **For the version on staging, 9dd3d06a (build stamp b88f3711...).** It differs from the one before it, 54576b29, only in a setting for production's own privacy filter, so the looks below, made on 54576b29 or earlier, still show this version's screens. Pull request [12](https://github.com/mjunaidca/ledger-desk-ai-native-startup/pull/12). Nothing here is about production.

| Level | What ran | Result | Evidence |
| --- | --- | --- | --- |
| 1. Source code | Typecheck, architecture check, three independent Codex reviews | Pass. Codex's second look found six faults, and its third found four in the check loosened that day; all fixed | `evidence/codex-review.md`, `-2.md`, `-3.md` |
| 2. Automated tests | 1,764 app tests and 757 database tests, the cross-tenant ones included | 2,521 of 2,521 | Run on this version before the deploy |
| 2. Guards broken on purpose | 30 guards, each removed once | 30 of 30 noticed | `evidence/guards-broken.txt` |
| 2. Connector eval | 40 questions through a real model | 39 of 40 on GitHub, on the version before this one, and **blocked**: the miss was an approval question whose true answer the check refused. The check was corrected (the founder's pick). Then **40 of 40** on this version | `evidence/connector-eval-2026-12-23-github-1.md`, `-github-3.md`, `approval-question-ten-times.md` |
| 2. The gate, with a tool broken on purpose | GitHub's run, then the production gate by itself | 33 of 40, blocked; a production deploy refused | `evidence/gate-blocks-a-broken-tool.md` |
| 3. The running product | Our own pages as two made-up firms | No mismatch, no console error | `docs/verification/browser/` |
| 3. The running product | Seven lines in Claude on the web and in ChatGPT, two in Claude Desktop | One fault fixed (colours); two differences accepted by the founder (lines 3 and 7) | `docs/client-matrix.md`, `claude.png`, `claude-desktop.png`, `chatgpt.png` |
| 3. Screens' colours | Both in-chat screens, 16 light and dark looks | Every word readable; 4 of 16 failed before | `evidence/screens-readable-before.md`, `-after.md` |
| 4. Domain | Ten answers, money exact to the cent | Tool answers: all match on this version. Model's answers: all matched on an earlier one | `docs/verification/oracle.md` |

Evidence paths are in `step-34-every-client-every-release/` unless they start with `docs/`.

### What failed, and what changed

- **Titles almost invisible in Claude's dark mode.** The app sent light text and we kept our own white page. 2,519 passing tests had missed it. The screens now take text and background from the same place.
- **The first document search after ten quiet minutes is refused**, because the personal-details filter is asleep. Nothing leaks, and the second try works. Our eval wakes the filter first, so it can't see this. The founder accepted it for this release, because no real firm uses it yet.
- **The eval's misses** and their fixes are in the step's `NOTES.md`.
- **A payment put in an owner's account** could make spending look like zero, and the first fix could have shown a viewer one person's pay. Both fixed, with tests.

### What this does not prove

- In Claude Desktop only the two screens were looked at, in light mode. Lines 3 to 7 were not done there.
- No real firm has used it. All firms, clients and books are made up.
- The ten answers were drafted by Claude and approved by the founder. No accountant has checked them.
- The connector eval uses one model. ChatGPT was only looked at once, by hand.
- An AI, not a person, looked at Claude on the web and ChatGPT. The founder looked at Claude Desktop.
- One reply, on the broken build, was marked as claiming an approval, and it was not kept. The same question was right ten times out of ten on the good build. The report now keeps such replies.
- Nothing about production, or about load.

### Assumed by Claude, in step 34

- 4.5 to 1 is enough contrast for every word.
- The colours in the readability check are made up, close to what Claude's dark mode showed.
