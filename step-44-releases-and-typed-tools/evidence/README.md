# Evidence for step 44

Everything here comes from made-up firms on a throwaway test database in the cloud, 24 December 2026. No model was called.

| File | What it shows |
| --- | --- |
| `tests-failing-first.txt` | The release and budget tests without the database rules: 34 of 36 fail. The two that pass don't need the rules |
| `guards-broken-first-run.txt` | Each guard broken on purpose, first time: 44 of 47 noticed |
| `guards-broken-second-run.txt` | The same after the loose tests were made strict, on step 43's version `148ae0a`, with the new check and the reviewer's page added: 64 of 64 noticed |
| `guards-broken-third-run.txt` | The same on step 43's last version `e19e6c1`, with a person's own yes, the test cases page and the owner's activity log added: 90 of 91 noticed, and the last one after its loose test was made strict |
| `guards-broken-fourth-run.txt` | The same on `848c92c`, the version of step 43 on staging, 25 December 2026: 91 of 91 noticed |
| `step-43-guards-again.txt` | Step 43's guards broken again on the changed code: 60 of 65, then the other five once the script named the rules in force |
| `staging-steps.md` | How step 44 goes to staging, and how one lesson is shown there. Written before it ran |
| `canary-made-up-firm.txt` | What a canary shows for three made-up firms: one that does as well, one that does worse and goes back by itself, one with too few jobs |
| `lessons-page-being-tried.png` | The reviewer's page in a real browser while a release is being tried. Its answers are made up by `venture/product/scripts/lessons-page-check.mjs`; no server was asked |
| `lessons-page-test-case.png` | The same page with the form for a new test case, with made-up answers too |

**The true order.** The database rules were drafted first and the tests after them. The failing run was then made by taking the rules away. So the tests were seen failing, but they were not written before the code, as the step asks. The check on today's test cases and the reviewer's page came later, after Codex's review of step 43; their tests are shown failing only in the guards file.

**The endings in the canary file are invented.** They show that the mechanism works. They say nothing about whether a lesson helps.

## Assumed by Claude

- None.
