# Stage 8f: a real firm's month, one client's month per chat, the $1 cap, the staging Worker

Run in Claude's cloud copy on 14 December 2026, 04:20 to 04:56 UTC (Node 24, PostgreSQL 16 for the native tests). Your Mac runs them again before any deploy.

## What changed and why

| Gap found | Fix | Test |
| --- | --- | --- |
| A real firm could not run a month or chat: the coordinator and the chat only knew a test's made-up firm | `src/month/real-firm.ts` reads the firm, its members, the client and the assignments from the records, in one transaction walled to that firm. It needs one assigned human reviewer and exactly one assigned AI preparer, or it refuses and says which is missing | `test/native/real-firm.node.ts`, 9 tests (8 red first: `red-before-real-firm.txt`) |
| The $1 cap was never enforced: nothing charged a live model's cost to the firm | Each answer charges only the cost it added since the last charge. Before any question, the firm's budget and stop switch are checked, and Pi is not asked when either is closed | `test/month/desk-and-budget.test.ts`, 5 tests |
| `LIVE_RUNS` opens step 16's unsigned `/live` routes, so it can't be the switch for real firms | A separate `MONTH_MODEL=live` switch, only with a key | same file |
| A chat did not say which client's month it was about | The web chat must name the client and month, and the person must be assigned to that client. A message on WhatsApp or Telegram uses the member's one assigned client and the current month (UTC). With none or several, it is refused before any file is kept | `test/api/v1.test.ts` (red: `red-before-chat-desk.txt`), `test/channels/channels.test.ts` and `end-to-end.test.ts` (red: `red-before-channel-desk.txt`) |
| A test firm's chat lost its recorded answers | `askAsIn` keeps the firm's own recorded answers. A real firm has none, so without a live model it says it cannot answer | first test in `desk-and-budget.test.ts` (found it) |

## Broken on purpose

`broken-on-purpose-8b.txt` and `broken-on-purpose-8b-retry4.txt` cover 7 breaks, all caught:
- no budget check
- charging the whole total each time
- switching a conversation to another client
- loading the firm before checking the person's firm
- several clients guessed
- the web chat skipping the assignment check
- a channel conversation name without the client

Break 4 first passed. Its test was reading a different conversation from the one it asked. The test was fixed, and the break was then caught.

## After

- Workers: 766 passed (`after-8b-workers.txt`).
- Native: 273 passed (`after-8b-native.txt`).
- Typecheck clean; architecture check passes.

## Staging Worker (your pick "a", 04:50 UTC)

- `cloudflare.config.ts` now has two shapes:
  - With no mode, or in tests: `ledger-desk-dev`, with no database bound.
  - With `--mode staging`: `ledger-desk-staging`, with the two Hyperdrive configs, `APP_ORIGIN`, `MONTH_MODEL=live` and `MONTH_BUDGET_USD=1.00`.
- The queue and Workflow get `-staging` names, because those names belong to the account.
- `npx cf deploy --dry-run --mode staging` listed every binding.
- `scripts/staging-secrets.sh` makes `BETTER_AUTH_SECRET` and `LINK_SECRET` in the git-ignored `.staging-secrets.env` (mode 600). It never shows them and never replaces one.
- It was tested twice in a throwaway folder, which made the secrets, then kept them. A third run, in a folder where the file was not git-ignored, refused.

## Stage 8g: screens, a made-up client for the dev firm, one month end to end, the signing link

Run in Claude's cloud copy on 14 December 2026, 04:58 to 05:28 UTC.

### Screens (your pick G = c, 04:58 UTC)

- What it is: React, Vite and shadcn screens in `web/`, served by the same Worker as its static files.
- Its own folder: `web/` has its own `package.json`, because `cf` treats a project as a Vite app when the root declares vite.
- Built for staging only: `wrangler.config.ts` builds `web/` and serves `web/dist` in `--mode staging`.
- The Worker keeps its own paths: `/api/*`, `/approve`, `/resume`, `/channels/*`, `/events/*` and `/live/*` run the Worker first.
- The pages:
  - sign in and sign up (12-character minimum)
  - home (your firm, create a firm, invite someone)
  - passkeys
  - `/link` (the WhatsApp or Telegram code)
  - accept invitation
