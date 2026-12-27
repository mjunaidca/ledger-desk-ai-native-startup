# Every place a firm's data is kept or passes through

Step 30, first draft, 21 December 2026, written by Claude from the code and the providers' pages. It lists facts. It chooses no retention period and builds nothing: those wait for my answers.

**The company, in this product, is the accounting firm.** Each firm's clients are walled inside it by a second key. "Wall" says what stops a read across firms today. "Tested today" is about crossing firms; which test covers a store's deletion is in section 9. *(Corrected on 27 December 2026: this line still said that no store had a tested deletion, which stopped being true during step 30.)*

## 1. Neon Postgres: the firm's records (login `ledger_worker`)

Every table here carries `firm_id` with forced row-level security. The Worker's role can add and read, and cannot change or delete the history.

| Tables | What they hold | Key | How it could be deleted |
| --- | --- | --- | --- |
| `door_firms`, `door_members`, `door_clients`, `door_assignments` | The firm, its people by ID, its clients, who works on which | firm, client | Rows of the firm, by an owner-role script |
| `door_decisions`, `door_proposals`, `door_keys`, `door_transitions`, `door_approvals`, `door_intents`, `door_intent_outcomes`, `door_confirmations` | The door's record: what was proposed, allowed, refused, approved and sent. `body` and `subject` hold client money and vendor names | firm; most also client | Append-only: private content erased and an erasure record added, not a rewritten history |
| `door_documents`, `door_document_uses`, `door_workpapers`, `door_workpaper_marks` | Document names and fingerprints, workpapers, signatures | firm; most also client | As above |
| `door_questions`, `door_question_answers` | Questions about the books and people's answers, in their own words | firm; questions also client | As above |
| `door_imports`, `door_import_files` | Which files a client's month came from | firm; imports also client | As above |
| `matters`, `matter_transitions`, `case_records`, `mismatches`, `outbox`, `web_events` | The case file (SSoR). `case_records.body` and `mismatches.detail` hold figures and text | firm; most also client | As above |
| `ledger_accounts`, `ledger_periods`, `ledger_entries`, `ledger_lines`, `ledger_open_items`, `ledger_documents` | Our own ledger, for a client whose books are kept with us. Party and vendor names | firm, client | As above; these are the client's books, so the export comes first |
| `door_api_keys`, `door_api_key_clients`, `door_api_key_ends` | Company keys (a hash, never the key), the clients each may read, who cancelled it (step 29) | firm | End every key, then rows of the firm |
| `usage_jobs`, `usage`, `usage_job_entries`, `usage_outcomes`, `usage_months_signed`, `usage_nudges` | Cost, model, time and outcome of each job. `usage_jobs.what` is a short label | firm; most also client | Rows of the firm, or kept without the firm's ID |
| `feedback_items` | What a person wrote to us about the product | firm | Rows of the firm |
| `documents`, `document_uploads`, `passages` (step 32) | A client's documents we answer from, cut into lines, masked, with each line's embedding | firm, client | Rows of the firm |
| `knowledge_passages` (step 32) | Our expert's approved rules, the same for every firm. No customer data; no request can write it | None, on purpose | Not needed |

