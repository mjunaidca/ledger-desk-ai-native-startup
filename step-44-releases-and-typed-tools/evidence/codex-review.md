# The second AI review of step 44 (Codex)

*Codex's report is unchanged down to the line. What Claude checked and did comes after it.*

**Stop the merge. Step 44 scores 4/10 now and 4.5/10 if the founder fills only the blanks.** A release can keep an old privacy pass after a fresh failure, the records login can influence an automatic rollback, and a rejected lesson’s text can still reach the reviewer’s screen.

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
| Evidence | 1/2 | Two traceable staging attempts reached different gates. Neither showed an approved lesson working on a later month. The report has zero measured real assignments in all three columns. [Staging run 1](step-44-releases-and-typed-tools/evidence/staging/README.md:11) · [Staging run 2](step-44-releases-and-typed-tools/evidence/staging-second/README.md:7) · [Learning report](venture/product/docs/learning-report.md:5) |
| Builds what is asked | 1/2 | The lesson manifests, routing, rollback command and model-free counting function exist. The worker’s tool list is empty, the shared layer is recorded but cannot be canaried or rolled back per job, and the before/after report is incomplete. [contract.ts](venture/product/src/typed-tools/contract.ts:29) · [releases.ts](venture/product/src/learning/releases.ts:162) |
| Tested and measured | 1/2 | The code and saved results cover core paths and the standalone tool. The guard gaps, missing before/after measurements and absence of a successful staging run limit the credit. The evidence also says the initial database tests were written after the rules. [Evidence index](step-44-releases-and-typed-tools/evidence/README.md:37) |
| Honest reasoning | 1/1 | The log names the founder’s choice, alternatives and who decided. It records the later decision to leave the tool off and why. [Decision log](venture/docs/decision-log.md:967) · [Decision log](venture/docs/decision-log.md:984) |
| Safety and isolation | 0/2 | The records-role, stale-check, privacy and spending gaps are material. |
| Founder’s notes | 0/1 | “What I would do differently” and all three reflection entries are blank. The account of the work is largely labelled as Claude’s writing. [NOTES.md](step-44-releases-and-typed-tools/NOTES.md:24) · [NOTES.md](step-44-releases-and-typed-tools/NOTES.md:138) |

Filling only the blanks earns **0.5/1** for notes. The rest of the account would still need the founder’s own words for full credit. Both scores are below the 7/10 pass mark. Section 9 also treats cross-company data access as an automatic fail. [SUBMITTING.md](SUBMITTING.md:121)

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

## Assumed by Claude

- Reading was enough to confirm the findings on the Mac. The tests listed above then showed each fixed one happening.
- "A token is never less than one byte" holds for the models' own count of what we send, apart from the 1,000 tokens added for their side.
