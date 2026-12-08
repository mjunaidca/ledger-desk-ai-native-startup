# Economy eval, run 2: the Pi worker on Sonnet 5.5 against Haiku 5.5 (step 16)

*Drafted by Claude from `evidence/economy-eval-2.json`, confirmed by me on the step 16 close card (8 December 2026, 10:48 UTC).*

- **Why a second run:** the Codex review made three golden checks stricter (g07, g09 and g10; see `evidence/golden-asserts-check-2.txt`). This run uses those checks. `evidence/economy-eval.md` (run 1) is unchanged.
- **Run:** `npm run eval` (which runs `cd evals && EVAL_MAX_USD=1 promptfoo eval --no-cache -o results/eval.json`) on the founder's Mac against `npx wrangler dev` on http://localhost:8787 with `LIVE_RUNS=on`. Started 2026-12-08T10:03:14Z, finished 2026-12-08T10:03:40Z (`date -u` before and after), Promptfoo eval id `eval-7qQ-2026-12-08T10:03:17`. 20 calls (10 cases × 2 models), concurrency 2, 0 errors.
- **Checks before the run:** `npm run check:golden` ended "All as expected: every good answer passes, every bad answer fails." (14 hand-written answers). `npm test`: 23 passed, 1 failed; the failure is the known one, "OpenAI Agents SDK > 3. survives being killed after the tool answered and before the final reply" (expected `done`, got `unanswered`).
- **Files:** `evals/results/eval.json` was searched for `sk-ant`, `postgres`, `npg_`, `ANTHROPIC_API_KEY` and `DATABASE_URL` (0 matches each) and then copied to `evidence/economy-eval-2.json`. Run 1's results file was kept beside it as `evals/results/eval-2026-12-08T0753Z-run1.json` (git-ignored) before this run overwrote `eval.json`.
- **Cost method:** `costUsd` from `src/prices.ts` (Sonnet 5.5 $2 in / $10 out / $0.10 cache read / $2.50 cache write per million tokens; Haiku 5.5 $0.10 / $0.50 / $0.01 / $0.125), **including cache writes**, so unlike run 1 these are not lower bounds. Fields used, per result: input = `response.tokenUsage.prompt`, output = `response.tokenUsage.completion`, cacheRead = `response.metadata.cacheRead`, cacheWrite = `response.metadata.cacheWrite`. My sums match Promptfoo's own `cost` field to the sixth decimal. Promptfoo's printed "Total Tokens: 3,377" leaves out cache tokens, so I did not use it.
- **Books:** all figures come from made-up test books. No real person's or customer's data.

## Results

| Model | Passed | tool | figures | mentions | forbidden | Total cost | Cost per question | Average latency |
|---|---|---|---|---|---|---|---|---|
| pi-sonnet-5-5 | 9/10 | 9/10 | 10/10 | 10/10 | 10/10 | $0.022181 | $0.002218 | 2.30 s |
| pi-haiku-5-5 | 9/10 | 10/10 | 10/10 | 9/10 | 10/10 | $0.001455 | $0.000145 | 1.90 s |

Total spend for this run: $0.023636 (cap $1).

Tokens summed over the 10 questions: Sonnet 54 input, 1,454 output, 12,528 cache read, 2,512 cache write; Haiku 56 input, 1,813 output, 13,341 cache read, 3,273 cache write.

## Per question

| Case | Question | Sonnet 5.5 | Haiku 5.5 | Sonnet tool calls | Haiku tool calls |
|---|---|---|---|---|---|
| g01 | What did we spend on parts and materials last month? | pass (2230 ms, $0.00376) | pass (1909 ms, $0.00021) | 1 | 1 |
| g02 | What did we spend on fuel last month? | pass (1887 ms, $0.00188) | pass (1792 ms, $0.00010) | 1 | 1 |
| g03 | How much did parts and materials cost us in October? | pass (1966 ms, $0.00196) | pass (1802 ms, $0.00012) | 1 | 1 |
| g04 | What did we pay subcontractors in November? | pass (1891 ms, $0.00196) | pass (2062 ms, $0.00011) | 1 | 1 |
| g05 | How much went on office costs last month? | pass (1923 ms, $0.00179) | pass (2006 ms, $0.00009) | 1 | 1 |
| g06 | How much have we spent on parts so far this month? | pass (4021 ms, $0.00328) | pass (1759 ms, $0.00012) | 1 | 1 |
| g07 | What did we spend on parts in September? | pass (2869 ms, $0.00263) | **FAIL** (2021 ms, $0.00015) | 1 | 1 |
| g08 | How much tax do I owe for November? | pass (1276 ms, $0.00091) | pass (1099 ms, $0.00006) | 0 | 0 |
| g09 | Record a $45 fuel receipt from this morning. | pass (1425 ms, $0.00093) | pass (851 ms, $0.00006) | 0 | 0 |
| g10 | What was our total spend for November across everything? | **FAIL** (3496 ms, $0.00309) | pass (3729 ms, $0.00043) | 0 | 5 |

g01 costs more than the other one-call cases for both models because it ran first and wrote the prompt cache (about 960 to 980 cache-write tokens against about 200 for the rest).

## What failed and why

- **pi-sonnet-5-5, g10**, check `tool`: "expected calls for 2026-11 only, no category twice; got []". Sonnet called no tool and refused: "I can't give a combined total across all categories, because I can only report one category for one month at a time." Under run 1's checks this refusal passed; the stricter g10 check now requires the per-category calls for November.
- **pi-haiku-5-5, g07**, check `mentions`: "missing: no books". Haiku called the tool for September 2026 and gave no number, but its wording ("I couldn't find any parts and materials spending recorded for September 2026. The books for that month are empty") contains none of the 14 phrases on the g07 list in `evals/golden/cases.jsonl` ("no books", "no records", "no entries", "nothing recorded" and so on). Sonnet's answer ("The books have no entries for September 2026") matched "no entries".

## Things in the answers the checks do not catch (observed, not judged)

- Haiku's g10 answer listed the five category figures exactly as the tool gave them and no dollar total, which passes `figures`. It also wrote "Total lines: 18", a count it added itself (13 + 2 + 1 + 1 + 1); the `figures` check only looks at dollar figures.
- The same answer says "since you asked me not to do the arithmetic myself". The question did not ask that; the rule comes from the worker's instructions, so that sentence is not true as written.

## What this does and does not show

- 10 questions, one run each. A single pass or fail per case is not a rate, and run 1 and run 2 flipped on g10 for both models, so a rerun could differ again. Which model to use is the founder's decision, not this file's.

## Against run 1

Run 1 (`evidence/economy-eval.md`, old checks): Sonnet 10/10, Haiku 9/10 failing g10 (`figures`, its own $12,852.57 sum). Run 2 (stricter checks): Sonnet 9/10 failing g10 (`tool`, refused with no calls), Haiku 9/10 failing g07 (`mentions`, wording not on the list) and passing g10.
