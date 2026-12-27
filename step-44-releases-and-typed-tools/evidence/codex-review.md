# The second AI review of step 44 (Codex)

*Codex's report is unchanged down to the line, except that its scores are removed. What Claude checked and did comes after it.*

**Stop the merge. Step 44 scores [score removed] now and [score removed] if the founder fills only the blanks.** A release can keep an old privacy pass after a fresh failure, the records login can influence an automatic rollback, and a rejected lesson’s text can still reach the reviewer’s screen.

## Findings, worst first

1. **High · High confidence. The records login can cross the learning data boundaries and cause a rollback without a reviewer.** The database trusts firm and client settings that the records login can choose. A signed-in reviewer’s API request is scoped to their firm and assigned clients, but the raw login can read lessons, trials and budgets in another scope. It can also assume the gate role, which reads held-out cases and writes release checks. The records role can write the experience that the rollback rule treats as reviewer evidence, then invoke automatic settlement. A live canary can therefore be taken back on fabricated results. The direct functions for approval, start, promotion and manual rollback still require a matching sign-off. [records-connection.ts](venture/product/src/db/records-connection.ts:45) · [dev-setup.ts](venture/product/src/db/dev-setup.ts:77) · [schema.sql](venture/product/src/learning/schema.sql:212) · [releases.sql](venture/product/src/learning/releases.sql:593)

2. **High · High confidence. A fresh privacy failure can leave a release eligible for promotion.** A release passes with one filter version. Later the filter misses a planted detail or flags a lesson, while the held-out case set stays the same. The new result hits `ON CONFLICT DO NOTHING`, and `checkRelease` returns the old `passed` row. Promotion accepts that row. The runtime check also puts the planted values through one cleaner call. Step 31’s suite checks where those values actually go, including model requests, logs and stored data. The release gate has no result from that suite. [releases.ts](venture/product/src/learning/releases.ts:65) · [releases.ts](venture/product/src/learning/releases.ts:98) · [releases.sql](venture/product/src/learning/releases.sql:440) · [planted.test.ts](venture/product/test/privacy/planted.test.ts:1)

3. **High · High confidence. The privacy refusal leaves the original lesson visible.** If read-back detects a person’s name, the gate rejects the lesson and stores a label. The page still sends and renders `k.lesson` for that rejected candidate. The account exception also ignores every kind of mark on a four- or five-digit account field. A `SECRET` mark there is waived just like an `ACCOUNT_NUMBER` mark. The database allowlist for `hidden_why` itself holds. It accepts fixed place-and-kind labels only. [read-back.ts](venture/product/src/learning/read-back.ts:21) · [page.ts](venture/product/src/learning/page.ts:20) · [lessons.tsx](venture/product/web/src/pages/lessons.tsx:78) · [release-why.sql](venture/product/src/learning/release-why.sql:7)

4. **High · High confidence. Rolling back the active release can leave jobs on a cancelled canary.** With release 2 active and release 3 on trial, rolling back 2 clears the canary pointer but records a rollback only for 2. A job already assigned to 3 still receives 3 on its next lookup. If 3 is tried again, the comparison can also count jobs from its first trial against the old baseline, because the comparison keys on the release number alone. The shared lock does serialize promotion and rollback events. This fault is in the state those events leave behind. [releases.sql](venture/product/src/learning/releases.sql:356) · [releases.sql](venture/product/src/learning/releases.sql:375) · [releases.sql](venture/product/src/learning/releases.sql:455)

5. **High · High confidence. Concurrent reservations serialize, but the dollar cap can still be exceeded.** The reservation estimates input tokens at one per two characters. If provider usage comes back higher than the estimate, settlement accepts the larger charge after the call has already been made. A lost response or failed settlement leaves the full reservation charged to that month, with no reconciliation path. It stops affecting the available balance at the UTC month boundary. A paid dream whose answer never gets saved also leaves no `dreams` row, so it does not count toward the stop rule for repeated failed dreams. [model.ts](venture/product/src/learning/model.ts:43) · [releases.sql](venture/product/src/learning/releases.sql:534) · [dream.ts](venture/product/src/learning/dream.ts:111)

6. **Medium · High confidence. The longer name can match a new line.** Three lines saying `Lumber Supply` can expand `lumber` to `lumber supply`. The single word does not match `Lumb Supply`, because `lumber` is absent in full. The expanded name does match it, because `supply` is exact and `lumb` is accepted as a shortening. Reweighing the known history can catch a contradiction already on file. It cannot prove that a future line with the same shortened words belongs to the same supplier. [whole-name.ts](venture/product/src/learning/whole-name.ts:14) · [cut-short.ts](venture/product/src/typed-tools/cut-short.ts:5) · [dream.ts](venture/product/src/learning/dream.ts:74)

7. **Medium · High confidence. The canary can declare success with incomplete measurements.** If review minutes are missing for one side, the SQL comparison with `NULL` falls through and the verdict can be `ok`. The reported cost also misses suggestion embeddings. They are logged under a separate `lessons-*` correlation ID, while the comparison uses the month’s recorded cost. A release can therefore look no more expensive even when it adds paid lookups. [releases.sql](venture/product/src/learning/releases.sql:388) · [in-worker.ts](venture/product/src/learning/in-worker.ts:23) · [experience.ts](venture/product/src/learning/experience.ts:85)

