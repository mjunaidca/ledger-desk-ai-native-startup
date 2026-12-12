# venture/product: rules for every coding agent (Claude Code, Codex and others)

The one codebase Ledger Desk runs: one Cloudflare Worker with two faces (the standalone AI Worker and the MCP server) over one core we own. Read `spec.md` first, then `docs/architecture.md`. Company rules: `../AGENTS.md`. Grown in step 17 (10 December 2026, version 2 after a redesign) from step 16's rules; drafted by Claude, not confirmed by me yet.

## The slice

One month closed for one heating and air company from its bank and card lines, under the expert's Rulebook v1, reviewed and approved by a named person who did not prepare it, plus telling it an expense and asking the books (`spec.md`). A placeholder until I choose my slice in step 17. Made-up data only.

## Pinned versions (checked 8 December 2026; move them only on a branch, with the tests passing)

- `agents` 0.35.x with `@earendil-works/pi-durable` 1.8.x and `@earendil-works/pi-ai` 1.8.x. They move together.
- `@openai/agents` and `@openai/agents-extensions` 0.23.x (step 16's comparison worker only).
- `vitest` 4.1.x with `@cloudflare/vitest-plugin`, so tests run in the Workers runtime.
- Node 24 or later. npm 11 runs only the install scripts `package.json` `allowScripts` lists.

## Never guess an API

- Pi Durable is experimental. Before using any Pi API, read `node_modules/agents/docs/harnesses/pi.md` and `node_modules/@earendil-works/pi-durable/README.md`. Pi 1.8's storage migrates one way: never point an older Pi at a conversation a newer one stored.
- Before building the door, read DSoR section 21 (`specs/dsor/03-execution.md` in github.com/panaversity/dsor) and its `docs/status.md`. No DSoR package exists: build the door here.
- Before using Better Auth, Neon's driver, Cloudflare or the MCP SDK, read the installed package's docs or the official docs.

## Architecture (why, in one line each; details in `docs/architecture.md`)

- **One core, two faces, one Worker.** Both faces call the same tools in `src/tools/`; a tool is defined once (description, Zod schema, role, annotation, code). Why: a copy in one face drifts.
- **Roles: `owner`, `reviewer`, `viewer`** (Better Auth organization plugin); the AI acts as the service identity `preparer:<companyId>`, never as a person. A firm's accountant is a `reviewer` member of each client company; there is no separate assignment table.
- **The company comes from the signed-in session** (the active organization) or the verified WhatsApp link, never from tool input, a document, a message or the model.
- **One Durable Object per conversation** (`company:<companyId>:conversation:<conversationId>`), Pi registry created per object, never at module scope. **One coordinator Durable Object per company** holds a lock per month, the budget and the stop switch. Why: turns run one at a time, and two writers never change one month at once.
- **One Workflow per business process**: `MonthlyClose`, ID `company:<companyId>:close:<YYYY-MM>`. Why: the close waits days for people; a Workflow keeps each step's result.
- **KSoR is the only source of rules.** Only documents `ksor build` admitted reach the worker, loaded at build time; every answer and proposed entry cites the rule ID and version.
- **SSoR: one append-only case file per matter** (`matters`, `case_records`); origin assigned by the server; two times; corrections supersede.
- **DSoR: `LedgerPort`** in `src/dsor/` (`listAccounts`, `listTransactions`, `importLines`, `postEntries` with an idempotency key, `attachDocument`, `submitForReview`, `closePeriod`), adapters `native-neon` and `fake` (QuickBooks Online in step 45), chosen per company and held to one contract suite in `test/contract/`. Every command runs section 21 in order; the decision is recorded before any answer, refusals too; an intent before any side effect; `OUTCOME_UNKNOWN` is settled by reconciliation, never by the AI.
- **Guards live in the database too**: balanced entries, no entry without an intent, one idempotency key once, open month only, append-only case file, a reviewer who posted can't approve. Why: step 17's spike showed each one leaks when removed.
- **Outbox**: anything announced after a change (a WhatsApp reply, a chat event) is a row written in the same transaction as the change.
- **Neon with forced row-level security** on every company table; the company set per transaction with `set_config(..., true)` first; the Worker's role owns no table and has no `BYPASSRLS`.
- **Company settings drive growth**: `framework`, `ledger_adapter`, `currency`, `rulebook_version`. Faces never branch on them; the door and the KSoR do.
- **Side effects are replay-safe**: the idempotency key saved with `api.memo()` before any outside call.
- **Money in code, in whole cents, with a currency code.** The model never adds, converts or rounds.

## Dependencies to avoid, and why

- No DSoR package (not started); no ORM that hides the transaction the company is set in; no `McpAgent` (deprecated; use `createMcpHandler`); no vendor SDK outside `src/dsor/adapters/`; no second auth library, database or language.

## Trade-offs I accept

- Our own ledger before QuickBooks: no real QuickBooks company in the MVP, in exchange for no Intuit review on the critical path.
- Guards in both code and database: a little more SQL to maintain, in exchange for rails a code bug can't break.
- A close can't finish without a named reviewer who did not prepare it (rulebook 0.3.1).

## Commands

- `npm test`: Workers-runtime tests (recorded model answers, no key). Must pass before anything is called done.
- `npm run typecheck`: TypeScript, strict.
- `npm run check:architecture`: the boundary check (B1 to B4 in `docs/architecture.md`) and its break-on-purpose tests.
- `npm run eval`: Promptfoo golden set; spends money; ask me first.
- `npm run dev`: local Worker (`cf dev`). Cloudflare commands use the `cf` CLI 1.0 as a development package (`npx cf ...`, see the academy's `docs/cloudflare-cli-with-your-agent.md`); the Worker's settings are in `cloudflare.config.ts`. Ask before any deploy, rollback, delete or remote migration.
- Never set a secret yourself: write the command and I run it in my own terminal.

## Never

- Never let a tool read or write the books except through `LedgerPort`.
- Never take a company, tenant or organization ID from input, a document, a message or the model.
- Never put a rule in a face, a prompt or memory; rules live in the KSoR.
- Never let the AI approve, close or lock a month, or record an expert's approval.
- Never post into a month that is not open; corrections follow D3.17 on the reviewer's instruction.
- Never report `OUTCOME_UNKNOWN` as success or failure, and never retry a side effect blindly.
- Never connect to Neon as the owner role from the Worker; never give the Worker UPDATE or DELETE on `case_records`.
- Never put a real firm, person or customer's data anywhere; never put a key in a test or any file except the git-ignored `.dev.vars`.
- Never call a task done until `npm test` and `npm run check:architecture` pass. Show each new test failing first and break each guard once on purpose.
- Never commit, tag or push: I do that in GitHub Desktop.

## Sessions

Each session starts from `docs/sessions/template.md` and adds one entry to `docs/sessions/log.md`.

## Assumed by Claude

- The README's slice stands in for mine until I choose.
- The switch of this package from Wrangler to `cf` (`package.json`, `cloudflare.config.ts`) was being made on my Mac outside this thread at about 15:24 UTC on 10 December 2026; this file describes it as finished, which it may not be yet.
- The owner's accountant fits the `viewer` role and the AI fits a service identity; step 20 names only the three human roles.
