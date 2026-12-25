# Routing report for the whole week of 21 December 2026

Written by Claude on 25 December 2026. **Not run yet.** This folder holds no result until the run below is done.

## Why it waits

Step 29 asks for a week's routing report on staging. The step went onto staging on Monday 21 December 2026, and the report counts a week from Monday 00:00 UTC to the next Monday 00:00 UTC (`venture/product/src/usage/routing-report.sql`). So the first whole week ends on **Monday 28 December 2026 at 00:00 UTC**. Run before that, the report would show part of a week and would have to be called that.

The afternoon report already in the notes is [`../routing-2026-12-21.txt`](../routing-2026-12-21.txt): 27 calls, $0.191.

## The run (about five minutes, on or after 28 December 2026, 00:00 UTC)

It reads only, as the `usage_reporter` role, and costs nothing on the model. The script asks for the staging database owner's connection string in the terminal and does not show or keep it. Do not paste it into a chat.

1. Open a terminal in `venture/product`.

2. Check that the week has ended. The date printed must be 28 December 2026 or later.

```
date -u
```

3. Run the report for the week and save what it prints into this folder.

```
zsh scripts/weekly-report.sh --routing --week 2026-12-21 | tee ../../step-29-the-worker-platform/evidence/staging/week-of-2026-12-21/routing-week-2026-12-21.txt
```

4. Save the same report as JSON, for anyone who wants to add it up again.

```
zsh scripts/weekly-report.sh --routing --week 2026-12-21 --json > ../../step-29-the-worker-platform/evidence/staging/week-of-2026-12-21/routing-week-2026-12-21.json
```

5. Check that no connection string was saved. This must print nothing.

```
grep -n -i "postgres" ../../step-29-the-worker-platform/evidence/staging/week-of-2026-12-21/routing-week-2026-12-21.txt ../../step-29-the-worker-platform/evidence/staging/week-of-2026-12-21/routing-week-2026-12-21.json
```

## Where the result goes

In `step-29-the-worker-platform/NOTES.md`, section "Routing report and routing change", under the line that starts "**The whole week (not done yet, 25 December 2026):**":

- the table from `routing-week-2026-12-21.txt`, copied as printed, with its total line and its hand-overs line;
- the time of the run from step 2;
- a link to `evidence/staging/week-of-2026-12-21/routing-week-2026-12-21.txt`.

Then three lines in the same file stop being true and each gets a dated line beside it, not a rewrite:

- "What is not shown", **A real week**;
- "What is not shown", **A hand-over between models on staging**, only if the week's report shows one;
- the grades table, "Tested and measured", which says the report covers one afternoon. Whether the grade moves is for a new grading round, not for this file.

## What the week will and will not show

- It counts **every** model call on staging in those seven days: this step's made-up months and chats, and also the made-up work run on staging for later steps that week. The report's query leaves nothing out. Say so beside the table.
- Every firm on staging is made up. The week shows where model money goes on made-up work. It shows nothing about a real firm (0 real firms).
- If the routing change is looked at again with the week's numbers, the choice is the founder's, and it goes in the decision log first.

## Assumed by Claude

- Staging is the Neon `dev` branch, and the connection string asked for is its owner's, as in the 21 December run.
- The usage rows of 21 to 27 December 2026 are still in the staging database on 28 December. This was not checked on 25 December.
- The report is run from the founder's Mac, where `zsh` and the product's packages are installed.
