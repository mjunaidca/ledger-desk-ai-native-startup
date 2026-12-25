# Step 44: the founder's try-out month, read from staging's records

Read by Claude on 25 December 2026, 12:33 to 12:36 UTC, from the dev database that staging uses, in read-only transactions. Nothing was changed. Everything is made up except the person: the approver is the founder's own account, whose ID is left out here. Firm `yUDD4WiHXYu0ftglFZOhWA1RvwWtirfK`, client `mock_sample_2`, month 2026-11. Staging runs commit `452fca99`.

## 1. Spending since 12:21 UTC: $0.038475 of $0.04

| What | Calls | Cost |
| --- | --- | --- |
| Preparing the month | 4 | $0.036743 |
| Learning run: propose, then judge | 2 | $0.001724 |
| Looking up lessons (embeddings) | 8 | $0.000008 |

$0.001525 is left, less than one more turn of the month's AI (the cheapest one cost $0.005056).

## 2. The approval of prop_10764

- **Who:** the case file (seq 1471, 12:32:30 UTC) says "approved", from the reviewer's link, by `<the founder>`: the founder's account, a reviewer in this firm, not a made-up person.
- **Passkey:** the records of an entry's approval do not say that a passkey was touched. The server runs an approval only after a passkey touch it has checked (`src/approval/page.ts`, lines 149 to 151), and this person has one passkey. For approving the lesson and starting the trial, the passkey's ID is in the record itself (`lesson_signoffs`).
- **Posted once:** one intent, with one outcome (COMMITTED), and one ledger entry `85f8a704-ddee-4c46-aed5-e1b6b23fb466` under the key `post:prop_10764`: 14900 by -87.50 and 62100 by 87.50. The case file has one "posted" (seq 1474).

## 3. The trial

- **In the trial:** yes. The month is tied to release 1 and trial 1 since 12:27:51 UTC (number 2218, under 5000), and no other month is.
- **Counted in the comparison:** not yet. Only a finished month counts, and this one waits for its signatures. The comparison shows 0 months on both sides. It also needs one finished month outside the trial before it can say anything.
- At 12:25:16 UTC the founder's touch for "use release 1 for every month" was recorded, but no release followed. Release 1 is still only on trial.

## Assumed by Claude

- The raw records stay out of Git, because they hold account IDs.
- "This part" is everything the firm spent from 12:21:00 UTC, the learning run included.
