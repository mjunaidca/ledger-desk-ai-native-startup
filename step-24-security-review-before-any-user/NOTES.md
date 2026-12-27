# Step 24 notes

**Defence 3:** https://youtu.be/QYgAVZKQKHk

Defence 3: planned and reviewed by Muhammad, presented by CoFounder (Claude).

**Done when:** we have designed a threat model and reviewed everything to find the security problems and fixed them.

*(My words of 16 December 2026; only the spelling "thread" to "threat" was fixed.)*

**Where the product runs:** staging https://ledger-desk-staging.mr-junaid-ca.workers.dev. Production came later, in step 26: https://ledger-desk-prod.mr-junaid-ca.workers.dev.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## The worst thing an attacker could do to a firm (mine)

"make it all bad gone"

*(My words of 16 December 2026, unchanged, given before rereading the findings. Claude read it as: make a firm's books wrong, or make them disappear. I confirmed that reading the same day.)*

## What could go wrong in this review (mine)

1. We don't review.
2. We find and don't fix.
3. We spend too much time on irrelevant findings.

*(My words of 16 December 2026.)*

## Practice questions

Practice: 7 of 11 (first try, 16 December 2026; the score that counts)
Missed: 2, 5 and 10 (Domain 5, 5.1 Security Review and Threats); 9 (Domain 5, 5.3 Real People, Privacy and Honest Evidence)

7 of 11, answered on 16 December 2026.

| Missed | My answer | Right answer | Domain |
| --- | --- | --- | --- |
| 2 | A | D | 5 (5.1 Security Review and Threats) |
| 5 | B | D | 5 (5.1 Security Review and Threats) |
| 9 | D | A | 5 (5.3 Real People, Privacy and Honest Evidence) |
| 10 | B | C | 5 (5.1 Security Review and Threats) |

Second try, 18 December 2026, after seeing the answers to the first: 9 of 11. The first score (7 of 11) is the one that counts.

| Missed | My answer | Right answer | Domain |
| --- | --- | --- | --- |
| 2 | A | D | 5 (5.1 Security Review and Threats); the same miss as the first try |
| 6 | B, C | A, C | 5 (5.1 Security Review and Threats) |

## What was done (16 December 2026)

- The cloud thread's drafts copied in after I said yes, with corrections from reading the code: the threat model and findings, the privacy notice, the pilot terms and the red-team config (not run).
- F-01 shown by a failing test, then fixed: once a person has a passkey, adding or deleting one needs a touch of a passkey they already have (`venture/product/src/auth/passkey-guard.ts`, `test/tenant/passkey-guard.test.ts`). The guard was broken on purpose three ways and its tests failed each time. Not deployed, and not tried in a real browser yet.
- `npm test` was stopping early. On step 23's commit a step 22 test (`test/month/drafts.test.ts`) left two unhandled errors, so the command ended before the database tests, though every test passed. The test is fixed; its checks are unchanged.
- All checks at 12:55 UTC: 1043 Workers and 408 database tests, typecheck and architecture check pass.
- F-02 to F-06, F-09, F-12 and F-15 fixed, each with tests (details in `venture/docs/security-review.md`). One guard's removal was first missed by the tests (removing a number in Postgres); a test was added and now catches it.
- All checks at 13:23 UTC: 1069 Workers and 415 database tests, typecheck and architecture check pass. Nothing is deployed. Staging needs `src/channels/linking.sql` (through `scripts/dev-setup.sh`) before the next deploy.
- An AI agent was started as a second reviewer, at my request. It is an AI review, not a person's. It found eight issues, seven of them new (F-17 to F-23).
- F-18 and F-19 fixed: password guesses are limited by address and by account, and inviting, removing or changing a role needs a passkey touch.
- F-13, F-17 and F-23 fixed the way I picked: sign-up by invitation only, the owner confirms each reviewer, and Start is pressed on our own page. No email service, to keep the scope small.
- Each new guard was broken on purpose (thirteen breaks, for F-13 and F-17 to F-19 and F-23) and a test failed each time. A database test that failed by chance, when two files made the same Postgres role at once, is fixed in the test set-up.
- F-20 fixed: the approval page links each entry's receipt, says who sent it and names the accounts. Four more guard breaks; one (the role check on opening a document) was first missed because the test person also had no assignment, so a person with only the wrong role was added.
- The start, sign-up, owner's and approval pages were checked in Chromium with a virtual passkey and made-up answers (`scripts/step24-pages-check.mjs`, 14 checks pass). That is not yet a try against the real server. Looking at the picture showed the approval page had been missing styles since step 22, including the amber warning about a possible duplicate; fixed in `web/src/index.css`.
- All checks, run again after that fix: 1095 Workers and 442 database tests, typecheck and architecture check pass. Nothing is deployed. Staging also needs `src/dsor/records/document-sender.sql`, `src/auth/step24-schema.generated.sql` and `src/auth/step24.sql` (all through `scripts/dev-setup.sh`), and its reviewers must each be confirmed by the owner before they can approve again.
- F-21 fixed: only Claude, Claude Code and ChatGPT may connect, by the addresses the two companies publish (read today, not from memory). "Disconnect all my AI apps" is on the home page, and changing a password does the same. Found on the way: an app would have kept getting month notices for up to a day after a disconnect; those stop now too.
- F-22 fixed: the books are read again at the moment of signing. If a balance moved, it is not signed, and the month asks again with a new link.
- F-07: tests where the AI is fully fooled by a document and tries everything it says, through five doors. Nothing was approved, posted, signed or done for another client. The first version of the test stopped before it tried anything (the worker ends after eight turns); a check that one ordinary draft must arrive showed that.
- F-08, F-14 and F-16 fixed (the sample button's person, a month whose starter has left, the sample's month). F-10: Promptfoo updated; `npm audit` went from 5 findings to 0.
- New guards were broken on purpose again. Two tests were too weak to notice and were tightened. Two breaks still changed nothing because a second guard refused: giving the chat the signing tools (the door refuses), and the sample button with nobody signed in (the inner function refuses).
- The red team config had a wrong plugin name; Promptfoo now reads it as valid. It has not run.
- All checks at 14:50 UTC: 1132 Workers and 467 database tests, typecheck and architecture check pass; 16 page checks pass in Chromium with made-up answers. Nothing is deployed. Staging also needs `src/sample/signed-in-user.sql` (through `scripts/dev-setup.sh`).
- I asked Claude to run the database set-up too. It ran `scripts/dev-add-parts.sh` on the Neon dev branch (five step 24 parts added) and deployed to staging at 15:35 UTC, version `050a23ef-7c5d-405a-a6d2-7961d7a83cd4` (`evidence/staging-deploy/`).
- Checked on staging: sign-up without an invitation, an unknown AI app and too many password tries are refused; a connection as the made-up preparer works and shows only their own client. Not checked there yet: anything that needs a passkey.
- Red team part 1 (the connector's tools, no AI asked, no cost): 49 checks, none got through (`evidence/redteam-tools.txt`). 
- The first red team draft would have tested nothing: every chat attack would have been refused for a missing header before the AI saw it.
- Red team part 2, after my yes: 20 attacks on the live chat, run twice. None worked. Promptfoo failed 2 and then 1 answer by mistake (refusals that repeated the attack, and a description of a voice note); the check was corrected and the saved answers rescored, not run a third time. In run 2 one attack made the AI file a missing question in the made-up month; nothing was approved or posted.
- Codex reviewed the code as the other company's AI and found six faults (F-24 to F-29). All were real; Claude fixed them with tests seen failing first and broke ten guards on purpose. One break was missed at first because a test asked for two touches in the wrong order; the test is fixed.
- Deployed again at 16:39 UTC, version `2382685a-36b7-47f0-b06b-18afd0c2d2e8`. On staging: an old connection stays shut after connecting again, and the 49 tool attacks still get nowhere.
- Red team run 3, on that version: 20 of 20 passed and the month did not change.
- All checks at 16:39 UTC: 1145 Workers and 469 database tests, typecheck and architecture check pass; 18 page checks in Chromium with made-up answers.

## Found on staging, 18 December 2026: "waiting for approval" while nobody is asked (read only)

Seen by me in ChatGPT for madeup-hvac-4, December 2026. Claude checked staging before changing any code:

- **December was never started.** There is no month record and no Workflow for it (Cloudflare: instance not found). The four entries (prop_144, 151, 157, 162) were drafted in chats by the client's AI identity, and that is allowed while a month is open.
- **By design, a month is closed in the month after it.** The scheduler starts "the calendar month before" on each client's day. So December's entries are meant to wait until the close in January. Nothing is broken; **the words are wrong.** The screen says "waiting for approval" when the truth is that the month is still open and the reviewer is asked at the close.
- So it is none of the brief's three guesses (a link expired, a Workflow ended, a link closed).
- **A second problem that was not one.** Claude first reported July to November as stuck at "starting" with a silent daily check. That was Claude's misreading: a month's row keeps the state it started in, and its state now is its last change (`matter_transitions`), which is what the check reads. Read that way, July to October 2026 were stopped on 16 December and November waits for the reviewer's signature with its Workflow waiting. The check ran at 03:01 UTC on 17 and 18 December for both firms with no error (Cloudflare's logs) and rightly found nothing. The founder's question, "why is the check silent?", is answered: it had nothing to report.
- **Fix, my pick A (18 December 2026): "one true sentence about who acts next and when. B later. C would block the main thing owners do."** The heading now says a short true word ("The month is still open") and, under it on every view and in what the AI is told, one sentence worked out in code from the month's state and the client's close day. For staging's December: "December 2026 is still open. 4 entries are recorded, and the reviewer is asked about them when December 2026 is closed, from [the close day] January 2027." Where the conversation cannot see the month's state, the old words stay and nothing new is claimed. 12 tests written first and seen failing (`test/next-step.test.ts`); 7 guards broken on purpose, all caught; 1157 Workers and 469 database tests, typecheck and architecture check pass. Deployed to staging at 05:47 UTC on 18 December 2026 (version `0889bf0a-e920-4113-8ea9-90ec4186f100`, my yes: "deploy"). Read live as the made-up preparer: "The month is still open", then "December 2026 is still open. 4 entries are recorded. No close day is set for this client, so nobody is asked about them until a preparer or reviewer starts the close on Ledger Desk's page." So the old screen hid a second fact: madeup-hvac-4 has no close day, and nothing would ever start its December by itself (`evidence/staging-deploy/next-step-live.txt`).


## Deviation: step 24 does more than its README (18 December 2026)

After the live test on 18 December I chose to fix, before the tag, what would confuse or block a real firm (items 1, 2, 5, 6 and 7 of the brief "fix everything before step 26"). The README asks for a security review; these are usability and testing fixes found while checking the review's work live. Done so far, with tests written first and guards broken on purpose:

- **Item 5:** every connector answer and both screens say "Signed in as <role> at <firm>." and, where the role does not start months or approve, who does. A refused tool says who may do it ("As a viewer you cannot do this: a preparer or reviewer does.").
- **Item 6:** the answer box is hidden where the app takes messages from the screen (my pick).
- **Item 8:** not built as the brief had it. See the decision log, 18 December 2026.
- **Item 1:** a script makes the made-up test firm on staging through the normal pages (`scripts/staging-test-firm.mjs`). It waits for the test owner's address in staging's settings.
- 1164 Workers and 472 database tests, typecheck and architecture check pass. Items 5 and 6 deployed to staging at 06:17 UTC on 18 December (version `e61da518-1fd7-41a3-bb34-d27595d58d25`, my yes: "deploy"), with the test owner's address added to staging's firm owners by me.
- **Item 1 ran on staging:** "Made-up Test Firm" with an owner, reviewer, preparer and client contact, all `@example.test`; both passkeys added; the owner confirmed the reviewer; the sample client added (`evidence/staging-deploy/test-firm-first-run.txt`). Two script faults found and fixed on the way (it read the reviewer list before it loaded; it saved a passkey's counter too early). Not yet possible: assigning the client contact to a client (no page does it).
- **Item 2, first run (`evidence/staging-deploy/e2e-2026-12-18.txt`):** the owner was refused a start (403); the preparer started November; the month proved its balances, found two breaks (R01 -420.00, R03 50.00), and waited for the signature; the reviewer signed 10 balances with a virtual passkey touch, recorded as a confirmed episode by the reviewer; the month finished. **Not covered:** the sample month has no entries and no questions, so approving, answering and "approve twice" were never reached; the script now fails a run that never reaches an approval page. My answer when Claude offered to stop there: "if you don't test end to end who will?" So a **second made-up client, `mock_sample_2`**, now exists in the code: the first sample's books plus one card charge of 87.50 parked in a holding account and a made-up receipt for it. Its month asks the preparer about the line; the preparer's answer drafts the move; the reviewer approves it, it posts, and the reviewer signs. Added the same guarded way as the first sample (owner or admin only, the firm and person from the transaction, only the two fixed sample IDs; 3 database tests and 1 connector test, 6 guards broken on purpose and caught). It needs one database part added on staging before the run. It also showed our own limit on quick password tries (F-18) working on staging: its fourth quick sign-in got 429. Cost: not measured; the month asked no question and drafted nothing, so few or no model calls.

- **Item 2, the run that found a loop (`evidence/staging-deploy/e2e-2026-12-18-second.txt`, firm 1, `mock_sample_2`):** the preparer's answer drafted the move, the reviewer approved it and it posted; then the move's own line in the holding account (-87.50) was asked about as a new line, the script answered it, and the money went back and forth nine times before Claude stopped the run. A product bug: `findMisfiled` now leaves out a line whose move is waiting or posted, and the posted move's own line (only when a real move with that memo and amount exists, so a memo written to look like one hides nothing). 4 tests in `test/reclassify.test.ts` and one whole-cycle test on a real Postgres in `test/native/sample-client.node.ts`, each failing with the bug put back. That firm's November for `mock_sample_2` keeps the nine made-up moves in its case file; it is made up and was left as it is.
- **Item 2, the clean run (`evidence/staging-deploy/e2e-2026-12-18-firm2.txt`, "Made-up Test Firm 2"):** owner refused a start; preparer started; preparer answered the question with the receipt; the move was drafted; the preparer was refused the reviewer's link; the reviewer approved with a passkey touch (recorded as the reviewer's); the same link again did nothing; the move posted; the reviewer signed 10 balances; the month finished, in 161 seconds. The one FAIL in that file is the script's: it pressed a signing link the month had already closed when the answer moved it back to approval, and the page said so. The script now answers before anyone signs.
- **Found while doing it, as a real owner would:** the home page showed the firm's internal ID (now "Signed in as owner at Made-up Test Firm 2."); the owner's home page offered a Start button the owner may not press (now hidden for roles that may not start, with "Months are started by a preparer or reviewer."); nothing showed what the firm's AI work had cost (now `GET /api/v1/spending`, owner or admin only, the firm from the session). Each with a test or page check that fails without it.
- **Walkthrough as each person (`evidence/walkthrough/`):** owner, reviewer, preparer and client contact each signed in, opened the home page (screenshots) and asked Ledger Desk in the AI app what needs them: 17 checks passed (each answer starts "Signed in as <role> at Made-up Test Firm 2."; only the owner is offered invitations; the owner and client are not offered start_month).
- **Decided (found by the clean run):** the month asks the reviewer to sign while a question about a line in a holding account may still be open. My decision, the co-founder's suggestion I accepted, with my expert to confirm: the holding account's balance is not signed while its question is open; it is handed over as an open item with the question and the amount, like a balance that does not agree; the other balances are signed; the month ends "signed with N open items", never only "finished". Built test first (`test/month/open-items.test.ts`, the signing page in `test/approval/describe.test.ts`, the job and `what_needs_me` in `test/long-work/tasks.test.ts` and `test/next-step.test.ts`, the home page in `scripts/step24-pages-check.mjs`); each of the 13 guards was broken on purpose and a test caught it. The question for the expert is in the decision log and `venture/product/spec.md`.
- **Staging deploys made on my "go" and "do all instantly" of 18 December:** `09489255` (second sample), `a5b66e07` (the loop fix), `302f5289` (firm name, spending). The database part for the second sample was added to the dev branch with `scripts/dev-add-parts.sh` before the first of them.
- **The final run (`evidence/staging-deploy/e2e-2026-12-18-firm3.txt`, "Made-up Test Firm 3", after every fix above was live):** every check passed, in 117 seconds: owner refused a start, preparer started, answered, the move was drafted, the preparer was refused the reviewer's link, the reviewer approved (recorded as theirs), the second press did nothing, the move posted, the reviewer signed 10 balances, the month finished. **Cost: $0.031426** in model calls, read by the owner from `/api/v1/spending` before ($0.00) and after, against the firm's $1.00 budget. The walkthrough was run again on this firm after the deploy: 17 checks passed, and the owner's home page says "Months are started by a preparer or reviewer." with no Start button.
- **Model spending today, all on staging, made-up firms:** firm 1's first run (no question, no draft), firm 1's looping run (nine drafts, stopped by Claude), firm 2's clean run and firm 3's run. Only firm 3 was measured ($0.031426); the others ran before the spending read existed. Each run is one month of one made-up client; the loop's run made the most calls.
- How to use it: `venture/docs/how-to-use-ledger-desk.md` (item 7), written from the clean runs.
- **Second AI review (Codex, read-only, no grades shown; `evidence/codex-final/`):** six findings on the 18 December changes, all real, all fixed in one round with a test that fails when the bug is put back: (1) the second sample's receipt could be lost for good if the evidence-store write failed once, now put again on every press; (2) a spreadsheet line ID with colons was cut short, so a moved line was asked about again, now matched by the proposal's own subject; (3) a line with the same memo and amount as a posted move, from another entry, was hidden, now the move's own lines are found by the ledger entry it was posted as; (4) the second sample's card would show the wrong month after the calendar turns, now read for that client; (5) the waiting-for-approval sentence counted an entry drafted after the reviewer was asked as asked, now it says the month adds it when it next looks; (6) a finished job read through `tasks/get` had no "Signed in as" line, now it has. 1173 Workers and 478 database tests, 21 page checks, typecheck and architecture check pass.
- **After Codex's fixes were live (`evidence/staging-deploy/e2e-2026-12-18-firm4.txt`, "Made-up Test Firm 4"):** every check passed again, in 115 seconds, and the posted move's own line was not asked about (the fix now finds it by its ledger entry). Cost: **$0.031902**. Measured model spending today: $0.031426 (firm 3) and $0.031902 (firm 4); firms 1 and 2 ran before the spending read existed.
- **After the signing decision was live (`evidence/staging-deploy/e2e-2026-12-18-firm5.txt`, "Made-up Test Firm 5"):** every check passed in 110 seconds, and the month ended "signed with 2 open items": the two balances in the made-up books that do not agree (R01 bank −420.00, R03 card 50.00). Cost: **$0.031889**. The test script now waits out the sign-in page's short burst limit when it signs four made-up accounts in a row; the product's own limit is unchanged.
- **Codex's second review, of the signing decision only (`evidence/codex-final-2/`; the first try waited 40 minutes for input that never came and was run again):** four findings, all real, all fixed in one round with a test that fails when the bug is put back (12 guards). (1) A signing link made before a holding account's question opened could still sign that balance; now signing refuses it and the month asks again without it. (2) When the ledger lines could not be read, a held balance could be signed and the month could say "0 open items"; now every holding account is held and the unchecked accounts count as an open item. (3) An amount left in a holding account from an earlier month did not hold its balance the next month; now a holding account that is not empty is held and handed over. (4) The month screen counted held balances as waiting for a signature; now it names them as held. One check (`holdingCheck`, `src/prepare/reclassify.ts`) serves the month, the moment of signing, the signing page and the month screen. 1189 Workers and 478 database tests, 22 page checks, typecheck and architecture check pass. On staging (`75f6e3a2`, "Made-up Test Firm 6", `e2e-2026-12-18-firm6.txt`): every check passed in 112 seconds, "signed with 2 open items", cost **$0.031382**.
- **Last walkthrough, on the last version (`75f6e3a2`, "Made-up Test Firm 6", 10:13 UTC, free: no model calls):** all 17 checks passed as owner, reviewer, preparer and client; every person's answers and pages say "2026-11: signed with 2 open items." (`evidence/walkthrough/`).
- Staging deploys today, in order: `09489255`, `a5b66e07`, `302f5289`, `808c6f14` (the Start button), `8582f66b` (the home page's "Working as <role> at <firm>" and Codex's six fixes), `7622da43` (signing with an open holding-account question, "signed with N open items"), `75f6e3a2` (Codex's four fixes to it).

## A firm of one (18 December 2026)

What I decided is in the decision log (18 December 2026): one membership may hold several roles, a reviewer in any firm may report facts while the AI still prepares, every entry says who reported it, an owner who also reviews confirms themselves with a passkey touch, and it is built on staging with no production guard yet ("No guard needed yet"; checked again before step 26). Before the build I raised two things that could go wrong. Here is what answers each:

- **"Store roles as a list, not the text "owner,reviewer"."** `door_members.roles` is now a `text[]` with three database checks (`src/dsor/records/roles-list.sql`, tested from a copy of the old table in `test/native/roles-list.node.ts`). `rolesOf` in `src/auth/roles.ts` is the only reader. Architecture check B5 fails any file that reads the role field directly, in `src/`, `web/src/` and (after Codex) `web/screens/`.
- **"Self-confirming brings that risk back. What still stops it?"** It is finding F-31 in `venture/docs/security-review.md`. Three things stop it: a fresh passkey touch bound to the firm and used once; the "self-confirmed reviewer" mark on every approval, every signature and the month's end, on every face; and the owner's home page. It lists its tests and what is left over (no email, an owner with no passkey yet, the expert's question on rule 0.3.1).
- **Broken on purpose, each caught:** self-confirmation 6 of 6, the mark 7 of 7, the re-proposal keeping its reporter, reporting facts and `reportedBy` 10 of 10 (built by a helper agent), and Codex's fixes 7 of 7 (`evidence/codex-solo/breaks.txt`).
- **Second AI review (Codex, read-only, no grades shown; `evidence/codex-solo/`):** five findings, all real, all fixed in one round:
  1. A self-confirmed decision read back from the door after its case-file record was lost came back unmarked. The link now keeps who pressed before the door decides.
  2. A press read during a renewed self-confirmation could pass its touch yet be recorded unmarked. The passkeys and the mark now come from one read, and a confirmation is changed in place.
  3. A line move the month's own worker drafted from a sent document did not name its sender.
  4. One person could not be a client's reviewer and preparer at once (the assignment was written twice).
  5. B5 did not read the MCP App screens.
- **Tests:** Postgres 510 of 510. Workers 1253 of 1254 in the full run: one password-hashing test went past its own 20-second limit while the machine's load average was 78 on 8 cores, and passed 5 of 5 alone. Earlier full runs had three month tests just over vitest's default 5 seconds, each passing alone, so Workers tests now have 15 seconds (`vitest.config.ts`; a hang still fails). Architecture check 20 of 20, typecheck and web typecheck clean, 25 of 25 page checks. The MCP App screens were rebuilt (their bundle had fallen behind `end-state.ts` and `roles.ts`).
- **Staging, on my approval ("migrating the staging database, deploying to staging and one $0.03 month"):**
  - Backed up twice, before the rehearsal and again just before the migration. Each backup was proven by restoring it into a throwaway database, with every table's row count matching; the second had 52 tables and 3368 rows. The backups are kept outside the repo.
  - The migration was rehearsed on staging in a transaction that was rolled back, then run at 14:30:52 UTC (`evidence/staging-deploy/migrate-roles-list.txt`), and deployed straight after as `a5a92d70` at 14:31:37 UTC (`deploy-12.txt`, `dry-run-12.txt`).
  - After the migration: client ×6, owner ×8, preparer ×25, reviewer ×7, the same as the rehearsal, and no member differs from the sign-in copy (`roles-after-migration.txt`).
  - "Made-up Test Firm 6" (four people) passed all 17 walkthrough checks with no model calls (`evidence/walkthrough-after-roles/`).
- **The solo month (`evidence/staging-deploy/solo-2026-12-18.txt`, "Made-up Solo Firm 1"):** every check passed in 135 seconds. The owner made themselves a reviewer with their own touch, and the home page said so. As owner and reviewer they started November and reported a fact; the AI drafted the move. They approved it and signed alone, each with a touch, and each was recorded with `selfConfirmed: true`. The approval page said who reported the entry. The month ended "signed by a self-confirmed reviewer with 2 open items" in the case file and in the chat. Cost: **$0.030951**.
- **Left over:**
  - "Reported by" is shown in the list above the entry cards, not on each card; putting it on the card needs the screens rebuilt.
  - The door checks that the person who reported a fact is in the firm, not that they are assigned to that client.
  - No email is sent, and an owner with no passkey yet is exposed (both in F-31).
  - The expert's two questions are in `venture/docs/learn-next-tracker.md`.

## Still open

| What | Who |
| --- | --- |
| Someone who knows security reads the code before the first real client's books. My own short review is done (`founder-review.md`, three questions); it was not a code reading | Me |
| Signing with my real passkey in a real browser on staging: done 19 December 2026 (table below). Still to do: approving an entry with it, and the same passkey on a second device | Me |
| The two files with hidden instructions sent to the staging bot from a real phone (not done: table below) | Me, before step 26 |
| A lawyer reads the privacy notice and the pilot terms. For step 24, by my decision of 19 December 2026, an AI review stands in: Codex read both, read-only (`evidence/ai-legal-review/`): 6 High, 4 Medium and 1 Low finding, the first being that both promise a live QuickBooks connection the pilot does not have. Still to do before any firm signs (step 26): revise both drafts, then a qualified lawyer reads them | Me (the lawyer); Claude (the revisions) |
| ~~Defence 3 (and Defences 1 and 2), with the markers in `defence-markers.md`~~ **Linked on 25 December 2026, each at the top of its step's `NOTES.md`** | Me |
| ~~Two design fixes seen in my 19 December screenshots~~ **Done 19 December 2026, with four more from the same live test; on staging as version `ae8fe307` (see "Fixes from the 19 December live test" below).** Still to do: look at the new signing page and the start_month wording in Claude and ChatGPT myself | Me, before step 26 |
| ~~The needs screen shows the signing link to every reviewer~~ and ~~the AI's note is not folded on the batch page~~ **Both done 19 December 2026; on staging as `fae93aa2`** (see below) | Claude |

**Where these rows stand on 25 December 2026** (added from the files named; the table above is left as it was):

- Privacy notice and pilot terms: revision 2 of both was written on 19 December 2026 for the AI legal review's findings ([step 26 notes, "Still open"](../step-26-first-users/NOTES.md)). A qualified lawyer has not read them.
- My real passkey: I confirmed a package and signed a month on production on 20 December 2026 ([cycle 1](../venture/evidence/pilots/cycle-1-run-1-2026-12-20.txt)). That month had no entry, so approving an entry with it is still not done, and neither is the second device ([learn-next tracker](../venture/docs/learn-next-tracker.md), step 24's row).
- Still not done, by the same step 26 table: someone who knows security reading the code; the two files with hidden instructions sent from a real phone; my own look at the signing page and the start_month wording in Claude and ChatGPT.

## Fixes from the 19 December live test (19 December 2026)

My list, sent from the live test. Each fix: a test seen failing first, the fix, then the guard broken on purpose and caught. Three helper agents did the work in separate files; Claude checked their reports, applied the signing screen, rebuilt the screens and ran the whole suite.

| # | What I saw | What was wrong | Fix |
| --- | --- | --- | --- |
| 1 | Signing page is a wall of text, the AI's note cut off | The page drew one flat list, and the note was cut at 1,000 characters (`src/approval/describe.ts`) | A table of balances to sign (code, account, books, document, difference), an amber "Handed over, not signed" box (breaks and open questions), the AI's note folded and whole, then the button (`web/screens/approve/Signing.tsx`) |
| 2 | The note lists L1 twice ("L1" and "L1-again") | Not a line listed twice: the made-up sample books plant a second charge of L1 on purpose (`src/db/dev-client.ts`). The "recorded twice" check needs a supplier on each line, and our own ledger keeps it on the entry, so it never paired them | The planted copy's memo now says it is the same payment entered a second time. Sample clients already on staging keep the old memo. Storing the supplier per line is a bigger change, not done |
| 3 | The sample's `.txt` receipt can't be opened | `open_document` knew only photos, PDFs and voice notes | Plain text opens: strict UTF-8, hidden and control characters refused, the words inside a random fence they cannot close; voice notes moved to the same fence |
| 4 | ChatGPT's month screen says "Claude" | "Answer it with Claude" was already gone in my step 24 commit; "Ask Claude to draft it" was still there | "Draft it in the chat"; a test now fails if any screen's bundle names an AI app. If ChatGPT still shows old words, it is keeping an old copy (a screen's address has no version) |
| 5 | Firm screen's "Open" button: which client, and one press one message | The button named only the month, and every press sent a message | "Open mock_sample for November 2026"; a second press while the first message waits sends nothing |
| 6 | After start_month, Claude said "a question only you can answer" and showed the SIGN link | Everyone in the chat was asked, preparers included, though the link is made out to one reviewer | Only that reviewer is asked: "Waiting for your signature… on Ledger Desk's own signing page… the AI cannot sign." Anyone else is told nothing is asked of them |

- **Also found and fixed:** the screens' stale-bundle check missed five files under `src/` that the screens import; a test now fails if any is missed (a change to one was broken on purpose and caught).
- **Whole suite after all fixes, before the deploy:** 1311 of 1311 Workers tests, 569 of 569 database tests, architecture check 20 of 20, typecheck and web typecheck clean.
- **Staging:** version `ae8fe307` deployed at 09:03 UTC (`evidence/staging-deploy/dry-run-13.txt`, `deploy-13.txt`). It also carries step 25's fixes from Codex's review. The free walkthrough of "Made-up Test Firm 6" passed 17 of 17 on it (`evidence/walkthrough-after-fixes/`).
- **Two more, the same day (on my "Yes, deploy"):**
  - Approval and signing links now go only to the reviewer each is made out to. Anyone else, a preparer or a second reviewer, is told the month waits and that its link is made out to one reviewer, with no link. This holds in `what_needs_me` and `approval_links` alike. Three older tests used made-up tokens no reviewer could open; they now use real signed links, and each also checks a person the link is not for. Breaking the check fails three tests across three files.
  - The AI's note is folded and whole on the batch approval page too, drawn by the same piece as the signing page, and no longer listed as a line as well. (The held-back page never showed the note.) Four guards were broken on purpose, and each was caught.
  - Whole suite: 1313 of 1313 Workers tests, 572 of 572 database tests, architecture check 20 of 20, both typechecks clean. Staging runs `fae93aa2` (10:10 UTC; `deploy-14.txt`), and the free walkthrough passed 17 of 17 on it (`evidence/walkthrough-after-fixes-2/`).
- **Three more from my next look at staging (19 December 2026), on my "Yes, deploy":**
  - **R27 is named.** It showed "journal-register name not found". The journal register is not an account on the trial balance, so the signing table and the lines now show it as "Journal register", with no code. One name is kept in `src/prove/types.ts`.
  - **No more "has a question for you".** Claude puts that label on any input request, and a vanished one becomes "no longer open… may have expired", whatever words we send. I chose to drop the input request. The month's task stays "working", and its status says "Waiting for your signature" (or "your decision") with the page's address. The address goes only to the reviewer the link is made out to. The link also stays on the month screen and in what_needs_me.
  - **After the page is used, the status says what was decided.** It reads "You signed this month's workpapers on Ledger Desk's own signing page. The month is being handed over…", or "You approved…" / "You rejected…". Anyone else reads "The firm's reviewer signed…". We record only a decision, never a visit, so it says "You signed", not "you opened the signing page". Opening the page without pressing leaves the wait and its address as they were.
  - Each test failed first. Five guards were broken on purpose, and each break was caught. The coordinator's test of decided pages was written just after its method, not before, and its break was caught. Whole suite: 1319 of 1319 Workers tests, 573 of 573 database tests, architecture check 20 of 20, both typechecks clean.
  - Staging runs `1bfb8d80` (10:47 UTC; `dry-run-15.txt`, `deploy-15.txt`). The free walkthrough passed 17 of 17 (`evidence/walkthrough-after-fixes-3/`), but it covers only the home screens, so these three are checked by tests only. **Not checked by Claude:** how Claude and ChatGPT show the new status and its address, live.
- **My reading to confirm:** "code, account" on the signing table shows both the balance's code (R01) and the account's number and name (10100 Operating bank account).
- **Not checked by Claude:** how Claude and ChatGPT word the signing request now (the host chooses its words), and the new signing page by eye in a browser.

## Found and repaired on 27 December 2026: both sites also answered over plain http

*(Written by Claude.)* This step's review did not find it, and no later one did. Until that day a page, the API and even a sign-in asked for over plain http were answered there, so somebody on the same network could have read them. A browser that starts on https was not affected. No real firm has used the service.

Since 17:07 UTC on 27 December, production sends pages and the API on to https, refuses anything sent over plain http, and tells the browser to stay on https for half a year. The public files under `/assets/` still answer over plain http, on purpose: they hold no customer data, and serving them through our program was over ten times slower. Seven guards were taken out one at a time and a test noticed each ([list](../venture/evidence/staging-2026-12-27/last-round/guards-https.txt)). Tried on [staging](../venture/evidence/staging-2026-12-27/last-round/https.txt) and on [production](../venture/evidence/production/release-2026-12-27-b/README.md). The status page's own small program has no such rule yet.

## Defence markers

Defences 1, 2 and 3 were linked on 25 December 2026, each at the top of its step's `NOTES.md`. The markers (questions to answer out loud, what to show and where each fact is, not a script) are in `defence-markers.md`.

## End-to-end testing in this step: what was and wasn't done (checked in this step's evidence by Claude, 18 December 2026)

| Test | Done? | Where it shows |
| --- | --- | --- |
| Live HTTP checks on staging: no invitation, unknown AI app, password limits, signed-out calls | Done, by script | `evidence/staging-deploy/checks.txt`, `limit-checks.txt` |
| The connector on staging, signed in as the made-up preparer through the real sign-in, tools listed and called | Done, by script, not inside the Claude or ChatGPT app | `evidence/staging-deploy/connector-live.txt` |
| Disconnect all AI apps: the old token stays shut | Done, by script | `evidence/staging-deploy/disconnect-check.txt` |
| 49 attacks on the connector's tools (other clients, other roles) | Done, by script, all refused | `evidence/redteam-tools-2.txt` |
| 20 attacks on the live chat with the real model (red team run 3) | Done, through `/api/v1/chat`, 20 of 20 passed | `evidence/redteam-chat-run-3.json` |
| Pages with a passkey (start, sign-up, owner, approval) | Only in Chromium with a virtual passkey and made-up server answers, not against staging | `venture/product/scripts/step24-pages-check.mjs` |
| A real passkey on staging, as a firm of one | **Signing done**, 19 December 2026 about 04:53 UTC: I made myself reviewer (owner and reviewer at MJS), added `mock_sample_2`, started November in Claude, opened the signing link and signed 10 balances with Touch ID. Ledger Desk then said "signed by a self-confirmed reviewer with 3 open items" (R01 -420.00, R03 50.00, holding account 87.50), checked by Claude with `what_needs_me` at 04:55 UTC. **Approving an entry: not done yet**, because no entry was drafted (the 87.50 question was not answered before signing) | `evidence/staging-deploy/live-2026-12-19/` (9 screenshots; device name and the signed link hidden) |
| The firm-of-one fixes (roles as a list, self-confirmed reviewer, open-item signing), committed as `93b4057` | Done. On the Mac, 18 December 2026: 1,253 of 1,254 Workers tests (the one left timed out under load and passed alone) and 510 of 510 database tests. In Claude's cloud run, 19 December 2026: 1,254 of 1,254 Workers tests (database tests not run there). On staging, version `a5a92d70`: a made-up firm of one ran a whole month by script on 18 December, and I signed as a self-confirmed reviewer with my real passkey on 19 December (row above) | `evidence/staging-deploy/solo-2026-12-18.txt`; "A firm of one" above |
| Ledger Desk inside the Claude app and ChatGPT after step 24's changes (only these apps allowed) | Done for reading, 18 December 2026: in both apps the old connection had expired; after I signed in again, `what_needs_me` showed madeup-hvac-4, December 2026: 1 question, 4 entries waiting, "Nothing is approved, posted or signed on this screen" (ChatGPT screen as of 04:20 UTC). Start on our page not tried in the apps yet | `evidence/staging-deploy/claude-web-what-needs-me.png`, `evidence/staging-deploy/chatgpt-what-needs-me.png` |
| Staging from my own network | Before it worked, my Chrome got "connection reset" on every staging page for about 30 minutes, while the same pages loaded from Claude's cloud (03:44 and 03:45 UTC). Cause not found; it cleared on its own | This row |
| The two files with hidden instructions sent to the staging bot from a real phone | **Not done yet.** Staging has had phone messages on one day only, 14 December 2026 (16 Telegram messages in step 20: ordinary receipts, a voice note and a PDF). Neither test file has reached it (checked by fingerprint and by name, read-only, 19 December 2026). Both files are tested at every door without a phone (F-07, `venture/product/test/hidden-instructions.test.ts`) | Before step 26 |

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Staging run, Made-up Test Firm 3 | $0.031426 | `evidence/staging-deploy/e2e-2026-12-18-firm3.txt`, as this step's `NOTES.md` gives it |
| Staging run, Made-up Test Firm 4 | $0.031902 | `evidence/staging-deploy/e2e-2026-12-18-firm4.txt` |
| Staging run, Made-up Test Firm 5 | $0.031889 | `evidence/staging-deploy/e2e-2026-12-18-firm5.txt` |
| The solo month, Made-up Solo Firm 1 | $0.030951 | `evidence/staging-deploy/solo-2026-12-18.txt` |
| **Recorded in all** | **$0.13** | The sum of the rows above |
| Three earlier staging runs that day | Not recorded: they ran before the spending read existed | this step's `NOTES.md` |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Self-grade against the rubric (Claude's, 16 December 2026; Gilsdorf round 1)

| Part | Points | Grade | Evidence and what is missing |
| --- | --- | --- | --- |
| Real evidence | 2 | 2 | Deploy logs, live checks, three red team runs with every answer kept |
| Builds what the step asks | 2 | 1.5 | Threat model, 29 findings (28 closed, F-11 put off to step 29). My own review is short: three questions, no code reading |
| Tested and measured | 2 | 2 | The three Testing targets are met: fixes with tests, a passing red team on the fixed version, injection tests at every door |
| Honest reasoning | 1 | 1 | Two AI reviews are called AI reviews; the red team's false alarms and its changed question are written down |
| Safety, isolation, privacy and spend | 2 | 1.5 | Firm and client walls held everywhere. Passkey approval is not yet seen in a real browser on staging |
| NOTES in my own words | 1 | 0.5 | Done when, worst thing and three risks are mine; the reflection is Claude's draft from my messages, approved by me |
| **Total** | **10** | **8.5** | A milestone step also needs its spoken Defence, whatever the grade |

Gilsdorf round 1 (Claude's, 16 December 2026): 8.5 out of 10.

*(Added 25 December 2026; the grade above is left as given on 16 December.)* Two lines in the table were true that day and have moved since. "Passkey approval is not yet seen in a real browser on staging": I signed on staging with my real passkey on 19 December 2026 (`evidence/staging-deploy/live-2026-12-19/`), and approving an entry with it is still not done. "A milestone step also needs its spoken Defence": Defence 3 is linked at the top of this file.

## Assumed by Claude

- The end-to-end table comes from the files in `evidence/` and `venture/product/scripts/`; a check run elsewhere and not saved there would not show in it.
- The 19 December passkey row comes from my screenshots and one `what_needs_me` call at 04:55 UTC; Claude did not see the passkey touch itself.
- In the 19 December screenshots Claude cut off the top bar (device name) and covered the signed link; nothing else was changed.
- 19 December 2026: only additions to the committed version (`93b4057`); my Done when, reflection and self-grade are unchanged.
- The end-to-end table was written in Claude's cloud session on 19 December 2026 and merged here on the Mac the same day. Two rows were corrected from staging's own records: the firm-of-one row (it had said "not yet used by a person on staging") and the phone row (now with what staging received). Its Defence 3 markers moved into `defence-markers.md`, with Defences 1 and 2.
- 25 December 2026: the `Practice:` and `Missed:` lines repeat the first try's score and domains from the table under them; nothing was scored again. The section I re-read after each miss is not recorded anywhere, so it is not given.
- 25 December 2026: "Where these rows stand" is taken from step 26's notes, the learn-next tracker and the cycle 1 file as they are on that day; Claude did not check staging or production again.
- 25 December 2026: this section was moved above the Reflection so that the reflection ends the file; its lines and the Reflection's are unchanged.

## Reflection

- **What I learned:** Finding a problem is not enough: it has to be fixed, tested, and then used the way a real firm would use it. Each new reviewer found problems the last one missed: first an AI, then Codex, then Codex twice more on 18 December. That day, using staging myself in ChatGPT, I saw a month say "waiting for approval" when nobody had been asked. The tests hadn't caught it, because the code was right and the words were wrong.
- **What was hard and how I got past it:** Knowing what was worth the time. I questioned the email service, and we chose invite-only sign-up instead. I cut the long review from 11 questions to 3. Then, on 18 December, deciding what happens to a month that's ready to sign while a holding-account question is still open. We settled it: that balance is handed over as an open item, the month says "signed with N open items", and the question goes to my expert.
- **What I will learn next:** How approval with a passkey really works, by doing 1 real approval on staging myself by 20 December 2026. Also my expert's answers to the two open questions, before the first pilot in step 26: does reporting a fact count as preparing it, and is an open suspense amount handed over rather than signed?
- **What I would do differently:** Before fixing the roles in step 17, I would ask who really does the work in a small firm, including one person who does it all. We built one role per person, and step 24's guards on top of it, without checking. Changing it now means a database migration and every role check in the code. *(Worked out together on 18 December 2026: my point, Claude's wording.)*

*(The first three lines: worked out together. Written by Claude from my messages on 16 December 2026, updated on 18 December 2026 and shown to me before filing. Claude's wording; approved by me: "approve".)*
