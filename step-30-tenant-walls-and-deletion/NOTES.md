# Step 30 notes

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

**Done when** (my choice, C, 22 December 2026): Step 30 is done when:

1. the cross-firm suite covers every store in stores.md and passes in CI, and a made-up firm has been deleted on staging and on production, with a record saying nothing is left except the copies deletion.md lists;
2. a trick document can't reach another firm's data, a deleted firm leaves no copy we haven't listed, and a deletion stopped halfway finishes on the next run, each shown by a test that failed first, and on staging.

*(I chose C, both.)*

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## What we did

From this step's files and runs, 22 December 2026. Made-up firms only, on staging and production.

| Part of the step | What there is now | Shown by |
| --- | --- | --- |
| Every store listed | Each store with its tenant key, its test and how it is deleted | [`stores.md`](../venture/product/docs/stores.md) |
| Cross-firm suite | Every firm table, files and logs, the firm's coordinator, each client's connection, and the injected-invoice attack; runs in CI with the other tests | `venture/product/test/cross-tenant/` |
| Each client's own connection | Sealed per firm and client; another firm's or client's key opens nothing | `src/dsor/connections.ts`, `test/cross-tenant/connections.test.ts` |
| Deleting a firm | Two stages. Content within 30 days of the export; the approval record kept with private words erased, then deleted 30 days after the content stage finished. An erasure record is appended to each case file; nothing is rewritten | [`deletion.md`](../venture/product/docs/deletion.md), `src/deletion/` |
| Deleting one conversation | Its storage, its place in the firm's list and its record | `scripts/delete-conversation.sh` |
| A firm that left says so | A person of two firms who picks the one that left is told it left (my pick A, 22 December) | [failed first](evidence/left-firm-message-fails-first.txt) |
| Guards broken on purpose | 21 of 21 noticed by a test | [`guards-broken.txt`](evidence/guards-broken.txt) |
| Tests | Workers 1,620 passed, database 693 passed (694 at the tag, counted on 25 December 2026; see the note under "Assumed by Claude"), architecture check passed (22 December 2026) | run on the founder's Mac |

## Three things that could go wrong

*(My picks A, D and F, 21 December 2026, before the build.)*

| My fear | What the review and the code say |
| --- | --- |
| A: a trick document makes the AI fetch another firm's data | The injected-invoice test sends the AI a document asking for another firm's client. The door refuses it, because the firm comes from the sign-in and the client from the person's assignment. Codex found nothing here. Breaking the store's firm and assignment check makes the test fail |
| D: we say "deleted" but a copy survives | Codex's biggest group of findings (high 1, 2 and 5; medium 8). A leaving firm could still be used and new rows written behind the deletion; a Workflow whose state could not be read was counted as stopped. Both fixed. Copies we still can't delete are listed in `deletion.md`, including our own backups on the Mac, which wait for my open choice |
| F: the delete script stops halfway and nobody knows what's left | Each store is recorded as done before the next starts, and a second run skips what is recorded and finishes the rest (test "fear F"). Codex found that a Cloudflare failure could still read as done (medium 1); now each failure is its own line, and the run is not finished until the Worker has cleared Cloudflare |

## Second review (Codex)

Codex read the step without Claude's grades on 22 December 2026 and found 14 things ([review](evidence/codex-review/round-1.md)), 5 of them high. Claude checked each against the code. One fix round, as agreed.

