# venture/product: rules for every coding agent (Claude Code, Codex and others)

The one codebase Ledger Desk will run. Step 16 builds one small read-only worker three times (Pi Durable, the OpenAI Agents SDK, Claude Managed Agents) to choose the foundation. Read `spec.md` first. Company rules: `../AGENTS.md`.

## Pinned versions (checked 8 December 2026; move them only on a branch, with the tests passing)

- `agents` 0.35.x with `@earendil-works/pi-durable` 1.8.x and `@earendil-works/pi-ai` 1.8.x. They move together: `agents` supports one Pi minor at a time.
- `@openai/agents` and `@openai/agents-extensions` 0.23.x (the comparison worker only).
- `vitest` 4.1.x with `@cloudflare/vitest-plugin` (the renamed `@cloudflare/vitest-pool-workers`), so tests run in the Workers runtime.
- Node 24 or later. npm 11 (bundled with Node 24) does not run install scripts it hasn't been told to: `package.json` `allowScripts` lists the ones the tools need (esbuild, workerd).

## Never guess an API

- Pi Durable is experimental and changes in minor releases. Before using any Pi API, read `node_modules/agents/docs/harnesses/pi.md` and `node_modules/@earendil-works/pi-durable/README.md`. Pi 1.8's storage migrates one way when it opens: never point an older Pi at a conversation a newer one stored.
- Before using the Agents SDK or the Managed Agents API, read the installed package's docs or the official docs. Never write an API from memory.

## Rules

- One Durable Object per conversation. Create the Pi registry per object, never at module scope.
- Tools never compute money in the model: totals are added up in code, in whole cents.
- A tool with a side effect saves its idempotency key with `api.memo()` before the outside call, and is marked replay-safe only if a second run can't repeat the effect. (Step 16's only tool reads.)
- Tests use recorded model answers. Never put an API key in a test or in any file other than the git-ignored `.dev.vars`.
- Made-up data only. No real firm, person or customer anywhere.
- Don't mark a task done until `npm test` passes. Show each new test failing before the code that makes it pass, and break each guard once on purpose to show its test catches it.
- Never commit, tag or push: the founder does that in GitHub Desktop.