- Browser check: `scripts/screens-e2e.mjs` runs the screens in a real browser, with a stand-in passkey device. **18 of 18 passed** (`screens-e2e-local.txt`, pictures in `screens/`).
- It found one gap, now fixed: after a passkey sign-in no firm was active. Now, when the person belongs to exactly one firm, that firm becomes active.
- Broken on purpose: letting `next=` send a person to another site was caught (`screens-e2e-broken-next.txt`).

### A made-up client for the dev firm

- Why it's needed: a real firm has no clients until one is added, and only the database owner can add one today. A screen for this is a leftover; your question at 05:00 UTC.
- `src/db/dev-client.ts` adds one made-up HVAC client to a firm, with:
  - its reviewer, and the AI preparer
  - made-up books and made-up bank statements
- Who it accepts: the reviewer must already be a member of that firm with the reviewer role. A reviewer from another firm is refused.
- Tests: `test/native/dev-client.node.ts`, 4 tests. 4 breaks, all caught (`broken-on-purpose-dev-client*.txt`).
- `scripts/dev-add-client.sh` runs it against the dev database only. It refuses unless the database answers `neon.branch_id = br-steep-glitter-aw94ew1n`; against the local database it refused ("not a Neon database").
- A real firm's month now reads the client's made-up statements as its documents. Red first: `red-before-statements.txt`.

### One month, end to end, through the Worker (local)

- Setup: the staging Worker with a local PostgreSQL 16 standing in for Neon.
- Signed in as the reviewer, the reviewer pressed start: **202**.
- 5 seconds later the month was `waiting_signature`:
  - books read, 14 accounts
  - 12 balances proved, 0 questions
  - no model, so the worker said it could not answer
- A second start was refused with **409 already_started**.
- The month's state is in `local-month-status.json`.

### The reviewer's signing link

- Gap found: the API never handed the reviewer the signing page. It only built approve links, so a month waiting for its signature showed "nothing waiting".
- Fix: the API now lists every open link, each with the decision its page takes (`sign` for the workpapers).
- Red first: `red-before-sign-page.txt`.
- Broken on purpose: always writing `decision=approve` was caught (`broken-on-purpose-sign-page.txt`).
- Local: the reviewer now gets the signing page, and it says "Add a passkey to your account first", which is true for this reviewer (`local-sign-page.txt`, `screens/sign-page-local.png`).

### After

- Workers: **767 passed** (`workers-after-sign-page.txt`).
- Native: **278 passed** (`native-after-sign-page.txt`).
- Typecheck clean; architecture check passes.

### Your Mac's removal of `@openai/agents`, brought into this copy (06:31 UTC)

- **Taken from your Mac as is:** `AGENTS.md`, `package.json` and its lock, `src/contract.ts`, `src/index.ts`, the three comparison test files and `scripts/dev-setup.sh` (it gained the caching-off flag).
- **Merged:**
  - `src/env.d.ts`: no `SDK_WORKER`; it keeps the two new month settings.
  - `cloudflare.config.ts`: the line that retires the old SDK class applies only to `ledger-desk-dev`, which still has it. The new staging Worker never had it.
- **After the merge:**
  - Workers: **767 passed** (`workers-after-merge.txt`).
  - Native: **278 passed** (`native-after-merge.txt`).
  - Typecheck clean, the screens' typecheck clean, and the architecture check passes.
  - The staging dry-run lists 5 Durable Object classes, with no SDK. The upload fell from 11.9 MB to 7.2 MB.

## Assumed by Claude

- Setting the worker's usage meter by hand in the cap test stands in for Pi's own token counts; the price arithmetic is `src/prices.ts`, tested in step 16.
- The current month for a channel message is the UTC calendar month.
- The staging address is `https://ledger-desk-staging.mr-junaid-ca.workers.dev`; the first deploy prints the real one.
- The local PostgreSQL 16 behaves like Neon's for these tests; Hyperdrive itself is only exercised after the deploy.
- The stand-in passkey device in the browser check behaves like a real fingerprint or PIN prompt for these flows; a real device is checked on staging.
- The emails in the pictures are made up (`example.test`).
