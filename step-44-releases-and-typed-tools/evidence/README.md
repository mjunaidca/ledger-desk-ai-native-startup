# Evidence for step 44

Everything here comes from made-up firms. All of it ran on a throwaway test database in the cloud with no model called, except the `staging` folders, which are from the live staging service, and the paid tests of the names and of the one-word rule.

| File | What it shows |
| --- | --- |
| `tests-failing-first.txt` | The release and budget tests without the database rules: 34 of 36 fail. The two that pass don't need the rules |
| `guards-broken-first-run.txt` | Each guard broken on purpose, first time: 44 of 47 noticed |
| `guards-broken-second-run.txt` | The same after the loose tests were made strict, on step 43's version `148ae0a`, with the new check and the reviewer's page added: 64 of 64 noticed |
| `guards-broken-third-run.txt` | The same on step 43's last version `e19e6c1`, with a person's own yes, the test cases page and the owner's activity log added: 90 of 91 noticed, and the last one after its loose test was made strict |
| `guards-broken-fourth-run.txt` | The same on `848c92c`, the version of step 43 on staging, 25 December 2026: 91 of 91 noticed |
| `step-43-guards-again.txt` | Step 43's guards broken again on the changed code: 60 of 65, then the other five once the script named the rules in force |
| `guards-broken-fifth-run.txt` | The same with the counting tool added, 25 December 2026: 113 of 113 noticed |
| `count-tests-failing-first.txt` | The counting tool's tests against an empty tool: 18 fail, as they should. These were written before the code |
| `tool-comparison-steps.md` | How the counting tool's comparison would run. **On hold, not run** |
| `step-43-guards-third-time.txt` | Step 43's guards with the counting tool added: 65 of 65 noticed |
| `names-test-steps.md` | How the new instructions are tested against the old on ordinary supplier names. The first run was unclear, because it reached its money limit with 9 of 12 clients done. The second said "fixed" (`venture/product/evals/learning-value/names-report-2.json`) |
| `count-tool-golden-set.txt` | The counting tool's own golden set in Promptfoo, with no model and no key, and the same set with the tool broken in two ways |
| `whole-name-tests-failing-first.txt` | The rule for one-word names: 6 of its first 11 tests fail before it is written |
| `whole-name-replay.txt` | The rule tried on the answers saved by both names tests and by step 43's value test. No model was asked |
| `guards-whole-name.txt` | Each guard of that rule broken on purpose |
| `rule-test-steps.md` | How the small paid test of that rule ran, once: "keep the rule", with a small gain. The answers are in `venture/product/evals/learning-value/rule-report.json` |
| `staging-second-steps.md` | The second showing on staging, with what counts as a pass. Written before it ran |
| `staging-second/` | What happened. The gate, the judge and the reviewer said yes, and **the release check stopped the lesson**. The trial never started |
| `lesson-names.json` | Why: 180 made-up names read by the real privacy filter, first as bank lines and then in a lesson's sentence. Made by `venture/product/evals/privacy/lesson-names.ts`, with the weights at the pinned version |
| `lesson-names-read-back.txt` | What the changed check says of the same answers, and five sentences through the real filter whole |
| `read-back-tests-failing-first.txt` | The new check's tests before it was written |
| `guards-hidden.txt` | Each guard of that check broken on purpose: 11 of 11 noticed |
| `staging-third-steps.md` | The third showing, with what counts as a pass. Written before it ran |
| `staging-third/` | What happened. **All three marks passed** on the first learning run: the lesson was approved and came back as the suggestion in the open month. Its README names what went wrong on the way |
| `codex-review.md` | The second AI review, 25 December 2026: stop the merge, 4 out of 10. Below it, what was done about each finding and what stays open. Then Codex's second look, at the fixes (hold, eight smaller points), with the same |
| `codex-fixes-tests-failing-first.txt` | The new tests on the code before those fixes: 9 fail. Below that, the tests for Codex's second look: 9 fail |
| `guards-codex-fixes.txt` | Each guard of step 44 broken on purpose, on the fixed version and again after the second look |
| `names-test/` | The first run's two older tests, both passed. The comparison itself is `venture/product/evals/learning-value/names-report.json` |
| `staging-steps.md` | How step 44 goes to staging, and how one lesson is shown there. Written before it ran |
| `staging/` | What happened on staging, 25 December 2026. The release works. **The lesson was not shown:** the gate refused both proposals, one as too general and one for lack of a test case |
| `try-out-steps.md` | The steps of the founder's own try-out, with what counts as a pass. Written before it ran |
| `staging-try-out/` | What happened, 25 December 2026. **The founder approved the lesson with their own passkey and saw it come back as the suggestion.** Eleven screenshots, the run's records, and what staging's database said afterwards (`approval-records.md`) |
| `production/` | The release to production, 25 December 2026, and the repairs of 26 December: the database parts, the checks, and what was not tried there |
| `canary-made-up-firm.txt` | What a canary shows for three made-up firms: one that does as well, one that does worse and goes back by itself, one with too few jobs |
| `lessons-page-being-tried.png` | The reviewer's page in a real browser while a release is being tried. Its answers are made up by `venture/product/scripts/lessons-page-check.mjs`; no server was asked |
| `lessons-page-test-case.png` | The same page with the form for a new test case, with made-up answers too |

**The true order.** The database rules were drafted first and the tests after them. The failing run was then made by taking the rules away. So the tests were seen failing, but they were not written before the code, as the step asks. The check on today's test cases and the reviewer's page came later, after Codex's review of step 43; their tests are shown failing only in the guards file.

**The endings in the canary file are invented.** They show that the mechanism works. They say nothing about whether a lesson helps.

## Assumed by Claude

- None.
