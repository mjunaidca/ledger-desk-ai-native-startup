# Model trial: can a cheaper open model do one job? (step 29)

**Status, 21 December 2026: prepared, not run yet. It is a paid run and waits for my yes. My decision waits for its result.**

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

Not done yet.

## My decision

Not done yet.

## Assumed by Claude

- The choice of the two open models, the pass line above and three runs of each case are Claude's proposals.
- A made-up bakery's 30 lines say little about a real client's. A pass is a reason to test further, not to switch a firm's work.
- Checking one wrong answer costs a person two minutes at $30 an hour.
