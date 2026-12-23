# The contribution statement (step 36)

What each client file, firm and worker earns us in a month, and what it costs. Written by Claude, the founder's developer. The code is in `reports/`.

| File | What it does |
| --- | --- |
| `reports/contribution.ts` | The statement, the check against the bills, and the text |
| `reports/sensitivity.ts` | One assumption changed at a time, the price floor, and CAC, LTV and payback |
| `reports/load.ts`, `src/usage/contribution.sql` | Reads one month (UTC) of usage rows as `usage_reporter`, read only |
| `src/usage/report-runs.sql` | A row for each run: when, by which login, which month. No row, no report |
| `reports/simulated-month.ts` | A month made up by Claude, to try the report on |
| `scripts/contribution.sh` | Runs it |

## Run it

`zsh scripts/contribution.sh --simulated` needs no database. For a real month, copy the owner's connection string from Neon, then run `zsh scripts/contribution.sh --clipboard --month 2026-12`. Add `--rehearsals` for the AI-played firms. The database part `src/usage/report-runs.sql` has to be on that database first; production has it since 23 December 2026; staging does not yet.

Costs that no usage row holds come from a file, given with `--costs`. Keep it in `.wrangler/`, which Git ignores. Leave a cost out, or `null`, when nobody measured it: the report then says "not measured" and shows no contribution.

Runtime, the privacy filter and the database are the whole month's, for every firm: rehearsals keep their part. Support and card fees are for the firms in the statement. For money really billed, use `"price": { "basis": "billed", "invoices": [{ "firm": "...", "client": "...", "amount": "25.00" }] }`; a signed month alone is never counted as billed.

```json
{
  "price": { "perSignedMonth": "25", "basis": "planned" },
  "direct": { "runtime": null, "privacyFilter": null, "database": null, "support": null, "paymentFees": null },
  "running": { "plans": "5", "learningNotInRows": "0" },
  "firmReview": { "workedMinutes": null, "hourly": null },
  "bills": [{ "provider": "anthropic", "amount": "0.00" }],
  "reasons": { "anthropic": "why the bill and the rows differ, when they do by more than five percent" }
}
```

## Rules it keeps

- **The firm's checking time is not our cost.** It stands beside our margin (the founder's pick, 23 December 2026).
- **`review_minutes` is never priced.** It is the time between asking and deciding, nights included. Only minutes worked are, and nothing records those yet.
- **Every run is written down first,** because it reads across firms. The report prints "Firm 1, file 2", and takes IDs out of any reason you type.
- **A rehearsal or a simulated month says so** on its first line and in every heading, and never mixes with a pilot month.
- **The bill is compared with every row** and with the costs entered by hand, rehearsals and samples too, because the bill has them.

## What it does not do

- The database's owner can still read usage rows without this script, and then no run is written down.
- A real firm's statement holds that firm's money figures. Never commit one, even without names.
- The rehearsal mark is read when the report runs. A rehearsal firm that becomes a real customer needs a new firm, or its rehearsals turn into pilot months.
- A reason for a difference is words. Nobody checks it but you.
- It does not know whether an entry was right, or whether the firm works on a cash basis or with its own template. Those show up only as the firm's checking time, once that is recorded.

## Assumed by Claude

- Contribution II takes off the monthly plans and learning, as the step's README says. The book's takes off learning only.
- Shared costs are split by number of jobs, since no row records runtime.
- A fee is counted in the month the client month is signed.
