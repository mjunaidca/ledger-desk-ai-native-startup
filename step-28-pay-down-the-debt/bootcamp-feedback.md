# Bootcamp feedback: step 28

| Date | What happened (Claude) | What I learned (mine) |
| --- | --- | --- |
| 2026-12-20 | Started from step 27's adjust verdict (no launch decision), under SUBMITTING section 9. Claude's audit found 12 findings; I chose all 12 as fix now, against Claude's argument for five. Every fix had a test that failed first, on my Mac. | |
| 2026-12-20 | The run caught a gap: `npm test` joins the two suites with `&&`, so one failing Workers test silently skipped all 657 ledger tests. CI runs them as separate steps. | |
| 2026-12-20 | The paid tool-choice run cost $0.45, not $0.21: the first run's score was hidden because vitest drops a passing test's output without `--reporter=verbose`. | |
| 2026-12-21 | The step asks CI to block merges; GitHub Free cannot do that for a private repository. First choice: set the block when the repository goes public at the end. Final choice, the same morning: push everything to the public fork now, after a full privacy scan of 68 commits and 127 screenshots (clean), then add a ruleset on `main`. | |
| 2026-12-21 | Codex graded 6.5; its 4 code findings and GitHub's first failed run (a Mac-only test) were fixed red-first; ruleset on main proved by a refused pull request; a branch made from the upstream base showed 350 conflicts and was moved back onto main. | |
| 2026-12-21 | The step was tagged before its fixes were live. When I asked to deploy, Claude found that staging had never run them and stopped; I chose staging first, then production. Both passed: staging `89ba4244` (one made-up month, $0.03268), production `6493bb53` (cross-tenant 84 of 84). | |

## Assumed by Claude

- None.