| # | Finding | What we did |
| --- | --- | --- |
| H1 | A leaving firm could still be used, by a person of two firms or an AI app, and new rows written behind the deletion | Fixed: from the moment deletion is asked, the database hides the firm's rows from the app; the leaving firm's AI app yeses are deleted by firm |
| H2 | A Workflow whose state could not be read was counted as stopped; files were cleared before Workflows stopped | Fixed: an unread state counts as unsure and the store is not recorded as done; Workflows first, then files, conversations, coordinator |
| H3 | The eraser role could change rows with no open run, and sign-in rows of any firm | Fixed: the eraser reaches only the firm it is erasing while its run is open; sign-in is deleted only through one function with a fixed list of statements |
| H4 | A stored Workflow ID was not checked against its firm before being stopped | Fixed: only the firm's own Workflow IDs are stopped |
| H5 | Deleting one conversation left its attachments; chats from before this step were missed | Partly. Documented, not built: a conversation's files stay as the client's evidence until the firm leaves, and chats from before step 30 are listed (`deletion.md`). Before step 30 every firm was made up. **Built on 27 December 2026**, see the end of this page |
| M1 | A Cloudflare failure could still read as done; retries could stall behind failing runs | Fixed: each failure is its own line, and the runs with fewest failures are tried first |
| M2 | The 30 days to the proof stage counted from the ask, not from the content stage's finish | Fixed in the database |
| M3 | The run record keeps the conversation's name and free-text notes | Left and documented: the name holds only IDs |
| M4 | A person of two firms lost their whole session | Fixed: their session stays, with the active firm cleared; tested |
| M5 | Deletion was skipped if the scheduled job failed | Fixed: deletion runs after the scheduled job whatever happens |
| M6 | The proof check and the report might not see the record on Neon | The report now reads as the eraser and ran on staging and production. The proof stage has not run live (it waits 30 days) |
| M7 | The suite's exemptions were too wide; one guard break did not break the real rule | Narrowed to one table the app never reads; the break now changes the real rule. The fixture's missing foreign keys were not changed |
| M8 | Unused link codes, Mac backups and test branches were not in the privacy notice | Listed in `deletion.md` and the notice; the purge of link codes is built since step 33 and on production since 23 December 2026; backups wait for my choice |
| L1 | No NOTES, no customer request procedure | This file; "How a firm asks" added to `deletion.md` |

## On staging, 22 December 2026

- Backup proven before the database change (64 of 64 tables), change rehearsed and rolled back, then added ([evidence](evidence/staging/)).
- "Made-up Test Firm 30" made, a month run end to end, then deleted: 282 rows in 29 tables before. Content stage in the database, then the Worker's 03:01 UTC run cleared Cloudflare; the second run said "Finished: every store checked, nothing left" ([run 1](evidence/staging/delete-firm-30-content-1.txt), [run 2](evidence/staging/delete-firm-30-content-2.txt)).
- After fix A: the firm that left says so; the owner's other 17 firms answer normally ([check](evidence/staging/left-firm-message-2026-12-22.txt)).

## On production, 22 December 2026

- Backup proven (64 of 64), rehearsed, the two step 30 database parts added ([evidence](evidence/production/db-release-2026-12-22.txt)); deployed, then redeployed with fix A (version 706e9ebe).
- A new made-up firm, "Made-up Deletion Test 30", was made with the rehearsal firm's made-up people and deleted: 95 rows in 11 tables before. The database part is done; Cloudflare waits for the 12:00 UTC run.
- Rehearsal Firm 1 still works for both its people ([check](evidence/production/left-firm-message-2026-12-22.txt)).
- **Deletion finished at 13:18 UTC, after the tag** ([run 3](evidence/production/delete-test-30-content-3.txt)): "Finished: every store checked, nothing left." The check at 12:50 UTC ([run 2](evidence/production/delete-test-30-content-2.txt)) had said "Not finished": the content was gone, but two sessions pointed at the firm again. The likely cause is our own check of the "has left" message, which signed in two people of two firms after sign-in was cleared. The app refuses them for that firm. The script cleared sign-in only once, so it could never finish, and the proof stage would have stopped the same way. Fixed with two tests that failed first ([evidence](evidence/sign-in-sweep-fails-first.txt)).

## What is not shown

- **The proof stage on a live database:** it waits 30 days after the content stage.
- **Deleting a real firm:** there is none (0 real firms).
- **Provider copies:** Workers Logs, Workflows, Durable Object recovery, Neon history and Anthropic's own retention are the providers' figures, listed with their links in `deletion.md`, not tested by us.

