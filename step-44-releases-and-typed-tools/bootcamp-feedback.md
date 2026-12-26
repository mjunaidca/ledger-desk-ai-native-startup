# Bootcamp feedback: step 44

| Date | What happened (Claude) | What I learned (mine) |
| --- | --- | --- |
| 2026-12-24 | The founder was away, so Claude built what holds whatever they decide. The numbers, the typed tool and its specification were left open. | |
| 2026-12-24 | The step wants the tests first. Claude drafted the database rules first, then the tests, and showed them failing by taking the rules away. That is weaker than the step's order. | |
| 2026-12-24 | One release per client sounded safest, but a canary would then get about one job a year. The release moved up to the firm, and each lesson stayed with its client. | |
| 2026-12-24 | Three broken guards went unnoticed the first time. Two tests accepted any refusal, or left the timing to luck. One of them was still too loose on the second try. | |
| 2026-12-24 | Codex's review of step 43 said a lesson that once passed stays passed when the test cases change. The release check had the same hole, although all its guards were tested. Now a release is tried again on today's cases, all lessons together. | |
| 2026-12-24 | The same review said an approval had no proof that the named person gave it. The page checked the passkey, but the database still believed any name it was told. Now sign-in writes the yes and the database reads the person from it. | |
| 2026-12-24 | Claude first wrote the owner's log when a reviewer pressed a button. That also logged presses that changed nothing. Now the change itself writes the log line. | |
| 2026-12-24 | A new test about a firm leaving passed for the wrong reason: its own setup had failed, and the test accepted any refusal. Naming the exact refusal showed it. | |
| 2026-12-24 | Two ideas for a typed tool fell away on reading the code: matching a payment to its invoice and reading bank statements call no model today. | |
| 2026-12-24 | The learning report is mostly "not measured yet". Without a client's finished months there is nothing to compare. | |
| 2026-12-25 | Rehearsing the staging showing found two faults on paper: the sample's own line names no supplier, so no lesson could match it, and the command first written to start the weekly run can't set the ID our code demands. | |
| 2026-12-25 | The counting tool's tests were written first and seen failing, 18 of them, against an empty tool. The first draft of the code would have let the AI send its own lines to be counted. Reading it again found that, and a test now refuses it. | |
| 2026-12-25 | Before spending anything, the comparison ran against a stand-in for the AI on this machine. It showed that the questions, the limit of three and the money limit all work, so the paid run shouldn't be lost to a fault in the script. | |
| 2026-12-25 | On staging the gate refused both lessons. One of our instructions asks for the fewest words, and another refuses words that are too general. All our test suppliers had invented names, so no test could show that the two disagree. | |
| 2026-12-25 | The first idea for one-word lessons was to refuse them. Trying it for free on saved answers showed it would stop 2 wrong suggestions and lose 21 right ones. Reading the whole name off the lines stops the same 2 and loses none there. | |
| 2026-12-25 | Reading the step's own checklist before closing showed a missing piece: the typed tool had unit tests but no Promptfoo golden set. It cost nothing to add, because the tool calls no model. | |
| 2026-12-25 | The paid test of the one-word rule said "keep", but it moved only 2 suppliers of 72 and removed neither wrong suggestion. On the saved answers it had removed both. The rule had been written after looking at those answers. | |
| 2026-12-25 | The second showing got one step further and stopped at the release check. The privacy filter takes a five-digit account code beside the word "account" for a bank account, and our own sentence always holds one. Every test had used a stand-in filter that knows only planted details, so none could show it. | |
| 2026-12-25 | The check had said "1 lesson" and not what or where, so the first explanation of the failure, the supplier's name, was a guess and wrong. The real filter on this machine settled it for free. Now the check says where and what kind, and never the words. | |
| 2026-12-25 | The third showing passed all three marks. Reading its files afterwards showed that the suggestion reaches the AI app as words and never the month screen. The marks had asked only whether the suggestion came back, not whether a person looking at the screen would see it. | |
| 2026-12-25 | Codex read the step and said stop the merge, 4 out of 10, after 113 of 113 broken guards had been noticed. Every guard we had thought of worked. The faults were in what happens next: a check that fails after it passed, and a way back while another release is on trial. | |
| 2026-12-25 | Our test of two people starting a trial at the same moment had never reached the database. It accepted any refusal. The same mistake was in this log the day before. | |
| 2026-12-25 | Codex read the fixes and said hold. Most of the eight new points came from asking what happens when two things meet at the same moment, which our tests almost never do. Two connections, with one held open until the database says the other is waiting, showed two of them really happening. | |
| 2026-12-25 | The founder tried it on staging. The lesson came back, and in ten minutes they found two things that our tests and three showings by script had not: the page doesn't name the firm, and a refusal doesn't say which reason holds. | |
| 2026-12-26 | Codex read the repairs and found that we saved reviewers' answers from every firm, also from firms that had never turned learning on. Our privacy text said the opposite. No test had asked what happens for a firm that said nothing. | |

## Assumed by Claude

- None.
