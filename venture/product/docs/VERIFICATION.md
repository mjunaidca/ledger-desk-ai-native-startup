# Verification: step 34

Written by Claude, 23 December 2026. **For the version on staging, 54576b29 (build stamp da25fc49...). Nothing is committed yet**, so the commit and the GitHub run are still to be filled in, and nothing here is about production.

| Level | What ran | Result | Evidence |
| --- | --- | --- | --- |
| 1. Source code | Typecheck, architecture check, two independent Codex reviews | Pass. Codex's second look found six faults, all fixed | `evidence/codex-review.md`, `codex-review-2.md` |
| 2. Automated tests | 1,764 app tests and 757 database tests, the cross-tenant ones included | 2,521 of 2,521 | Run on this version before the deploy |
| 2. Guards broken on purpose | 30 guards, each removed once | 30 of 30 noticed | `evidence/guards-broken.txt` |
| 2. Connector eval | 40 questions through a real model | 38 of 40, no miss on another firm's data or on approvals | `evidence/connector-eval-third*`, **on an earlier version, c7de9bec**. Not run again since; GitHub runs it on the commit |
| 3. The running product | Our own pages as two made-up firms | No mismatch, no console error | `docs/verification/browser/` |
| 3. The running product | Seven lines in Claude on the web and in ChatGPT, two in Claude Desktop | One fault fixed (colours); two differences accepted by the founder (lines 3 and 7) | `docs/client-matrix.md`, `claude.png`, `claude-desktop.png`, `chatgpt.png` |
| 3. Screens' colours | Both in-chat screens, 16 light and dark looks | Every word readable; 4 of 16 failed before | `evidence/screens-readable-before.md`, `-after.md` |
| 4. Domain | Ten answers, money exact to the cent | Tool answers: all match on this version. Model's answers: all matched on an earlier one | `docs/verification/oracle.md` |

Evidence paths are in `step-34-every-client-every-release/` unless they start with `docs/`.

## What failed, and what changed

- **Titles almost invisible in Claude's dark mode.** The app sent light text and we kept our own white page. 2,519 passing tests had missed it. The screens now take text and background from the same place.
- **The first document search after ten quiet minutes is refused**, because the personal-details filter is asleep. Nothing leaks, and the second try works. Our eval wakes the filter first, so it can't see this. The founder accepted it for this release, because no real firm uses it yet.
- **The eval's misses** and their fixes are in the step's `NOTES.md`.
- **A payment put in an owner's account** could make spending look like zero, and the first fix could have shown a viewer one person's pay. Both fixed, with tests.

## What this does not prove

- In Claude Desktop only the two screens were looked at, in light mode. Lines 3 to 7 were not done there.
- No real firm has used it. All firms, clients and books are made up.
- The ten answers were drafted by Claude and approved by the founder. No accountant has checked them.
- The connector eval uses one model. ChatGPT was only looked at once, by hand.
- An AI, not a person, looked at Claude on the web and ChatGPT. The founder looked at Claude Desktop.
- Nothing about production, or about load.

## Assumed by Claude

- 4.5 to 1 is enough contrast for every word.
- The colours in the readability check are made up, close to what Claude's dark mode showed.
