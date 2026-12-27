# How long each kind of data is kept

Step 33, 23 December 2026. Written by Claude from the code; built, tested, and on staging and production since 23 December 2026. The limits marked "Claude's draft" were confirmed by the founder on 23 December 2026. What happens when a firm leaves is in `deletion.md`.

## Deleted by age, every day at 03:00 UTC

| Data | Kept | Why this long | Who set it |
| --- | --- | --- | --- |
| A code to link a WhatsApp or Telegram number (holds the number) | 1 day after it expires | It is useless once expired | Claude's draft |
| IDs of messages already handled | 30 days | So the same message arriving twice is not handled twice | Claude's draft |
| Wrong linking tries | 30 days | To slow down guessing | Claude's draft |
| One-time sign-in codes | 7 days after they expire | Useless once expired | Claude's draft |
| Sessions | 7 days after they expire, unless an AI app's connection still names them | The app would lose its connection | Claude's draft |
| Counts that limit sign-in tries | 1 day | The limits count minutes, not days | Claude's draft |
| Invitations (hold an email address) | 30 days after they expire | So an owner can still see a recent one | Claude's draft |
| AI-app access tokens; refresh tokens | 7 days; 30 days after they expire. A refresh token waits until its access tokens are gone | Useless once expired | Claude's draft |
| The activity log, and the owner's confirmations | Up to 7 years while the firm is a customer. Deleted with the approval record when it leaves (`deletion.md`) | Long enough to look back at who did what, without breaking the promise to a firm that leaves | The founder, 23 December 2026 |
| The monthly access lists | 7 years and 2 months | A list outlives its confirmation. It can be confirmed for 35 days, so its confirmation is always the first to go | As above |

## Kept while the firm is a customer, then deleted

Books, documents, conversations, case files, approvals, people and assignments: no limit by age. A file sent by WhatsApp or Telegram that nothing in the books needs goes earlier, with its conversation (`deletion.md`). So are the worker's experience and lessons (step 43): a lesson stops being used 12 months after its approval, and its row stays as the record of what the worker once suggested. They go when the firm leaves (`deletion.md`), and so do its releases of lessons and the record of what learning cost (step 44). The limits above never delete a firm's books, documents or approvals.

## Runs out by itself, at a supplier

Worker logs, finished Workflows, queue messages and conversation restore points: `deletion.md`, "What stays elsewhere".

## How it works

- `retention_run()` in `src/controls/schema.sql`, called by `src/controls/run.ts` in the 03:00 run. It runs as `retention_cleaner`, a role nobody can sign in as.
- For the messaging tables, the activity log and the access lists, the time limit is also the role's own wall in the database: even wrong code can't reach a row that has not expired.
- **For the sign-in tables, only the code holds the limit.** They have no such wall. The test with one row just inside and one just outside each limit is what guards them.
- Each run writes how many rows went from each table to `retention_runs`: counts, no content.
- If one firm's access list can't be made, the others and the clean-up still run. The clean-up itself is one transaction: if one part fails, nothing is deleted that day.

Tests: `test/controls/controls.node.ts` (limits and walls), `test/api/controls.test.ts` (the daily run).

## Assumed by Claude

- Every limit marked "Claude's draft" was Claude's proposal; the founder confirmed them all together.
- Whether a law or a professional body asks for a different time has not been checked for any country. A qualified adviser confirms it before a real firm relies on this page.
