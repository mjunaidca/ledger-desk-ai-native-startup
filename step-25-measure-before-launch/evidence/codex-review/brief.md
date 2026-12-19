# Brief for Codex: review step 25 of Ledger Desk (usage rows, activation and the weekly report)

You are a second reviewer from another company. Read only; change nothing.

**What step 25 adds** (in `venture/product`):
- Append-only usage tables in Neon Postgres (jobs, model calls, the entries a job proposed, outcomes, signed client months), each under forced row-level security with the firm set per transaction, and the client wall on reads.
- One correlation ID per job (a month close, a chat turn, a tool call from an AI app), on every usage row and log line of that job.
- The firm's Durable Object coordinator is the only writer of usage rows, through a SQLite outbox, so the spending count and the rows agree.
- A read-only `usage_reporter` role and a weekly report: active firms, activation, retention by weekly cohort, jobs, cost per job, and the share of jobs accepted without correction.
- Activation, the founder's rule: a firm's first client month signed by its reviewer (a month signed with open items counts; so does a self-confirmed reviewer's signature; the product's sample clients never count).

**Read:** `step-25-measure-before-launch/evidence/codex-review/diff.patch` (changes to existing files since the last commit) and every file listed in `new-files.txt` (paths under `venture/product`). Also read `venture/product/AGENTS.md` and `venture/product/docs/usage-and-report.md`.

**Look for, with file and line for each:**
1. Any way one firm (or one client) can read or write another's usage rows, or the Worker's role can reach the reporting role's read-everything policy.
2. Any way the budget and the usage rows can disagree: a crash between the charge and the row, a retry that writes twice, an outbox row that is never delivered or delivered twice.
3. Any month counted as activated that was not signed by a person, or a signed month that is never counted.
4. Any report figure that is wrong: double counting, wrong week boundaries (UTC, Monday to Monday), money in floating point, the "accepted without correction" share.
5. Anything in the migration that would fail or do harm on a managed Postgres whose owner is not a superuser, or on a second run.
6. Tests that would pass even if the guard they name were removed.

Give each finding a severity (High, Medium, Low), say what goes wrong in one concrete scenario, and say what you would change. Say plainly if you find nothing in an area. Do not grade the work overall.
