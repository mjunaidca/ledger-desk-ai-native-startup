# Codex's answer (followups, the release up to step 46), 26 December 2026, unchanged except that links to this Mac's folders became plain file names

**Yes after fixes. Hold the merge.** The approval now keeps a lesson that fails its privacy check out of the embeddings model. The reviewer’s page can still show that lesson after the check finds a private detail, and the privacy texts overstate which data collection is switched off.

## Findings, worst first

1. **A privacy finding can leave the lesson, the judge’s words, and the Approve button visible. High confidence.** When today’s filter flags a name in a previously passed lesson, approval asks the filter again before saving the refusal. If the filter goes down during that second run, the old pass remains and the page can still show all three. The first finding already stopped the embeddings call. The new test has the filter return the same finding both times, so it misses this case. approve.ts:38 (`src/learning/approve.ts:38`) · page.ts:29 (`src/learning/page.ts:29`) · learning.node.ts:387 (`test/learning/learning.node.ts:387`)
2. **Ledger Desk collects feedback before a firm turns on learning. High confidence.** The draft notice puts reviewer answers in the row described as switched on firm by firm. The nightly job visits every firm and saves masked line text and reviewer decisions from eligible ended months without checking its learning settings. A firm with no settings can therefore have feedback stored in Neon. The settings control later steps, including proposing and trying lessons. privacy-notice.md:32 (`venture/docs/privacy-notice.md:32`) · nightly.ts:34 (`src/learning/nightly.ts:34`) · experience.ts:78 (`src/learning/experience.ts:78`)
3. **The privacy texts give inconsistent accounts of what goes where and when it is deleted. High confidence in the code and wording.** The data-permission request describes a live QuickBooks sign-in and posting path, while the available adapter reads exported reports. The public page says every Workers AI request goes through the Gateway, but rulebook publishing calls Workers AI directly with approved rule text. The page also says the approval record is deleted after another 30 days. The database enforces a 30-day minimum after content deletion, and the founder runs the second stage by hand. If that run is late, the record stays longer. data-permission.md:26 (`venture/docs/data-permission.md:26`) · adapters.ts:71 (`src/dsor/adapters.ts:71`) · privacy.html:33 (`web/public/privacy.html:33`) · publish-knowledge-run.ts:14 (`scripts/publish-knowledge-run.ts:14`) · deletion.md:16 (`docs/deletion.md:16`)
4. **A lesson can still be sent for embedding when a newer reviewer answer rules out approval. High confidence.** If the reviewer changes the account for that supplier after the gate passes, the lesson can still pass today’s privacy check and be sent to Cloudflare. The database checks for the newer answer afterward and refuses to save it. The existing test checks that nothing is saved and leaves the model call uncounted. approve.ts:18 (`src/learning/approve.ts:18`) · schema.sql:295 (`src/learning/schema.sql:295`) · learning.node.ts:356 (`test/learning/learning.node.ts:356`)
5. **One Step 43 guard no longer reaches the test. High confidence.** The script looks for an approval call that is absent from this revision. Its exact-text check reports the guard missed before it can change the code. break-guards-43.mjs:73 (`scripts/break-guards-43.mjs:73`)
6. **A promotion refusal can still describe the wrong trial. High confidence.** The new check handles a different release taking over. The same release can also start a second trial after its first was cancelled. If that happens between the refusal and the follow-up read, the release number matches and the response can use the new trial’s counts. The wording now correctly says “ended months.” api/lessons.ts:85 (`src/api/lessons.ts:85`) · releases.node.ts:291 (`test/learning/releases.node.ts:291`)

## The four checks

| Check | Result | What I verified |
|---|---|---|
| Error names and codes | **Held** | `errorKind` only emits fixed strings. A synthetic surname and secret were suppressed, and a known database code was preserved. |
| Extra error text reaching a person or AI app | **Held** | The new diagnostics go to operator logs or scheduled-job failures. Channel and search replies use fixed wording. The lessons page receives written refusal messages. The month check now logs the inner error kinds before the queue logs its retry. |
| A lesson reaching embeddings before the filter clears it | **Held** | The approval path checks the exact lesson before sending it. A finding or filter outage stops the send. The later database refusal in finding 4 is a separate check. |
| Privacy notice | **Broken** | Runtime calls to Claude, Whisper, and BGE-M3 use the Gateway and request payload logging and caching be disabled. The privacy filter runs separately, and typed search questions keep names. The collection, Gateway, and retention discrepancies above remain. Actual provider retention and production settings couldn’t be verified from the review copy. |

The cancelled-trial fix covers the case where the same release is tried again. The migration can still fail if old rows contain the same lesson IDs in different orders. The normal writer sorts them, so I found no ordinary path that makes those duplicates. The recorded deployment supports the store inventory, and the approved-lesson export is manual. The first-trial sentence was already in the base revision, and this diff does not establish a fix to the month-question suggestions.

## Three fixes before merge

1. **Save the first privacy finding** and clear the lesson, judge text, and button even if a later check or page reload fails. This blocks merge.
2. **Align the three privacy texts with the code** on feedback collection, model inputs, QuickBooks, and deletion timing. This blocks merge.
3. **Check known reasons to refuse approval before sending the lesson for embedding.** Keep the final database check, repair the Step 43 guard, and test that a newer contradictory answer results in zero embedding calls.

`git diff --check` passed for the reviewed source and privacy texts. I inspected the tests and guard definitions. The test suite, live services, and deployed settings were outside this read-only verification.

Files read: 108 unique, 1 referenced from memory.
