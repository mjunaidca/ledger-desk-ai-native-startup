<!-- Third and last independent review by Codex (the other company's tool), 13 December 2026, read-only, on the staged version after Stage 16 and before Stage 17. Its words are unchanged; its scores are removed and local folder paths are shortened. -->

## 1. Submission checklist

**Independent grade: [score removed]. The staged work is below the 7-point pass mark.** The saved evidence shows a complete 15-step local Workflow using Neon dev records, synthetic books and recorded model answers. The staged code fixes the adapter-switch approval and failed-post replay cases. Duplicate posting under separate keys, webhook recovery and signature timeout handling still have gaps.

I reviewed the staged code, tests and saved evidence. I ran no tests and opened no network connection. The first Git invocation attempted to create an Xcode lookup cache and the sandbox denied it. Subsequent Git commands used the Git binary directly. No files changed. Commit, tag and push carry no deduction.

Paths beginning with `src/` or `test/` are relative to `venture/product/`. The line numbers in the first column refer to the [Step 19 checklist](step-19-workers-delegate-workflows-execute/README.md:251).

| README line | Status | What shows it |
|---|---|---|
| 255 · Fork synced | Not met locally | The local `upstream/main` has two commits absent from `HEAD`. The remote state was outside this review. |
| 256 · Work and notes committed | Not met, pending | The Git index contains the work and `NOTES.md`. The founder owns the commit. `venture/product/AGENTS.md:29`. |
| 257 · No secrets, real personal details or customer data committed | Partly verified | The reviewed demo uses synthetic data and generates secrets at setup. This scoped review cannot establish the contents of the entire eventual commit. `test/live/month-run/worker.ts:24–33`, `evidence/month-on-neon-dev.txt:1–3`. |
| 258 · Workflow with a stable company-period ID | Met | The ID identifies the firm, client and month. The Workflow checks it on entry. `src/month/ids.ts:24`, `src/month/monthly-close.ts:28–37`, `workflow.png`. |
| 259 · Append-only case file, server-assigned origin, two times, superseding corrections and decision before action | Partly | SQL protects existing records and timestamps recording separately. The posting decision precedes execution. The append caller can still choose the source that determines origin. `src/ssor/schema.sql:55–84,155–183`, `src/month/work.ts:278–281`, `src/ssor/case-file.ts:24–35`. |
| 260 · Fresh worker resumes and treats email text as reported data | Met for the recorded scenario | A fresh worker reads the case file, drafts the next entry and leaves it pending. The email test checks the reported label and the instruction to treat the text as data. `test/month/resume.test.ts:49–69`. |
| 261 · Restart between creation and confirmation starts one Workflow | Met | Tests cover both sides of the creation call, a confirmed month the engine has forgotten, and six concurrent starts. `test/month/start.test.ts:68,92,117,270`. |
| 262 · Signed web events accepted once, with tests | Partly | Signature and duplicate-delivery checks are covered. A queue failure can still strand an accepted event before it reaches the case file. `test/month/web-event.test.ts:36–109`, `src/month/events.ts:101–128`, `src/month/schedule.ts:78–83`. |
| 263 · Coordinator budget, locks and tested stop switch | Met | The founder chose one coordinator per firm. It stores the controls and the stop test covers posting. The demonstrated monthly run uses recorded model answers and does not exercise a live spend cap. `src/month/coordinator.ts:56–65,112–176`, `test/month/workflow.test.ts:177–193`, `venture/docs/decision-log.md:255`. |
| 264 · Tenant-scoped ID, lock and events, with a cross-company test | Met on the tested paths | The locks are scoped by coordinator identity. Tests reject a cross-firm signature and check that a webhook cannot change a second client’s case file. `src/month/ids.ts:24`, `src/month/coordinator.ts:73–79,112–119`, `test/month/web-event.test.ts:142–177`. |
| 265 · Done when, work, grades with evidence and what the founder would change | Met | The notes contain all four, identify who graded the work and preserve the earlier review trail. `NOTES.md:3–9,525–543,557`. |
| 266 · Independent practice score and missed domains | Met as recorded | The founder reports answering independently and records 9/12 with the missed objectives. The practice section supplies twelve questions while the checklist says ten. `NOTES.md:515–523`, `README.md:125,266`. |
| 267 · Founder chose and logged the main decision before the AI challenge | Met | The placement decision, options, authorship and response to the challenge are recorded. `venture/docs/decision-log.md:253–255`, `start-review.md:65–91`. |
| 268 · Three reflection lines in the founder’s own words | Partly | All three lines are present. The notes say the wording was worked out together. `NOTES.md:536,558–560`. |
| 269 · Tagged and pushed | Not met, pending | The founder will create `step-19-done` and push after review. `README.md:269`, `venture/product/AGENTS.md:29`. |

## 2. Findings, most serious first

1. **The same cost can still post twice under two keys. High confidence, conditional on a concurrent writer.** Ledger Desk checks the books and finds no match. A bookkeeper enters the same cost before the approved Ledger Desk entry is written. Both entries can land because the native ledger lock is keyed to each posting request. The restart tests protect the same proposal ID. The window between reading for duplicates and writing remains. `src/dsor/door.ts:561–589`, `src/dsor/adapters/native-postgres.ts:56,112–139`.

2. **A signature can still be reported as expired before its deadline. High confidence in the branch, conditional on repeated early wakeups or wait errors.** If twenty waits end early and the reviewer has yet to sign, `decided()` returns an empty result. The signature branch treats that result as expiry, records the final state and closes the still-valid link. The approval branch handles the same exhaustion as a stop for a person. `src/month/monthly-close.ts:99–107,138–145,159–176`, `src/month/work.ts:246–258,415–422`.

3. **A stop can bypass reconciliation after an interrupted post. High confidence in the control flow, conditional on interruption and replay.** A post reaches the adapter, the posting call is interrupted before the result is saved, and the firm switches off new work before the step replays. The replay returns `stopped` before it reads the proposal state. The Workflow exits the posting loop before calling settlement. The case can end as stopped while the entry still has an unresolved outcome. `src/dsor/door.ts:582–607`, `src/month/work.ts:68–82,271–275`, `src/month/monthly-close.ts:114–129`.

4. **A 202 webhook can exhaust retries before the scheduler can recover it. High confidence.** The route accepts a signed event once it is queued. If every consumer attempt fails before opening the matter, the dead-letter queue receives the message. The scheduler recovers existing `starting` matters, so that path has nothing to recover for an older month. The daily check can record a mismatch and a repeat delivery can requeue the event. Neither happens automatically from the saved receipt alone. A scheduled month with no matter can also fall outside the previous-month check after the calendar moves on. `src/month/events.ts:82–94,109–128`, `cloudflare.config.ts:29–34`, `src/month/schedule.ts:78–83`, `src/month/coordinator.ts:304–313`, `src/month/check.ts:94–95`.

5. **An internal caller can choose the effective origin of a case record. High confidence.** An append caller can supply `source: "reviewer_link"` and get `confirmed` without showing a verified reviewer decision. SQL checks that the two labels agree and allows the app to insert both. Existing rows are protected from edits and deletion. The database wall is firm-scoped, so reads within a firm depend on application checks. I found no public route to the generic writer or direct cross-firm read in the reviewed webhook path. `src/ssor/case-file.ts:9–35`, `src/ssor/postgres-case-file.ts:90–105`, `src/ssor/schema.sql:79–83,155–183`.

6. **The normal product path cannot complete the demonstrated close or notify a person. High confidence.** The checked-in schedule returns without `RECORDS_DB`. With a binding, the coordinator still expects fixture setup. The demo supplies that setup and a local review page. The Workflow has approval and signature waits, but no separate owner-answer wait. Hand-over writes a case record, and notices stop at the coordinator’s internal list. A timeout can therefore be recorded and marked sent without a person hearing about it. `cloudflare.config.ts:39`, `src/month/schedule.ts:64–69`, `src/month/coordinator.ts:257–263,335–338`, `test/live/month-run/worker.ts:26–34,65–80`, `src/month/monthly-close.ts:92–153`, `src/month/work.ts:394–412`, `src/month/outbox.ts:10–11,41–51`.

### Second-review findings checked against Stage 16

| Earlier finding | Status | Current evidence |
|---|---|---|
| 1 · Export approval carries over to a writable ledger | **Fixed** | The proposal keeps its adapter. Execution compares it to the current setting and uses the adapter it just checked. A mismatch invalidates the proposal and the Workflow requests a new approval. `src/dsor/door.ts:365–377,553–561`, `src/month/work.ts:289–304`, `test/native/second-review.node.ts:23–50`. |
| 2 · Retry hides a failed post | **Fixed** | Posting and settlement reread durable `FAILED` proposals until a stop record names them. Hand-over includes `notPosted`. `src/month/work.ts:271–277,312–350,394–409`, `test/month/second-review.test.ts:60–115`. |
| 3 · A different posting key can duplicate a cost | **Not fixed** | The final check and the write are still separate. `src/dsor/door.ts:561–589`. |
| 4 · Accepted webhook loses the requested start | **Partly fixed** | The exact older-month case from the previous review is fixed once the consumer creates a `starting` matter. The pre-matter queue failure and scheduled calendar gap remain. `src/month/schedule.ts:51–53,78–83`, `test/native/second-review.node.ts:55–76`, `src/month/events.ts:109–128`. |
| 5 · Engine timeout causes premature expiry | **Partly fixed** | An individual early timeout now respects the link deadline. Signature wake exhaustion still produces expiry before that deadline, and delivery still ends internally. `src/month/work.ts:246–258`, `src/month/monthly-close.ts:138–145,159–176`, `src/month/outbox.ts:10–11`. |
| 6 · Case-file writer chooses the effective origin | **Not fixed** | The caller still supplies `source`, which determines `origin`. `src/ssor/case-file.ts:24–35`, `src/ssor/schema.sql:79–81,183`. |
| 7 · Normal product settings cannot run a full close | **Not fixed** | The missing database binding, fixture requirement, owner-answer wait and person-facing delivery remain. `cloudflare.config.ts:39`, `src/month/coordinator.ts:335–338`, `src/month/monthly-close.ts:92–153`, `src/month/outbox.ts:10–11`. |

## 3. Claims in `NOTES.md` that exceed the evidence

| Claim | What the files support |
|---|---|
| Lines 339 and 532 · The origin requirement and every product checklist item are met. | Append-only storage, the two timestamps, superseding corrections and the normal posting decision are supported. The writer controls the effective origin, and the full close depends on fixture setup. |
| Lines 347 and 535 · Both customer-loss risks were fixed and the same post cannot count twice. | Reviewer sampling and duplicate checks are implemented. The same-proposal replay guard holds in the reviewed tests. The separate-key race remains, as the notes themselves acknowledge at line 549. |
| Lines 502 and 550 · The older-month event finding is fixed. | Recovery is shown for a matter already recorded as `starting`. An accepted event that never reaches that state still needs sender redelivery or manual recovery. |
| Lines 503 and 551 · Only the link deadline can expire the wait, and twenty wakes stop it for a person. | That describes the deadline check and the approval loop. The signature loop can still close a valid link as expired after twenty wakes. |
| Lines 359 and 388 · Every end is announced. | The state change queues a durable internal notice. The notes correctly identify the internal destination at line 246. The step provides no person-facing delivery. |
| Lines 33 and 536 · The reflection is complete for the rubric. | The three lines exist. Line 536 also says the wording was worked out together, so the founder-authorship requirement remains incomplete. |

The Stage 16 transcript supports **589 Workers tests and 206 Postgres tests passing**. The earlier screenshots and transcript support a **43m 14s local Workflow with 15 completed steps**, backed by Neon dev records and synthetic books. The notes correctly say Stage 16 was tested locally without repeating the Neon or Cloudflare run. `evidence/stage-16-second-review/npm-test.txt:289–295`, `evidence/month-on-neon-dev.txt:1–23`, `workflow.png`, `NOTES.md:507–513`.

## 4. Grade against `SUBMITTING.md` section 9

| Rubric row | Score | Reason |
|---|---:|---|
| Real evidence | **[score removed]** | Traceable local Workflow run with Neon dev records, reviewer actions and saved step history. |
| Builds what the step asks | **[score removed]** | The core close, outbox and review are demonstrated. Normal setup, a distinct owner-answer wait and delivery to a person are incomplete. |
| Tested and measured | **[score removed]** | Saved test passes, failure-first evidence and measured history. The current staged fixes lack a repeat dev run, and the remaining failure paths are uncovered. |
| Honest reasoning | **[score removed]** | The main decision, alternatives, challenge and decision-maker are recorded. The founder’s own reasoning is thin for several placement choices. |
| Safety, isolation, privacy and spend | **[score removed]** | Firm routing, exact-payload approval, adapter binding and same-proposal replay guards are evident. Separate-key duplicate posting and unresolved posting after a stop remain. |
| `NOTES.md` | **[score removed]** | Detailed and traceable. The reflection still needs the founder’s own wording. |
| **Total** | **[score removed]** | **Below the pass mark.** The duplicate-cost race also triggers section 9’s side-effect rule where concurrent writers are allowed. |

[Grading rubric](SUBMITTING.md:119)

**The founder’s alone to finish.** Decide how the books should handle concurrent entries for the same cost, who receives expiry and unresolved-post notices, and how the owner’s answer fits into the close. Write the reflection and what you would change in your own words. Personally approve any repeat dev run, sync the fork, review the final diff, commit, tag `step-19-done` and push.

Files read: 132 unique, 0 referenced from prior-session memory.