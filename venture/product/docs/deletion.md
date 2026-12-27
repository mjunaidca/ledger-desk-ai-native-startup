# Deleting a firm that leaves, and one conversation (step 30)

How Ledger Desk deletes what it holds for a firm, what it keeps and for how long, and the copies it cannot reach. The stores themselves are listed in `stores.md`; this page is the procedure and the promise.

## The promise (the founder's choice, 21 December 2026; wording drafted by Claude, not yet confirmed by the founder)

> When a firm leaves, it first takes an export of its workpapers, case files and approved entries. Within 30 days we delete its clients' figures, documents, chats and names. The record of who approved and signed what is kept, with everything private in it erased, for another 30 days, for the firm's admin; then it is deleted too. We confirm each stage in writing. This covers everything we hold, except the copies listed under "What stays elsewhere" below.

The second 30 days are the shortest time, not the longest: the founder starts the last stage by hand (below), so a late start keeps the record longer. The privacy texts say so since 26 December 2026.

The decision and the founder's first and final picks are in `../../docs/decision-log.md` (step 30 row). The founder's one-line reason is not given yet.

## The two stages

| Stage | When | What happens | Who runs it |
| --- | --- | --- | --- |
| **Content** | After the export is given, within 30 days of the firm leaving | Every firm table except the lineage is deleted. The lineage (firms, members, assignments, matters, approvals, decisions, signatures, workpaper marks) is kept with its private parts erased: proposals' subjects and bodies, approvals', decisions' and workpapers' bodies, transitions' causes and results, and case records' bodies all become `erased`. Each matter gets one new `erasure-` record saying so. Sign-in: invitations, sessions, app tokens, passkeys and accounts of people who work for no other firm are deleted, so nobody can sign in to the firm. In Cloudflare: every file under `evidence/<firm>/`, every conversation the firm opened, its months' Workflows still running, and the firm's coordinator object | The founder, with `scripts/delete-company.sh --stage content`; the Worker clears Cloudflare at its next scheduled run |
| **Proof** | At least 30 days after the content stage finished | Everything left for the firm is deleted, the lineage too, then the firm's people (only those who work for no other firm), members and the organization | The founder, with `scripts/delete-company.sh --stage proof`. The database refuses it earlier (`TOO_EARLY`) |

What remains after the proof stage: the two deletion tables' rows for that firm (`deletion_runs`, `deletion_steps`), which say which store was deleted, when, how many rows it had and how many were left. They hold the firm's ID and no client data. They are the written confirmation.

## How a stage runs, and what happens when it stops halfway (fear F)

1. `startRun` records the run once per firm and stage. Asking twice gives the same run. **From that moment the firm is locked:** a restrictive rule on every firm table (`firm_not_leaving`) lets no request, connector call or scheduled job of the Worker read or write any of its rows, so nothing new appears behind the deletion, and a person who also works for another firm reaches only that firm.
2. Each store (one table, or one group of sign-in rows, or one Cloudflare store) is deleted or erased in its own transaction, and that same transaction writes the store's line in `deletion_steps`. A store is done and recorded together, or neither.
3. A store already recorded is skipped. Run the script again after any stop and it goes on from where it stopped. No store is done twice: `deletion_steps` has one line per run and store, and refuses changes.
4. A sweep: if any row reached a store after it was cleared (a request admitted in the moment before the lock), the store is cleared again and recorded as its own `db:sweep:N` line.
5. The check at the end counts every table that should be empty, the ways to sign in, and whether the Worker has recorded the `cloud` line. Only when nothing is left does it write `finished`. Until then the script prints `LEFT` and `WAITING` lines.
6. Once a run is finished, the eraser sees none of that firm's rows again.

The activity log and the access lists (step 33) are kept at the content stage and deleted at the proof stage, with the record of who approved and signed.

## The guards in the database

- Only the role `firm_eraser` may delete from the case file, approvals or the lineage, and only for the firm named in `app.erasing`, and only while that firm has an open run (`erasing_this`, used by both the table rules and the append-only guards). The role cannot log in; the Worker's login cannot become it.
- Sign-in's tables have no firm column, so the eraser has no right on them at all. Its one way in is `deletion_sign_in`, which takes the firm from `app.erasing`, needs its run open, and runs one of a fixed list of statements. A person who also works for another firm keeps their account, passkeys, sessions (which stop pointing at the firm that left) and their apps' yes for the other firm.
- The Worker may only call two functions: one that lists runs waiting for Cloudflare, and one that records a store whose name starts with `cloud`. It cannot record a database store as deleted (`NOT_CLOUD`).
- `TRUNCATE` stays refused on every guarded table, for everyone.
- The deletion tables cannot be changed or deleted, by anyone but the owner.

## One conversation

