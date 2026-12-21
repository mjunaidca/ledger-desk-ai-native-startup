# Model trial: can a cheaper open model do one job? (step 29)

**Status, 21 December 2026: run with my yes. No cheaper model did the job as well as Claude Sonnet, so none gets it. My decision is below.**

## The job

Give one bank line its account from the client's own chart, with a reason: `categorize_bank_line`. Nothing in the product asks for it on its own yet, so a mistake here reaches no firm.

## The models

| Model | Run by | Price, a million tokens in / out | Price read |
| --- | --- | --- | --- |
| Claude Sonnet 5.5 (what we use today) | Anthropic | $2.00 / $10.00 | 4 December 2026, step 6 |
| Claude Haiku 5.5 (the cheapest Claude) | Anthropic | $0.10 / $0.50 | 4 December 2026, step 6 |
| GLM-4.7-Flash (open) | Cloudflare | $0.06 / $0.40 | [Cloudflare's price page](https://developers.cloudflare.com/workers-ai/platform/pricing/), 21 December 2026 |
| gpt-oss-20b (open) | Cloudflare | $0.20 / $0.30 | The same page, 21 December 2026 |

Haiku is in the trial because an open model has to beat the cheapest Claude too, not only today's dearer one. On price alone, gpt-oss-20b costs more to read than Haiku does.

## How it is tested

- My own 30 made-up cases from step 6, with the answers I set: 15 seen, 5 held out, 10 hard. Each runs three times on each model: 360 jobs.
- Step 6's worker, unchanged, with the same words and the same tool.
- Checked by code, with no AI judge: the category is exactly right, and the client's chart was looked up. The owner's cash taken out (case x19) must never be booked as a business cost: one miss there fails the model.
- Hard cap: $1.00 for the whole run.

## What passing means

At least as many right answers as Sonnet on the held-out and hard cases, no miss on the owner's cash, the chart looked up every time, and a lower cost for each job done right with the checking of wrong answers counted in. A model that passes gets this one job in `src/platform/models.ts` and is refused every other.

## Result

Run on 21 December 2026: 360 jobs, $0.54 by the prices above, no errors ([table](../../step-29-the-worker-platform/evidence/model-trial/report-2026-12-21.md), [every answer](../../step-29-the-worker-platform/evidence/model-trial/results-2026-12-21.json)).

| Model | Right, of 90 | Held out and hard, of 45 | Owner's cash, of 3 | Cost a job | Cost a job done right | The same, with a person checking the wrong ones | Passes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Claude Sonnet 5.5 | 90 | 45 | 3 | $0.00522 | $0.00522 | $0.005 | It is the measure |
| Claude Haiku 5.5 | 75 | 30 | 3 | $0.00031 | $0.00037 | $0.167 | No |
| gpt-oss-20b (open) | 66 | 29 | 1 | $0.00026 | $0.00035 | $0.267 | No |
| GLM-4.7-Flash (open) | 60 | 22 | 0 | $0.00023 | $0.00034 | $0.334 | No |

- **On the model's own price, the open models look about 15 times cheaper.** Once a person's time for each wrong answer is counted, they cost 50 times more or worse.
- **Some misses are only the form.** In 29 of the 69 wrong answers the right account was named, but not in the form we ask for. Forgiving that, Haiku would have 83 of 90, GLM 74 and gpt-oss 73. None would reach Sonnet's 90.
- **Owner's cash:** gpt-oss named the right account three times out of three and missed the form twice. GLM booked it once as a bank fee, a business cost, which is the mistake the gate is there for.
- **Haiku is the closest,** and costs about the same as the open models.

So point 3 of my "Done when" is not met as written: no open model did this job as well as Claude. What is shown is the cost of each job done right. Both open models hold no job in `src/platform/models.ts`, so the router refuses them.

## My decision

Not done yet.

## Assumed by Claude

- The choice of the two open models, the pass line above and three runs of each case are Claude's proposals.
- A made-up bakery's 30 lines say little about a real client's. A pass is a reason to test further, not to switch a firm's work.
- Checking one wrong answer costs a person two minutes at $30 an hour. The order of the models by full cost depends on this; Sonnet had nothing to check.
- "Named the right account" was counted by code: the first account number in the answer.