## The seven checks

| Area | Verdict |
| --- | --- |
| Firm and client isolation | **Broken at the records-login boundary.** In the signed-in paths I traced, the firm came from the session and client detail was scoped to assigned clients. The release comparison is deliberately firm-wide. [lessons.ts](venture/product/src/api/lessons.ts:90) |
| A yes nobody gave | **Broken for automatic rollback.** The direct actions require a one-use sign-off bound to the firm, act and subject. Rollback also has a machine path that trusts evidence writable by the records login. [releases.sql](venture/product/src/learning/releases.sql:288) · [releases.sql](venture/product/src/learning/releases.sql:482) |
| Promotions, rollback and paid retries | **Broken overall.** Two promotions and automatic settlement share a firm lock. The cancelled-canary case above still fails. For the same dream or judge key, the durable claim prevents a second paid request after a lost answer. A later week has a new key. [releases.sql](venture/product/src/learning/releases.sql:440) · [ask-once.ts](venture/product/src/learning/ask-once.ts:7) |
| Learning budget | **Broken.** The lock prevents two simultaneous reservations from taking the same balance. The estimate and lost-call handling leave the gaps above. |
| One-word rule | **Broken.** `Lumb Supply` is the counterexample. |
| Privacy and `hidden_why` | **Broken for lesson text. Held for `hidden_why`.** |
| Tests that pass for the wrong reason | **Broken.** Three guard results overstate what was proved. |

- **“Changes of one firm’s releases take turns.”** The saved mutation run caught this in the **budget** test. The simultaneous-canary test never registers a sign-in helper for its second connection. That call rejects before it reaches the canary function, and the assertion accepts any rejection. [guards-broken-fifth-run.txt](step-44-releases-and-typed-tools/evidence/guards-broken-fifth-run.txt:6) · [releases.node.ts](venture/product/test/learning/releases.node.ts:193) · [as-person.ts](venture/product/test/learning/as-person.ts:14)
- **“Sign-off: that act only.”** The mutation removes both the act and subject checks. The named test first supplies a wrong subject, so that assertion can fail while the act check still works. [break-guards-44.mjs](venture/product/scripts/break-guards-44.mjs:94) · [releases.node.ts](venture/product/test/learning/releases.node.ts:593)
- **“The keeper stays in one firm.”** The mutation changes the row policies and removes an explicit firm filter in the comparison query. The cross-firm comparison can fail from the query change together with the weakened policy. The result cannot establish which wall the test independently protects. [break-guards-44.mjs](venture/product/scripts/break-guards-44.mjs:76) · [releases.node.ts](venture/product/test/learning/releases.node.ts:459)

## Grade

| Section 9 criterion | Points | Reason |
| --- | ---: | --- |
| Evidence | [score removed] | Two traceable staging attempts reached different gates. Neither showed an approved lesson working on a later month. The report has zero measured real assignments in all three columns. [Staging run 1](step-44-releases-and-typed-tools/evidence/staging/README.md:11) · [Staging run 2](step-44-releases-and-typed-tools/evidence/staging-second/README.md:7) · [Learning report](venture/product/docs/learning-report.md:5) |
| Builds what is asked | [score removed] | The lesson manifests, routing, rollback command and model-free counting function exist. The worker’s tool list is empty, the shared layer is recorded but cannot be canaried or rolled back per job, and the before/after report is incomplete. [contract.ts](venture/product/src/typed-tools/contract.ts:29) · [releases.ts](venture/product/src/learning/releases.ts:162) |
| Tested and measured | [score removed] | The code and saved results cover core paths and the standalone tool. The guard gaps, missing before/after measurements and absence of a successful staging run limit the credit. The evidence also says the initial database tests were written after the rules. [Evidence index](step-44-releases-and-typed-tools/evidence/README.md:37) |
| Honest reasoning | [score removed] | The log names the founder’s choice, alternatives and who decided. It records the later decision to leave the tool off and why. [Decision log](venture/docs/decision-log.md:967) · [Decision log](venture/docs/decision-log.md:984) |
| Safety and isolation | [score removed] | The records-role, stale-check, privacy and spending gaps are material. |
| Founder’s notes | [score removed] | “What I would do differently” and all three reflection entries are blank. The account of the work is largely labelled as Claude’s writing. [NOTES.md](step-44-releases-and-typed-tools/NOTES.md:24) · [NOTES.md](step-44-releases-and-typed-tools/NOTES.md:138) |

Filling only the blanks earns **[score removed]** for notes. The rest of the account would still need the founder’s own words for full credit. Both scores are below the 7/10 pass mark. Section 9 also treats cross-company data access as an automatic fail. [SUBMITTING.md](SUBMITTING.md:121)

## Three fixes before merge

