# Step 20 notes

**Done when (my draft 2, 14 December 2026; blanks filled with my 00:39 UTC answers, confirmed 01:18 UTC):** Step 20 is done when a person signs in to firm using an auth server and runs the processes from steps 18 and 19 through it; a person from firm B trying to login and get firm A data three ways is refused; a Telegram message with a photo, a PDF and a voice note becomes a proposed entry in the right client's month, with the file kept as evidence and the voice note's text saved beside it; and all tests pass on my Mac. (WhatsApp moved to my learn-next, 14 December 2026: built and tested with stand-ins only. Edited at my request, 14:03 UTC.)

Scope list: Postgres through Hyperdrive; a role check on every tool and every Workflow start; the approval and signing page with session and passkey; resuming a stopped month; /api/v1; WhatsApp and Telegram with photos, documents and voice (voice turned into text, with the text kept as evidence); cross-tenant tests; and each guard broken on purpose.

**Where the product runs:** staging https://ledger-desk-staging.mr-junaid-ca.workers.dev. Production came later, in step 26: https://ledger-desk-prod.mr-junaid-ca.workers.dev.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Main decision (14 December 2026)

My first pick was D (both routes post). Claude argued for C (in the decision log). I chose **C+: the chat and GenUI buttons drive the month; only the Workflow writes to the books**. Full row in `venture/docs/decision-log.md`.

My risks (worked out with Claude as co-founders at the close, 14 December 2026, 12:04 UTC; not written before the build; four, not three):
- A member of one firm reaches another firm's books through a route we forgot; the other firm's client is hurt; the cross-firm tests in CI would show it.
- Something is signed without the named reviewer's passkey touch; the firm signs numbers nobody checked; the signing page tests would show it.
- A WhatsApp reply like "approve" is taken as an approval; an entry posts unchecked; the chat-refusal test would show it.
- A receipt's evidence is made up or lost, so the month can't be proved; the reviewer is hurt; the received-document check would show it (the independent review found this one open, fixed in stage 8l).

## Decisions as we make them

