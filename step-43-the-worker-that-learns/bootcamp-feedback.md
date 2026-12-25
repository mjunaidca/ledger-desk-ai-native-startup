# Bootcamp feedback: step 43

| Date | What happened (Claude) | What I learned (mine) |
| --- | --- | --- |
| 2026-12-24 | The step wants rules in Git before the first dream. Claude suggested each rule with its weak spot, and the founder accepted them all. | |
| 2026-12-24 | The first "failing first" run was worthless: the tests were skipped because their set-up broke, and that looked like failure. Claude fixed the set-up and recorded 37 real failures. | |
| 2026-12-24 | The step asks a Workflow to start Promptfoo. A Cloudflare Worker can't start a command-line program, so the product runs the gate's checks as code, and Promptfoo tries the models with that same code. | |
| 2026-12-24 | "Mask names too" has a price: a supplier named after a person can never get a lesson. | |
| 2026-12-24 | Claude ran the model trial and the first dreams while the rules were staged but not committed. The founder had said the commit could come later; Claude should have said then that this breaks the step's order. | |
| 2026-12-24 | The heavy tests moved to the cloud. The Mac's failures were its load and a missing install; the same code passed every test there. | |
| 2026-12-24 | A second reader found what 42 passing tests had not: the mark that hides a name was read as a word, so three strangers could look like one supplier. | |
| 2026-12-24 | Three broken guards went unnoticed because the tests were loose, not because the guards were. "It was refused" is a weak test; "it was refused for this reason" is a strong one. | |
| 2026-12-24 | Fixing the code after the proof run means the proof run no longer proves it. Review first, then run. | |
| 2026-12-24 | Codex gave 5 out of 10 after a first review had already led to 13 fixes. It asked a different question: not "does the check work?" but "what does the check never look at?" | |
| 2026-12-24 | "The database checks that this person may approve" is not "this person approved". Until a page can prove the second, the safest approval is none. | |
| 2026-12-25 | The founder asked whether it was "any value or just more code added". Nobody had tested the plain rule before building. One free run answered it: counting words found the patterns as well as the AI could at best. | |
| 2026-12-25 | The same run found a fault that 959 database tests and two reviews had missed: a name the bank cuts short keeps an old lesson alive. | |
| 2026-12-25 | The value test gave every supplier an invented name, so it could not show that a supplier called Sample Fuel Stop would fail. Staging showed it on the first try. | |
| 2026-12-25 | The suggestion was tested in the words the AI app gets and never in the data the screen gets. 2,059 Worker tests passed while the screen said "no suggestion". | |

## Assumed by Claude

- None
