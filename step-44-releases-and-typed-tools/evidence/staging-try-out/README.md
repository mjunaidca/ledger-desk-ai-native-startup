# Step 44 after Codex's reviews, on staging: the release and the founder's firm

25 December 2026, 11:52 to 12:12 UTC. Written by Claude. Commit `452fca99dc61c120dd3d68bcf9b04d8eb2954828`. Everything is made up. Production was not touched.

- **Before it:** 2,062 and 1,052 tests passed, 1 skipped (`npm-test.txt`); type check and architecture check passed. The first backup stopped on a lost connection (`backup-first-try-connection-timed-out.txt`). The same command, run once more, was proven: 109 of 109 tables. The rehearsal found one new part, `release-fixes.sql`.
- **Release:** version `6ef13079-6b87-43d1-b2bd-20110d3e2761`, stamp `b2943f4fd38a20975d74a1f0506262fa`. The part went in just before the code. The version before is `c3efee1f-4b59-4d21-a874-170149429c7e`. Billing is off.
- **Usual checks** on Made-up Test Firm 47: the whole month passed, $0.028758; other clients, 44 of 44; the log has 386 events, no exception, warning or error.
- **The founder's firm:** Made-up Try-out Firm 102952, number 2218. The founder is confirmed as reviewer by the made-up owner, the three made-up months are in, 2026-11 WILL be in the trial, and the test numbers are set.

- **The one learning run** (12:21 UTC): one lesson passed the check (`learning-run.txt`, `learning-records.txt`), one other proposal was refused; $0.001724 of the $0.20 limit.

## The founder's own clicks

The founder pressed every button, with their own account and passkey, between 12:15 and 12:32 UTC. The pictures are theirs.

| Picture | What it shows |
| --- | --- |
| `1-test-case.png` | Their test case is kept |
| `2-waiting-for-me.png` | The lesson passed its test and waits for them |
| `3-approved.png` | They approved it |
| `4-release-checked.png` | Release 1 passed its check |
| `5-being-tried.png` | The trial runs, with no finished month yet |
| `6-refused-too-early.png` | They pressed "Use release 1 for every month". It was refused, and nothing changed |
| `7-connector.png` | They connect Claude to the try-out firm |
| `8-suggestion-came-back.png` | November's line for 41.30, with the suggestion on the month screen |
| `9-entry-drafted.png` | They started November and answered line L4. Ledger Desk drafted entry `prop_10764`, and nothing was posted |
| `10-entry-approved.png` | They approved it on our own page with their passkey: 87.50 from 14900 to 62100 |
| `11-no-entry-waits.png` | At 12:32 UTC no entry waits any more |

The three marks:

1. **Passed.** The founder's own approval put the lesson in the release.
2. **Passed.** The line for 41.30 shows "Suggested: the reviewer filed lines like this to 62100 in 2026-08, 2026-09, 2026-10. It is only a suggestion, and nothing is filed until a reviewer approves it."
3. **Passed.** November had not started, and 0 entries waited.

What it also showed:

- The lessons page doesn't name the firm it is about, so the founder couldn't do the first check they were asked to do.
- The refusal gives three possible reasons. Only one held: no month of the trial had finished.
- Claude asked the production connector first. It refused, because this client isn't assigned there. The wall held, but a person with both connectors sees "Failed" first.
- The month screen shows the questions of a month that hasn't started, and doesn't say that it hasn't. Only the chat says it.

- The approval page says "Held back because: rule_not_batchable", which are our code's words. The new design, not merged yet, says "its rule always needs its own approval".

The first two are fixed in the separate change that follows this step, and the last one in the new design. The other two are open.

Staging's own records were read afterwards (`approval-records.md`). The entry was approved by the founder's account and posted once. The month is in the trial but isn't counted yet, because it isn't finished, so the trial compares 0 months with 0. The record of an entry's approval doesn't name the passkey. That it was touched rests on the code, which runs an approval only after a checked touch, and on the founder's account of it. The lesson's approval does name it.

## Assumed by Claude

- The founder's ID in the records is replaced by `<the founder>`. Pictures 8, 9 and 11 are cropped, to leave out the names of their computer and apps and the signed links. In picture 10 the founder's name is covered. Three more pictures (the question before the month started, the entry waiting, and the approval page before the press) are not here, because they add nothing.
- The times of the clicks come from the records and the messages that carried the pictures.
- `npm ci` was not run: the lock files are the same as in the release before, so its installed packages were copied.
- The dry run was made before the database part and not after it, to keep the time between the part and the code short.
