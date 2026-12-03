# Tiny worker

Ledger Desk's first agent loop, built by hand in step 2. Given a bank line, it looks up a made-up bakery's chart of accounts with one tool and suggests one category, with a reason. All data is made up.

## Run it

```
npm install
npm start   # one real call to Claude Haiku 5.5; needs ANTHROPIC_API_KEY in .env (see .env.example)
npm test    # no key, no network: replays test/fixtures/metro-flour.json and fake models
```

`npm start` writes `trace.json` and overwrites the recorded answers in `test/fixtures/metro-flour.json`.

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
