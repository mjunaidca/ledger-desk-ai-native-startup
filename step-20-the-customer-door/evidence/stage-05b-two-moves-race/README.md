# Stage 5b: two moves of one entry could both win (a step 18 bug, found in step 20)

Found on 14 December 2026, about 02:00 UTC, while running the full database tests for stage 5. One run in six failed the step 18 test "two moves of one entry at the same moment". Drafted by Claude, confirmed by me.

## What was wrong

`moveProposal` in `src/dsor/records/postgres-store.ts` read the entry's state in one query and the last step number in another. Postgres (read committed) lets a move that commits between those two reads be seen by the second read but not the first. A second mover then saw the old state ("waiting for approval") and the new step number, wrote the next step, and also won. The same entry could end up, for example, both expired and rejected, each by a different person. That is a side effect that can happen twice, which fails a step outright.

## The test, made to fail every time first

A new test in `test/native/door-records.node.ts` runs 15 rounds of 12 moves at once. Before the fix it failed in all 3 runs, in round 1, with 2 winners (`red-before-move-fix.txt`). That run is also the guard broken on purpose: the old code is the broken guard.

## The fix

The state and the step count now come from one query. The next step is the one after the state the mover judged. If another mover took that step first, the database's unique (entry, step) key refuses the insert, and this mover loses.

## After

`after-fix.txt`: door-records 65 of 65, three times in a row. The full database run is 246 of 246, twice. Workers: 653 of 653.

## Not checked yet

- Other read-then-write places in the Postgres stores (the case file and our own ledger) have not been searched for the same pattern. That is in Codex's brief for the close.

## Assumed by Claude

- Fifteen rounds of twelve is enough to show the race on any machine. On his Mac it may show less often; it failed in round 1 here every time.
