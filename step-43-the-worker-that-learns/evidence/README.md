# Evidence, in its true order (24 December 2026, UTC)

| Time | What happened |
| --- | --- |
| Before the build | The rules were written, accepted by the founder and staged (Git blob `476ad13a50964aace82a5746066be371c52f323f`). **They were not committed** |
| Before the build | `tests-failing-first.txt`: 37 learning tests, all failing |
| 11:38 | The founder approved the spend and wrote "commit is later" |
| About 11:44 | `model-trial-1144utc.json`: the first time any model proposed a lesson. Cost $0.0887 |
| 11:50 | `two-firms-run-1-...json` and `two-firms-run-2-...json`: one dream and one gate for each made-up firm, once with each pair of models. Cost $0.0282 |
| 11:57:03 | The founder committed the rules: `d8f1e9f`, the same blob `476ad13`, so the text had not changed since it was staged |
| 11:58:12 | `two-firms-run-3-after-commit.json`: a fresh dream and gate for each firm, Haiku proposing and Sonnet judging. Cost $0.0142. It was the run of record until the code changed (below) |
| After 12:00 | A review found faults in the learning code, and the fixes changed how it behaves. **Run 3 shows the earlier code, so the run must be repeated.** Done below |
| After 12:00 | `guards-broken-second-run.txt`: every guard broken again on the fixed code |
| 12:23:54 | `two-firms-run-4-after-review.json`: the same run on the fixed code, with the same results. Cost $0.0145. It was the run of record until Codex's review changed the code again (below). The fixed code was not committed on this Mac when it ran; its `src/learning` folder has Git tree ID `2d071ab8a02a849de957d45dabf971c6fe5ac2ce`, to compare with the commit |
| After 12:30 | `codex-review.md`: Codex's review of commit `f591e37` (reviewed as `148ae0a`, before the commit was remade under the founder's name; the files are the same), 5 out of 10. The fixes that followed changed `src/learning/` and the two-firm run itself, so the run was repeated once more. Done below |
| 12:50:05 | `two-firms-run-5-after-codex.json`: the same run, once, on commit `8525681`. Same gate results, and each firm found its own approved lessons. Cost $0.0123. **This is the run of record** |
| After 12:30 | `guards-broken-third-run.txt`: every guard broken again, the new ones included |
| About 13:31 | [`staging/release-2026-12-24.txt`](staging/release-2026-12-24.txt): commit `e19e6c1` released to staging, version `8ca6f763`. A made-up firm's month ran from start to signature and every check passed, for $0.037 of AI. **It does not show learning**, see below |
| 13:47 | The connector check on this step's pull request scored 37 of 40, one under the bar of 38. Main had missed the same three requests before this step (`31d0779`), so the fault was older |
| 13:58 | The founder approved up to $2.00 to test a fix |
| 18:05 to 18:10 | [`connector-fix/`](connector-fix/): the fix on staging, version `6e1be938`, build stamp `d9fd8ac9`. First tool choice 19 of 20, dashboard questions 18 of 20, connector questions 40 of 40. Cost $1.17 |
| 18:28 | Merged as `cd3a365` with all three checks green. The connector check scored 40 of 40 on the pull request and again on main, $0.5143 for the second ([its run](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51643942261/job/159633457147)) |
| 25 December, 02:21 | Released to production, version `a7ba3d74`, build stamp `d9fd8ac9` ([record](../../step-40-plugins-and-the-directories/evidence/production-deploy-2026-12-25.txt)) |
| 25 December, 03:00 | Production's first nightly run: "learning kept 5, started 3, failed 0", and the three weekly runs completed. **Reported by the release session from the log, which is not saved here** |
| 25 December, 03:43 | [`value-test/`](value-test/README.md): the same made-up months with lessons, with a plain rule and with word counting. Marks pushed before the run |
| 25 December, 04:05 to 04:17 | The real AI on 40 of those clients, on commit `9d7e52c`, marks pushed first: it did not beat counting. Cost $1.23, on the founder's Mac, from his $5 |
| 25 December, about 04:13 | The fix for names a bank cuts short (`c6c00ad`), measured on 400 fresh clients. **It changes `src/learning/`, so run 5 shows the code before it.** The two-firm run must be repeated before this fix is released |
| 25 December, about 05:25 | Version 2 of the rules, on what stops a lesson (`aeacf68`), measured on 400 more fresh clients. The gain is under the mark set for it: unclear |
| 25 December, 05:39 | The connector check on pull request 28 answered 40 of 40 and still blocked it, because staging ran older code. Cost $0.5197 |
| 25 December, 05:55 | Commit `848c92c` on staging, version `147eb6f4`, build stamp `f41c571b`, with both new database parts (the Mac session's report). The check then passed, 40 of 40, $0.5152 |
| 25 December, 06:05 | The founder merged pull request 28 as `47d497d`. The check passed again on main, 40 of 40, $0.5076 |
| 25 December, 06:28 | First showing of a lesson on staging, with step 44: [refused by the gate](../../step-44-releases-and-typed-tools/evidence/staging/README.md) |
| 25 December, 06:58 | The two-firm run repeated on step 44's new instructions, in [`names-test/`](../../step-44-releases-and-typed-tools/evidence/names-test/). It holds this step's two fixes of 25 December too |
| 25 December, 07:19 to 07:31 | Second showing: approved, then [stopped by the release check](../../step-44-releases-and-typed-tools/evidence/staging-second/README.md) |
| 25 December, 10:12 to 10:14 | Third showing: **[a lesson was proposed, judged, approved, tried and shown as a suggestion](../../step-44-releases-and-typed-tools/evidence/staging-third/README.md)**. The learning run cost $0.001756. All made up |
| 25 December, 12:15 to 12:32 | **The founder's own try-out on staging**, with step 44's version `452fca9`: they approved a lesson with their passkey, and the suggestion came back on the month screen ([record](../../step-44-releases-and-typed-tools/evidence/staging-try-out/README.md)) |
| 25 December, 13:28 | Step 44 released to production, commit `a8e3c32`, version `926c4317`, with this step's two fixes. No learning numbers are set there, so no firm learns (the release session's report) |
| 26 December, 11:25 | [`replay-26-dec/`](replay-26-dec/README.md): run 5's recorded answers played again on today's code, commit `e76f8b1`. The same end, no model called, $0. It answers the note of 25 December, 04:13, for the code but not for the judge |
| 27 December | [`repairs-27-dec/`](repairs-27-dec/README.md): Codex's three points repaired, the draft procedure and the Promptfoo gate built, each new guard broken on purpose. No model called, $0. **It changes `src/learning/` and `evals/dream/`, so the paid two-firm run must be repeated before this is released** |

