# Open model trial (step 29)

One job, `categorize_bank_line`, on four models: Claude Sonnet 5.5 (today's model), Claude Haiku 5.5, and two open models run by Cloudflare, GLM-4.7-Flash and gpt-oss-20b. The worker is step 6's, unchanged (`venture/toolkit/tiny-worker`), and so are the 30 made-up cases, whose answers I set myself. Each case runs three times.

- `run.sh` runs it, with a hard cap of $1.00. It is a paid run: ask me first. `TRIAL_DRY=1` tries everything without calling a model.
- `report.mjs` prints the table: right answers by set, the owner's-cash gate, whether the chart was looked up, cost a job and cost a job done right.
- `open-model.ts` changes one message format into the other, tested in `test/evals/open-model.test.ts`.

Nothing in the product asks for this job yet. Passing gives a model this one job in `src/platform/models.ts` and no other.

## Assumed by Claude

- Bank lines of a made-up bakery are a fair first test of the job. The cases are easy and few, and not from a real client.
- The held-out cases were seen by Sonnet and Haiku in step 6; nothing was tuned on them.
- Checking a wrong answer takes a person two minutes at $30 an hour. The report prints both.