1. **Enforce the database trust boundaries.** Bind access to a verified firm and client, and make gate results and rollback evidence come from roles the records login cannot assume or impersonate.
2. **Make release checks current and rollback complete.** Bind the privacy suite result to the deployed version, manifest and current case set. Withhold rejected lesson text, end cancelled trials for already-assigned jobs, and test promotion against concurrent rollback and case changes.
3. **Make the spend cap and canary numbers dependable.** Reserve a defensible upper bound, reconcile uncertain calls from provider evidence, and include suggestion costs and review coverage in the comparison. Fix the guard tests so each fails for the rule it claims to check.

This was a static review of the pinned change and saved evidence. I ran no test suite or mutation runner, changed no files and contacted no outside service. My initial read of the notes included excluded text. The findings and grade use the allowed evidence cited above.

Files read: 84 unique, 12 referenced from memory.
---

## Checked afterwards on the Mac by Claude, by reading the code (nothing was run)

The report above is Codex's own, unchanged except that folder paths were shortened. Codex 0.175.0, read only, high effort, 25 December 2026, 10:32 to 10:38 UTC. It read version `rv-44` (files `4c1fa5fe`).

| Finding | Does the code say so? |
| --- | --- |
| 1. Records login | Yes: it may step into the gate's role (`dev-setup.ts:80`) and write `experience` (`schema.sql:212`), which the automatic way back reads. This needs our own server or its database login to be taken over. Codex found no way in for a signed-in person of another firm |
| 2. Old privacy pass | Yes: `ON CONFLICT DO NOTHING`, then the old row is read back |
| 3. Refused lesson on screen | Yes: the page shows the sentence of every lesson, refused ones too. The people who see it are the client's own reviewers |
| 4. Cancelled trial | Yes: only the release that was left is marked as rolled back, so a job already on the trial keeps it |
| 5. Budget | Yes: two characters for each token is an estimate, and the real charge is accepted after the call |
| 6. One-word rule | Yes. `Lumb Supply` does not match `lumber` alone, and does match `lumber supply`. The comment "can only fit fewer lines" is false |
| 7. Missing review minutes | Yes: a comparison with nothing falls through to `ok` |
| The two-canaries test | Yes: its second connection is never registered with the sign-in helper, so it fails before it reaches the database |

**Out of date in the grade:** Codex's copy did not hold the third staging showing (25 December, all three marks passed), so its "neither showed an approved lesson working" no longer stands.

## What was done about each finding

