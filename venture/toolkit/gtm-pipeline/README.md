# Go-to-market pipeline

The weekly report by segment and stage, and the instructions for the two drafting tasks. The design is in [pipeline.md](../../docs/gtm/pipeline.md).

```text
node venture/toolkit/gtm-pipeline/report.mjs --as-of 2026-12-25
node --test venture/toolkit/gtm-pipeline/report.test.mjs
```

`deals.csv` takes the stages in turn: a made-up month, a pilot, a signed month, an order form, a payment. The report refuses a skipped one.

The report prints to the screen. It sends nothing, writes nothing and calls no AI. If a file has a mistake, it stops, prints no report and says which row, without repeating what the row says.

**The report is public, so nothing typed into a file is printed.** Channel names, states, the baseline's name and the note on leads reported elsewhere are fixed in `report.mjs`. `channels.json` holds numbers, dates and a state from the list in its first line. A new field, a name or a note there stops the report. Which first contact belongs to which channel is fixed in the code too.

| File | What it holds |
| --- | --- |
| [`report.mjs`](report.mjs) | The report. Needs only Node |
| [`report.test.mjs`](report.test.mjs) | 25 tests, on made-up firms and made-up costs. One compares step 41's baseline with its funnel page. None depends on this week's hours, money, states or asks |
| [`break-guards.mjs`](break-guards.mjs) | Breaks each guard on purpose and checks that a test fails. Then makes four ordinary updates to `channels.json` and checks that no test fails |
| [`deals.csv`](deals.csv) | What happens after the first talk: firm ID, stage, date. Empty, because nothing has |
| [`channels.json`](channels.json) | Numbers only: hours, money and a state for each channel, people asked for an introduction by date, and step 41's result |
| [`tasks/`](tasks/) | What Claude is told when it drafts content or outreach. **They have no schedule and none is set up:** outreach and its scheduled tasks are paused until the founder says "resume" |
| [`pipeline-report.yml`](../../../.github/workflows/pipeline-report.yml) | The weekly schedule: Monday 07:30 in Karachi |

## Each week

1. Update [the tracker](../../evidence/discovery-tracker.csv) up to the first talk, and `deals.csv` after it. IDs only.
2. Add the hours and money spent to `channels.json`. If you don't know, leave `null`. Never write 0. On a day you ask people for an introduction, add `{ "date": "YYYY-MM-DD", "count": N }` to `introduction_asks`. No names.
3. Run the report and read the top two lines first. It counts the seven days before the day you run it. Something written down late for an earlier week is in the totals, and in no week's count.
4. When a firm says no after a talk, change its status and keep its `held_date`. Its rows in `deals.csv` stay.

**When a firm signs up from an AI app directory:** the tracker has no word for that channel yet. Add one to its checker with a test, and to `directory` in `channels.json`.

## Assumed by Claude

- The founder updates these files, or asks Claude to, before Monday.
