# venture/product: rules for every coding agent (Claude Code, Codex and others)

The one codebase Ledger Desk runs: one Cloudflare Worker with two faces (the standalone AI Worker and the MCP server) over one core we own. Read `spec.md` first, then `docs/architecture.md`. Company rules: `../AGENTS.md`. Version 3 (12 December 2026), rewritten by Claude from the sketch I agreed line by line that day; confirmed by me on 26 December 2026.

## The slice

For an accounting firm, one client company and one month: the worker prepares the month, proves twelve balances and hands over the workpapers and the breaks. Nothing posts until the firm's reviewer approves, by exception. The reviewer signs. Chosen by me on 12 December 2026 (`../docs/decision-log.md`). Made-up data only.

Where the books are, as built (written by Claude, 27 December 2026; the choice of 12 December named the client's QuickBooks first):

- **Our own ledger**, for a client with no books system: approved entries are posted there.
- **An export** from QuickBooks or a spreadsheet: read and prove only. The approved entries come back as a file.
- **The client's QuickBooks itself**: built and tried in Intuit's sandbox (step 45), switched off, and never on a real company.

## Pinned versions (checked 8 December 2026; move them only on a branch, with the tests passing)

- `agents` 0.35.x with `@earendil-works/pi-durable` 1.8.x and `@earendil-works/pi-ai` 1.8.x. They move together.
- `@openai/agents` and `@openai/agents-extensions`: removed on 14 December 2026. Step 16's comparison worker that used them is kept in the tag `step-16-done`.
- `vitest` 4.1.x with `@cloudflare/vitest-plugin`, so tests run in the Workers runtime.
- Node 24 or later. npm 11 runs only the install scripts `package.json` `allowScripts` lists.

## Never

- Never let a tool read or write a client's books except through the door (`LedgerPort`).
- Never take a firm (company, tenant or organization) ID from input, a document, a message or the model; never trust a client ID the door has not checked against the person's assignments.
- Never post to QuickBooks without a recorded approval that matches the exact entry; never post a balancing amount.
- Never write to a client's spreadsheet.
- Never call a model that holds a client's data except through `src/platform/gateway.ts`, and never give a model a job in `src/platform/models.ts` without the test result that supports it (`docs/platform-policy.md`).
- Never open a tool to a company key that approves, signs, hands out an approval link or answers as a person.
- Never let the AI approve or sign anything, close or lock a month, or record an expert's approval.
- Never post into a month that is not open; corrections follow D3.17 on the reviewer's instruction.
- Never let a workpaper built on a reported figure be signed. A spreadsheet export's figures are reported until the reviewer confirms the export is the client's books as of its date.
- Never put a rule in a face, a prompt or memory; rules live in the KSoR.
- Never report `OUTCOME_UNKNOWN` as success or failure, and never retry a side effect blindly.
- Never connect to Neon as the owner role from the Worker; never give the Worker UPDATE or DELETE on the case file.
- Never put a real firm's, person's or client's data in the repo, a test, a demo or a development database. A pilot's data goes only where `../docs/data-permission.md` says, after its gates are met. Never put a key in a test or any file except the git-ignored `.dev.vars`.
- Never call a task done until `npm test` and `npm run check:architecture` pass. Show each new test failing first and break each guard once on purpose.
- Never change a table that is in use in place: no `RENAME COLUMN`, `DROP COLUMN`, `ALTER COLUMN ... TYPE` or `DROP TABLE` in a new SQL file. Add the new column, copy, switch the code, then drop in a later release (book lesson 19.6). Never edit an SQL file that is already in `src/db/sql-parts.lock.json`; put the change in a new file and run `node scripts/lock-sql.mjs`. Test it on a Neon branch from production first. `npm run check:architecture` checks both: B6 looks for those four statements by pattern, and B8 fails when a locked file or its lock line differs from the lock on the branch the change goes into. B8 compares files in Git; it does not ask production what it ran.
- Never commit, tag or push: I do that myself.

## Architecture (why, in one line each; details in `docs/architecture.md`)

- **One core, two faces, one Worker.** Both faces call the same tools in `src/tools/`; a tool is defined once (description, Zod schema, role, code). No face decides anything. Why: a copy in one face drifts. One exception (step 40): the connector shows its own descriptions, from `src/mcp/listed.ts`, because Claude's directory allows no instructions in them; a test fails if a listed tool has none or breaks that rule.
- **Two levels of company.** The firm is the company (the session's active organization), for sign-in and billing. Each client is walled inside it by a second database rule, and staff are assigned to clients. Why: mixing two clients' books inside one firm is the failure a firm would not forgive.
- **The firm comes from the signed-in session, never from input.** A signed link carries the firm, client, month and fingerprint signed by us and is checked again in the database; the scheduled run acts as the client's service identity, created from an assignment record. Every door, with the test that shows it: `spec.md`, "Where authority comes from". A client is named only by an ID the door checks against the person's assignments in the database, on every call.
- **Roles: `admin`, `reviewer`, `preparer`** in the firm; the AI acts as a service identity for one client, never as a person. The reviewer of a month prepared no entry in that month (rulebook 0.3.1), and the AI is always the preparer of what it proposes.
- **The client's books stay where the client keeps them** (QuickBooks, or a spreadsheet we only read an export of). We never hold the master copy, except for a client kept on our own ledger. Why: the client owns them, and the rulebook was written for QuickBooks.
- **DSoR: the door** in `src/dsor/` is the only way to a client's books: read, pull a document, propose, post approved entries, approve or reject, sign. Adapters: `fake`, `native-postgres` (our own ledger, for a client with no books system; added by my step 18 Done when), and `spreadsheet-export` (reads an export of a client's spreadsheet books; read and prove only; it refuses to post and returns the approved entries as a file). One contract suite in `test/contract/` holds them to the same behaviour: the same made-up client through `spreadsheet-export` and the sandbox gives the same twelve results. Our own `quickbooks-online` adapter is written and passed all 17 shared checks in Intuit's sandbox (step 45, December 2026; one check added since was not run there), but is switched off; until it is on, QuickBooks figures arrive through Intuit's connector or an export and are reported until the reviewer confirms the source.
- **Every command runs DSoR section 21 in order**; the decision is recorded before any answer, refusals too; an intent before any side effect; `OUTCOME_UNKNOWN` is settled by a reconciliation read, never by the AI and never by a blind retry.
- **Nothing posts without a recorded approval that matches the exact entry.** Approval is by exception: one batch approval for entries that follow an approved rule and tie out; a single approval for each break, each new vendor and each entry above the firm's limit. Approvals are given by signed link or the approval screen, never by typing in a chat.
- **KSoR is the only source of rules.** Only documents `ksor build` admitted reach the worker; every proposed entry and workpaper cites the rule ID and version. The AI never posts a balancing amount (D2.1.2).
- **SSoR: one append-only case file per client per month** (`close:<firmId>:<clientId>:<YYYY-MM>`; its Workflow's ID is `close-<firmId>-<clientId>-<YYYY-MM>-<length of firmId>`, because Cloudflare refuses colons). It stores what was read as it was read, with the time pulled and a fingerprint. Origin is assigned by the server: observed, reported, confirmed or inferred. A workpaper built on a reported figure cannot be signed.
- **One Workflow per client and month; one coordinator Durable Object per firm** (`firm:<firmId>`, changed from per client on 13 December 2026) holds the lock on a month while it starts, the firm's budget and the stop switch. The month's row in the case file is what stops a second start for good. QuickBooks has other writers, so the door reads fresh state before every post.
- **One Durable Object per conversation**, Pi registry created per object, never at module scope.
- **Guards live in the database too**: one idempotency key once, no entry without an intent, append-only case file, the approver did not prepare the item, both walls. Why: step 17's spikes showed each guard leaks when removed (version 3: 20 of 20 held, 7 broken on purpose, in plain Postgres; not yet on Neon).
- **Outbox**: anything announced after a change is a row written in the same transaction as the change.
- **Neon with forced row-level security**; the firm set per transaction with `set_config(..., true)` first; the Worker's role owns no table and has no `BYPASSRLS`.
- **Side effects are replay-safe**: the idempotency key saved with `api.memo()` before any outside call.
- **Money in code, as exact decimals with a currency code.** The model never adds, converts or rounds.

## Dependencies to avoid, and why

- No DSoR package (not started); no ORM that hides the transaction the company is set in; no `McpAgent` (deprecated; use `createMcpHandler`); no vendor SDK outside `src/dsor/adapters/`; no second auth library, database or language.

## Trade-offs I accept

- QuickBooks first, not our own ledger: Intuit's approval sits on the path to real writes, in exchange for books the client already keeps and owns. The sandbox needs no approval. *(27 December 2026: as built, our own ledger and exports came first and QuickBooks third.)*
- Two walls from the start: more to build and test, in exchange for never mixing two clients' books.
- We hold copies of what we read: a permission and deletion duty, in exchange for workpapers that can be reproduced.
- A month cannot finish without a reviewer who did not prepare it.

## Commands

- `npm test`: both test runs, one after the other. Must pass before anything is called done.
  - `npm run test:workers`: Workers-runtime tests (recorded model answers, no key).
  - `npm run test:ledger`: our own ledger's tests, in Node, against a throwaway PostgreSQL 17 that the run starts and deletes. Needs PostgreSQL 17 on the computer; set `PG_BIN` if it is not found.
- `npm run typecheck`: TypeScript, strict.
- `npm run rules:sync`: after `ksor build`, rewrites `src/rules/admitted.generated.ts` from `../ksor/build.lock.json`. Never edit that file by hand; a test fails when it differs from the build.
- `npm run check:architecture`: the boundary check (B1 to B5 in `docs/architecture.md`; B5 added in step 24; B6 to B8 added in step 28: no in-place table change, one Never list here with only commands that exist, applied SQL files locked) and its break-on-purpose tests.
- Live evals (`test/live/`, run with `npx vitest run --config vitest.live.config.ts`) call a model and spend money; ask me first. CI runs only the recorded ones. Step 16's golden set and its code were removed on 15 December 2026 (tag `step-16-done`).
- `npm run dev`: local Worker (`cf dev`). Cloudflare commands use the `cf` CLI 1.0 as a development package (`npx cf ...`, see the academy's `docs/cloudflare-cli-with-your-agent.md`); the Worker's settings are in `cloudflare.config.ts`. Ask before any deploy, rollback, delete or remote migration.
- Never set a secret yourself: write the command and I run it in my own terminal.

## Sessions

Each session starts from `docs/sessions/template.md` and adds one entry to `docs/sessions/log.md`.

## Assumed by Claude

- The role names `admin`, `reviewer` and `preparer` are Claude's; step 20 names three roles for a different product.
- QuickBooks' API can do what the door's operations need. Intuit's documentation read for five operations (`docs/architecture.md`). Reads, a post and its reversal worked in Intuit's sandbox on 25 December 2026, on Intuit's sample books; no real company's.
- (27 December 2026) "The slice" was brought up to date by Claude from the spec and step 45's records. The choice itself is unchanged.
- "Never commit, tag or push: I do that myself" replaces "in GitHub Desktop", because I now commit from my own terminal.
- (Step 28, 20 December 2026) The two Never lists were merged into one, keeping every rule either list had; the stale step 16 and step 18 lines and the golden-set eval command, whose code was removed on 15 December, were taken out.
