# venture/product: rules for every coding agent (Claude Code, Codex and others)

The one codebase Ledger Desk runs: one Cloudflare Worker with two faces (the standalone AI Worker and the MCP server) over one core we own. Read `spec.md` first, then `docs/architecture.md`. Company rules: `../AGENTS.md`. Grown in step 17 (10 December 2026) from step 16's rules; drafted by Claude, not confirmed by me yet.

## The slice

One month closed for one heating and air company from its bank and card lines, under the expert's Rulebook v1, reviewed and approved by a named person, plus telling it an expense and asking the books (`spec.md`). A placeholder until I choose my slice in step 17. Made-up data only.

## Pinned versions (checked 8 December 2026; move them only on a branch, with the tests passing)

- `agents` 0.35.x with `@earendil-works/pi-durable` 1.8.x and `@earendil-works/pi-ai` 1.8.x. They move together: `agents` supports one Pi minor at a time.
- `@openai/agents` and `@openai/agents-extensions` 0.23.x (step 16's comparison worker only).
- `vitest` 4.1.x with `@cloudflare/vitest-plugin`, so tests run in the Workers runtime.
- Node 24 or later. npm 11 runs only the install scripts `package.json` `allowScripts` lists.

## Never guess an API

- Pi Durable is experimental and changes in minor releases. Before using any Pi API, read `node_modules/agents/docs/harnesses/pi.md` and `node_modules/@earendil-works/pi-durable/README.md`. Pi 1.8's storage migrates one way when it opens: never point an older Pi at a conversation a newer one stored.
- Before using the DSoR specification, read section 21 (`specs/dsor/03-execution.md` in github.com/panaversity/dsor) and its `docs/status.md`. No DSoR package is ready: build the door here.
- Before using Better Auth, Neon's driver, Cloudflare or the MCP SDK, read the installed package's docs or the official docs.

## Architecture (why, in one line each; details in `docs/architecture.md`)

- **One core, two faces, one Worker.** The worker and the MCP server call the same tools in `src/tools/`; a tool is defined once (description, Zod schema, role, annotation, code). Why: a rule copied into one face drifts from the other.
- **One Durable Object per conversation**, named `company:<companyId>:conversation:<conversationId>`, with the Pi registry created per object, never at module scope. Why: turns run one at a time and survive a crash.
- **One Workflow per business process** (the month-end close; the expense intake). Why: the close waits days for people; a Workflow keeps each step's result.
- **KSoR is the only source of rules.** Only documents `ksor build` admitted in `../ksor/` reach the worker; every answer and proposed entry cites the rule ID and the build's version. Why: the expert approves rules, the AI doesn't.
- **SSoR: one append-only case file per matter** (`matters`, `case_records`): episodes, claims with an origin the server assigns (observed, reported, confirmed, inferred) and two times, decisions recorded before the action. Corrections supersede. Why: we can always show why something was done.
- **DSoR: the governed door** in `src/dsor/`: one port, adapters behind it (`native-neon`, `fake`, then QuickBooks Online in step 45), chosen per company from its settings and held to one contract test suite. Every command runs section 21 in order: identity, company, authority re-checked in the database, permission denied by default, idempotency claim, fresh state, controls from KSoR, the decision recorded before any answer (refusals too), an intent record before any side effect, `OUTCOME_UNKNOWN` settled by reconciliation, never by the AI. Why: the AI can be wrong or tricked; the door stays safe anyway.
- **Neon with forced row-level security** on every table. The company is set per transaction with `set_config(..., true)` (the first query of a `transaction([...])` batch, or inside a `Pool` opened and closed in the request). The policy checks the company **and** that the user may act in it. The Worker connects as a role that owns no table and has no `BYPASSRLS`. Why: the experiment in step 17's `evidence/` showed each of these four guards leaks when broken.
- **The company comes from the signed-in user** (Better Auth's active organization), never from tool input, a document, a message or the model. A firm is an organization assigned to many client companies; only assigned staff work on each.
- **Side effects are replay-safe**: the idempotency key is saved with `api.memo()` before any outside call; a tool is marked replay-safe only if a second run can't repeat the effect.
- **Money in code, in whole cents, with a currency code.** The model never adds, converts or rounds.

## Dependencies to avoid, and why

- No DSoR package (`@panaversity/dsor` is not started); no ORM that hides the transaction the company is set in; no `McpAgent` (deprecated; use `createMcpHandler`); no vendor SDK outside `src/dsor/adapters/`; no second auth library, database or language.

## Trade-offs I accept

- Our own ledger before QuickBooks: we serve no real QuickBooks company in the MVP, in exchange for no Intuit review on the critical path.
- The company is checked twice (code and database): one function call per row, measured in step 30.
- A close can't finish without a named human reviewer: slower, but rulebook 0.3.1 says so.

## Commands

- `npm test`: the Workers-runtime tests (recorded model answers, no key). Must pass before anything is called done.
- `npm run typecheck`: TypeScript, strict.
- `npm run check:architecture`: the boundary check (B1 to B4 in `docs/architecture.md`) and its break-on-purpose tests.
- `npm run eval`: Promptfoo golden set; spends money; ask me first.
- `npm run dev`: local Worker (`cf dev`). Cloudflare commands use the `cf` CLI 1.0 as a development package (`npx cf ...`, see the academy's `docs/cloudflare-cli-with-your-agent.md`); the Worker's settings are in `cloudflare.config.ts`. Ask before any deploy, rollback, delete or remote migration.
- Never set a secret yourself: write the command and I run it in my own terminal.

## Never

- Never let a tool read or write the books except through the door.
- Never take a company, tenant or organization ID from input, a document, a message or the model.
- Never put a rule in a face, a prompt or memory; rules live in the KSoR.
- Never let the AI approve, close or lock a month, or record an expert's approval.
- Never post into a locked month; corrections follow D3.17 on the reviewer's instruction.
- Never report `OUTCOME_UNKNOWN` as success or failure, and never retry a side effect blindly.
- Never connect to Neon as the owner role from the Worker.
- Never put a real firm, person or customer's data anywhere; never put a key in a test or any file except the git-ignored `.dev.vars`.
- Never call a task done until `npm test` and `npm run check:architecture` pass. Show each new test failing first and break each guard once on purpose.
- Never commit, tag or push: I do that in GitHub Desktop.

## Sessions

Each session starts from `docs/sessions/template.md` and adds one entry to `docs/sessions/log.md`.

## Assumed by Claude

- The README's slice stands in for mine until I choose.
- The switch of this package from Wrangler to `cf` (`package.json`, `cloudflare.config.ts`) was being made on my Mac outside this thread at about 15:24 UTC on 10 December 2026; this file describes it as finished, which it may not be yet.
- The rulebook's QuickBooks-specific rules can be mapped onto our own ledger; the expert has not confirmed it.