## Practice questions

Answered by me without AI on 22 December 2026, marked by Claude against the answers in this step's README.

**Practice: 7 of 11.** Right: 1, 4, 6, 7, 8, 9, 11.

Missed, all Domain 4 (4.7 Multi-Tenant Data on Neon and Better Auth):

- 2: I chose B and C; the answer is C and D (lineage makes deletion complete; where the guarantee stops is stated, not hidden).
- 3: I chose D; the answer is A (an append-only record honours deletion with an erasure record).
- 5: I chose A; the answer is B (every store carries the tenant key and is tested; a bucket's name doesn't wall companies apart).
- 10: I chose C; the answer is D (find every copy, delete each, state the limits, then prove it; the proof comes after the deletion).

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Model calls | about $0.04 | this step's `NOTES.md`, grade table |
| **Recorded in all** | **about $0.04** | The row above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Built on 27 December 2026: a conversation's files

*(In the code and its tests, and on staging since 27 December 2026. On production since the same day too ([record](../venture/evidence/production/release-2026-12-27/README.md)). Deleting a conversation's files [was not tried live](../venture/evidence/staging-2026-12-27/README.md): it needs a real phone on Telegram.)*

- Deleting one conversation now deletes the files it sent, unless something needs them: an entry, a question, a workpaper or the case file names the file, or somebody else sent it too. So the evidence for the books stays, and a photo that backs nothing goes. The rule is in [`deletion.md`](../venture/product/docs/deletion.md#one-conversation).
- Nothing new can lean on a file that went, also when both happen at the same moment.
- It covers WhatsApp and Telegram, which are both off on production. A file from before this release stays until the firm leaves, because nothing says which conversation sent it.
- Eight tests on a real Postgres: `venture/product/test/native/conversation-files.node.ts`. Each new guard was broken on purpose, and the test written for it noticed ([output](../step-47-enterprise-ready/evidence/guards-27-dec.txt)).
- The notes were also wrong about unused link codes: they have been deleted every night since step 33's part went to production on 23 December 2026.

The grade below was not changed.

## Gilsdorf grades (graded by Claude)

One round, 22 December 2026, against the rubric, after the Codex fixes, fix A and pick 1a. Provisional: three lines move when the items in brackets are done.

| Rubric line | Grade | Evidence |
| --- | --- | --- |
| Real evidence (2) | 1.5 | Staging: a made-up firm made, run for a month, then deleted with "nothing left". Production: database part deleted, both people still working in their other firm. (Production's Cloudflare part waits for the 12:00 UTC run, then 2) |
| Builds what the step asks (2) | 1.5 | Every checklist item is built. Deleting one conversation leaves its files, kept as the client's evidence until the firm leaves; written in `deletion.md`, not built |
| Tested and measured (2) | 1.5 | Workers 1,620 and database 694 tests pass; 23 of 23 guards broken on purpose were caught; the new tests failed first. (The suite has not yet run in CI on this branch: the pull request will show it, then 2) |
| Honest reasoning (1) | 1 | The copies we can't delete are listed with their providers' own pages; the false message found on production was fixed, not hidden; 1a's gap (no timer) is written down |
| Safety, isolation, privacy, spend (2) | 2 | Made-up firms only; a cross-firm leak fails a test in every store; deletion on production only for a firm Claude made for it; about $0.04 of model calls |
| NOTES in my own words (1) | 0.5 | Reflection written on 22 December 2026, chosen and combined from Claude's options, so 0.5, not 1. Interview answers drafted by Claude and confirmed. |

Total now: **8/10** (pass is 7). With production's Cloudflare part and CI done: up to 9.5.

After the tag (22 December 2026): production's Cloudflare part is done and shown above, so Real evidence would be 2. The rest of this table was not graded again.

*Added 25 December 2026:* the other bracket is done too. GitHub ran the suite on pull request 7's last commit `14af9dc` on 22 December 2026 at 09:21 UTC and it passed ([run](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51019798419/job/157516638591)); the pull request was merged at 09:26 UTC as `e984a15`, the commit that `step-30-done` points to. By the table's own brackets the lines would be 2, 1.5, 2, 1, 2 and 0.5, which add up to 9/10, not the "up to 9.5" written above. No new grading round was run.

## Close interview

1. **The problem:** a firm that leaves needs proof that its clients' data is gone from every place we kept it, and a plain list of what stays and why.
2. **Who has it:** the firm's owner or admin, when the firm leaves us or when one of its clients ends the engagement.
3. **Why me:** we built every store, so only we can list each one and delete from it, and our tests prove the walls between firms.
4. **What I don't know yet:** how long accountants must keep working papers. If it is years, our 30 days could break their duty unless they take the export; a qualified accountant must confirm. And whether firms want one client deleted, not only the whole firm.
5. **What scares me:** saying "deleted" while a copy survives in a place we didn't list, such as a provider's log or our own backup.

**What we agree on:**
- Deletion is part of what a firm buys: the proof of what went and what stays.
- The firm, not us, is the one who asks, and it takes its export first.
- Our edge is that we know every store and test each one.
- A true list of exceptions is better than a promise with no exceptions.
- The biggest risk is a copy we didn't list.

**Three biggest unknowns:** how long working papers must legally be kept (accountant to confirm); whether firms need one client deleted on its own; whether providers' copies (logs, model companies) really go when their pages say.

## CI on the pull request

The first run on pull request 7 failed in one test from step 24 (`test/long-work/start-confirm.test.ts`), not in step 30's code. The test checks that the reply holds no 8-character go-ahead code. The random fence around returned text came out as `returned-01421538`, all digits by chance, and the check matched the fence itself. All digits happens in about 2 runs in 100 ((10/16)^8). The test now takes the fence out before checking. A real code in the reply is still caught (checked by hand on 22 December 2026). [Failed run](https://github.com/mjunaidca/ledger-desk-ai-native-startup/actions/runs/51018089799/job/157510864263?pr=7).

## What we would do differently

*Drafted by Claude, confirmed by Muhammad on 27 December 2026.*

We would list every place that holds a firm's data before building the delete. We would also test early with a person who belongs to two firms, because that case showed a false message as well.

## Assumed by Claude

- The Codex finding counts and what each fix did are summarized from the review file and the code; the fix descriptions are Claude's.
- "Tests" figures are from runs on 22 December 2026 on the founder's Mac, before any commit; CI will run them again on the pull request.
- 25 December 2026: CI did run them, green, on pull request 7 (link under the grades). The database test count is written as 693 in "What we did" and 694 in the grades table. Claude ran the database tests on the commit of `step-30-done` (`e984a15`) on 25 December 2026, on PostgreSQL 17: 41 files, 694 tests, all passed (679 in the first run, and 15 in two files run again after the web packages were installed). So 694 is the count at the tag. The 693 is what the Mac run of 22 December recorded and is left as written; that run's commit is not recorded. The practice and total lines were reworded ("Score" to "Practice", "8 of 10" to "8/10") so the academy's checker finds them; the numbers are unchanged.

- (27 December 2026) "On production since 23 December" for the link codes is read from step 33's release record; production's database was not looked at again.

## Reflection

1. **What I learned:** A firm's data lives in more places than the database, so listing every store first is what makes a deletion promise true. And deleting is harder than storing: every copy needs its own way to delete and its own proof.
2. **What was hard, and how I got past it:** A deleted firm still showed up with a false message for a person in two firms. I got past it by testing on production with a made-up firm, and fixing it with a test that failed first.
3. **What I will learn next:** How to delete one client without deleting the whole firm, with 1 working test by 31 January 2027.
