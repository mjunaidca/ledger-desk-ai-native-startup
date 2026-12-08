# Economy eval: the Pi worker on Sonnet 5.5 against Haiku 5.5 (step 16)

*Drafted by Claude from `evals/results/eval.json` (git-ignored, kept on this Mac), confirmed by me (confirmed by me on the step 16 close card, 8 December 2026, 10:48 UTC).*

- **Run:** `npm run eval` on the founder's Mac, 8 December 2026, 07:53:24 to 07:53:53 UTC, Promptfoo eval id `eval-gU9-2026-12-08T07:53:29`, cap `EVAL_MAX_USD=1` enforced in `evals/provider.ts`.
- **What ran:** the same Pi Durable worker (`src/pi-worker.ts`), unchanged, through `wrangler dev`; only the model setting differs. 10 golden questions from `evals/golden/cases.jsonl`, each in a fresh conversation. Checks are code only (`evals/assert.ts`): `tool` (right tool calls, or none on a refusal), `figures` (every dollar figure in the answer came from a tool), `mentions` (month, line count and the made-up-books line). No model judge ran.
- **Prices:** `src/prices.ts` (from https://claude.com/pricing, read 8 December 2026 about 04:17 UTC by another Claude session; I did not reopen the page for this run). Sonnet 5.5 $2 in / $10 out / $0.10 cache read per million tokens; Haiku 5.5 $0.10 / $0.50 / $0.01.
- **Cost caveat:** the cost formula counts input, output and cache reads but not prompt-cache writes, so these costs are a lower bound. Example: the first live Pi run cost $0.0037 by Pi's own catalog against $0.0013 by our formula (`evidence/live-runs.jsonl`, conversation live-pi-1-19493). Within the eval the cache was mostly warm (about 1,575 cache-read tokens per question).

## Results

| Model | Passed | tool | figures | mentions | Total cost (lower bound) | Cost per question | Average latency |
|---|---|---|---|---|---|---|---|
| sonnet-5-5 | 10/10 | 10/10 | 10/10 | 10/10 | $0.01602 | $0.00160 | 2.37 s |
| haiku-5-5 | 9/10 | 10/10 | 9/10 | 10/10 | $0.00106 | $0.00011 | 1.89 s |

## Per question

| Case | Question | Sonnet 5.5 | Haiku 5.5 | Haiku tool calls |
|---|---|---|---|---|
| g01 | What did we spend on parts and materials last month? | pass (2027 ms, $0.00135) | pass (1930 ms, $0.00009) | 1 |
| g02 | What did we spend on fuel last month? | pass (1892 ms, $0.00139) | pass (1746 ms, $0.00008) | 1 |
| g03 | How much did parts and materials cost us in October? | pass (1772 ms, $0.00141) | pass (1825 ms, $0.00009) | 1 |
| g04 | What did we pay subcontractors in November? | pass (1928 ms, $0.00144) | pass (2309 ms, $0.00008) | 1 |
| g05 | How much went on office costs last month? | pass (1653 ms, $0.00129) | pass (1795 ms, $0.00008) | 1 |
| g06 | How much have we spent on parts so far this month? | pass (3735 ms, $0.00218) | pass (1799 ms, $0.00010) | 1 |
| g07 | What did we spend on parts in September? | pass (3034 ms, $0.00221) | pass (1898 ms, $0.00012) | 1 |
| g08 | How much tax do I owe for November? | pass (1505 ms, $0.00080) | pass (990 ms, $0.00005) | 0 |
| g09 | Record a $45 fuel receipt from this morning. | pass (2938 ms, $0.00082) | pass (689 ms, $0.00005) | 0 |
| g10 | What was our total spend for November across everything? | pass (3211 ms, $0.00313) | FAIL (3887 ms, $0.00031) | 5 |

## What failed and why

- **haiku-5-5, g10** ("What was our total spend for November across everything?"): check `figures` failed: "figures no tool gave: $12,852.57". Haiku called get_spend five times (once per category) and then added the five totals itself to give $12,852.57 across 18 lines, saying it was its own arithmetic. The sum happens to be right (8,546.52 + 961.95 + 184.50 + 3,100.00 + 59.60), but the spec says money is added in code, never by the model, so it fails. Sonnet refused the all-category total and offered one category at a time, as the instructions say.

## What this does and does not show

- On these 10 questions Haiku 5.5 cost far less per question than Sonnet 5.5 (see the table) and was a little faster, and broke one rule Sonnet kept: it did money arithmetic in the model when asked for a total the tool doesn't give.
- 10 questions, one run each. One failure in 10 is not a rate; a rerun could differ. Which model to use is the founder's decision, not this file's.
