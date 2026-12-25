# What we did with Codex's ten findings

*24 December 2026. Written by Claude. Codex read the files; it ran no tests. Its report is [round-1.md](round-1.md), with local paths shortened.*

| # | Finding | What we did |
| --- | --- | --- |
| 1, high | The product's login can call the function that returns totals across firms | **Left open, for the founder.** The schedule runs inside the product, so it has to call it. It gets totals, never a row. Written in the brief's spec, line 6, with the stricter way and when to decide |
| 2, high | A late "it ended" could close a newer try, and the brief could go twice | Fixed: each try has a number, and only that try is closed |
| 3 | A brief lost on the last day of a week was forgotten | Fixed: the next brief names every earlier week that may not have arrived. The spec now treats "refused" and "nobody knows" differently |
| 4 | A month already late was missed if it had just moved | Fixed: 30 minutes from the start, until a person has had it |
| 5 | "Accepted without correction" counted jobs, not entries | Fixed: entries, as in `service-levels.md` |
| 6 | A second try could send different words | Fixed: the words are saved with the first try |
| 7 | The bug triage was slower than the runbook in two places | Fixed. The founder first approved the page before this change, and accepted the change later the same day ("your picks for eah are good") |
| 8 | The brief's spec has not passed its own template | True, and now written at the top of the spec. Two lines are the founder's |
| 9 | "Nothing happened with real clients" said more than was measured | Fixed: it names the three counts that were zero |
| 10 | The funnel's date was not tested | Fixed |

Each fix in the code has a test, and each guard was broken on purpose to see its test fail: [guards-broken.txt](../guards-broken.txt). The funnel's date was not broken on purpose.

## Round 2, the same day: eight findings

Its report is [round-2.md](round-2.md). It read the audit, the gate, the rebuilt log and the Telegram delivery.

| # | Finding | What we did |
| --- | --- | --- |
| 1, high | The product's login can call the brief's functions, and could mark a brief as sent | **Still open, for the founder.** The spec's line 6 now names this case too |
| 2, high | A database fault on a Tuesday would say "could not be made" about a brief that had arrived | Fixed: said on Mondays only, and the words no longer claim it |
| 3 | A week in which no brief was ever made was never named | Fixed |
| 4 | The audit's rule could have let Claude choose a rollback | Fixed: what the runbook, the academy or the audit keeps for the founder always wins |
| 5 | The gate made the alert sound better than its evidence | Fixed |
| 6 | The gate left out what limits the "0 replies" and the $25 price | Fixed |
| 7 | The audit called a count of decisions proof of a bottleneck | Fixed: it is now Claude's reading, for the founder to check |
| 8 | The notes said "I plan", and still listed the sprint length as open | Fixed. The January date is the founder's own |

## Round 3, the same day: six findings, graded 4.5 of 10

Its report is [round-3.md](round-3.md). It read the connected brief, the gate with its decision, and graded the step before the release and the founder's closing lines.

| # | Finding | What we did |
| --- | --- | --- |
| 1, high | Monday's fault line could be sent twice | Fixed: it is claimed in the file store before it is sent, once a week |
| 2, high | One scheduled job's failure could hide another's, and a failed deletion could stop the jobs after it (from before this step) | Fixed: every job runs, and the run fails with every failure named |
| 3, high | The helper takes the only linked chat as the founder's | Kept. It is the founder's: step 20's record says it was linked from the founder's phone. The founder said "Yes use it" on 24 December 2026. A second linked chat stops the helper |
| 4 | A missing setting is silent | Fixed in the log: the run names the missing setting. The founder still hears nothing, because the missing setting is the way to reach them |
| 5 | Three claims in the gate were stronger than their sources | Fixed |
| 6 | Two pages disagreed about an approval | Fixed: the approval came after the change |

It also said that "nothing works" by 30 January has no measure. The founder has since chosen one: one real firm starts a month.

## Round 4, 25 December: the final grade, 6.5 of 10

Its report is [round-4.md](round-4.md). It confirms that the double message is fixed. It read the step after the first scheduled run.

| # | Finding | What we did |
| --- | --- | --- |
| 1 | Whose chat it is, and the product's login can call the brief's functions | Open. The founder has not checked whether the message arrived, and is not testing Telegram for now. The separate login is the founder's to decide before a second real firm |
| 2 | The clean test run had no log to open | Fixed: GitHub's checks on the merged code are linked. The failures were not acted out on staging |
| 3 | The log is rebuilt, and the brief met its template after it was built | True, and both pages say so |
| 4 | No Gilsdorf grades | Fixed: they are in the notes |

## Assumed by Claude

- Four rounds are enough for this step.