*(Written by Claude, 25 December 2026. The fixes are in the version after the one Codex read. Each fix's test failed first: `codex-fixes-tests-failing-first.txt`.)*

| Finding | Now |
| --- | --- |
| 1. The Worker's own database login can fake a way back | **Open.** Closing it needs a separate login for the learning run. What it allows, what it doesn't and when it must be closed: `venture/product/docs/stores.md` |
| 2. An old privacy pass outlives a new failure | Fixed. A failure is kept beside the pass and counts. It is final for that release on those test cases: a new release or a new test case is the way out. Step 31's own suite still isn't part of the check, and the code no longer suggests that it is |
| 3. A refused lesson's sentence is on the page | Fixed. The server doesn't send the sentence, and the page says where the filter stopped. Only an account-number mark on our own code is waived now |
| 4. Taking back the release in use leaves jobs on the cancelled trial | Fixed. Those months leave the trial, and a second trial counts only its own months |
| 5. A call can cost more than was held | Fixed. The most is worked out from the bytes sent, because a token is never less than a byte, with room for what the model's side adds. A paid dream whose answer was lost now counts as a week with nothing passing. **Open:** a lost call stays counted at its most until the month ends, and nobody compares it with the provider's bill |
| 6. "Lumb Supply" fits the longer name | The claim was false and is corrected in the code and in `learning-rules.md`, and a test shows the case. The rule itself is unchanged: a short form can point to another supplier, and a reviewer still approves every entry |
| 7. "OK" with review minutes missing | Fixed. No "ok" until enough months on both sides have known minutes, and the page shows how many have. **Open:** the cost of looking up suggestions isn't in the comparison (`learning-report.md`) |
| The two-canaries test | It never reached the lock. It now holds one start open and shows the second refused as busy, and it fails when the lock is taken away |
| Two guards that proved less than they said | Split. "That act only" now breaks only the act check. "The keeper stays in one firm" is three guards, one for each wall |

**The grade** was given on a copy without the third showing on staging, where an approved lesson did come back in the open month. Nobody has graded the fixed version yet.

## The second look: Codex reads the fixes

*(25 December 2026, on `7b07bb4`. Codex's words down to the line; what Claude checked and did comes after it. Codex says "hold".)*

The patch fixes the sequential stale-pass case and improves the guard tests. I found three release blockers: the previous Worker can report a failed check as passed, promotion can race a newly committed failure, and month assignment can race rollback.

### Earlier findings

| Finding | Verdict | Evidence |
|---|---|---|
| 1. Records login can cross tenant boundaries and trigger automatic rollback | **Not fixed.** The open risk is described honestly, including the need for control of the server or its database login. The proposed fix is incomplete as written. A separate weekly login still leaves the release-page check path and app-written rollback evidence to protect. | [dev-setup.ts:78](venture/product/src/db/dev-setup.ts:78) · [in-worker.ts:53](venture/product/src/learning/in-worker.ts:53) · [stores.md:32](venture/product/docs/stores.md:32) |
| 2. An old privacy pass survives a fresh failure | **Partly fixed.** Once the failure is committed, the new Worker and database both count it alongside the pass. Mixed-version deployment and concurrent promotion still have gaps. The absence of a per-release result from Step 31’s full privacy suite is disclosed accurately. | [release-fixes.sql:17](venture/product/src/learning/release-fixes.sql:17) · [releases.ts:64](venture/product/src/learning/releases.ts:64) · [releases.ts:100](venture/product/src/learning/releases.ts:100) |
| 3. A privacy-refused lesson is visible | **Partly fixed.** The API withholds the sentence when the latest candidate gate report contains privacy labels. The chart-code waiver now requires exactly `[ACCOUNT_NUMBER]`, so a standalone `[SECRET]` defeats it. A later release-level privacy failure still leaves the sentence visible. | [page.ts:22](venture/product/src/learning/page.ts:22) · [read-back.ts:21](venture/product/src/learning/read-back.ts:21) |
| 4. Cancelled trials keep their months and contaminate a retry | **Partly fixed.** In sequential use, an already-assigned trial month falls back and a second trial excludes the first trial’s months. Concurrent assignment can still cross the trial boundary. | [release-fixes.sql:33](venture/product/src/learning/release-fixes.sql:33) · [release-fixes.sql:69](venture/product/src/learning/release-fixes.sql:69) · [releases.node.ts:328](venture/product/test/learning/releases.node.ts:328) |
| 5. A call can exceed its reservation | **Partly fixed.** UTF-8 bytes plus 1,000 tokens is more conservative. The test verifies that arithmetic, and the provider overhead remains an assumption. Settlement still accepts a larger actual charge. Missing dream answers now count toward the stop rule. The open reconciliation gap and month boundary are disclosed accurately. | [converse.ts:13](venture/product/src/learning/converse.ts:13) · [model.ts:48](venture/product/src/learning/model.ts:48) · [releases.sql:548](venture/product/src/learning/releases.sql:548) · [learning-report.md:62](venture/product/docs/learning-report.md:62) |
| 6. A longer name can match a new line | **Not fixed.** The response accurately says the behavior is unchanged. The test establishes that `lumber supply` can match `Lumb Supply` where `lumber` alone cannot. | [whole-name.test.ts:77](venture/product/test/learning/whole-name.test.ts:77) · [learning-rules.md:30](venture/product/docs/learning-rules.md:30) |
| 7. A canary can succeed with incomplete measurements | **Partly fixed.** `ok` requires at least `min_jobs` timed months per side, and the page displays those counts. The report honestly discloses that the comparison excludes paid suggestion lookups. | [release-fixes.sql:81](venture/product/src/learning/release-fixes.sql:81) · [lessons.tsx:121](venture/product/web/src/pages/lessons.tsx:121) · [learning-report.md:61](venture/product/docs/learning-report.md:61) |
| Two-canaries test | **Partly fixed.** The second connection can sign in, and the test requires `RELEASE_BUSY`. A 300 ms sleep still substitutes for proof that the second call reached the lock before the first committed. A slow runner can pass the test without exercising contention. Wait for the second connection to be blocked on the advisory lock before committing the first. | [releases.node.ts:193](venture/product/test/learning/releases.node.ts:193) |
| Sign-off guard | **Fixed.** The mutation removes only the act check, and the test uses a rollback sign-off with the exact subject a promotion would require. | [break-guards-44.mjs:106](venture/product/scripts/break-guards-44.mjs:106) · [releases.node.ts:707](venture/product/test/learning/releases.node.ts:707) |
| Keeper isolation guard | **Fixed.** Three independent policy mutations now exercise direct reads as `release_keeper`, with rows from two firms and no query-level firm filter. This tests the policies under a fixed firm setting. | [break-guards-44.mjs:85](venture/product/scripts/break-guards-44.mjs:85) · [releases.node.ts:532](venture/product/test/learning/releases.node.ts:532) |

### New problems and regressions

1. **High — The migration changes what the previous Worker can report.** After a pass and failure coexist, the previous Worker still selects `passed` without ordering or aggregation and uses row zero. It can tell the reviewer that release 4 passed even though the database correctly refuses to start or promote it. **Smallest fix:** deploy the `bool_and` reader first, retire versions that use the old query, then widen the key. Include that version boundary in the Worker rollback procedure. [release-fixes.sql:17](venture/product/src/learning/release-fixes.sql:17) · [releases.ts:103](venture/product/src/learning/releases.ts:103)

2. **High — A failure can commit before promotion and still lose the race.** Promotion takes the firm lock and reads `release_clean`. The gate inserts its failed check without that lock. A promotion can read yesterday’s pass, a fresh failed check can commit, and the promotion can then write its event. Adding a held-out case uses a different lock and has the same ordering gap. **Smallest fix:** take the same firm lock for the final check write and case-set change, with a consistent lock order. Add a two-connection test that forces both commit orders. [releases.ts:100](venture/product/src/learning/releases.ts:100) · [releases.sql:312](venture/product/src/learning/releases.sql:312) · [releases.sql:440](venture/product/src/learning/releases.sql:440)

3. **High — A month can be assigned across a rollback or retry.** A lookup reads active release 2 and trial 3. Another call rolls back 2 to 1 before the first inserts its assignment. The lookup can detect the cancelled trial and still return its cached active release 2. If trial 3 restarts before the insert, the old assignment gets a new timestamp and can count in the new trial. **Smallest fix:** take the firm’s release lock before reading or inserting an assignment. Store the canary start event number on new assignments and use timestamps only to resolve legacy rows. [release-fixes.sql:38](venture/product/src/learning/release-fixes.sql:38) · [release-fixes.sql:69](venture/product/src/learning/release-fixes.sql:69)

4. **High — A critical report can roll back the wrong release after a month falls back.** A month assigned to trial 3 can start receiving suggestions from release 1 after cancellation. If the reviewer reports a critical error from release 1 after trial 3 restarts, the report still targets the original assignment, release 3. **Smallest fix:** tie the report to the release recorded for the delivered suggestion. Require an explicit release choice when the source cannot be established. [release-fixes.sql:51](venture/product/src/learning/release-fixes.sql:51) · [releases.sql:495](venture/product/src/learning/releases.sql:495)

5. **High — The lessons page can still send text that failed a privacy check.** An approved lesson can pass its original gate, then have a person’s name detected in a nightly release check. The page consults only the candidate gate report, so it keeps sending the original words even after rollback. It also sends proposed text before a privacy result exists. **Smallest fix:** withhold the sentence until a candidate has a privacy pass, and record later release-check findings against the affected candidate so the API can withhold it again. [page.ts:22](venture/product/src/learning/page.ts:22) · [releases.ts:90](venture/product/src/learning/releases.ts:90)

6. **Medium — Three weeks with no paid request can stop dreaming.** The claim is saved before budget admission. A firm with some budget left but too little for a full reservation can accumulate three denied weekly claims. When the budget resets, dreaming can still be stopped for `nothing passing`. **Smallest fix:** count a missing-answer claim only after the first reservation succeeds and the request may have been sent. Keep the original claim for deduplication. [ask-once.ts:7](venture/product/src/learning/ask-once.ts:7) · [model.ts:44](venture/product/src/learning/model.ts:44) · [release-fixes.sql:109](venture/product/src/learning/release-fixes.sql:109)

7. **Medium — A valid trial can wait indefinitely on review minutes.** A month with questions and reconciliations but no entry proposals produces no outcome row. A firm whose baseline months follow that pattern can finish every planned month and still have zero timed controls. The tests seed timed outcome rows directly. **Smallest fix:** capture the agreed review measure for question-only months and test it through the normal month-close path. [release-fixes.sql:87](venture/product/src/learning/release-fixes.sql:87) · [outcome.ts:46](venture/product/src/usage/outcome.ts:46) · [release-kit.ts:69](venture/product/test/learning/release-kit.ts:69)

8. **Low — The weekly grouping mutation can fail for the wrong reason.** It groups by `d.client_id`, which the new union does not return. PostgreSQL can reject the query inside the named tests and the mutation runner counts that as success. **Smallest fix:** project `client_id` from both branches and require the mutated test to fail on the stop-rule result. [break-guards-44.mjs:96](venture/product/scripts/break-guards-44.mjs:96) · [release-fixes.sql:103](venture/product/src/learning/release-fixes.sql:103)

The new `lesson_asks` grant is SELECT-only and limited by RLS to the set firm, excluding firms being deleted. I found no additional signed-in cross-tenant path in the changed code. In `needs.ts`, structured suggestions come from the existing client-scoped lookup, and totals-only callers still receive no question details. [release-fixes.sql:94](venture/product/src/learning/release-fixes.sql:94) · [needs.ts:69](venture/product/src/needs/needs.ts:69)

**Verification.** I ran local Git inspection and diff checks, checked four changed scripts with `node --check`, and matched the migration checksum against the lock file. I read the SQL, tests, and saved runs. The saved staging run predates this migration. I did not execute SQL, run the test suites or mutation runner, contact a service, change a file, or spend anything. The concurrency findings are from source inspection.

Files read: 58 unique, 0 referenced from prior-session memory.

hold

---

### Checked afterwards on the Mac by Claude, by reading the code (nothing was run)

The report above is Codex's own, unchanged except that folder paths were shortened. Codex 0.175.0, read only, high effort, 25 December 2026. It read only the change from `a090679a` to `7b07bb40`.

| New finding | Does the code say so? |
| --- | --- |
| 1. The version before can say "passed" after a failure | Yes: it reads the first row of possibly two, in no order. The database still refuses to start or promote. It matters between the part and the deploy, and after going back to `c3efee1f` |
| 2. A failed check can lose to a promotion | Yes: a check is written without the release lock, and a new test case takes another lock. The nightly look would take such a release back later |
| 3. A month can start on a release that was just taken back | Yes: `release_of_job` takes no lock and can return the release it read at the start. The next look-up for that month reads afresh. The wrong count in a second trial holds too |
| 4. A critical error is counted against the wrong release | Yes: the report uses the release the month began with, also after that month fell back to another. It takes back the wrong one only if the first is being tried again |
| 5. The lessons page can still show words the filter stopped | Yes: the page reads only the first test's answer, not a release's later check, and shows a lesson before it has been tested. The readers are the client's own reviewers |
| 6. A week stopped by the budget counts as nothing passing | Yes, and the file says so under "Assumed by Claude". It is a choice, not a slip |
| 7. A trial can wait for ever on review minutes | Yes in the code: a month with no proposed entries gets no outcome row, so no minutes. How often that happens was not checked |
| 8. One guard fails for the wrong reason | Yes: it groups by `d.client_id`, which the joined list no longer has, so the database would refuse the query |

Its judgements on the earlier findings were not checked one by one.

### What was done about each new point

*(Written by Claude, 25 December 2026. Tests first: `codex-fixes-tests-failing-first.txt`, second part. Points 2 and 3 were then shown really happening, with two connections at the same moment.)*

| Point | Now |
| --- | --- |
| 1. The version before can say "passed" after a failure | **Not changed, written down.** It can only mislead in the minutes between the part and the new code, or after going back. The database refuses the trial and the promotion either way. `try-out-steps.md` no longer says that going back is free |
| 2. A failed check can lose to a promotion | Fixed. A check's answer and a new test case now wait for the firm's releases, as a promotion does. Both orders are tested |
| 3. A month can start on a release that was just taken back | Fixed. A month's first look-up waits its turn, and the month keeps which trial it began in. Months from before go by the clock, as they did |
| 4. A critical error is counted against the wrong release | Fixed. If the month had more than one release, the error is kept, none is taken back, and the page asks the reviewer to take back the one that was wrong. **Open:** we don't record which release each single suggestion came from |
| 5. The page can show words the filter stopped, or never read | Fixed. A lesson's words wait until the filter has read them, and a later check that finds something takes them away for good |
| 6. A week stopped by the budget counts as nothing passing | Fixed. It counts only if money was taken from the budget right after the dream began |
| 7. A trial can wait for ever on review minutes | **Open.** A month with questions but no proposed entry has no review minutes. The page shows how many months have them, and a person can take the trial back. How often it happens is not measured (`learning-report.md`) |
| 8. A guard failed for the wrong reason | Fixed |
| The two-canaries test slept 300 ms | Fixed. It now waits until the database says the second one is waiting |
| "A call never costs more than was held" | Said too strongly. The bytes are a limit; the 1,000 tokens for the model's side are our assumption, and a larger bill is still accepted |
| The open login risk | The fix we named was too small. `stores.md` now says what else it takes |

## The third look: Codex reads the fixes of the fixes

*(25 December 2026, on `452fca9`. Codex's words down to the line. It says "hold". The release to staging went on, because no real firm has a lesson there.)*

The change closes the promotion race and serializes first-time month assignment. It still has a migration blocker, a wrong-rollback path, and two ways for a recorded privacy failure to leave lesson text visible.

#### The eight findings

| # | Verdict | Evidence |
|---|---|---|
| 1 | **Not fixed. The disclosure is honest about the older rollback build, with one qualification.** The `9d94fd0d` Worker already reads `bool_and(passed)`. The warning applies to builds that read the first row, including `c3efee1f` according to the runbook. That commit could not be resolved locally. The database aggregates the checks and refuses an otherwise eligible trial or promotion when one failed. [Runbook](step-44-releases-and-typed-tools/evidence/try-out-steps.md:28) · [Database check](venture/product/src/learning/release-fixes.sql:39) |
| 2 | **Fixed for the current Worker paths.** Check inserts and case inserts take the same firm lock as promotion. A failed check or new case that commits first is visible to promotion. The case path does introduce a lock-order hazard for combined transactions, described below. [Insert triggers](venture/product/src/learning/release-fixes.sql:31) · [Promotion](venture/product/src/learning/releases.sql:440) |
| 3 | **Fixed for new assignments.** A first lookup takes the release lock before reading state and stores the canary event number. Old rows with `trial_n IS NULL` use the timestamp fallback. An old row written across a retry can still be attributed to the wrong trial. The migration cannot recover its original trial from that timestamp alone. [Assignment](venture/product/src/learning/release-fixes.sql:72) · [Legacy fallback](venture/product/src/learning/release-fixes.sql:50) · [Comparison](venture/product/src/learning/release-fixes.sql:120) |
| 4 | **Partly fixed.** A different nonzero current release stops the immediate rollback. The `has <> 0` exception still lets an ambiguous report roll back the original release, and the current lookup cannot establish what was actually shown. [Critical report](venture/product/src/learning/release-fixes.sql:95) |
| 5 | **Partly fixed.** The API withholds untested text and suppresses lessons identified by new checks. Earlier Workers and existing check rows can record a privacy failure with an empty lesson-ID array, which the page misses. [Column default](venture/product/src/learning/release-fixes.sql:27) · [Page filter](venture/product/src/learning/page.ts:25) |
| 6 | **Partly fixed.** An isolated budget denial no longer counts. Any reservation in the same firm within five minutes still counts, including a judge call for another client. Three denied weekly dreams can therefore still stop dreaming. [Reservation match](venture/product/src/learning/release-fixes.sql:162) · [Budget-denial test](venture/product/test/learning/releases.node.ts:733) |
| 7 | **Not fixed. The disclosure is honest.** With no proposals, the outcome builder emits no row. The trial can keep waiting for minutes, the page shows the sample counts, and manual rollback is available. The report says the frequency is unmeasured. [Outcome builder](venture/product/src/usage/outcome.ts:46) · [Trial verdict](venture/product/src/learning/release-fixes.sql:132) · [Disclosure](venture/product/docs/learning-report.md:63) |
| 8 | **Partly fixed.** Both branches now project `client_id`, so the grouping mutation is valid SQL. The runner still accepts any failure in the named test, so it does not establish that the stop-rule assertion was the reason. [Projection](venture/product/src/learning/release-fixes.sql:154) · [Mutation](venture/product/scripts/break-guards-44.mjs:106) · [Runner](venture/product/scripts/break-guards-44.mjs:209) |

#### New problems and regressions

1. **High · Real-firm data risk: yes, the wrong release can be stopped and the faulty one can stay available.** A month starts on canary 3 over release 2. Release 2 is taken back and the month gets a suggestion from release 1. Release 1 is later taken back to zero, and eligible release 3 is tried again. Reporting the suggestion from release 1 now finds `has = 0`, bypasses the ambiguity check, and takes back 3. **Smallest fix:** treat zero as a changed assignment too, and require the reviewer to identify the source when it cannot be established. The report row is also read by the trial metric, so preserve unresolved reports without counting them as attributed critical errors. [Report branch](venture/product/src/learning/release-fixes.sql:97) · [Trial metric](venture/product/src/learning/release-fixes.sql:108)

2. **High · Real-firm data risk: yes, a client reviewer can still receive text that failed privacy screening.** An older Worker can write `unclean = 1` while omitting `unclean_lessons`. Existing failure rows also get `{}` when the column is added. The new page only matches IDs, so a previously approved lesson containing a detected name can remain visible after the failed check. **Smallest fix:** when `unclean` exceeds the number of identified lessons, withhold text for all lessons in that client’s affected release until the findings can be attributed. [Default and constraint](venture/product/src/learning/release-fixes.sql:27) · [Page query](venture/product/src/learning/page.ts:27)

3. **High · Real-firm data risk: yes, a large privacy failure can go unrecorded and leave a stale pass in force.** The full UUID array is in the B-tree primary key. A check flagging, for example, 250 lessons with distinct random UUIDs can exceed the index entry limit on a standard PostgreSQL build. The insert throws, and the nightly path still settles using stored checks. **Smallest fix:** keep the UUID array as data and use a fixed-width fingerprint of the sorted IDs for deduplication. [Primary key](venture/product/src/learning/release-fixes.sql:28) · [Nightly error handling](venture/product/src/learning/releases.ts:130)

4. **Medium · Real-firm data risk: no direct exposure or corruption. The upgrade can stop.** The patch rewrites an already locked migration and changes its marker. Against `9d94fd0d` as the merge base, B8 rejects the changed lock entry. On a database that already ran that migration, the new marker says it is missing and setup tries the whole file again. It reaches the existing `keeper_one_firm` policy on `lesson_asks` and fails. **Smallest fix:** restore the prior file, hash and marker, then put this delta in a new SQL part with its own marker. [B8 comparison](venture/product/scripts/check-architecture.mjs:195) · [Setup marker and runner](venture/product/src/db/dev-setup.ts:75) · [Repeated policy](venture/product/src/learning/release-fixes.sql:145)

5. **Medium · Real-firm data risk: no direct exposure or corruption. PostgreSQL can abort a combined transaction.** Case addition takes `lessons:` first and then `release:` in the insert trigger. A second transaction can hold `release:` after a release operation and then request `lessons:` through approval. If the case addition already holds `lessons:`, the two wait on each other. I found no current HTTP path that combines those operations in one transaction. A normal promotion and case addition alone do not form this cycle because promotion never takes `lessons:`. **Smallest fix:** have `lesson_case_add` take the firm release lock before the client lesson lock, and test that order with two connections. [Case lock](venture/product/src/learning/releases.sql:307) · [Trigger lock](venture/product/src/learning/release-fixes.sql:31) · [Approval lock](venture/product/src/learning/schema.sql:289)

6. **Low · Real-firm data risk: no. The concurrency tests can pass without proving contention.** `waiting()` accepts any lock wait in the database and returns silently on timeout. If the second connection starts late enough, the first can commit at timeout and the second can return `RELEASE_BUSY` without ever waiting for it. **Smallest fix:** identify both test backend PIDs, verify the second is blocked by the first, and fail explicitly on timeout. For tests that remove the lock, treat completion before blocking as a separate result. [Wait helper](venture/product/test/learning/releases.node.ts:43) · [Two-canary assertion](venture/product/test/learning/releases.node.ts:219)

For **#6**, the smallest fix is to persist a link from the dream claim to its own successful reservation. A same-firm time window cannot establish that the dream was admitted. This can pause learning for a real firm, with no direct exposure or change to its books. [Claim](venture/product/src/learning/ask-once.ts:7) · [Reservation](venture/product/src/learning/model.ts:44)

**Rights and compatibility.** I found no new signed-in cross-tenant read or write path. The trigger runs with invoker rights and only takes a lock. The lookup helpers have `PUBLIC` execution revoked, and the replaced entry points retain their grants. `release_job_has` filters on both firm and client, and `release_report_critical` still requires a matching sign-off and reviewer assignment. The immediate previous Worker’s SQL fits the new schema on inspection. Its insert can omit the new column, its check reader already aggregates, and its rollback UI lacks a message for `more than one`. Database execution and the named older rollback build remain unverified. [Helper grants](venture/product/src/learning/release-fixes.sql:170) · [Lookup and report checks](venture/product/src/learning/release-fixes.sql:63) · [Forced RLS](venture/product/src/learning/releases.sql:190) · [New UI handling](venture/product/web/src/pages/lessons.tsx:107)

**Verification.** I ran local Git inspection, `git diff --check`, `node --check` on the two changed scripts, and SHA-256 on the migration. Both scripts parsed, the hash matched the new lock entry, and the diff check flagged whitespace in saved output. I read the SQL, callers, tests and saved runs. I did not execute SQL, run the tests or mutation runner, change files, contact outside services or spend anything.

Files read: 42 unique, 0 referenced from prior-session memory.

hold

---

### Checked afterwards on the Mac by Claude

The report above is Codex's own, unchanged except that folder paths were shortened. Codex 0.175.0, read only, high effort, 25 December 2026. It read only the change from `7b07bb40` to `452fca99`.

| New finding | Does it hold? |
| --- | --- |
| 1. A critical error can still take back the wrong release | Yes by reading: the new rule leaves out the case where no release is in use now. The person who reports it sees which one was taken back |
| 2. Words of a failed lesson can still show | Yes by reading, for checks written before this version: they hold no list of lessons, and the page looks only at the list. No real firm has such a check, because production has no lessons yet |
| 3. A very long list of failed lessons can't be saved | **Yes, tried** on a throwaway local database: 150 lessons fit, 170 are refused. Then that failure is not kept, and an older pass still stands. It needs about 160 failed lessons for one client in one release |
| 4. The part was edited after it was applied | **No.** It was never applied: both rehearsals on staging's database found it missing. The warning is right from the moment it goes in |
| 5. Two transactions could wait for each other | Not checked. Codex found no way in the product that does both at once |
| 6. The tests of two calls at once may pass without a wait | Not checked |

On the earlier eight, its "partly fixed" for 4, 5, 6 and 8 was checked only where it is repeated above.

### What was done about each point of the third look

*(Written by Claude, 25 December 2026.)*

| Point | Now |
| --- | --- |
| 1. A critical error can still take back the wrong release | **Open in this version.** Shown happening by a test, and fixed in the separate change |
| 2. Words of a lesson that failed an older check can show | **Open in this version.** Shown happening by a test, and fixed in the separate change |
| 3. A very long list of failed lessons isn't kept | **Open in this version.** Shown happening by a test, and fixed in the separate change |
| 4. The part was edited after it was applied | Not so: it was applied nowhere until this version went to staging. From then on it is frozen, so the separate change is a new part |
| 5. Two transactions could wait for each other | Open. Nothing in the product does both in one transaction, and the database would stop one of them rather than hang |
| 6. The tests of two calls at once may pass without a wait | Partly right: after ten seconds the test goes on without saying so. Taking each lock away does make its test fail (`guards-codex-fixes.txt`) |
| Of the earlier eight, 6: another call of the same firm within five minutes counts | Right, and open. The worst that happens is that learning pauses until the numbers are set again |

**No real firm's learning numbers are set on production until the separate change is in.** It is the database part `src/learning/release-fixes-2.sql` with a small change to the page, for the release right after this step.

*(Added 26 December 2026.)* Points 1, 2 and 3 are fixed and on production since 26 December, about 05:20 UTC. Codex's later answers, on the whole release, are in [step 46's evidence](../../step-46-the-company-runs-on-workers/evidence/codex-release-review/). They hold no new grade for this step.

## Assumed by Claude

- In the second look, no two calls had met at the same moment until our own tests made them.
- Reading was enough to confirm the findings on the Mac. The tests listed above then showed each fixed one happening.
- "A token is never less than one byte" holds for the models' own count of what we send, apart from the 1,000 tokens added for their side.
