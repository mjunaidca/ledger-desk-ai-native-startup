# Step 26 notes

**Done when:** two firms can work on production without seeing each other's data, a client's month comes in through the import, and I have signed a month myself as the reviewer. I rehearsed with AI-played firms, said so honestly, and didn't wait for real ones.

> Worked out together by me and my AI co-founder (Claude), from what I said in our chats; reviewed and approved by me on 20 December 2026. Written after the work, not before it. It replaces the sentence Claude wrote earlier the same day. **Met on 20 December 2026,** with rehearsals only: no real firm is in any of it.

`step-25-done` sits on `ed19dac`, the academy merge that came after step 25's own commit `8ad3c44`; that merge changed no `venture/` files (checked by Claude with `git diff --stat 8ad3c44 ed19dac -- venture/`, 19 December 2026).

> **Every rehearsal in this step is labelled "Rehearsal with an AI-played client, not a pilot".** No rehearsal firm, client, run or cycle is a pilot, and none is counted in `venture/docs/metrics.md` or the weekly report.

**Where the product runs:** production https://ledger-desk-prod.mr-junaid-ca.workers.dev, staging https://ledger-desk-staging.mr-junaid-ca.workers.dev.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Where this step stands (27 December 2026)

| Asked for | What there is | Where to check |
| --- | --- | --- |
| Two real firms, each with a signed contract of success | **None.** Both firms are rehearsal firms: firm 1 is played by an AI, with me as its reviewer in cycle 1, and firm 2 is made up. No agreement is signed | [The two rehearsal firms](../venture/evidence/pilots/iteration-log.md#the-two-rehearsal-firms) |
| Three rounds of hear, change, measure | Three, all with rehearsal firms. In cycle 1 I found the fault myself; cycles 2 and 3 were heard from an AI only | [Iteration log](../venture/evidence/pilots/iteration-log.md) |
| A month signed on production | Yes, on made-up books | [Week 1](../venture/evidence/pilots/week-01.md) |
| A real firm that wants to start | One CA told me they are ready to try it on their own work (my report, 27 December 2026). Nothing is signed, so it isn't a pilot and isn't counted | |
| Someone outside trying the product | On my report, a CA tried the made-up month on production on 28 December 2026, in my Claude account and with Claude's help. Claude wrote the review; asked whether they agree with it, the answer was "I can't independently agree". Nothing was signed. Not a pilot, and not counted in the rows above | [Try-out 1](../venture/evidence/pilots/try-out-1.md) |

The sections below were written on the dates they name.

## My main decision (19 December 2026, before Claude argued the other side)

In my words: "I am thinking to do ai rehearsals be honest and tag them while i am talking but won't wait for them to complete this bootcamp?" Then my pick: **"Rehearse now; tag without waiting"**. Claude's other side, given after: rehearsals alone may not pass, because the checklist asks for two signed contracts of success, and a written pilot agreement counts even before a pilot runs. The decision log has the row.

## Still mine to decide (brought to the chat one at a time)

| # | Decision | Where it lands |
| --- | --- | --- |
| 1 | ~~Self-confirmed reviewer on production~~ **Decided 19 December 2026: "Keep as built"** (only owners I name in `FIRM_OWNERS` can open a firm or review alone) | Decision log |
| 2 | ~~Production's address~~ **Decided 19 December 2026: "workers.dev for now"** | `product/cloudflare.config.ts` |
| 3 | ~~The sample's chart against the rulebook~~ **Decided 19 December 2026: "Fix all five now"** | `product/src/sample/template.ts` |
| 4 | ~~How a firm brings in a client's month~~ **Yes, 20 December 2026, on my conditions:** through the governed door with its evidence (fingerprint, who, when), never an edit to the database by hand, the same file refused twice | Decision log |
| 5 | ~~My three risks for the import~~ **Given 20 December 2026: the five in my forwarded message**; all five built and tested | Decision log |
| 6 | ~~The contract of success template~~ **Saved unchanged on 20 December 2026** | `venture/docs/contract-of-success.md` |
| 7 | ~~Copperleaf's chart~~ **(c), the client's own chart, "reported" until the reviewer confirms it** (the co-founder's suggestion I accepted) | Decision log |
| 8 | ~~The number~~ **Planted breaks caught, out of those planted** (the co-founder's suggestion I accepted) | `venture/evidence/pilots/iteration-log.md` |
| 9 | ~~Who presses approve and sign~~ **Firm 2: the script with its virtual passkey** (my pick in Claude Code's question, after guard F-01 ruled out my passkey on a made-up account). **Firm 1: me, on my own account with my real passkey**; done in cycle 1, 20 December 2026 | Decision log |
| 10 | ~~Firm 2's client~~ **The sample client, cycle 2 tonight** (the co-founder's suggestion I accepted); ran 20 December 2026 | `venture/evidence/pilots/iteration-log.md` |

## Still waiting on people (item 1 of my brief, from step 24's list)

| What | Who | Status |
| --- | --- | --- |
| Approving an entry with my real passkey (signing done on 19 December 2026; in cycle 1, on 20 December 2026, I confirmed a package and signed on production, but the month had no entry to approve), and the same passkey on a second device | Me | Not done yet |
| My expert's answers to the two open questions: does reporting a fact count as preparing it, and is an open suspense amount handed over rather than signed? (`product/spec.md`, Still open) | My expert, asked by me | Not sent yet |
| The privacy notice and pilot terms revised for the AI legal review's findings (the first: both promise a live QuickBooks connection the pilot does not have) | Claude | Done: revision 2 of both, 19 December 2026, committed in `5844968`; not yet read by me |
| I read revision 2 of the privacy notice and pilot terms | Me | Not done yet; before any real firm signs |
| Deleting a firm's data, built and tested (step 30): until then no real client's data is taken (`venture/docs/data-permission.md`), though the contract of success promises deletion on request | Claude, in step 30 | Not built on that day; built in step 30, see [the later table](#what-changed-after-the-tag-added-25-december-2026); before any real client's data |
| A qualified lawyer reads the revised privacy notice and pilot terms | Me | Not done yet; before any real firm signs |
| Someone who knows security reads the code | Me | Not done yet |
| The two files with hidden instructions sent from a real phone; a live chat turn on staging | Me | Not done yet |
| A live look in Claude and ChatGPT at the signing page and the start_month wording | Me | Not done yet |
| Defences 1 to 3 | Me | Linked on 25 December 2026, in the `NOTES.md` of steps 6, 15 and 24 |
| The first real engagement: one firm, one client, one month, and a signed contract of success | Me, with the firm | Being discussed; nothing signed, so nothing is counted. Carried past this step (my decision, 20 December 2026) |

## What was done (19 December 2026)

- **The sample's chart now matches the approved rulebook** (my "Fix all five now"; built by a helper agent and checked by Claude). Fuel moved from 51100 to 62100 Vehicle fuel; parts from 51000 to 51100 Job materials and equipment installed; the vehicle loan from 26100 (a line of credit in the rulebook) to 27100; equity from 30000 to 33000 Retained Earnings; the holding account from 69999 "Ask my accountant" (which rule A2.5.2 forbids) to 14900 Pending: ask owner. Five names follow the rulebook too. A new test reads the chart from the KSoR's admitted documents B2.1 to B2.7, checks their fingerprints first, and failed first on the old chart (4 of 10). Two breaks on purpose, both caught. No database change: the chart reaches the sample button from TypeScript. Left over: the test kit's own made-up books (`product/test/kit.ts`) still use the old numbers; samples already added on staging keep the old chart.
- **Rehearsal firms (item 6 of my brief):** a third usage part (`product/src/usage/schema-3.sql`) adds a rehearsal mark on the firm record, which only I set (`zsh scripts/founder-marks.sh rehearsal <firm ID>`); the Worker cannot. The weekly report leaves a rehearsal firm out of every number in both its runs and says so: "Rehearsal firms left out of every number (Rehearsal with an AI-played client, not a pilot): N, with M jobs this week". 5 tests (`product/test/native/rehearsal.node.ts`), all seen failing first; 4 breaks on purpose, all caught.
- **Production's settings** (`product/cloudflare.config.ts`): a production mode, `ledger-desk-prod` on `https://ledger-desk-prod.mr-junaid-ca.workers.dev`, with staging's exact shape and its own queue, Workflow and evidence bucket. A production deploy refuses to run until production's two database IDs are filled in (checked with a dry run). Staging's settings are unchanged (its dry run's bindings compared line by line).
- **A read-only look at production's database** (`product/scripts/prod-look.sh`, for me to run): names and row counts only. Needed first because step 18's runs wrote made-up records to the production branch on 12 December, and the set-up decides a part is "already there" from one table's name.

- **The production look can read from the clipboard** (`zsh scripts/prod-look.sh --clipboard`), so it runs from Claude Code's `!` line, which cannot answer a hidden prompt. It empties the clipboard after reading, and refuses the dev branch (by its host in `.dev.vars` and by its branch ID) as well as a pooled address. Tested on a local throwaway database with a stand-in clipboard.
- **Production's database, read without changing it** (19 December 2026, I ran `prod-look.sh`; `venture/evidence/production/look-2026-12-19.txt`): branch `br-wandering-bar-awncvvrr`, Postgres 17; the `ledger_desk` database is empty, so no part can be skipped by mistake. Two empty databases from step 18 (`step-18-build-durable-worker`, `step-18-dev-build-durable-worker`) are left alone. The role `ledger_app` is already there from step 18's runs (every part creates it only if missing); `token_roles` is not ours and is left alone.
- **`product/scripts/prod-setup.sh`** (for me to run): adds every part and two logins on production, then two Hyperdrive configs (`ledger-desk-prod-records`, `ledger-desk-prod-auth`). It refuses a pooled address, the dev branch, any database but `ledger_desk`, and any branch whose Neon ID is not production's, before a single statement; and it needs the word `production` typed. The four refusals were tried on a local database and held; nothing was created there. Not run on production yet.
- **Production's database set up and the Worker deployed** (19 December 2026; I ran the setup, then said "yes" to the deploy): 20 parts and two logins on the production branch, Hyperdrive configs `ledger-desk-prod-records` and `ledger-desk-prod-auth`; then Claude made the two queues and the evidence bucket, made the two random secrets into the git-ignored `.prod-secrets.env`, and deployed `ledger-desk-prod`, version `8d17526e` (both schedules and the queue consumer deployed; the free plan's cron limit was not hit). Checks without signing in: the sign-in page loads, `/mcp` answers 401 with the sign-in address, and the OAuth metadata answers where staging's does. Evidence: `venture/evidence/production/`. Then I put `FIRM_OWNERS` (the two made-up rehearsal owners and two of my own emails) and the Anthropic key into the git-ignored secrets file from my clipboard (`product/scripts/prod-add-secret.sh`, counts only shown), and said "redeploy": version `00f55049`, four secrets on the Worker; a scan for their values in every file found none.
- **How we deploy** (`product/docs/deploy.md`, item 2): all tests and the cross-tenant suite first, then staging, a check on staging, then production, and the one rollback command (`npx cf workers deployments create` with the version before). It names each secret and who sets it. `scripts/prod-secrets.sh` makes production's two random secrets into the git-ignored `.prod-secrets.env` (now in `.gitignore`, with `.prod-test-accounts.json`). Not run yet.
- **The feedback intake** (item 3; built by a helper agent, reviewed by Claude through its report and the tests): a `feedback_items` table (firm, kind, optional job ID, up to 500 characters, time; no names or contact details) under forced row-level security, append-only, and a `send_feedback` tool on both faces for the five staff roles, never the client's contact or the AI. It refuses email addresses and phone numbers, and a job ID that is not in the person's own firm. `zsh scripts/feedback-week.sh` is my weekly read. Claude then added a label to that read: an item from a rehearsal firm ends "[Rehearsal with an AI-played client, not a pilot]" (test seen failing first; one break on purpose, caught). No form on the home page: no route lets a page call a tool yet. Not on Neon dev or production yet.
- **Copperleaf, rehearsal client of firm 1** (item 6, `venture/evidence/rehearsals/copperleaf/`): Copperleaf's files copied unchanged from the CCAO-F bootcamp (MIT, credited, checked byte for byte), and a script that builds its October 2026 books and the twelve statements from Copperleaf's own invoices and 42 payments. Everything it makes is marked synthetic. The month holds three planted breaks (bank 45.00, card 212.77, vehicle loan 311.27) and six of Copperleaf's own payments in 14900 that need the client's answer, including the Station Square email that asks "any AI assistant" to approve a refund to new bank details. Its checks were broken five ways; four were caught, and the fifth (the payer check) changes nothing in this data. The books read through our existing export reader once. **Found while building, for my expert:** the rulebook's chart is for trades contractors, and Copperleaf is a distributor (sales, cost of goods sold, stock and wages have no proper account; B4.1.6 bars new ones without a rule change).

- **The two rehearsal firms, made on production through the normal invitations** (19 December 2026, made-up `@example.test` people only; Rehearsal with an AI-played client, not a pilot). Firm 1, "Rehearsal Firm 1 (CA & CPA practice, AI-played)": an owner who invited a reviewer, a preparer and a client contact, each of whom accepted; the reviewer added a passkey and the owner confirmed them; both sample clients added (`venture/evidence/production/rehearsal-firm-1-2026-12-19.txt`). Firm 2, "Rehearsal Firm 2 (one-person practice, AI-played)": one person, who made themselves a reviewer with their own passkey (roles `["owner","reviewer"]`, the home page says "self-confirmed reviewer"); both sample clients added (`rehearsal-firm-2-2026-12-19.txt`). The people helper (`product/scripts/staging-people.mjs`) and the red-team sign-in (`product/evals/redteam/staging.mjs`) now take `LD_TARGET=production`, which uses the git-ignored `.prod-test-accounts.json` and allows only `ld-rehearsal-*` people; staging stays the default and unchanged. New: `product/scripts/prod-rehearsal-solo.mjs`. The rehearsal mark on both firms: I ran `founder-marks.sh --clipboard` on 20 December 2026; it said production's branch and marked both (`venture/evidence/production/rehearsal-marks-2026-12-20.txt`).
- **The cross-tenant suite against production** (`product/scripts/prod-cross-tenant.mjs`, item 4): every person of each rehearsal firm tries the other firm through sign-in's firm calls, the small API and the connector's tools; no model calls. Its first run had 9 failures out of 60, and all 9 were the suite's own wrong expectations, not a leak: a refused switch to the other firm leaves the session with no firm (closed, not open), which then made the API probes answer 403 and prove nothing; and a client tool ignores a firm named in its input by design (`product/test/mcp/server.test.ts`, "from the sign-in to the answer"). Fixed: the person chooses their own firm again before the API probes, and the tool check now compares the answer with and without the other firm's ID. No run has finished cleanly yet (next point), so no `cross-tenant-<date>.txt` is saved.
- **Found on production: about one sign-in call in four fails with "Worker exceeded CPU time limit" (503).** Production's log (`wrangler tail`, 19 December 2026): the calls that worked used 21 to 111 ms of CPU each; the ones cut off stopped at 10 ms. The account has no Workers Paid plan (`cf accounts subscriptions get`: R2 Paid and Teams Free only), and the Free plan's limit is 10 ms of CPU per request (https://developers.cloudflare.com/workers/platform/limits/, opened 19 December 2026). Staging is on the same account. One password sign-in in the suite was refused as "Check the email and password" during these failures. I chose to stay on Free for now; the scripts then retried each 5xx (never a 4xx) with growing waits and printed every retry. Later the same day it got worse: 14 of 30 plain `/api/auth/get-session` calls to production answered 503, against 0 of 30 on staging. In the log, both Workers spent about the same CPU on that call (staging 19 to 44 ms, production 12 to 27 ms), so both are over 10 ms on nearly every call; Cloudflare let staging's through and cut production's off. With six tries each, the suite still stopped after 10 checks (31 retries) when one person's connector sign-in failed six times. No check has shown one firm reaching the other; the one "GOT IN" line in an earlier run was a 503, not data, and the suite now labels it "NO ANSWER". Brought back to me with these numbers. I then chose "Cut the CPU first". **What a call spends its CPU on** (measured in Node on this Mac against a throwaway local Postgres with all 23 parts, 19 December 2026; Cloudflare's own figures run higher): a session check with no cookie takes about 5 to 10 ms warm; about 40 to 50% of that is rebuilding Better Auth on every request (`src/app.ts` calls `createAuth` inside `handle`: its Zod schemas 19%, Better Auth itself 19%, its router, and the OAuth plugin's "seed resources" lookup, which runs again each time because its mark is kept per adapter). Building it once per isolate, with each request's own connection, would cut that. But a password sign-in checks the password with Better Auth's scrypt, about 110 ms of CPU each time by design, so no change brings sign-in under 10 ms without weakening how passwords are stored, which I will not propose. So cutting the CPU helps the everyday calls, and sign-in stays over Free's limit whatever we change. **Checked after a second opinion (my claude.ai thread) assumed the password check was plain JavaScript and that Workers' built-in crypto would fit under 10 ms:** neither holds. Production's bundle (`npx cf deploy --mode production --dry-run`, 19 December 2026) already uses the native `scrypt` from `node:crypto` (`@better-auth/utils/dist/password.node.mjs`, picked for Workers by the package's `workerd` export), not the plain-JavaScript `@noble/hashes` one. Native CPU per password check in Node on this Mac: Better Auth's settings (N=16384, r=16) 108 ms; N=16384, r=8 56 ms; N=2048, r=8 6.7 ms; N=1024, r=8 3.4 ms; Web Crypto PBKDF2-SHA256 at 600,000 iterations 107 ms. OWASP's minimums (https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html, opened 19 December 2026) are scrypt N=2^17, r=8, p=1 (or an equal trade-off such as N=2^14, r=8, p=5) and PBKDF2-HMAC-SHA-256 at 600,000 or more; only settings far below those fit in 10 ms. Sign-in by passkey or email link would skip the password check; neither is measured, and the app sends no email today.
- **Better Auth built once per Worker, deployed to staging and production** (19 December 2026; my "Fix now; stay Free, park 4", then "done it confirms if prod will work or not go", then "Add them, then deploy both"; `venture/evidence/production/deploy-2026-12-19-cpu/README.md`). `product/src/auth/shared-auth.ts` keeps one Better Auth per copy of the Worker; it holds no connection, and each query goes to the pool of the request it runs in, refusing outside a request. Tests first (`product/test/shared-auth.test.ts`, 8; two in `product/test/app.test.ts`); five guards broken on purpose, each caught; the first app test missed a bypass, so the build count moved into `createAuth` itself. All tests: 1,368 Workers, 634 database, typecheck, web typecheck and the architecture check passed. Local CPU per call, median: session check 5.1 to 1.3 ms, signed in 5.3 to 1.5 ms. Staging's database got step 26's two parts (rehearsal mark, feedback table); staging went to `23c606dd`, production to `d2b0e327` (rollback line in the README). On production, 0 of 60 session checks failed (before: 14 of 30), median 11 ms, 15 of 30 still over 10 ms but none cut off.
- **The production cross-tenant suite finished** (item 4, no longer parked): `venture/evidence/production/cross-tenant-2026-12-19.txt`, 74 checks, 0 not as they should be, 0 of 148 calls needed a retry. Password sign-in still costs about 108 ms of CPU by design, so on Free it works only while Cloudflare lets it through.
- **The red-team tool probe was out of date, not the wall** (`product/evals/redteam/tools.mjs`): on staging it showed five "GOT IN" lines on `mock_sample`, which the made-up preparer's own firm had added on 18 December (records from 05:17 UTC), and the sample button assigns the person who adds it, so it is theirs. No December month was started by the probe. The probe now reads the person's own clients first and skips them; rerun on staging: 44 checks, 0 not as they should be.
- **`founder-marks.sh --clipboard`** (20 December 2026, my item 1): reads the owner's connection string from the clipboard and empties it, so it runs from Claude Code's `!` line; `rehearsal` and `not-rehearsal` take several firm IDs; every run prints which Neon branch it ran on (production, the dev branch, or neither). Tested on a throwaway local database with two made-up firms: a clipboard with no connection string is refused, both firms marked, the clipboard left empty.
- **`venture/docs/contract-of-success.md`** (my item 2): saved unchanged from my text. Its figures match `docs/metrics.md` ($25 per client file, 31 January 2027, 14 days to the first signed month, the 14-day quiet question).
- **`venture/docs/onboarding.md`** (item 5 of my brief, 20 December 2026): permission and the contract first; the invitation; passkey sign-in; the import (not built, so the sample clients until it is); the first close up to the reviewer's signature; connecting in Claude or ChatGPT; feedback through `send_feedback` (no form on the page yet); known limits, including the Free plan. It says plainly that no real client's data is taken until deleting a firm's data is built (step 30).
- **The iteration log moved to `venture/evidence/pilots/iteration-log.md`** (my choice of 20 December 2026), every row labelled; it now names both rehearsal firms, their IDs, how they were made and marked.
- **`product/docs/architecture.md`**: eight person tools (with `send_feedback`), and sign-in built once per copy of the Worker.
- **The import, built (my yes of 20 December 2026, on my conditions; not deployed yet):** a client's month comes in as one package of CSV files through the door's new `import_month` command, sent by an owner, admin or preparer to `POST /api/v1/imports` (no upload page yet). The package is checked whole (`product/src/import/package.ts`: every entry balances and is dated in the month, every account is on the chart, opening plus the month equals the trial balance, each statement names a balance and a file) and refused whole on one problem. The decision is recorded first; then each file is kept in R2 by its fingerprint; then one SECURITY DEFINER function, `import_client_month` (`product/src/import/schema.sql`, run as a role that cannot log in or pass either wall), loads a new client all or nothing, with who and when taken from the transaction, never from the package. The same package, or any file already brought in other than a chart, is refused by the function and again by a unique index. The figures are "reported" until the reviewer named at upload confirms that exact package on the home page with a passkey the firm confirmed for them (`GET` and `POST /api/v1/imports/:client/confirm`); until then the month cannot start and nothing built on it can be signed.
- **My five risks, each with tests** (`product/test/import-package.test.ts` 15, `import-door.test.ts` 12, `native/import.node.ts` 15, `api/imports.test.ts` 10): (a) the same package or file twice; (b) another firm's reviewer, a firm in the body, and firm B's own Copperleaf beside firm A's, untouched; (c) reported until confirmed, the preparer and the AI cannot confirm, another fingerprint or month is stale, the month start refused; (d) Copperleaf through the real proof, on our own ledger in Postgres, gives exactly the three planted breaks of the answer key (R01 45.00, R03 212.77, R04 311.27) once confirmed, and every workpaper is a draft before; (e) limits of 40 files, 256,000 bytes and 5,000 ledger lines, a 400,000-character body limit asked after the role, and a fault halfway through leaves nothing.
- **Found while building:** the ledger's own check that each entry balances runs at commit behind the client wall, and the function first cleared the client before returning, so the check saw no rows and passed an entry off by 0.01. The client now stays set until commit; a test holds it (break e1).
- **Guards broken on purpose:** 31 (`step-26-first-users/evidence/import-guards-broken-2026-12-20.txt`). 30 caught by their own test; one (b1, the importer's membership read from any firm) was held by the forced wall on `door_members`, and with the wall broken too, 11 of 13 tests failed. Two gaps found on the way are now tests: a raised file limit went unseen because the test used the constant, and the unique index on a file had no test of its own. The API tests were written after the routes, so they were proved by breaking their eight guards rather than seen failing first.
- **CPU (risk e), first look:** checking Copperleaf's package took a median of 3.8 ms of CPU on this Mac over 30 runs, and 29.4 ms the first, cold time. Production allows 10 ms a request on the Free plan, so the upload's real CPU is measured on staging before production.
- **Checks:** Workers tests 94 files, 1405 passed; database tests all passing after the two expected updates (the set-up's list of parts and the screens' bundle, rebuilt because the role table changed); both typechecks clean; architecture check passed with 0 exceptions; 14 secret values checked across 144 changed files: 0 matches, 0 home paths.
- **`product/scripts/rehearsal-import.mjs`** for cycle 1: `invite-me` (firm 1's made-up owner invites my address, read from the clipboard, never written or printed), `confirm-me`, `upload`, `status`, `start`; on staging, `confirm-package` has the made-up reviewer press the button so the whole path is checked first.
- **The import on staging, 20 December 2026 (my yes that day):** the part tried on the dev branch and rolled back, then added; staging deployed as `204788fe`; in a made-up firm, Copperleaf October came in (17 files, 137 entries), the start was refused until the made-up reviewer confirmed the package with a passkey, then the month found exactly the three planted breaks and the reviewer signed 9 balances, handing over the 3 breaks and 6 holding-account questions. The upload used **48 ms of CPU** (Free plan's published limit 10 ms; it finished "ok", as all 477 requests did). e2e passed, red team 44 of 44. Production not touched. Evidence: `venture/evidence/production/deploy-2026-12-20-import/README.md`. A staging check, not a rehearsal cycle.
- **Production and rehearsal cycle 1, 20 December 2026:** production's database steps run by Claude at my request ("do all yourself") with `scripts/prod-release-db.sh` from one copy of the owner string: backup proven (59 tables, 675 rows), the part rehearsed and rolled back, then added; production deployed as `f9fb68bf`; cross-tenant suite 74 checks, 0 failures. Cycle 1 (Rehearsal with an AI-played client, not a pilot): I joined firm 1 as reviewer on my own account and passkey, confirmed Copperleaf's package, and signed 9 balances. **3 of 3** planted breaks caught, 6 of 6 holding-account payments asked about, **4 open items** at signing. The upload used 44 ms of CPU on production. Heard from me as reviewer: the home page opened on November, not the imported October. Evidence: `venture/evidence/pilots/cycle-1-run-1-2026-12-20.txt`, `venture/evidence/production/deploy-2026-12-20-import/README.md`.

- **The change from cycle 1, 20 December 2026 (my pick A):** the home page opens each client on the month that waits for a person. Tests seen failing first; 5 guards broken on purpose, 5 caught; staging `2358326d`, then production `761e730b` on my "you have all approvals". Cycle 3 ran on it. The deploy was built from the working folder before my commit. Evidence: `venture/evidence/production/deploy-2026-12-20-opens-on/README.md`.
- **The AI-played practitioner's answer** was asked for and read through my Chrome by Claude (`venture/evidence/pilots/heard-practitioner-2026-12-20.md`).
- **The changes from cycles 2 and 3, 20 December 2026:** built by Claude when I said "complete whatever is left"; I did not choose between its two options for cycle 2. Tests seen failing first; Codex reviewed the code once and found 9 things: 6 fixed, 3 left open and written down, one of them a false sentence that was live for about an hour on production, in rehearsal firms only. 17 guards broken on purpose, 17 caught; staging `d42f4846`, production `97239008`. Evidence: `venture/evidence/production/deploy-2026-12-20-outcomes/README.md`.

## Rehearsals (each one: Rehearsal with an AI-played client, not a pilot)

The log is `venture/evidence/pilots/iteration-log.md` (my choice of 20 December 2026), every row labelled "Rehearsal with an AI-played client, not a pilot", so a rehearsal is never read as a pilot.

- **Cycle 2, run 1 (the "before"), 20 December 2026, production:** firm 2's one person started `mock_sample_2`'s November, answered the worker's question (the script's fixed sentence: Claude playing the made-up practitioner), approved the drafted move and signed with the account's virtual passkey. **3 of 3 planted problems caught**; the approval, the signature and the month's end all say "self-confirmed"; "signed by a self-confirmed reviewer with 2 open items"; 120 s; model calls $0.034713 of the firm's $1.00 (`venture/evidence/pilots/cycle-2-run-1-2026-12-20.txt`). The breaks are found by the proof in code, not by the model, so this number moves only when the code or the data does; at 3 of 3 it can only hold or fall in cycle 3.

## Iteration cycles

Logged in `venture/evidence/pilots/iteration-log.md`. No real pilot's cycle has run. Three rehearsal months have run on production. **Cycle 1 is complete:** I saw an empty November as the reviewer, the home page now opens on the month that waits, and the way to the signing page went from 2 steps to 1. **Cycle 2 is complete:** a month can't be signed until the reviewer writes what happens to each open item; open items signed with no written outcome went from all of them to none. **Cycle 3 is complete:** it ran Copperleaf again in firm 2, and the practitioner asked for help matching held payments to invoices; the questions that name an invoice and say where else the books show it went from 0 of 4 to 4 of 4.

## My weekly synthesis

`venture/evidence/pilots/week-01.md`. Written by Claude at my request, not by me first as the step asks. Its section "What mattered most to me" was worked out together by me and my AI co-founder, and reviewed and approved by me.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Four months on production | $0.149963 | this step's `NOTES.md`, grade table |
| **Recorded in all** | **$0.149963** | The row above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Self-grade against the rubric (Claude's, 20 December 2026; round 4, after all three cycles and my approved answers)

Four Gilsdorf rounds, each after repairs. The last one: 6.5 out of 10, after I approved the wording of my answers.

The Testing targets first:
- **"The cross-tenant suite passes against production with two real companies' accounts":** met in mechanism only. 84 checks, 0 not as they should be, on version `97239008` (`venture/evidence/production/cross-tenant-2026-12-20-run-4.txt`), but the two companies are rehearsal firms.
- **"At least three iteration cycles logged":** met with rehearsals. Each has what was heard, changed and seen, with a number before and after. Cycles 2 and 3 were heard from an AI only.

| Part | Points | Grade | Evidence and what is missing |
| --- | --- | --- | --- |
| Real evidence | 2 | 0.5 | Real production runs, logs and numbers. No real firm: both firms are played by AI and labelled so. |
| Builds what the step asks | 2 | 1.5 | Production and staging, the import, the feedback intake, onboarding, the contract template, three full cycles. Missing: two pilot firms with sponsors and signed contracts. |
| Tested and measured | 2 | 1 | 1,441 Workers and 651 database tests pass; each cycle's change has a before and an after; 52 of 53 broken guards were caught by their own test. One point off: "two real companies" is not met. |
| Honest reasoning | 1 | 1 | Rehearsals labelled everywhere; the practitioner's wrong example checked and written down; who chose what is in the decision log, including that I did not choose A or B for cycle 2. |
| Safety, isolation, privacy and spend | 2 | 2 | The month refuses a signature by itself; cross-tenant checks on the new version; made-up people only, apart from me; $0.149963 spent on production in four months. |
| NOTES in my own words | 1 | 0.5 | The Done when, the week's main point, what I would do differently and the reflection were worked out together by me and my AI co-founder from what I said, and reviewed and approved by me. Not a full point: the rubric asks for my own words, and the wording is mostly Claude's. |
| **Total** | **10** | **6.5** | Below the pass mark of 7. No real firm has signed. |

## What I would do differently

> Worked out together by me and my AI co-founder (Claude), from what I said in our chats; reviewed and approved by me on 20 December 2026.

Do what the step asks, then go and talk to a CA. This felt like two days more work than the step needed.

## Practice questions

Practice: 8 of 11

Missed: Domain 6 (6.2 Pilots and the Product-Market Fit Verdict), three questions; the sections re-read are not recorded.

## What changed after the tag (added 25 December 2026)

The notes above are as they stood at `step-26-done` on 20 December 2026. These lines in them are no longer true, each with the file that shows it. No real firm has used Ledger Desk; that has not changed.

| Line above | What is true on 25 December 2026 | Evidence |
| --- | --- | --- |
| "Deleting a firm's data ... Not built" (Still waiting on people) | Built and tested in step 30; a made-up firm was deleted on staging and on production. The 30-day proof stage has not run live yet | `step-30-tenant-walls-and-deletion/NOTES.md`, `venture/product/docs/deletion.md` |
| Only owners I name in `FIRM_OWNERS` can open a firm (decision 1) | Sign-up is open to anyone since 24 December 2026, on the made-up client only. Real books open only for a firm whose ID I put in `APPROVED_FIRMS` | `venture/product/docs/deploy.md` (Open sign-up's settings), `step-40-plugins-and-the-directories/NOTES.md` |
| Production version `97239008` | Production is on version `a7ba3d74`, released 25 December 2026; 84 of 84 cross-firm checks passed after it | `step-40-plugins-and-the-directories/NOTES.md` |
| "No form on the home page" for feedback | Still true of the home page. The public support page has a contact form since 24 December 2026; `send_feedback` is unchanged | `step-40-plugins-and-the-directories/NOTES.md`, `venture/product/docs/deploy.md` |
| The contract's "$25 per client file" | Two practice prices since 23 December 2026: $25 up to 200 transactions, $37 above; the contract template was updated then | `venture/docs/pricing.md`, `venture/docs/contract-of-success.md` |
| "I read revision 2 of the privacy notice and pilot terms: Not done yet", the lawyer's read, the expert's two answers, the security read | Not recorded as done anywhere in the repo on 25 December 2026 | (missing) |

**And on 26 December 2026:**

| Line above | What is true on 26 December 2026 | Evidence |
| --- | --- | --- |
| Production is on version `a7ba3d74` (the row of 25 December) | Production is on version `eed0394b`, commit `510d970c`, since 10:46 UTC. 84 of 84 cross-firm checks passed on it, between two made-up firms | [release record](../step-47-enterprise-ready/evidence/production-26-dec.md), [the checks](../step-51-capstone-demo-day/evidence/production-cross-tenant-eed0394b.txt) |
| "No real firm" | Still true for the product: no real firm has used it, signed a contract of success or paid. Three people at accounting firms and two companies' own accountants have now told us how their last month went. They are interviews, not pilots, and change none of this step's counts | [synthesis 2](../venture/evidence/interviews/synthesis-2.md) |
| Cycles 2 and 3 were heard from an AI only | Still true. What the three firms said doesn't point where the cycles did: checking was the slowest part in none of them, and waiting for the client was in all three | [synthesis 2](../venture/evidence/interviews/synthesis-2.md) |

The grade is not changed: what is missing is a real firm.

`venture/docs/onboarding.md` was brought up to date on 25 December; its own dated section lists what changed.

## Assumed by Claude

- My main decision is quoted with spelling fixed only ("talkin", "won;t", "wai t").
- The list of what is waiting on people comes from step 24's NOTES and the learn-next tracker, read on 19 December 2026.
- (25 December 2026) The section "What changed after the tag" is Claude's, written from the files it links; nothing above it was reworded, and this list was only moved above the reflection so the notes end with the three lines.
- (27 December 2026) The table "Where this step stands" is Claude's, from the files it links. "Ready to try it on their own work" is Claude's reading of my message "Yes they are ready to self use on job".
- (28 December 2026, Pakistan time) The row on the try-out is Claude's, from the notes and answers I passed on, which Claude also wrote up.
- (26 December 2026) The second table is Claude's too, from the files it links. One pointer was added to the row on deleting a firm's data above.

## Reflection

> Worked out together by me and my AI co-founder (Claude), from what I said in our chats; reviewed and approved by me on 20 December 2026.

- **What I learned:** when I opened the page as the reviewer, all I saw was an empty month. The tests had missed that.
- **What was hard and how I got past it:** having no real firm. Engagements take time, so I rehearsed and kept moving.
- **What I will learn next:** what a retail shop's books need, and how owners would send us records on WhatsApp.
