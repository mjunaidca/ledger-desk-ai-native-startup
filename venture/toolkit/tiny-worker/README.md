# Tiny worker

Ledger Desk's first agent loop, built by hand in step 2. Given a bank line, it looks up a made-up bakery's chart of accounts with one tool and suggests one category, with a reason. All data is made up.

## Run it

```
npm install
npm start   # one real run on Claude Sonnet 5.5 (the founder's step 6 choice); needs ANTHROPIC_API_KEY in .env (see .env.example)
npm test    # no key, no network: replays test/fixtures/metro-flour.json and fake models
```

`npm start` writes `trace.json` and overwrites the recorded answers in `test/fixtures/metro-flour.json`.

## Folder layout

| Folder | What it holds |
| --- | --- |
| `src/` | The worker: the loop, the tool, the prices |
| `golden/` | The answer key: `cases.jsonl`, `hard.jsonl` and how the cases were set |
| `eval/` | The Promptfoo provider, the case loader and the checks |
| `eval/results/` | Raw Promptfoo results, `run1/` (the first run, kept as history) and `eval-report.md` |
| `scripts/` | `report.ts`, which turns the saved results into `eval/results/eval-report.md` |
| `test/` | Unit tests and recorded fixtures (no key, no network) |

## Files

| File | What it is |
| --- | --- |
| `src/tool.ts` | The one tool, `lookupCategories`, and the made-up Sunrise Bakery chart of accounts |
| `src/worker.ts` | The loop, its caps (5 turns, $0.05 per run), the price per token, the instructions, and the trace |
| `src/run.ts` | One real run on the bank line `METRO FLOUR SUPPLY 4,250.00 DR` |
| `test/recorded.test.ts` | Replays the real run: tool called once, its result sent back, stops on the model's answer |
| `test/caps.test.ts` | Fake models that never stop: the turn cap and the cost cap end the loop |
| `trace.json` | Each call's input, output, tool calls, stop reason, tokens, cost and time, from the real run |

## Why the loop stops

| Stop reason | When |
| --- | --- |
| `answered` | The model gave its answer |
| `model_stopped` | The model stopped for any other reason (cut off or refused) |
| `cost_cap` | The run's cost passed $0.05 |
| `turn_cap` | Five model calls were made |

Known limit: the cost cap is checked after each call, so one call can overshoot it (about $0.001 at most with these settings). See `venture/docs/decision-log.md`, 3 December 2026.

## Measuring it (step 6)

```
npm run eval:tune      # 15 tuning cases, both models
npm run eval:heldout   # 5 held-out cases, reported separately
npm run eval:hard      # 10 harder cases (golden/hard.jsonl)
npm run report         # writes eval/results/eval-report.md from the saved results; no API calls
```

Each case has three checks: the category (code, `eval/check.ts`), the tool trajectory and stop reason (code, `eval/check.ts`), and the reason (a model judge). The report uses the same checks as the eval.

**Spend cap.** `eval/provider.ts` refuses to start unless `EVAL_MAX_USD` is a positive number (the npm scripts set $1 per run). Each case reserves $0.02 before it calls the model and settles with its real cost after, so cases running at the same time can't slip past the cap; calls made before an error still count. **The judge's cost is outside this cap**: it is covered by the Anthropic Console workspace spend cap ($5).

**Freeze record.** The provider records a SHA-256 of `src/worker.ts`, `src/tool.ts` and `src/prices.ts` with every case; the report prints it per section and says whether all sections ran on the same worker code.