**Added in step 44 (`src/learning/releases.sql`), on staging and production since 25 December 2026:** `releases` and `release_events` (a firm's numbered releases, and every start, promotion and way back), `release_checks` (the planted details and today's test cases, counts only), `learning_settings` (the founder's numbers), `learning_spend` (what each learning call may cost and did cost), and `lesson_signoffs` and `lesson_signoff_uses` (who asked for which approval, release or test case, with the ID of the passkey they touched; written by sign-in's role, never read by the app), keyed by firm; `release_lessons` (which version of which lesson is in a release, with its candidate, gate report and approver), `release_jobs` (which release a job got) and `release_critical` (a reviewer's report of a critical error), keyed by firm and client. All hold IDs, numbers and dates, and no line's words. Rows are only ever added; all go with the firm. `shared_releases` lists our own versions (worker, instructions, rulebook, models, typed tools). It has no firm, no lesson and no customer data.

**Also added in step 44 (`src/learning/release-why.sql`), on staging and production since 25 December 2026:** one column, `hidden_why`, on `release_checks` and `lesson_gate_reports`. It says where the privacy filter would hide something in a lesson and what kind, such as `name: private_person`. The database takes nothing outside a fixed list, so no word of a line can be written there.

**Also added in step 44 (`src/learning/release-fixes.sql`), on staging and production since 25 December 2026:** no new table. A release check that fails is now kept beside one that passed on the same cases, and the failure counts. A check also keeps the IDs of the lessons the privacy filter found something in (`unclean_lessons`, IDs only), and a month keeps which trial it began in (`trial_n`, a number). A month whose trial was cancelled leaves that trial. The comparison says "no worse" only when enough months on both sides have known review minutes. The parts go in this order: `cut-names.sql`, `newer-months.sql`, `releases.sql`, `release-why.sql`, `release-fixes.sql`, `release-fixes-2.sql`.

**Also added after step 44 (`src/learning/release-fixes-2.sql`), on staging and production since 26 December 2026:** one column on `release_checks`, `unclean_print`, a short print of the list of lesson IDs, so that a list of any length is kept. A critical error in a month whose trial was cancelled takes no release back by itself. **No real firm's learning numbers are set on production before this part is in.**

**Added on 27 December 2026, on staging and production since that day:**

- `conversation_files` (`src/deletion/conversation-files.sql`): which WhatsApp or Telegram conversation sent which file of a client, by fingerprint, and whether the file stayed or went when the conversation was deleted. Key: firm and client. The conversation's name holds the person's ID. Rows are only added; all go with the firm.
- `learning_switch` (`src/learning/off-switch.sql`): when a firm's learning was switched off or on again, and by which command. Key: firm. The product may only read it; the founder's command on the Mac writes it. All goes with the firm.

### Open risk: the Worker's own database login can fake a way back

*(Found by Codex on 25 December 2026. Not fixed.)* The Worker's login for the firm's records (`ledger_worker`) may take on the gate's role (`lesson_gate`), and the app's role writes the `experience` rows that the automatic way back reads. The database also takes the firm and the client from what that login tells it.

- **What it takes:** control of our own server or of its database login. A signed-in person of a firm can't do it: the server takes the firm from their session and the clients from their assignments.
- **What someone could then do:** read held-out cases and lessons, write false checks, and make a release go back by itself. They still couldn't approve, start or promote a release, because those need the sign-in role's own record of a person's passkey touch.
- **The same person could read every firm's records with that login anyway.** So this adds a way to disturb learning, not a new way in.
- **Why it is open:** the fix is too big for this release. A separate login for the weekly learning run is only the first part. The release page checks a release with the same gate role, so that check must move too, and the results of a month that the way back reads are written by the app itself.
- **It must be closed before** the first real firm's lesson goes into a trial, or at once if there is any sign that the login leaked.
- **Looked at again on 27 December 2026, still open.** A separate login would not close it: the way back reads the months' results, and the app itself has to write those. What would close it is another rule, and that is the founder's choice: the automatic way back only pauses a trial until a reviewer decides, or a reviewer's touch can undo it. Until then the limit on the damage is the new off switch: `zsh scripts/release.sh off <firm ID>` stops a firm's learning at once.

**Added in step 43 (`src/learning/schema.sql`; `cut-names.sql` and `newer-months.sql`, which add no table and only change how lines and months are counted, came with step 44), on production since 25 December 2026:** `experience` (one row for each ended month of a firm whose learning is switched on: IDs, counts and cost), `experience_items` (what a reviewer answered or refused about a line, masked), `dreams`, `lesson_candidates` (what a dream proposed), `lesson_cases` (a client's own test cases), `lesson_gate_reports` (each try of a lesson, with the judge's words masked), `lesson_asks` (that a model was asked, so it is not paid twice) and `memory` (approved lessons with their embedding, one row per version). Since 27 December 2026, in the code and not yet on staging or production (`src/learning/gate-fixes.sql`): `procedure_drafts` (a way of working seen in three finished months: our own step names, rule numbers and the case files' IDs, no words of anyone's; the app's own role may add one, and the database checks the months itself). Key: firm and client, both walls. Rows are only ever added; all go with the firm. A finished `dream` Workflow keeps candidate IDs and counts at Cloudflare for its usual days, never a line's words.

**Added in step 39 (`src/skills/schema.sql`), on staging since 24 December 2026 and on production since 25 December 2026 at the latest:** `firm_skills` (each version of a firm's own written method, which may hold the firm's words about one client), `firm_skill_approvals`, `firm_skill_withdrawals` and `firm_connect_rules` (which roles may connect an AI app). Keyed by firm, with the same forced wall; the app's own role reads them and writes only through functions that check the person. All are deleted with the firm, and the owner's activity log keeps who approved what. A skill an AI app has loaded is a copy we can't delete.

**Added in step 37 (`src/billing/schema.sql`), on staging since 23 December 2026 and on production since 25 December 2026 at the latest, with billing switched off:** `billing_plans` (the price the owner agreed to, and their sign-in email for bills), `billing_free_start`, `billing_charges`, `billing_bills`, `billing_sent`, `billing_invoice_states`, `billing_disputes` (`reason` is the owner's own words, not filtered) and `billing_dispute_decisions`. Keyed by firm, with the same forced wall. All are deleted with the firm. No card or bank number is in any of them. **Stripe** (test mode only) keeps its own copy: the owner's email, the firm's ID, and for each bill the month, a short reference, the number of extra transactions and the amounts. It never gets a client's name or ID. How to delete that copy when a firm leaves is not built or checked.

**Added in step 33 (`src/controls/schema.sql`):** `activity_log` (who did what: IDs, fingerprints and role names, never a name or a question), `access_reviews` (each month's list of who can reach what) and `access_review_confirmations` (the owner's yes). Keyed by firm; the app's own role can't read them. They go at the proof stage, with the approvals. `retention_runs` holds only counts of what each clean-up deleted, and names no firm.

**Added in step 42 (`src/brief/schema.sql`), on staging since 24 December 2026; when it reached production is not checked here:** `weekly_briefs` (one row for each week: counts and dollars across firms) and `weekly_brief_sends` (when each was sent). No firm and no content, so a firm that leaves has nothing in them to delete.

**Added in step 47 (`src/sandbox/schema.sql`):** `sandbox_switch` (one row: is the sandbox on, which made-up firm is checked and open, and when a check began). No customer's firm and no content. A sandbox firm's own rows are in the tables above like any firm's, all made up.

**Added in step 36 (`src/usage/report-runs.sql`):** `report_runs` (each run of our contribution statement: when, by which login, which month and whether for pilots or rehearsals). No firm and no content, so a firm that leaves has nothing in it to delete.

## 2. Neon Postgres: messaging

| Table | What it holds | Key | How it could be deleted |
| --- | --- | --- | --- |
| `channel_links`, `channel_misses` | A person's WhatsApp or Telegram number and the firm member it belongs to | firm and person. The router may read all links, to find whose number is writing | Unlink the firm's numbers |
| `channel_codes` | A number waiting to be linked, with a hash of its code | **None:** no firm is known yet | Replaced by the next code or used up; otherwise cleared 1 day after it expires (step 33, `retention.md`) |
| `channel_messages` | IDs of messages already handled, so none is handled twice | **None:** no firm, no content | Cleared after 30 days (step 33) |

## 3. Neon Postgres: sign-in (Better Auth, login `ledger_auth_login`)

The records login has no right to read these tables. There is no row-level rule by firm in them: the wall is the sign-in code and the separate login.

| Tables | What they hold | Key | How it could be deleted |
| --- | --- | --- | --- |
| `organization`, `member`, `invitation` | The firm's name, who belongs to it, invited email addresses | firm | Better Auth's own calls or an owner-role script |
| `ssoTie` (step 47) | That a person came in through a firm's own sign-in: their user ID and that firm. It keeps them out of any other firm, also after the link or the provider is gone. Written only by the database | firm | Goes with the person's account, in the deletion run's sign-in part |
| `ssoProvider` (step 47) | A firm's own identity provider: its addresses, email domain, client ID and client secret. The secret is sealed with a key made from `BETTER_AUTH_SECRET` since the release of 27 December 2026 (`src/auth/seal-provider.ts`); one kept in the clear before that is sealed at that firm's next sign-in | firm | The deletion run's sign-in part (`auth:ssoProvider`), or the owner removes it |
| `ssoOnly` (step 47) | That a firm's owner switched passwords off for the people who come in through the firm: one row with the provider's ID, which is made from the firm's | firm | Goes with the provider, or the owner switches passwords on again |
| `user`, `account`, `passkey`, `session`, `reviewerCheck` | Names, emails, passkeys, open sessions | **Person, not firm:** one person can belong to two firms | Only when the person has no other firm |
| `oauthClient`, `oauthConsent`, `oauthAccessToken`, `oauthRefreshToken` and the other AI-app tables | An AI app's sign-in for a person | **Person;** the firm is in `referenceId` where it is set | End the firm's tokens and consents |
| `verification`, `rateLimit`, `jwks` | One-time codes, sign-in tries, our signing keys | **None** | The first two run out; the last holds no customer data |

## 4. Cloudflare

| Store | What it holds | Key | How it could be deleted |
| --- | --- | --- | --- |
| R2 bucket `ledger-desk-<place>-evidence` | Documents, receipts, voice notes and their words, import files | Path `evidence/<firm>/<client>/<sha256>` (imports, and step 32's documents for the search as they were sent, unmasked, one folder deeper). Step 46 adds two of our own that hold nothing of a customer: `operations/our-firm`, the ID of the firm our workers started in, and `operations/off-<day>` | List and delete everything under `evidence/<firm>/`. A file that came in through WhatsApp or Telegram goes with its conversation when nothing in the books needs it (`deletion.md`, on production since 27 December 2026) |
| Durable Object `CloseWorker`, one per conversation | The chat itself with the AI, tool calls, drafts not sent yet | Its name; a month's is `month:<Workflow ID>` | Clear the object's storage. Cloudflare can restore an object to [any point in the past 30 days](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/) |
| Durable Object `FirmCoordinator`, one per firm | Locks, the stop switch, spending, approval links, usage waiting to be sent, webhook addresses with their signing secrets, the worker's assignments, pauses and refusals (step 29). In our own firm's object only: our own workers' items, actions and cases, with who answered (step 46) | Its name, `firm:<firm>` | As above |
| Workflow `monthly-close` | The running month: its key and short answers from each step | ID `close-<firm>-<client>-<month>-<length>` | Stop it and remove it; a finished one is kept [7 days on the Workers Paid plan unless we set another time, 30 days at most](https://developers.cloudflare.com/workflows/reference/limits/); it was 3 days on the Free plan |
| Workflow `document-ingest` (step 32) | One upload being made searchable: the firm's and client's IDs and a fingerprint, never the document's words | ID `doc-<fingerprint of the upload>` | Not stopped when a firm leaves: its file is gone, and the database refuses its rows. A finished one runs out as above |
| Queue `month-events` and its failed queue | The firm's ID and which event is waiting | The firm's ID inside each message | Runs out by itself: on the Workers Paid plan [4 days unless we set another time](https://developers.cloudflare.com/queues/configuration/configure-queues/), [14 days at most](https://developers.cloudflare.com/queues/platform/limits/), opened 25 December 2026; it was 24 hours on the Free plan |
| Worker logs | What happened, by job number. Some lines and web addresses name a firm or client by ID. By design no question, answer or document | **None that can be deleted by firm** | They run out: [at most 7 days](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) |
| AI Gateway log | Model, cost, time, job number and worker for each call. No question or answer | **None:** the job number leads to the firm only through our `usage` table | By job number, or it runs out. The page points to Workers Logs for new gateways; how long ours keeps them is **not checked yet** |
| Caches | None used for customer data. The gateway is told to skip its cache on every call | Not needed | Nothing to delete |

## 5. Ways in (they keep nothing themselves, but can cross firms)

| Way in | Where the firm comes from |
| --- | --- |
| Web pages and the small API | The signed-in session |
| MCP server, for Claude and ChatGPT | The app's token, tied to one person and firm |
| Public API | The company key |
| Approval and signing links | The signed link, checked again in the database |
| WhatsApp and Telegram | The sender's linked number |
| Our own `close.ready` and `month.ready_to_sign` messages going out | The firm's coordinator holds the address |

## 6. Copies outside our control

| Place | What it holds | What we can do |
| --- | --- | --- |
| Anthropic, for every answer of the AI worker | The question, the books' figures sent with it, and the answer | Its page says API inputs and outputs are deleted [within 30 days](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data), with exceptions: content flagged as a policy violation up to 2 years, and longer where the law needs it |
| Cloudflare Workers AI (Whisper) | A voice note while it is turned into words | Terms not read again for this step |
| WhatsApp and Telegram | The messages and files people sent there | We can't delete them |
| Claude or ChatGPT, when a person uses our connector | What our tools answered in that person's chat | We can't delete it; the person can |
| A firm's own software | What it read with its key | Outside our reach once read |
| Neon's own history | The database as it was | Runs out: [6 hours on the Free plan](https://neon.com/docs/introduction/restore-window) |
| **Our backup files on the founder's Mac** | Whole copies of production and staging, every firm together | **No key by firm and no end date today** |
| The founder's Neon branches | Copies made for tests | Deleted by hand |

## 7. A client's own connections

- **The books:** a client is read through the adapter its own settings name: our own ledger, or a spreadsheet export. Since step 45 the QuickBooks adapter can hold a client's sign-in, sealed as below. It is off in production, and no real company is connected. On staging it can be switched on for Intuit's practice companies (27 December 2026).
- **Sign-ins to outside systems (step 30, ready before they are needed):** the table `door_client_connections`, one row per firm, client and system, under the firm's wall. The secret is sealed with the Worker's key `CONNECTIONS_KEY`, and the seal names the firm, client and system, so a sealed secret copied into another row does not open (`src/dsor/connections.ts`). A worker finds it only from its assignment. No real company has a row. On staging, one made-up client was connected to Intuit's practice companies on 27 December 2026 and disconnected the same day.
- **Who holds an outside company (step 45, `src/dsor/one-firm.sql`, on staging and production since 26 December 2026; empty when it was released, because the QuickBooks adapter was off):** the table `door_company_claims`, one row per connected company: a fingerprint of the company, the firm, the client, who connected it and when. Behind the firm's wall. Its key has no firm in it, so a second firm is refused without seeing the first. Freed when the firm disconnects, and in the deletion plan.
- **Messaging:** one Telegram bot for everyone; the linked number says which firm. This is ours, not a client's connection.
- **Webhooks:** each firm has its own address and signing secret, in its own coordinator.

## 8. Flagged: no firm key, or no way to delete by firm

1. `channel_codes` and `channel_messages`: no firm. Cleared by age since step 33 (`retention.md`), on production since 23 December 2026.
2. Sign-in's person tables: keyed by person, so a leaving firm must not delete a person who also works for another firm.
3. Worker logs and the AI Gateway log: no deletion by firm.
4. Backup files: every firm in one file, with no end date.
5. A client's own sign-in to an outside system: none of a real client exists. A sign-in that its owner has not confirmed yet is a row of its own in `door_client_connections` (`quickbooks-online-on-hold`), sealed the same way and in the deletion plan with the rest; it is removed when it is confirmed, cancelled, or found older than ten minutes. Step 45's cross-tenant tests use made-up companies in our own fake of QuickBooks. The runs in Intuit's sandbox use one company, so they don't test one client against another.

## 9. Which test covers each store (step 30)

| Store | Isolation test | Deletion test |
| --- | --- | --- |
| Every firm table in Postgres (sections 1 and 2) | `test/cross-tenant/every-table.node.ts`: every table filled for two firms, then read and written by every role with the other firm set, and with none | `test/native/deletion.node.ts` |
| Sign-in tables (section 3) | `every-table.node.ts`: the app's role can't read them; the eraser reaches only the leaving firm's rows | `deletion.node.ts`: a person who also works for another firm keeps their sign-in |
| R2 files | `test/cross-tenant/files-and-logs.test.ts`: every key is made by one helper, `firm-a` never reaches `firm-ab` | `test/deletion/cloud.test.ts`; one conversation's files in `test/native/conversation-files.node.ts` |
| `CloseWorker` conversations | `test/deletion/cloud.test.ts`: another firm's name refuses | `test/deletion/cloud.test.ts` |
| `FirmCoordinator` (webhooks, assignments, usage, links) | `test/cross-tenant/coordinator.test.ts`: every public method, called in another firm's name, refuses | `test/deletion/cloud.test.ts` |
| Worker logs | `files-and-logs.test.ts`: a client's figures never reach a log line | They run out (section 4) |
| AI Gateway log | No question or answer is sent to it (step 29's gateway test) | They run out, length not checked yet |
| A client's own connections | `test/cross-tenant/connections.test.ts`, `test/native/connections.node.ts` and `test/native/quickbooks-turns.node.ts` (one company, one firm) | In the deletion plan, `door_client_connections` and `door_company_claims` |
| The AI fooled by a document | `test/cross-tenant/injected-invoice.test.ts`: twelve tools called with the other firm's IDs, every one refused | Not a store |

**The privacy filter (step 31) keeps nothing.** It reads one text at a time in memory and logs only an error's name. We chose to hide details for good, so there is no table of real values to wall, delete or let run out.

## Assumed by Claude

- (22 December 2026) Section 9's table lists the main test for each store; some stores are covered by more than one.

- (Step 32, 22 December 2026) A document's Workflow still running when its firm leaves can write nothing: `firm_not_leaving` refuses the rows (`test/search/search.node.ts`).
- "Company" in the academy's text means our accounting firm; a firm's client is the second wall.
- The provider pages were opened on 21 December 2026 and again on 22 December 2026 (Workers Logs 7 days, Workflows 3 days on Free, Durable Object restore 30 days, Neon Free 6 hours, Anthropic 30 days), except the queue's 24 hours (13 December 2026).
- (25 December 2026) The founder said that production's Cloudflare account is on the $5 Workers Paid plan; Claude did not open the account. The Workflows and Queues pages were opened again that day for the paid plan's times. What each queue and Workflow is set to on the account was not read: a queue made on the Free plan may still hold 24 hours, and Cloudflare's page says a Workflow made before the paid default changed keeps 30 days. No time is set in `cloudflare.config.ts`.
- The list comes from reading the code, the SQL files and the settings. It was not compared with the live databases yet.
- "By design no question, answer or document" in the logs is what the log lines in the code say; a test of it belongs to this step.
- (26 December 2026) "On production since 25 December at the latest" for steps 37 and 39 follows from the releases that carried them. Claude did not read production's database for it.
- (27 December 2026) That the files of a deleted conversation are on production follows from the release that carried them; Claude did not read production's database for it.
- (27 December 2026) A login that is taken over could still read a firm's sealed client secret only together with the Worker's own secret; the two are kept in different places.
