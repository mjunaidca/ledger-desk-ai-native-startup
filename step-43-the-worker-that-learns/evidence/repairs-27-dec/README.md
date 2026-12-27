# Repairs of 27 December 2026

On main `89798dec`. Everything here ran on made-up data in the cloud, with no model called and nothing spent. **Not on staging or production yet.**

| File | What it shows |
| --- | --- |
| `tests-before-the-repair.txt` | The 15 tests of the three faults on the code before the repair: 12 fail. The 3 that pass describe what already held |
| `guards-broken.txt` | Every guard of this step broken on purpose on the repaired code, and the test that noticed |
| `gate-dry-run.txt` | The Promptfoo gate, free: 27 of 27 as written before the run. The judge's answers in it are written by us, so it says nothing about the real judge |
| `made-up-draft-procedure.md` | What the expert would get. Made up: its steps and its ID were typed in for this file. In a copy of the rulebook's record, `ksor build` and the record's own check accepted it, listed it as `draft` and admitted it nowhere |

## What went wrong on the way

- The first draft document was refused by `ksor build`: it keeps the type "Procedure" for knowledge with sources. It is now a "Document". Our own tests had not seen it.
- The first guard run noticed 82 of 84. In one, the script looked for old words in the code. In the other, the right test failed but the script waited for another name. No guard was missing.
- One more needless payment was found while joining this with step 44's list: an opposite answer that arrives during an approval no longer costs a call.

## Not proven

- The real judge has not seen the nine lessons of the Promptfoo gate.
- The two-firm run with real models has not been repeated on this code.
- No way of working has been proposed from a real month, because every month so far is made up.
- The page doesn't tell a reviewer that a changed number alone is no new test case. They see only that the lesson failed.

## Assumed by Claude

- None