**A fix that is not part of learning.** Asked for the fuel spend, the AI sent an account code that client's chart doesn't have, and our refusal named no account that it does have. `ask_books` now takes a kind of cost by its name, and otherwise lists the client's own cost accounts. A request that names no client and no month is now sent to `my_clients` first, because the AI had looked at December, not yet started, and said nothing was waiting. The 40 questions, their expected answers and the bar were not changed. It is in this step's pull request because the check blocked it.

**Deviation in the test runs.** Claude's plan gave the dashboard questions a $0.40 limit. That can't work with three requests at once, so the guard stopped that run after two questions, both right. The other 18 were asked once, one at a time, under a higher limit. No question that had been answered was asked again. The whole test stayed under the $2.00 approved.

**What production's first night does not show.** A weekly run also completes when no client has three finished months, or when the work inside it failed and was logged. So it doesn't show that a model was asked, or that a lesson was proposed. The firms there are made up.

**What the third showing does not show.** The suggestion is in the words the AI app gets. In the same saved answer, `what-needs-me.json`, the month screen's own data for that line said `"suggestion": null`. The cause is one line of this step's code, `src/needs/needs.ts`. It was fixed in step 44, with a test that failed first, and the founder then saw the suggestion on the screen. The showing also says nothing about a real firm: the months, the supplier and the reviewer are made up.

**What the staging release of 24 December does not show.** In that release, nobody saw the nightly experience job, a dream or a lesson suggestion run. The month above is an ordinary month and uses none of them. Until 25 December, what this step showed of learning came only from the tests and the two-firm runs.

**Out of order:** the step says `learning-rules.md` is committed before the first dream. It was not: the trial and runs 1 and 2 came first. The rules' text has not changed since it was staged, but only the founder's machine shows that, so a reader can't check it. These runs are kept as early evidence and must not be presented as the run after the commit. Run 3 came after the commit, so a reader can check it. It does not undo the order: Claude had already seen these made-up firms' candidates. The learning code itself was not committed yet when run 3 ran; if that code changes, the run must be repeated.

`guards-broken-first-run.txt`: 32 of 35 broken guards were noticed by a test. Three were not: one test accepted the wrong error message, one break did not even compile, and one was hidden behind another check. The tests were fixed, and `guards-broken-second-run.txt` shows 52 of 52 noticed. `guards-broken-third-run.txt` adds the guards from Codex's review: 65 of 65 noticed.

## Assumed by Claude

- The trial's time is from its results file, which was written at the end of the run (11:46).
- The staging run's time is from the case file's first read of the books (13:31:11). Spaces at the ends of lines were removed from the record; nothing else was changed.
- The $1.17 and the version number are the Mac session's report; the three run files give $0.4061, $0.3079 and $0.4533, which add up to it. Each set of questions was asked once, on one model.
