# Step 24: bootcamp feedback

| Date (UTC) | What happened (Claude) | What I learned (mine) |
| --- | --- | --- |
| 2026-12-16 02:59 | Step 24 prep started in Claude's cloud copy while step 23 was staged, uncommitted, on the Mac, so the first pass read step 22's code (`e716ac3`) and marked step 23's rows "not read yet". | |
| 2026-12-16 02:57 | `npm audit` from the lockfile: 3 critical and 2 high, all inside promptfoo, the tool the step itself asks for; 0 with dev packages left out. The checklist line "no unaccepted high or critical" doesn't say whether dev tools count. | |
| 2026-12-16 03:00 | Cloudflare's docs, read today, don't say whether a Worker's fetch can reach private addresses; the step 23 handoff asked. They do say that without `global_fetch_strictly_public` a fetch to your own zone skips Cloudflare's security settings. | |
| 2026-12-16 12:55 | `npm test` had been ending before the database tests because of two unhandled errors in a step 22 test, while its summary still said every test passed. Reading the exit code, not the summary, showed it. | |
| 2026-12-16 14:05 | The approval page had lost its warning colours in step 22, and every test stayed green because they check words, not looks. A screenshot showed it at once. A checklist line "look at each changed page" would catch this. | |
| 2026-12-16 16:45 | A red team setup can pass while testing nothing: the first draft missed one header, so the server would have refused every attack before the AI saw it. Counting "not answered" apart from "passed", and comparing the records before and after a run, showed more than the answers did. The step's text mentions neither. | |
| 2026-12-18 07:30 | An end-to-end run on staging with made-up people and virtual passkeys found a bug that 1,170 tests had missed: an answered question came back as a new one and moved money back and forth. Unit tests checked each step; only the whole month, run twice in a row, showed the loop. The step could suggest one full end-to-end run per gate, with a case that has work in it. | |

## Assumed by Claude

- None.
