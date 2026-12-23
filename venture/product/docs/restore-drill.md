# Restore drill

A backup nobody has restored is a hope. This drill restores production's data as it was a day earlier to a **new** Neon branch and compares the two. Production is only read. Status: **the restore works: tried on 23 December 2026, six minutes after the snapshot, and everything matched. The step asks for data from yesterday, so it is repeated from the same snapshot on 24 December: not done yet.**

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
| Restored on, and how long it took | 23 December 2026, 09:35:30 UTC, to the new branch `br-cool-hat-awvod6kg`. Neon's page said 0.66 seconds; the comparison was finished at 09:37 UTC. From a day-old snapshot: not done yet |
| Tables and rows, before and restored | 67 tables and 2,474 rows, both |
| The month compared | A made-up client's November 2026: its rows in nine tables have the same fingerprints |
| Differences, each explained | None |
| Run by | Day 1: Claude, at the founder's request. The founder copied the connection string and allowed the use of their browser. The first restore: the same |

Saved by the script: `step-35-production-ready/evidence/restore-drill/before.json` and one `after-<time>.json` for each restore (names, counts and fingerprints only).

## What this does not cover

- Files in R2, conversations and firms' coordinator objects in Cloudflare are not in Neon and are not restored by this.
- Moving production to a restored branch (new addresses for Hyperdrive) is not practised here.

## Assumed by Claude

- The picture is taken about a minute before the snapshot. A row written in that minute shows as a difference, and its own time explains it; the drill is not run while a month is being closed.
- The month compared is the newest finished one, or the newest if none is finished. With no real firm yet it belongs to a made-up one.
- Row counts for every table and fingerprints for one month are enough to call the copy good; not every row of every table is compared.