`scripts/delete-conversation.sh --firm <firm> --branch <branch> --conversation <name>` records a run for that conversation alone. **Its files:** a file is kept once for each client, however often it is sent. When the conversation goes, a file it sent goes too, unless something needs it: an entry (a rejected one too), a question, a workpaper or the case file names it, or another person or another conversation sent it as well. A file that goes can't be brought back; whoever needs it sends it again. This covers files that came in through WhatsApp or Telegram, which are both off on production, from the release that follows 27 December 2026. A file from before that release has no line saying which conversation sent it, so it stays until the firm leaves. The run's record keeps the conversation's name, which holds the person's, client's and month's IDs, never a name or figure. At its next scheduled run the Worker clears that conversation's object (its chat, tool calls and drafts not sent) and takes it off the firm's list; running the script again shows the run finished. It opens no table to the eraser and touches no other conversation; a name that is not the firm's own is refused both by the script and by the Worker.

## The Worker's part, and when it runs

Order: the firm's months still running are stopped first (only Workflow IDs that are the firm's own), then its files, then its conversations, then its coordinator. A store that can't be cleared, or a Workflow whose state can't be read, gets its own line named with the time (`cloud:r2:failed-<time>`), and nothing after it is cleared until a later run succeeds. A store cleared gets the store's own name. The scheduled job and the deletion are independent: the deletion runs even when the job before it fails, and runs that failed least are tried first.


When this was built the account was on Cloudflare's Free plan, which allows five scheduled triggers per account, and staging and production already used four, so no new schedule was added. The Workers Paid plan the account is on now allows [1,000](https://developers.cloudflare.com/workers/platform/limits/) (opened 25 December 2026); the three runs were left as they are. The Worker clears Cloudflare at the end of each existing scheduled run: 03:00, 12:00 and 18:00 UTC. A firm's deletion therefore takes up to about 15 hours longer than the script alone. Each Cloudflare store is cleared, listed again, and recorded with its counts; if it is not empty, it is recorded as `could_not` and the next run tries again.

## What stays elsewhere (the exceptions in the promise)

