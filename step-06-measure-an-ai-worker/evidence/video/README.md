# Step 6 demo footage

**Footage recorded by Claude; founder narration not done yet.** This video is not the founder's Defence 1. It shows the repo's files and Promptfoo's local viewer; it gives no reasons or opinions of the founder's. The Defence 1 line in `../../NOTES.md` stays "not done yet" until the founder records it.

*Update, 25 December 2026:* Defence 1 is a different video, now linked at the top of `../../NOTES.md`. This page describes the silent footage of 4 December only.

- **File:** `step-06-demo-footage-by-claude.mp4` (4 min 8 s, 1600×900, silent, about 25 MB). It is git-ignored (see `.gitignore`), so it lives only on this Mac until the founder decides where it goes.
- **Made by:** `record.mjs` in this folder, on 4 December 2026 (12:40 PKT). It reads the files below at record time, opens them in headless Chromium (global Playwright), records the screen, and encodes with ffmpeg. It makes no API calls. To re-record: start `npx promptfoo view -n -p 15577` in `venture/toolkit/tiny-worker`, then run `node record.mjs` here.
- **Sources on screen:** `venture/toolkit/tiny-worker/eval/results/eval-report.md` (the re-run, worker code SHA-256 `239c5421…`), `eval/results/run1/eval-report.md` (first run, for the c08 comparison), `src/prices.ts`, `venture/docs/decision-log.md` line 112, `../codex-review.md` (local file links shortened so no home-folder path shows), the output of `npx vitest run --reporter=verbose` captured at 12:08 PKT, and Promptfoo's local viewer.

## Scenes

| Time | Scene | Caption (facts from the repo only) |
| --- | --- | --- |
| 0:00 | Title card | Footage recorded by Claude; founder narration not done yet; not Defence 1 |
| 0:08 | `vitest` run | 17 tests pass offline on recorded model answers; no key, no cost |
| 0:30 | Promptfoo viewer: list, then the hard set | The re-run on 4 Dec 2026; main-model is Sonnet 5.5, cheaper-model is Haiku 5.5 |
| 1:15 | `eval-report.md` summary tables | Category by code, reason by judge, cost per job, held-out kept separate |
| 1:50 | c08 cost by hand | 1,653 × $2/M + 123 × $10/M = $0.004536 ≈ $0.00454 (the report's figure); first run was 1,653 / 111, $0.00442 |
| 2:25 | h05 and h09 | Key changed 4000 → 6090 after the first run; in the re-run Haiku said 4000 on both, Sonnet said 6090 |
| 3:10 | Codex review | Saved before the checker fix, provisional 6.0/10; the re-run's report adds the trajectory check, judge-error column and freeze record |
| 4:00 | End card | Where every number came from; the honesty label again |

Note: the brief asked for c08 at 1,653 in / 111 out. Those were the first run's numbers; the video uses the re-run's 1,653 / 123 and shows the first run's figures under the sum.

## On YouTube (Unlisted)

Uploaded by Claude on 4 December 2026 (12:52 PKT) after the founder said yes, from the 10 MB copy, as **Unlisted**, not made for kids: https://youtu.be/RN3fLmrVex0. YouTube's copyright checks were still running when it was published.

**Title:** Step 6 demo: measuring a bookkeeping AI worker with Promptfoo (footage by Claude, no narration)

**Description:**

> Silent screen footage recorded by Claude, the founder's AI co-founder. Founder narration not done yet; this is not the founder's Defence 1.
>
> The AI-Native Founders Academy, step 6 (Measure an AI worker), for Ledger Desk, a bookkeeping worker. The footage shows: offline tests on recorded model answers; a Promptfoo eval of 30 synthetic bank lines on Claude Haiku 5.5 and Claude Sonnet 5.5; the generated report (categories checked by code, reasons graded by a judge model, cost per job, held-out cases reported separately); one Sonnet call's cost worked out from the report's token counts and the published price; two answer-key changes logged in the decision log; and an independent review by Codex.
>
> All bank lines are synthetic. No real customer data.
