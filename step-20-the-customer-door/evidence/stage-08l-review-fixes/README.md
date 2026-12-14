# Stage 8l: fixes from the independent review (14 December 2026)

An independent review, run as a fresh Claude agent at about 11:00 UTC, scored step 20 at **7 out of 10**: a pass, with no automatic fail. It was not Codex, because Codex is not installed in the cloud shell and Claude Code is not signed in there. Its findings and what was done about each:

| # | Finding | Fix | Test that fails when the fix is broken |
|---|---|---|---|
| 1 | `record_expense` trusted a file fingerprint (sha256) passed by the model. A made-up fingerprint became "evidence". | An expense now needs a document we received for that firm and client (`store.receivedDocument`). WhatsApp and Telegram add each kept file through the door, as the member, before the worker hears about it. Recording an expense no longer makes a second document row. | failure-cases "a fingerprint no received document has is refused"; "a document received for another client…"; native door-records "found only by its own firm and its own client" |
| 3 | `sign_workpaper` in a chat made its link out to the AI, so the page refused it. | The link goes to the signed-in person who is speaking. | tools "in a chat, sign_workpaper's link is made out to the signed-in reviewer speaking" |
| 4 | A message that failed after it was claimed was lost without a word to the sender. | The sender is told: "Something went wrong and your message was not recorded. Please send it again." A redelivery of the same message is still handled once. | channels "a message that fails after it was claimed is not lost in silence" |
| 5 | The page said "Your signature was taken" even when another reviewer had signed. | It now says "This month is already signed. Nothing more is needed here." | page "already_signed is told in plain words" |
| 6 | A linked viewer could make us keep files. | A photo, PDF or voice note from a role that may not send documents is refused before anything is fetched. | channels "a viewer's photo is refused before anything is fetched or kept" |
| 6 | Files were kept under `evidence/<firm>/<channel>/` with no client in the path. | They are now kept under `evidence/<firm>/<client>/<sha256>`. | channels and end-to-end key checks |

Finding 2 (missing NOTES items) is the founder's own work and is not part of this stage.

Every fix was broken on purpose, one at a time: 7 of 7 breaks were caught (`broken-on-purpose.txt`). Results after the fixes (`after.txt`): 793 Workers tests and 282 database tests pass, tsc is clean and the architecture check passes.

Not fixed:
- An unlinked number can trigger any number of invitation replies; there is no limit per number.
- Two copies of the same receipt under different message IDs become two proposals. The second is flagged as a possible duplicate, and both still need approval.
- No live channel exists on staging yet (no Telegram bot).

## Assumed by Claude
- The tests were written after the fixes. Breaking each fix is what showed them failing.
- A chat in the web app can no longer record an expense from a receipt, because no web upload exists yet. That is safer than trusting the model's fingerprint.