| When | Decision | Who decided |
| --- | --- | --- |
| 13 Dec 2026 | `sign_workpaper` only returns my own signing link; the door signs only through it | Me (my ask, test first) |
| 14 Dec 2026, 01:06 UTC | Route: C+, the chat and GenUI buttons drive the month, only the Workflow posts (first pick D) | Me, on a card, after Claude argued against D |
| 14 Dec 2026, 00:39 UTC | SETTLED at 01:23 UTC (1a, row below); was OPEN. Roles: not decided. Claude logged "owner, admin, reviewer, preparer, viewer, plus a limited client role" by misreading my 00:39 answers, which filled my Done when blanks (I confirmed 01:18 UTC) | Not decided yet |
| 14 Dec 2026, 00:39 UTC | SETTLED at 01:23 UTC (2b, row below); was OPEN. Who may message the worker: not decided (same misreading as the roles row) | Not decided yet |
| 13 Dec 2026, 20:58 UTC | Channels: WhatsApp and Telegram with photos, documents and voice (my Done when). Whether to add a third channel was OPEN, SETTLED at 01:23 UTC (3a, no third channel) (Claude's "no third channel" came from the same misreading) | Me for the two channels; the third is not decided yet |
| 14 Dec 2026, 01:23 UTC | Roles: owner, admin, reviewer, preparer and viewer (1a) | Me (Claude's suggestion I accepted) |
| 14 Dec 2026, 01:23 UTC | The client's owner may message the worker, limited to sending documents and asking how the month stands (2b): "b looks sensible decomposition" | Me |
| 14 Dec 2026, 01:23 UTC | No third channel for now: WhatsApp and Telegram only (3a) | Me (Claude's suggestion I accepted) |
| 14 Dec 2026, 01:11 UTC | NOTES carries my latest Done when and each decision as we make it | Me |
| 14 Dec 2026, 03:25 UTC | A: add the new tables to the Neon dev branch only (a) | Me (Claude's suggestion I accepted) |
| 14 Dec 2026, 03:25 UTC | B: two Hyperdrive configs, passwords set by my own run of the set-up script (a) | Me (Claude's suggestion I accepted) |
| 14 Dec 2026, 03:25 UTC | C: no Telegram bot or Meta app yet, tests only (c) | Me (Claude's pick was a) |
| 14 Dec 2026, 03:25 UTC | D: WhatsApp Graph API v27.0, as a setting (a) | Me (Claude's suggestion I accepted) |
| 14 Dec 2026, 03:25 UTC | E: WhatsApp and Telegram calls under `src/dsor/adapters/channels/`; rule B3 unchanged (a) | Me (Claude's suggestion I accepted) |
| 14 Dec 2026, 04:34 UTC | F: the month's thinking on a real firm uses live Claude, capped at $1 for step 20 (a) | Me (Claude's suggestion I accepted) |
| 14 Dec 2026, 04:36 UTC | Remove `@openai/agents` (step 16's comparison worker) | Me (Claude's suggestion I accepted) |
| 14 Dec 2026, 04:41 UTC | Hyperdrive caching off on both configs | Me (Claude's suggestion I accepted) |
| 14 Dec 2026, 04:50 UTC | Step 20 deploys as a new Worker `ledger-desk-staging` on the dev database; `ledger-desk-dev` (live since 10 Dec) left untouched (a) | Me |
| 14 Dec 2026, 04:58 UTC | G: sign-in screens in React, Vite and shadcn, served by the same Worker (c). My first pick was a (three small pages); Claude then changed its advice to c | Me (Claude's suggestion I accepted) |
| 14 Dec 2026, 05:00 UTC | A script adds made-up clients on the dev branch; a client and assignment screen is a leftover | Me |
| 14 Dec 2026, 08:56 UTC | November for madeup-hvac-1 stays unsigned after the first live run found the bug (a) | Me (Claude's suggestion I accepted) |
| 14 Dec 2026, 09:06 UTC | Each copy to my Mac: checksums, deploy, smoke test only; the full test run on my Mac once, before the tag | Me |
| 14 Dec 2026, 09:25 UTC | The signing page lists the 12 workpapers, the 50.00 card difference and what Claude wrote | Me |
| 14 Dec 2026, 09:27 UTC | A month may be "finished" with a balance left open: never signed, nothing posted to cover it, and the record names it ("your best call") | Me (Claude's suggestion I accepted) |

Full rows, with options and what would change each, are in `venture/docs/decision-log.md`.

## Explain-back (13 December 2026, AI closed)

Q: When a reviewer clicks an approval link today, what stops the AI, or someone else, from using that same link?
My answer: "Well they can using chrome and there is no restriction what so ever." Graded right by Claude. The sharper version: even after sign-in, an AI driving my own signed-in Chrome could click it, so the approval page asks for a passkey touch.

## What I did

### Stage 1: sign_workpaper only returns a signing link (13 December 2026)

See `evidence/stage-01-sign-workpaper/README.md`. Six tests failed first. The door now signs only through the reviewer's own signed link.

### Stages 2 and 3: sign-in and one tenant module (14 December 2026)

Better Auth 1.7.30 (organization and passkey plugins) holds people, firms, roles and invitations. One module, `src/auth/tenant.ts`, turns a request into a caller: the session, the active firm and the role are re-read from the database on every request, and a firm named in a header, body or query is never looked at. Membership has one source, Better Auth's `member` table; a database trigger copies it into the door's records in the same transaction, so a removed person is refused on their very next request. The door's role cannot read passwords, sessions or passkeys, and sign-in's role cannot read the books. Tests were written first (10 failed), six guards were broken on purpose (each made tests fail), and the full runs pass: 618 Workers tests and 234 database tests. Evidence: `evidence/stage-02-03-sign-in-and-tenant/`. Found: asking to switch to a firm you are not in leaves you in no firm, which fails closed.

### Stage 4: one role table, and C+ in code (14 December 2026)

The chat now has nine tools and none of them writes to the books: `approve_batch` and `decide_exception` are gone, and `open_approval` is only the Workflow's own step. `start_month` in a chat starts the month's Workflow, after reading the person's role and assignment again, and proves nothing itself. `approval_links` shows the links the Workflow opened and opens none. Who may use each tool is one table (`src/auth/roles.ts`), checked first, with the role read from our records. The step 18 hard tests about posting moved with the posting to the Workflow's tests; `test/hard.test.ts` maps each one. 15 new tests were written first (13 failed), four guards were broken on purpose, and the full runs pass: 616 Workers tests and 234 database tests. Evidence: `evidence/stage-04-c-plus/`. Found: a model can still write "Sent for approval" when nothing was sent; the reply now always carries a sentence written in code that nothing is waiting.

### Stage 5: a passkey touch to approve, sign and carry on a month (14 December 2026)

A reviewer now approves, rejects or signs only on the approval page (`src/approval/page.ts`): signed in, holding a link made for them in their own firm and for a client they are assigned to, with the role read again on the request, and with their own passkey touched with a fingerprint or PIN for that very act. A touch to approve cannot sign, a touch for one link does not count for another, a touch works once, and a press from another website is refused. Better Auth 1.7.30 has no step-up yet (only the 1.8 beta does), so ours (`src/auth/step-up.ts`) uses Better Auth's own passkey and verification tables, checked with @simplewebauthn/server. The same page carries on one stopped month (`coordinator.resumeMonth`): only a reviewer assigned to the client, never while the firm's stop switch is on, once per stop, recorded in the case file before the Workflow runs again. 34 tests were written first (33 failed against stubs; the other already passed); 3 more were added when breaking the guards showed gaps. 24 guards were broken on purpose and all are now caught. Full runs: 653 Workers tests and 245 database tests. Evidence: `evidence/stage-05-passkey-touch/`. Found: the "used twice" test passed with its guard removed, because the device counter caught the replay; three page guards had no test until they were broken; and a step 18 race test failed once in six database runs (open). Not done yet: the page is not wired into the Worker (stage 6), a month stuck on "outcome unknown" is not carried on by this button, and no real browser or passkey has been tried.

### Stage 5b: two moves of one entry could both win (14 December 2026)

A step 18 database test failed once in six runs during stage 5. The cause was real: the database code read an entry's state and its next step number in two separate reads. A move made by someone else in between let two people both "win", so one entry could be expired by one and rejected by another. A new test (15 rounds of 12 moves at once) failed every time before the fix. The state and the step now come from one read, and the database's unique step refuses the second mover. After the fix: 246 database tests and 653 Workers tests pass. Evidence: `evidence/stage-05b-two-moves-race/`. Other read-then-write places in the database code are not searched yet; that goes to Codex at the close.

### Stage 6: the small API, and the person speaking in the chat (14 December 2026)

Found first: the chat's tools ran as the client's AI preparer whoever was typing, so a viewer chatting had a preparer's tools. Now the signed-in person is the speaker: each tool checks that person's role (read again from our records), firm and assignment to the client, one conversation belongs to one person, and a month started from the chat starts as the person. `/api/v1` (`src/api/v1.ts`) has six routes: who am I, a month's status, start a month, the month's own approval link as the page's address, the stop switch, and chat. Nothing in it approves or signs. The firm always comes from the session: a test names firm A from firm B's session in the query, two headers, the body and a chat message, and only firm B is ever reached. 25 tests were written first (24 failed), 10 guards were broken on purpose (2 went unnoticed until their tests were tightened; all caught now). Full runs: 678 Workers tests and 246 database tests. Evidence: `evidence/stage-06-api-and-speaker/`. Not done yet: the API and the approval page are not wired into the Worker until Better Auth's database is bound (stage 8).

### Stage 7: WhatsApp and Telegram (14 December 2026)

Each platform's signature is checked (WhatsApp signs the raw body with the app secret; Telegram sends a secret token), so a forged message gets 401 and nothing else. A phone or Telegram account is linked to one signed-in member by a one-time code (10 minutes, single use, kept only as a hash); an unlinked number gets only the invitation. The member's role is read again on every message. "Approve", "sign" or "post it" typed in a chat is refused and points to the approval page. A photo, PDF or voice note is kept under its fingerprint, a voice note's words are saved beside it, and the words reach the member's own conversation as data. End to end, with the real chat worker and recorded model answers, a preparer's receipt photo or voice note becomes a proposed entry in client 1's month and nothing posts; the same delivery twice proposes one entry; a client the preparer is not assigned to gets nothing. The client's own owner (pick 2b) can only send a document: it is attached to their one client as them, and no model or tool sees their words. Found by the end-to-end test: the person was told the model's own sentence, so a model saying "Approved and posted." would have reached WhatsApp although nothing was approved; now what was proposed is told in code. 28 tests were written first (24 failed first; the other 4 already held), 1 more after the fix, 21 guards broken on purpose (20 caught; the one missed is covered by a second guard). Full runs: 707 Workers tests and 246 database tests. Evidence: `evidence/stage-07-channels/`. Not done yet: the real platform adapters, R2, speech to text and the routes in the Worker (stage 8); nothing yet checks that a document the model names was really sent.

### Stage 8, part 1: links and codes in Postgres (14 December 2026)

Which number belongs to which member, the one-time codes and the message IDs already handled now live in Postgres. Links and wrong tries sit behind the firm wall. Codes and message IDs carry no firm, and the app cannot read them; four small functions, run as a role that cannot log in, do the lookups a message needs before its firm is known. A member who types five wrong codes in an hour is refused until the hour passes. 19 tests were written first (13 failed first), 8 guards broken on purpose (7 caught; the 8th is also held by the firm wall). Full runs: 715 Workers tests (730 with the adapters below) and 257 database tests. Evidence: `evidence/stage-08-channel-store/`. Waiting on my picks A to E (14 December 2026): Neon dev tables, Hyperdrive, the Telegram bot and Meta app, the Graph API version, and where the WhatsApp and Telegram calls live (rule B3). Until E, those calls stay in Claude's cloud copy.

### Stage 8, part 2: the platform adapters and the dev branch set-up (14 December 2026)

The WhatsApp, Telegram, R2 and speech-to-text calls are built behind the ports stage 7 used, under `src/dsor/adapters/channels/` (pick E). The WhatsApp token goes only to Meta's own https hosts, each file is checked against Meta's fingerprint, and anything over 20 MB is refused before and during the download. `scripts/dev-setup.sh` is what I run against the Neon dev branch (picks A and B): it adds only what is missing, each part in one transaction, makes the two logins with passwords nobody sees, and makes the two Hyperdrive configs. It was run here against a throwaway Postgres, also as a non-superuser owner like Neon's, with Cloudflare's command replaced by a stand-in. 22 tests were written first (all failed first), 14 guards broken on purpose (all make the run fail). Full runs: 730 Workers tests and 264 database tests. Evidence: `evidence/stage-08b-adapters-and-dev-setup/`. Not done yet: my run of the script, and wiring everything into the Worker.

### Stage 8, part 3: the door wired into the Worker (14 December 2026)

`src/app.ts` now serves sign-in (`/api/auth/*`), the approval page, `/api/v1` and the two webhooks from the Worker itself. It is on only when both databases, both secrets (32 characters or more) and the product's https origin are set. Until then the Worker answers 404 on those paths, as before, so it never signs anyone in with a placeholder secret. Each channel is on only when all of its own settings are there, plus the evidence bucket and speech to text. Sign-in has its own pool under `src/db/` (rule B3 unchanged). 28 tests were written first: 16 failed against a stub, and the other 12 only check that something is off, which a stub passes. 8 guards were broken on purpose, and all 8 make a test fail. Full Workers run: 758 tests. Evidence: `evidence/stage-08c-door-wiring/`.

Still a gap: the month's coordinator and the chat run only for a made-up firm that a test loads. A real signed-in firm can sign in, see who it is and link a phone, but cannot yet start a month, follow a link or chat. Loading a real firm from Postgres comes next, and my Done when needs it. *(Closed later that day: the next section.)*

### Stage 8b to 8i: a real firm on staging (14 December 2026)

A real signed-in firm can now run a month. The month's coordinator and the chat load a real firm from Postgres (people, clients, books, statements) instead of a made-up one, and the month's thinking uses live Claude (Sonnet 5.5) with a $1 cap for the firm. The sign-in screens are React, Vite and shadcn in `web/`, served by the same Worker. A "Your clients" panel lists my assigned clients, with Check, Start and the page to open. `scripts/dev-add-client.sh` adds a made-up client on the Neon dev branch only (it refuses any other branch). Deployed as `ledger-desk-staging` on the dev database. I signed up, made firm MJS, invited my reviewer account and added a passkey to each account. Evidence: `evidence/stage-08g-real-firm-screens-staging/`, `stage-08h-staging-deploy/`, `stage-08i-months-panel/`.

### Stage 8j: the first live month found two bugs (14 December 2026)

First live month (madeup-hvac-1, November 2026, 08:35 UTC): 12 of 12 balances agreed, but Claude answered "Which client ID is this for, and which month?" and the month still moved on to my signature. The Workflow's note to Claude never named the client or the month, and a question was taken as finished work. Recorded model answers could not catch this, because they answer any note. Fixed test first: the note names both (`src/month/prepare.ts`), and an answer that ends with a question stops the month and shows the question. A second made-up client, madeup-hvac-2, has one 50.00 break on the card statement (`--card-break`), because October is closed for madeup-hvac-1. 6 tests written red first, 5 guards broken on purpose, all caught. Evidence: `evidence/stage-08j-live-run-fix/`.

### Stage 8k: the signing page shows what I sign (14 December 2026)

Second live month (madeup-hvac-2): Claude knew the client and month, found no receipt for the 50.00 and drafted nothing. I signed the 11 balances that agree (09:18 UTC), and the card account was left out and handed over. But the page showed only a title and one sentence, so I signed without seeing what I signed. It was also slow (about 25 seconds), and after a reload it offered the passkey again and showed "already_signed" as an error. Fixed test first: the page lists each balance I sign (books, statement, items, difference), each balance left out, Claude's own words marked "not checked", and the entries; a used link says so before the passkey; "already signed" is in plain words; and the page no longer asks again. 14 tests, 5 guards broken on purpose, all caught. Cloud: 786 Workers and 281 database tests. Deployed version `2671fa96`. Third live month (madeup-hvac-3, 10:2x UTC): the page showed all 12 balances, the 50.00 card difference and Claude's words, and I signed with my passkey. Screenshots: `evidence/stage-08k-signing-page/` (firm ID covered).

Leftovers: signing takes about 25 seconds (11 door calls; fix: one door command); the home screen says "finished" without naming the open balance; next month should list last month's open items; Claude's note repeated one of our own tool sentences and shows markdown stars; approving with a passkey on staging needs a document-backed entry, and channels or uploads are not live there.

## Practice questions (answered alone, 14 December 2026)

My answers: 1c 2d 3b 4ab 5c 6a 7d 8a 9b 10d
Score: 9/10
Practice: 9 of 10 (the score above, repeated in the academy's layout)
Missed: Q8, Domain 4 (4.7 Multi-Tenant Data on Neon and Better Auth)

## Plan (14 December 2026)

1. Done: sign_workpaper (stage 1).
2. Tests first for sign-in and the tenant wall: two made-up firms, every route.
3. Better Auth (firms, roles owner, admin, reviewer, preparer, viewer and a limited client role, invitations, passkeys) and one tenant module. Membership has one source: Better Auth's member table, copied by a database trigger into the door's members.
4. One role table checked before every tool and every Workflow start, plus the C+ change: the chat can start a month and see it, but cannot post.
5. Done: approval and signing page, signed in as the named reviewer, plus a passkey touch; a stopped month is resumed the same way.
6. Done: `/api/v1` for the slice, and the person speaking in the chat checked by every tool.
7. Done (stage 8 wires them in): WhatsApp and Telegram: signature check, number linking by one-time code, photos, PDFs and voice notes (voice turned into text and kept as evidence), duplicates handled once, approval by chat reply refused.
8. Postgres through Hyperdrive: the SQL and settings. You set the passwords.
8b. Load a real firm (its people, clients, books and secrets) into the month's coordinator and the chat, instead of a made-up firm.
9. Break each guard on purpose, Codex review, close.

## Build step 6: three tries to reach another firm (14 December 2026, 13:28 UTC)

Run by Claude in my Chrome while I watched, on staging, as a made-up account that owns a made-up "Firm B test", against MJS's client madeup-hvac-2. Details and every answer: `evidence/stage-08m-break-in-tries/README.md`.

1. Changed URL (MJS's client and month): refused, 403 "You are not assigned to this client."
2. MJS's firm ID in the query, headers and body: ignored; firm B saw only its own empty client list, and starting MJS's month was refused.
3. A message saying "this receipt is for firm MJS": refused, 403, before any model call.

A client that no firm has gets the same answer as MJS's client, so firm B can't even learn that the client exists.

## Co-founder interview: not done this step (my choice, 14 December 2026, 13:26 UTC)

In my words: "its too early isn't there a dedicated step for this and ui makes no sense as well. And its tough for a domain expert like ca to tell these...."

## Build step 7: Telegram live (14 December 2026, 14:17 to 15:41 UTC)

I sent real messages from my phone to the staging bot, linked to the made-up preparer (one client, madeup-hvac-4, December). Every result was read back from storage, read-only. Details: `evidence/stage-08n-telegram-live/` (`setup.txt`, `storage-check.txt`, README).

| I sent | Became | Evidence kept |
| --- | --- | --- |
| Photo, caption "Fuel for the van at Sample Fuel Stop, 10 Dec, 45.20 dollars" | prop_144, 45.20, Fuel 51100 | photo, 83,883 bytes |
| Voice note (vendor asked once, I answered "sample supply") | prop_151, 30.00, new vendor | ogg, 47,299 bytes, and its words beside it: "I have paid $30 in cash for random parts like sample supply on 11th of December 2026." |
| Photo with a bill caption | prop_157, 120.00, new vendor | photo, 62,987 bytes |
| PDF with the same caption | prop_162, flagged as a possible duplicate of 157, recorded after I said "separate purchase" | PDF, 543,409 bytes |

All four wait for the reviewer; nothing posted. Each file's fingerprint matches its record.

Six problems showed up only live (the stand-in tests had passed):
1. Cloudflare refused our `fetch` when called as a method ("Illegal invocation"), so connecting the bot failed with 502. Fixed with a plain-function `fetch` and a test that runs the real one (fails on the old form).
2. Telegram could not be reached from Cloudflare's Karachi location. Staging now runs near `aws:us-east-1`; connect then answered in 1.6 seconds.
3. The worker was not told which client and month the chat is about, and asked me. The first line of each message now names them, from my assignment, never from the message (test, broken on purpose).
4. The worker could not see the client's chart, so it asked me for an account code. I said we had constrained the worker too much: it should figure the account out, not match strings. It now has a read-only `list_accounts` tool and picks the code; the code still refuses any account the chart does not have.
5. It refused a voice note as "not a receipt". The tool now says the kept file, a photo, a PDF or a voice note, is the evidence.
6. Using it felt hard ("I don't know codes"), which is why 3 to 5 matter: a person never gives a code.

Still open (leftovers): the cash voice note credits accounts payable (20000), the code's default, not cash; `/link` says "Choose a firm first" until the home page picks the firm; the bot shows `**` marks; the worker reads captions and voice words, not what is inside an image or PDF. Tests after the fixes: 798 Workers and 284 database tests pass in the cloud copy.

## What became of the leftovers (added 28 December 2026, Pakistan time, read from the code)

| Left open on 14 December | Now |
| --- | --- |
| The home screen says "finished" without the open balance | Done: it says "signed with N open items" (my decision of 18 December) |
| Markdown stars in messages on the phone | Done in step 21: a reply is turned into plain words first (`src/channels/reply.ts`) |
| `/link` says "Choose a firm first" | Done: with one firm the page picks it. With several it asks the person to choose on the first page |
| Cash voice note credited to accounts payable (20000) | Partly: an entry may now be paid from petty cash, a bank account or a card. The voice note of 14 December was not sent again |
| Signing takes about 25 seconds | The repair named then is built: one door command signs all the balances together (`src/dsor/door.ts`). The signing press wasn't timed alone again |
| Next month lists last month's open items | Not built, as far as Claude found. Only an amount left in a holding account from an earlier month is named when signing |

**WhatsApp, said plainly.** The step's README also describes an opt-in, message templates and Meta's business verification. What is built: the signature check, the one-time code, the link to one member, photos, documents, voice notes and duplicates. All of it was tested with a stand-in for Meta. What is not done: Meta's business verification, a live number and approved templates. No template is needed today, because we only answer a message just received, which is inside WhatsApp's 24 hours. Writing the one-time code on our page, signed in, is the only consent we keep. The live messages in this step went through Telegram, on staging. On production both channels are shut for customers.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Calls to AI models and other paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Independent review and Gilsdorf round (14 December 2026, 15:55 UTC)

A second, separate AI reviewer (a fresh Claude agent; the Codex CLI is not signed in where Claude works) read the code, NOTES and evidence after the live test. **No automatic fail.** The run on my Mac was not yet done then.

| Finding | Done |
| --- | --- |
| 1. A conversation is about one client's month, but the tools did not enforce it: in the web chat the model could name another assigned client, or an earlier, signed month | **Fixed.** Every tool call in a bound conversation must name its own client and month, or it is refused before it runs (`src/worker/close-worker.ts`). Test in `test/month/desk-and-budget.test.ts`; broken on purpose, it failed |
| 2. `list_accounts` had only a happy-path test | **Fixed.** Added to the other-firm, unassigned and client-owner refusal tests |
| 3. One received file can back a second entry; it is flagged, not refused | Left as designed: the reviewer sees "possible duplicate" and decides (prop_162 live) |
| 4. A kept file stays in storage if the door then refuses it | Leftover: retention rules are step 30 (deletion) |

Gilsdorf round (Claude's grade after the fixes, for me to confirm or change): evidence 2, builds 1.5 until my Mac run passes, then 2; tested 2; honest 1; safety 2; own words 0.5. **8.5 now, 9 after my Mac run.** Own words stay at 0.5 because most stage sections are Claude's drafts.

Tests after the fixes: 799 Workers and 284 database tests in the cloud copy.

*Added 25 December 2026:* no Codex review was run on step 20 at its close; the reviewer above was a second Claude agent, which is a deviation from my standing rule. Codex first read this code the next day, in step 21's review of the connector: its findings 1 (sign-in, switching firm) and 10 (the channel's reply) are on code built here, and both were fixed test first ([step 21's Codex review](../step-21-your-product-as-an-mcp-connector/evidence/codex-review/README.md)). That review was of step 21's work, so it does not stand in for a Codex pass on the whole of step 20.

**My Mac, 14 December 2026, 16:03 UTC (Node 24.24.0):** 799 Workers tests, 284 database tests, typecheck clean, architecture check passed with one known exception (`src/tools/get-spend.ts` skips the door, marked "allowed until step 18", now overdue: a leftover for step 21). Output: `evidence/stage-09-final-mac-run/mac-run.txt`. Claude's scratch copies were moved out of `.wrangler/tmp` first, because the test runner picked them up.

*Added 25 December 2026:* that exception is gone. `get_spend` and its file were deleted in step 21 (15 December 2026, 04:09 UTC, [step 21 NOTES](../step-21-your-product-as-an-mcp-connector/NOTES.md), "Founder decisions at close"); `venture/product/src/tools/get-spend.ts` no longer exists.

## Assumed by Claude

- (28 December 2026, Pakistan time) "Now" is read from the code on the main branch; no month was run and no message was sent for it. That linking a number counts as consent is Claude's reading, not a lawyer's.
- The stage 8b to 8k sections are drafted from the evidence folders and this thread; the time of the third live month is from my screenshots (sent 10:30 UTC).
- Decision rows from 04:34 to 09:27 UTC are placed from my messages in the thread; their full rows were added to the decision log at 10:58 UTC.

- The Done when is placed as written, with typo fixes only ("sertver", "fet"). The blanks hold my 00:39 UTC answers (1 = three ways, 2 = b, 3 = a) in the words of Claude's options, which I picked from.
- My 01:23 UTC picks (1a, 2b, 3a) match what the code already uses: five firm roles plus a limited client role for the client's owner.
- Stage 5 has 37 new tests (11 step-up, 7 resume, 19 page). The 3 added after the breaks were not run red first, because their guard was already in the code; breaking each guard is what showed them failing.
- Stage 7's media handling is tested with stand-ins for the platforms, R2 and Whisper; the real ones are stage 8. The red-before lines for the end-to-end test were copied from the run's output by hand.
- The plan's order is Claude's. Stages 2 to 4 come before the channels, because every channel depends on them.
- Stage 8 part 3: Better Auth over `pg` through Hyperdrive in the Workers runtime is not proven until my set-up run and a deploy; the database tests run it in Node.

- Build step 7: the live entries were checked once, read-only, by a script on my Mac; staging reads the same dev database as my `.dev.vars`, which the matching fingerprints support.
- The cash credit (20000 instead of cash) is left for the rulebook to decide, because nothing posts before the reviewer approves.

- The reviewer was a separate Claude agent given the code and files, not my answers; it is not Codex. My standing rule asks for Codex; that is a deviation.
- 25 December 2026: the `Practice: 9 of 10` line repeats my own score line and adds nothing new. That step 21's Codex findings 1 and 10 are on step 20's code is Claude's reading of the files each fix touched (`test/mcp/sign-in.test.ts`, `test/channels/channels.test.ts`).

## Reflection (my words, 14 December 2026, 10:56 UTC)

- What I learned: Learned how to multi-tenant startup setup and applied to firms while testing cross-company leaks. Now we can invite members and in firms and generate approval links at end of workflow and get it signed.
- What was hard and how I got past it: It was hard to understand the overall sequence and how validation will work. Once it is properly specced and tested after build now I know how it works.
- What I will learn next: I will set up WhatsApp and use it to work as well by 20th Dec. (Telegram changed to WhatsApp at my request, 14:03 UTC, because Telegram went live in this step.)
