# Restore drill

A backup nobody has restored is a hope. This drill restores production's data as it was a day earlier to a **new** Neon branch and compares the two. Production is only read. Status: **the restore works: tried on 23 December 2026, six minutes after the snapshot, and everything matched. The step asks for data from yesterday, so it was repeated from the same snapshot on 25 December 2026, when the snapshot was nearly two days old, and everything matched again ([output](../../../step-35-production-ready/evidence/restore-drill/day-old-restore-2026-12-25.txt)).**

## Why a snapshot, one day ahead

The step asks for "a point in time from yesterday". `deletion.md` records production as on Neon's Free plan, which keeps [6 hours of history](https://neon.com/docs/postgres/backup-restore/history-window), so production can't be branched from yesterday. The Free plan does allow [one manual snapshot](https://neon.com/docs/guides/backup-restore). So the snapshot is taken on day 1 and restored on day 2. A paid plan reaches back 7 days instead. Both pages opened 23 December 2026.

## Day 1 (about five minutes)

1. In the Neon console, project of Ledger Desk, branch **production**: press **Connect**, choose the owner role, turn connection pooling off, and copy the connection string. Don't paste it anywhere. Then:

   ```sh
   zsh scripts/restore-drill.sh before
   ```

   It empties the clipboard, checks that this is production, counts every table, and takes a fingerprint of one month's rows.

2. Straight away, in the console: production, **Backup & Restore**, **Create snapshot**. Note the time in the snapshot's name (the page shows no ID). If the page says the limit of one snapshot is reached, stop and tell Claude: an older snapshot is never deleted just to make room.

## Day 2 (about ten minutes)

3. In the console, on that snapshot: **Restore**, then **Multi-step restore**, which makes a new branch and leaves production unchanged. Never "One-step restore", which puts the old data in production's place, and never "Migrate connections and settings". Note how long it takes, and the new branch's ID (`br-...`).
4. Copy the new branch's connection string (owner role, pooling off), then, with the time in the snapshot's name:

   ```sh
   zsh scripts/restore-drill.sh after br-... 2026-12-23T09:29:40Z
   ```

   It refuses any branch but the one you name, counts again, and lists every difference.

5. The branch holds a full copy of production. When the result is saved, the founder decides when to delete it and the snapshot. `deletion.md` promises that a firm's data is gone within 30 days, copies included, so neither may be kept longer than that.

## Result

| | |
| --- | --- |
| Picture taken, snapshot taken | 23 December 2026: the picture at 09:29:12 UTC, the snapshot at 09:29:40 UTC (`snapshot-taken.png`). Production has 67 tables and 2,474 rows |
| Restored on, and how long it took | 23 December 2026, 09:35:30 UTC, to the new branch `br-cool-hat-awvod6kg`. Neon's page said 0.66 seconds; the comparison was finished at 09:37 UTC. From a day-old snapshot: done on 25 December 2026, 08:09:46 UTC, into the new branch `br-shiny-tooth-awafuubf`; Neon said 0.76 seconds; compared at 08:15:56 UTC, 67 tables and 2,474 rows, every count matching ([output](../../../step-35-production-ready/evidence/restore-drill/day-old-restore-2026-12-25.txt)) |
| Tables and rows, before and restored | 67 tables and 2,474 rows, both |
| The month compared | A made-up client's November 2026: its rows in nine tables have the same fingerprints |
| Differences, each explained | None |
| Run by | Day 1: Claude, at the founder's request. The founder copied the connection string and allowed the use of their browser. The first restore: the same |

Saved by the script: `step-35-production-ready/evidence/restore-drill/before.json` and one `after-<time>.json` for each restore (names, counts and fingerprints only).

## The day-old restore: ready to run (written 25 December 2026; done later that day)

*Done on 25 December 2026, after this section was written: see the status line at the top and [the output](../../../step-35-production-ready/evidence/restore-drill/day-old-restore-2026-12-25.txt). The steps below are kept as they were written.*

Nothing in Neon was read or changed to write this section. Claude's Neon access on 25 December 2026 (07:47 UTC) listed one organization and 26 projects, and Ledger Desk's project was not among them, so **whether the snapshot of 23 December still exists is not checked**. Step 1 below checks it, and only reads.

**What can be restored, by Neon's own pages (both opened 25 December 2026):**

| Question | Answer | Source |
| --- | --- | --- |
| Is there a day-old restore point for production? | Yes if the manual snapshot named for 09:29:40 UTC on 23 December is still there. A manual snapshot never expires unless it was given an end date | [Backup & restore, "Snapshot retention"](https://neon.com/docs/guides/backup-restore#snapshot-retention) |
| Is there one for staging's database (branch dev, `br-steep-glitter-aw94ew1n`)? | Almost certainly not. The Free plan allows one manual snapshot and production's uses it, and history reaches back 6 hours. Not checked in the console | [Plans, "Snapshots" and "History window"](https://neon.com/docs/introduction/plans#snapshots) |
| Can it go to a new, separate branch? | Yes: "Multi-step restore" makes a new branch and leaves the current one unchanged | [Backup & restore, "Multi-step restore"](https://neon.com/docs/guides/backup-restore#multi-step-restore) |
| What can stop it? | The new branch is a root branch, and the Free plan allows 3 for each project. Production is one, and the branch of 23 December (`br-cool-hat-awvod6kg`) is a second if it was kept. A third fits; a fourth does not | [Plans, "Branches"](https://neon.com/docs/introduction/plans#branches) |

**The price:** $0.00 on the Free plan, which `deletion.md` records for production. The comparison wakes the new branch's compute for about two minutes, taken from the project's 100 free compute hours a month. If the organization has moved to a paid plan, the snapshot costs $0.09 and the new branch $0.35 for each GB a month ([Plans](https://neon.com/docs/introduction/plans#storage)); the database's size in GB is not known here, so no total is given. Look at **Billing** before step 2 if the plan may have changed.

**The steps (about ten minutes, the founder at the console):**

1. Only look. Neon console, Ledger Desk's project, **Backup & Restore**: is the snapshot with 09:29:40 in its name listed? **Branches**: how many branches have no parent? If the snapshot is gone, or there are already three such branches, stop and tell Claude. Nothing is deleted to make room.
2. On that snapshot: **Restore**, then **Multi-step restore**. Never "One-step restore", never "Migrate connections and settings", never "Finalize". Write down the time and the new branch's ID (`br-...`).
3. On the new branch: **Connect**, owner role, pooling off, copy the connection string. Paste it nowhere. Then, with the new branch's ID in place of `br-...`:

   ```sh
   zsh scripts/restore-drill.sh after br-... 2026-12-23T09:29:40Z
   ```

4. Read what it prints, and tell Claude the branch ID and the time. Claude fills the Result table and the notes from the saved file.

**The comparison that proves the data matches.** The script refuses production, the dev branch and any branch but the one named. It counts the rows of every table in the restored branch and takes the fingerprints of the made-up client's November 2026 in nine tables, and compares both with `before.json`, the picture taken from production 28 seconds before the snapshot. A match is: 67 tables, 2,474 rows, the same nine fingerprints, and an empty list of differences. Anything else is listed table by table and explained in the Result table, never hidden. It is compared with that picture and not with production today, because production has changed since.

**Afterwards.** The new branch and the snapshot are full copies of production. `deletion.md` promises 30 days, so both, and the branch of 23 December, are gone by 22 January 2027 at the latest. The founder decides when; a deleted snapshot can't be brought back.

## What this does not cover

- Files in R2, conversations and firms' coordinator objects in Cloudflare are not in Neon and are not restored by this.
- Moving production to a restored branch (new addresses for Hyperdrive) is not practised here.

## Assumed by Claude

- The picture is taken about a minute before the snapshot. A row written in that minute shows as a difference, and its own time explains it; the drill is not run while a month is being closed.
- The month compared is the newest finished one, or the newest if none is finished. With no real firm yet it belongs to a made-up one.
- Row counts for every table and fingerprints for one month are enough to call the copy good; not every row of every table is compared.
- 25 December 2026: production is still on the Free plan, as `deletion.md` records, and the snapshot of 23 December was given no end date. Neither could be looked at.
- The branch of 23 December was kept and has no parent, so it counts as a root branch. Neon's page says a restored branch is one; the console was not opened.
- 22 January 2027 is 30 days after the snapshot was taken.
