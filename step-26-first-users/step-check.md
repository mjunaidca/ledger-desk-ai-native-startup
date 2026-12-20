# Checker report: step check of step-26-first-users

Made by the work-checker skill (scripts/check.py). No AI: the same files always give the same report. Saved unedited; to change it, run the check again.

**Read:** `step-26-first-users/README.md` (its Submission checklist); the files in `step-26-first-users` and `venture/`; `venture/docs/decision-log.md`; git (tracked files, commits, tags, changes)

## Exceptions to look into (16)

- [ ] Git: no lockfile committed: pin versions
- [ ] Real people's details: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md)
- [ ] Real people's details: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md)
- [ ] Real people's details: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md)
- [ ] Real people's details: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md)
- [ ] Real people's details: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md)
- [ ] Real people's details: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md)
- [ ] Real people's details: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md)
- [ ] Real people's details: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md)
- [ ] Real people's details: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md)
- [ ] Real people's details: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md)
- [ ] Real people's details: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md)
- [ ] Real people's details: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md)
- [ ] The product's stack and rails (AGENTS.md): still there: `venture/product/test/live/month-run/wrangler.jsonc` (the academy uses the Cloudflare CLI, cf 1.0)
- [ ] The product's stack and rails (AGENTS.md): wrangler is in `venture/product/package.json`
- [ ] The product's stack and rails (AGENTS.md): it still sets nodejs_compat (on by default from 2026-08-04)

## What the code checked

**Files the checklist names**

| Check | Result |
| --- | --- |
| `iteration-log.md` (found at `venture/evidence/pilots/iteration-log.md`) | yes |

**NOTES.md**

| Check | Result |
| --- | --- |
| NOTES.md starts with your "Done when" sentence | yes |
| Your Gilsdorf grades (out of 10) are recorded | yes |
| A practice record (`Practice: 8 of 11 (...)`) | yes |
| A `Missed:` line with each miss's domain and the section you re-read | yes |
| Your production URL | yes |
| Reflection: what you learned | yes |
| Reflection: what was hard and how you got past it | yes |
| Reflection: what you will learn next on your own | yes |

**The decision log**

| Check | Result |
| --- | --- |
| The decision log has step 26's main decision | yes |
| It says who decided, and the main decision is marked as yours | yes |

**Git**

| Check | Result |
| --- | --- |
| `.dev.vars` (local secrets) is not committed | yes |
| `.env` (local secrets) is not committed | yes |
| `node_modules/` is not committed | yes |
| `.wrangler/` is not committed | yes |
| `.cloudflare/` is not committed | yes |
| `dist/` (build output) is not committed | yes |
| A lockfile is committed beside `venture/ksor/package.json` | yes |
| A lockfile is committed beside `venture/ksor/system/site/package.json` | **no**: no lockfile committed: pin versions |
| A lockfile is committed beside `venture/product/package.json` | yes |
| A lockfile is committed beside `venture/product/web/package.json` | yes |
| A lockfile is committed beside `venture/toolkit/accountant-check/package.json` | yes |
| A lockfile is committed beside `venture/toolkit/cloud-afternoon/package.json` | yes |
| A lockfile is committed beside `venture/toolkit/cost-model/package.json` | yes |
| A lockfile is committed beside `venture/toolkit/match-bank-line/package.json` | yes |
| A lockfile is committed beside `venture/toolkit/problem-test-scorer/package.json` | yes |
| A lockfile is committed beside `venture/toolkit/tiny-worker/package.json` | yes |
| The step's decision was logged before its product code | yes |
| Tag step-26-done | not checked: not tagged yet: tag the commit in GitHub Desktop once the step is complete (a gate step only once its evidence from real people is in) |
| Everything is committed | not checked: 99 changed or new file(s) in the step folder or venture/ not committed yet (review them in GitHub Desktop) |

**Secrets**

| Check | Result |
| --- | --- |
| No key, token, password or connection string in the step folder or venture/ | yes |
| `venture/product/.dev.vars` holds a key, git-ignored and never committed, so it stays on your computer: the right place for it | yes |
| `venture/product/.prod-secrets.env` holds a key, git-ignored and never committed, so it stays on your computer: the right place for it | yes |
| `venture/product/.staging-secrets.env` holds a key, git-ignored and never committed, so it stays on your computer: the right place for it | yes |
| `venture/toolkit/tiny-worker/.env` holds a key, git-ignored and never committed, so it stays on your computer: the right place for it | yes |

**Real people's details**

| Check | Result |
| --- | --- |
| `venture/evidence/pilots/cycle-2-run-1-2026-12-20.txt` line 7 | **no**: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md) |
| `venture/evidence/pilots/cycle-3-run-1-2026-12-20.txt` line 13 | **no**: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md) |
| `venture/evidence/pilots/iteration-log.md` line 20 | **no**: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md) |
| `venture/evidence/rehearsals/copperleaf/source/customers.csv` line 2 | **no**: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md) |
| `venture/evidence/rehearsals/copperleaf/source/customers.csv` line 3 | **no**: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md) |
| `venture/evidence/rehearsals/copperleaf/source/customers.csv` line 4 | **no**: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md) |
| `venture/evidence/rehearsals/copperleaf/source/customers.csv` line 5 | **no**: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md) |
| `venture/evidence/rehearsals/copperleaf/source/customers.csv` line 6 | **no**: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md) |
| `venture/evidence/rehearsals/copperleaf/source/customers.csv` line 7 | **no**: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md) |
| `venture/evidence/rehearsals/copperleaf/source/customers.csv` line 8 | **no**: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md) |
| `venture/evidence/rehearsals/copperleaf/source/customers.csv` line 9 | **no**: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md) |
| `venture/evidence/rehearsals/copperleaf/source/customers.csv` line 10 | **no**: has an email address: if it belongs to a real person, replace it with their role (docs/privacy-and-evidence.md) |

**The product's stack and rails (AGENTS.md)**

| Check | Result |
| --- | --- |
| `venture/product/` has its package.json | yes |
| No wrangler config: the Worker is configured in cloudflare.config.ts | **no**: still there: `venture/product/test/live/month-run/wrangler.jsonc` (the academy uses the Cloudflare CLI, cf 1.0) |
| No wrangler dependency | **no**: wrangler is in `venture/product/package.json` |
| A typed cloudflare.config.ts | yes |
| `venture/product/cloudflare.config.ts` sets compatibilityDate | yes |
| `venture/product/cloudflare.config.ts` has no nodejs_compat flag | **no**: it still sets nodejs_compat (on by default from 2026-08-04) |
| Zod 4 | yes |
| A `test` script | yes |
| A `typecheck` script | yes |
| MCP SDK v2 (@modelcontextprotocol/server), not v1 | yes |
| No deprecated McpAgent class | yes |
| The connector uses createMcpHandler | yes |
| No data kept in the Worker's memory between requests | yes |
| No tool input takes a company or user ID | yes |
| Migrations force row-level security | yes |
| No role is given BYPASSRLS | yes |
| The company is set per transaction with set_config | yes |
| Side effects carry an idempotency key (api.memo or an idempotency key) | yes |
| Tests run from recorded model answers, with no key | yes |

**Typecheck and tests**

| Check | Result |
| --- | --- |
| Not run | not checked: run again with --run in Claude Code or Codex, after `npm install` in venture/product |

**Exam rules**

| Check | Result |
| --- | --- |
| No Mock A or Mock B question copied into a file you wrote | yes |

**Saved checker reports**

| Check | Result |
| --- | --- |
| `step-26-first-users/step-check.md` is unedited | yes |


Seal (lets `stepcheck` confirm this report is unedited): 7a8854086399328d
