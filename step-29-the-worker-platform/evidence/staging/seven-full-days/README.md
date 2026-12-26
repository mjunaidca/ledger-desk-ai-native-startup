# Routing report for seven full days, 19 to 26 December 2026

Written by Claude on 26 December 2026. **Run on 26 December 2026, 10:24 UTC, read only:** 1,310 calls, 2.202168 USD, no hand-overs ([output](routing-2026-12-19-to-26.txt), [as data](routing-2026-12-19-to-26.json)).

**The seven days:** 19 December 2026, 10:23 UTC, to 26 December 2026, 10:23 UTC. They start at the first model call that staging has on record, so no earlier day can be added.

**This is not the Monday-to-Monday week.** That week, 21 to 28 December, ends on Monday 28 December. The founder asked on 26 December to close the step without waiting for it. The step asks for "a week's routing report on staging", and these are seven full days. The run for the Monday week stays ready in [`../week-of-2026-12-21/README.md`](../week-of-2026-12-21/README.md).

## The run (after 10:23 UTC on 26 December 2026)

It only reads, and costs nothing on a model. The connection string of the staging database's owner is given in `REPORT_URL`, never in a chat.

From `venture/product`, build it:

```
npx esbuild ../../step-29-the-worker-platform/evidence/staging/seven-full-days/report.ts --bundle --platform=node --format=esm --packages=external --outfile=.wrangler/tmp/seven-full-days.mjs
```

Then run it:

```
node .wrangler/tmp/seven-full-days.mjs > ../../step-29-the-worker-platform/evidence/staging/seven-full-days/routing-2026-12-19-to-26.txt
```

This must print nothing:

```
grep -n -i "postgres" ../../step-29-the-worker-platform/evidence/staging/seven-full-days/routing-2026-12-19-to-26.txt
```

## What it shows, and what it doesn't

- Every model call on staging in those days, later steps' tests included. It is all our own made-up work.
- Uneven days: 3 calls on the second day, 577 on the fifth.
- 35 calls (0.366052 USD) with no worker, work or data class recorded.
- Nothing about a real firm: there are 0.

## Assumed by Claude

- Staging is the Neon `dev` branch, as in the earlier runs.