| Copy | How long | Source, opened 22 December 2026 |
| --- | --- | --- |
| Cloudflare's restore of a conversation or coordinator object | Up to 30 days after it was cleared | [Durable Objects, point-in-time recovery](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/) |
| A finished month's Workflow record (short answers, no documents), and a finished weekly learning run's (step 43: IDs and counts) | 7 days on the Workers Paid plan unless we set another time, and 30 days at most (it was 3 days on the Free plan). Opened 25 December 2026 | [Workflows limits](https://developers.cloudflare.com/workflows/reference/limits/) |
| A message waiting in the queue `month-events` or its failed queue (the firm's ID and which event, no figures) | 4 days on the Workers Paid plan unless we set another time, and 14 days at most (it was 24 hours on the Free plan). Opened 25 December 2026 | [Queues limits](https://developers.cloudflare.com/queues/platform/limits/), [queue settings](https://developers.cloudflare.com/queues/configuration/configure-queues/) |
| Worker logs (IDs, no client figures, tested) | At most 7 days | [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) |
| AI Gateway log (model, cost, time, job number) | Not checked yet | Unverified, see below |
| Neon's own history of the database | 6 hours on the Free plan | [Neon history window](https://neon.com/docs/postgres/backup-restore/history-window) |
| Anthropic's copy of what the AI worker was asked and answered | Within 30 days, with exceptions such as flagged content | [Anthropic, how long we store data](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data) |
| WhatsApp and Telegram messages people sent | Their own terms; we can't delete them | Not opened for this step |
| What our tools showed in a person's Claude or ChatGPT chat | That person's account; they can delete it | Not opened for this step |
| **Our own backup files on the founder's Mac** (`~/ledger-desk-backups/`) | **30 days** from the day each was made (founder's pick 1a, 22 December 2026). Each new backup deletes the ones older than 30 days (`scripts/prune-backups.mjs`, tested). If no backup is made for a while, old files wait for the next one: no timer on the Mac is built | Ours |
| **The founder's own Neon branches** made for tests | 30 days, deleted by hand, checked at each step's close (same pick) | Ours. Not checked by a test; Neon's tool was not reachable on 22 December |
| A code sent to link a WhatsApp or Telegram number, not used | Deleted 1 day after it expires, in the 03:00 UTC run (step 33, `retention.md`; on production since 23 December 2026) | Not a firm's data (no firm yet), but a person's number |
| **Neon's own backups** | 30 days, by its own page (found 23 December 2026; not in this list before) | [Neon compliance page](https://neon.com/docs/security/compliance) |
| Conversations opened before step 30 | Their coordinator was not told about them, so the deletion does not find them, except each month's own conversation | Before step 30 no real firm existed: every firm on staging and production is made up |

## Choices made by the founder

1. **Backup files on the Mac and test branches:** (a) deleted once older than 30 days, so the promise holds for our own copies too. Chosen 22 December 2026 ("1a"); its cost is that we can't roll back further than 30 days. Reason: not given yet.
2. **The retention choice:** Claude's reading of "b 30 adays admin cgannge ptromise" was confirmed on 22 December 2026 ("retention choice makes sense"). Reason: not given yet.

## Unverified (a belief a decision rests on, and the step that checks it)

- How long the AI Gateway keeps its log for our gateways. Step 31 or the next release that touches the gateway.
- Whether any law makes us keep billing records past 30 days. Step 37 (get paid), when billing exists.
- That Cloudflare deletes an object's past states once it has been cleared and 30 days pass. The page says restore reaches back 30 days; it does not say more.

## How a firm asks

A firm's admin writes to our contact address (on the privacy notice sent to the firm) asking for its export and then its deletion. The founder gives the export, runs the content stage with the date it was given, confirms in writing with the script's record, and runs the proof stage 30 days later. No page for asking exists yet.

## What a person of two firms sees (found on production, fixed 22 December 2026)

From the moment a firm's deletion is asked for, the app can read none of its rows. Until the proof stage deletes the organization, the firm still appears in the firm list of anyone who also belongs to another firm. Choosing it used to answer "Your membership is being updated. Try again in a moment.", which was not true. The founder chose to fix it (pick A). It now answers "This firm has left Ledger Desk and its records are being deleted. Choose another firm." on the web, and "... Connect again with another firm." to an AI app. The check uses `firm_leaving`, which already existed, so no new database file was needed. Tests: `test/tenant/tenant.test.ts` and `test/mcp/sign-in.test.ts`, in memory and again over Postgres (`test/native/auth-postgres.node.ts`); both failed first (`evidence/left-firm-message-fails-first.txt`). Live: staging version f51902ac and production version 706e9ebe (`evidence/*/left-firm-message-2026-12-22.txt`). The firm is still listed; hiding it from the list was not built.

**Signing in again to a firm that left (22 December 2026).** A person of two firms can still choose the leaving firm until the proof stage removes it. The app refuses them, but their session points at it again. Each run now clears such pointers and records it as `auth:sweep:N`, in both stages.

## What the worker learned (step 43, 24 December 2026)

- **Deletion covers it.** All nine tables (`experience`, `experience_items`, `dreams`, `lesson_candidates`, `lesson_cases`, `lesson_gate_reports`, `lesson_asks`, `memory`, and `procedure_drafts` since 27 December 2026) are deleted at the content stage. The tests fill every one for two firms, delete one firm and find none of its rows left. Who approved a lesson goes at that stage too, not 30 days later with the approvals.
- **A draft procedure in the rulebook's record is not deleted with the firm.** It holds our own step names and rule numbers, how many months showed them and a random ID. It names no firm, client, month or person, and the ID leads nowhere once the firm's rows are gone.
- **A leaving firm gets a copy of its approved lessons.** The founder accepted this on 25 December 2026. There is no export tool, so the copy is made by hand, as for the rest of the export: for each lesson its client, its sentence, its account, who approved it and when. The privacy notice names the lessons in that copy since 25 December 2026. The promise above keeps its older words, without them.
- **Not stopped:** the Worker's part stops the firm's running months, not a weekly learning run already going. From the moment the deletion is asked for, the database shows that run none of the firm's rows and takes none from it. It can't ask a model anything new either, because the note it must save before each question is refused. A question already sent is still answered, and the answer is not kept. Until the proof stage, a new run may also start each week for the firm; it finds no clients and does nothing.

## Billing (step 37, 23 December 2026)

- Our billing rows go with the firm's other rows. **Unverified:** whether a law makes us keep records of bills, and for how long. A lawyer or accountant answers before the first real bill.
- **Not done yet:** Stripe keeps its own copy of the firm's bills and the owner's email. Nothing here deletes it, or stops a bill already sent.

## Assumed by Claude

- (25 December 2026) The founder said that production's Cloudflare account is on the $5 Workers Paid plan; Claude did not open the account. On that plan a finished Workflow record and a waiting queue message are kept longer than on Free, and both stay inside the 30 days of the proof stage even at Cloudflare's longest times (30 days and 14 days), so the promise and the date of the proof stage were left unchanged. The times set on the account itself were not read.
- "Within 30 days" starts on the day the firm asks for deletion after taking its export; when it starts is question 1 in `../../docs/privacy-notice.md`.
- The record of who approved and signed is kept 30 days for the firm's admin, as the founder chose; what the admin can read of it in that time is the lineage with private content erased, read through the founder on request. No page for it exists yet.
- People who belong to another firm keep their sign-in and are only removed from the leaving firm.
- (After Codex's review, 22 December 2026) The lock on a leaving firm starts when the run is recorded; a statement already running at that moment may still finish, which the sweep catches.
- Three scheduled runs a day are often enough for a promise counted in days.
- (24 December 2026) The learning run's lines are read from the code; no test starts a deletion while a learning run is going.
- (22 December 2026) Showing the leaving firm in the list with a true message is enough until the proof stage removes it; hiding it would mean changing sign-in's own list call.
- (22 December 2026) A backup made just before a firm is deleted can hold its data for up to 30 days after, and longer if no new backup is made; deleting on each backup, not on a timer, was judged enough while the founder backs up at every release.
- (27 December 2026) A record that names a file anywhere keeps it, because a file kept too long is put right when the firm leaves, and one deleted too early can't be.
