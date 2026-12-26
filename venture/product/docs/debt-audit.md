# Debt audit: venture/product at ten times today's load

Written by Claude on 20 December 2026 (18:30 UTC), read-only, on commit `cd79884`. Nothing was fixed. The founder reads every finding and rejects any he thinks is wrong; rejections and their reasons go in `step-28-pay-down-the-debt/NOTES.md`.

**Today's load:** one firm on production with three rehearsal clients, 0 real firms (step 27 verdict: Adjust). **Ten times** means about ten firms, each with a few clients a month, all on one Worker, one Neon database and one queue.

**How it was audited:** by reading the code and searching it (`grep`) on the founder's Mac folder, against `venture/product/AGENTS.md` (which `CLAUDE.md` imports) and the mistakes of book lessons 33.8, 34.8 and 35.8. No test was run for this audit; the tests run in sprint 1. Line numbers are on `cd79884`.

## Summary

| # | Area | Finding | Risk at 10× |
| --- | --- | --- | --- |
| A1 | Thin tests / checks | No CI: nothing runs the tests, the cross-tenant suite or the eval on a push | High |
| A2 | Thin tests | The tool-selection eval runs only live (costs money); its one recording is from 15 December, before five later changes to the tools | High |
| A3 | Brittle | The queue's retry hides the error that caused it | High |
| A4 | Brittle | A database outage at sign-in says "Not signed in" | Medium |
| A5 | Unsafe migration | `roles-list.sql` renames a column in place, which breaks the running Worker during a deploy | Medium |
| A6 | Unsafe migration | Schema parts are found by a marker query, so a changed SQL file never reaches production and nothing notices | Medium |
| A7 | Brittle | The firm and client IDs are pasted into SQL text, guarded by a check in the callers, not where they are pasted | Medium |
| A8 | Missing limit | `/mcp` reads the whole request body with no size limit | Low |
| A9 | Missing limit | Feedback is listed with no limit or date range | Low |
| A10 | Drift | `AGENTS.md` has two "Never" lists that differ, and four stale lines | Medium |
| A11 | Drift | `AGENTS.md` names `npm run eval`, which `package.json` does not have | Low |
| A12 | Expensive shortcut | Over 1,250 tests need 15-second timeouts; the ledger tests need PostgreSQL 17 on the machine | Medium |

## Findings

### A1. No continuous integration
- **Where:** there is no `.github/workflows/` folder in the repository.
- **Evidence:** `ls .github/workflows` finds nothing. `AGENTS.md` line 28 says a task is not done until `npm test` and `npm run check:architecture` pass, but only the session that ran them knows they did.
- **At 10×:** more sessions change the code each week. One that skips the tests, or runs only `test:workers` and not `test:ledger`, can merge a change that lets one firm read another's rows. The cross-tenant suite passed 84 of 84 on production on 20 December only because someone ran it by hand.

### A2. The tool-selection eval cannot run without a key, and its recording is stale
- **Where:** `test/live/tool-selection.live.ts` (lines 1 to 4); the recording is `step-21-your-product-as-an-mcp-connector/evidence/tool-selection/run-1.txt` (15 December, 19 of 20).
- **Evidence:** the test calls the Anthropic API (line 31) and `npm test` never runs it. `git log --since=2026-12-15` shows 5 commits to `src/tools/index.ts` or `src/mcp/server.ts` since that run, so the tool list the model saw is not today's.
- **At 10×:** a tool description changed for one firm's request can make the AI apps pick the wrong tool for everyone, and nothing tells us. The step asks CI to run this eval "from recorded answers, no key", and no such recording of today's tools exists.

### A3. The queue's retry hides the error
- **Where:** `src/month/events.ts` lines 122 to 128.
- **Evidence:** `} catch {` drops the error, logs only "A month event could not be handled yet. It will be tried again.", and retries every 30 seconds up to 10 times (`cloudflare.config.ts` line 95), then the message goes to the dead-letter queue. The same pattern (`catch {` with nothing logged) appears 46 times in `src/`; most are deliberate and fail closed, but this one is the only record of why a month did not start.
- **At 10×:** a month that never starts leaves ten "will be tried again" lines and a message in a queue nobody reads, with no cause. This is the README's own example of "a retry that hides an error".

### A4. A database outage at sign-in is reported as "Not signed in"
- **Where:** `src/auth/tenant.ts` lines 26 to 29.
- **Evidence:** if `getSession` throws (Neon unreachable, a timeout), the answer is `401 Not signed in.`. Only a missing session should say that. Lines 37 to 41 do the same for `getActiveMember` ("You are not a member of this firm.").
- **At 10×:** during a Neon hiccup every reviewer is told they are signed out, signs in again, and fails again. Support time goes to a false message. (It fails closed, so no data is exposed.)

### A5. A migration that renames a column in place
- **Where:** `src/dsor/records/roles-list.sql` lines 13 to 15.
- **Evidence:** `ALTER COLUMN role TYPE text[]` rewrites the table under an exclusive lock, and `RENAME COLUMN role TO roles` breaks any Worker version still reading `role`. Book lesson 19.6 asks for expand, then move, then contract. It was applied to production in step 24 with one firm, so it did no harm then.
- **At 10×:** the same pattern on a busy table blocks every firm's requests during the rewrite, and the old Worker fails until the new one is fully deployed. The debt is the missing rule, not this file: nothing written stops the next migration from doing the same.

### A6. Schema parts are detected by a marker, with no check for drift
- **Where:** `src/db/dev-setup.ts` lines 10 to 28 (the `PARTS` list).
- **Evidence:** each part counts as present if one marker query is true (for example `to_regclass('public.door_firms')`). If an SQL file already applied is later changed, the marker is still true, so production never gets the change. There is no comparison of production's schema with what the files would build.
- **At 10×:** production and the tests slowly describe two different databases. A wall added to a file in a later step could exist in tests and be missing in production. `scripts/prod-cross-tenant.mjs` would catch a missing wall only if a test for that wall exists.

### A7. IDs pasted into SQL text, guarded far from the paste
- **Where:** `src/db/records-connection.ts` line 76; the checks are at lines 100 and 104.
- **Evidence:** `set_config('app.firm_id', '${firmId}', true)` builds SQL from strings. It is safe today because `tx()` and `ledger.tx()` test both IDs against `FIRM_ID` first. But `one()` itself trusts its caller, and `firmIds()` and `noFirm()` call it too.
- **At 10×:** the next person to add a path into `one()` that skips the check has an SQL injection that can set another firm's ID, which is the one thing the wall depends on. Defence in depth says the check belongs in `one()`.

### A8. `/mcp` reads the body with no size limit
- **Where:** `src/mcp/server.ts` line 625 (`request.json()` on a clone) and `src/mcp/route.ts` line 18.
- **Evidence:** the Telegram route caps bodies at 256,000 bytes (`src/channels/routes.ts` line 22) and `/api/v1` checks `content-length` (`src/api/v1.ts` line 79), but `/mcp` does not. It is only reached after sign-in.
- **At 10×:** one signed-in client app that sends a huge body uses the Worker's memory twice (clone and parse). Low, because the caller must be signed in.

### A9. Feedback listed without a limit
- **Where:** `src/feedback/postgres-feedback.ts` line 25.
- **Evidence:** `SELECT ... FROM feedback_items ORDER BY created_at, id` with no `LIMIT` and no date range. Used only by the weekly feedback script today.
- **At 10×:** grows with every item ever given. Low today; it matters once a screen shows it.

### A10. `AGENTS.md` drifts from itself and from the code
- **Where:** `venture/product/AGENTS.md` lines 16 and 74 (two `## Never` sections), lines 28 and 84, line 95.
- **Evidence:** the two Never lists say different things (one says "through the door", the other "through `LedgerPort`"; only the second forbids posting into a month that is not open). Lines 28 and 84 still name "one known exception until step 18". Line 95 still says `src/` holds step 16's code. The header said version 3 of 12 December is "not confirmed by me yet" (confirmed on 26 December 2026).
- **At 10×:** every new session reads both lists and follows whichever it meets first. A rule that lives in only one copy is easy to lose when someone tidies the file.

### A11. A command that does not exist
- **Where:** `AGENTS.md` line 70; `package.json` lines 8 to 17.
- **Evidence:** `npm run eval` is listed; `package.json` has no `eval` script.
- **At 10×:** a session told to run the golden set fails or invents a command. Small, but it is drift.

### A12. A slow, machine-bound test suite
- **Where:** `vitest.config.ts` (timeout raised to 15 seconds on 18 December "with 1254 tests"); `vitest.native.config.ts` and `test/native/global-setup.mjs` need PostgreSQL 17 on the computer.
- **Evidence:** the comment in `vitest.config.ts` says three tests passed alone but timed out in the full run.
- **At 10×:** a slow suite is a suite people skip. A CI runner needs PostgreSQL 17 installed for the ledger and cross-tenant tests, and private-repo Actions minutes are limited on the free plan.

## Checked and found sound (not debt)

- Retries of side effects: posting uses one attempt ID per entry and `NO_RETRY` (`src/month/monthly-close.ts` line 17); a restarted post becomes `OUTCOME_UNKNOWN` (`src/dsor/door.ts` lines 605 to 608).
- Model spend: a per-firm monthly budget counted in millionths of a dollar (`src/month/budget.ts`, `src/month/coordinator.ts` lines 266 to 300); `maxTurns: 8` (`src/worker/close-worker.ts` line 91).
- Batch limits on the queue: sends are split into batches (`src/month/schedule.ts`, `src/month/check.ts`), and one failing firm does not stop the others.
- Secrets: `.dev.vars` is git-ignored; only `.dev.vars.example` is tracked.

## Assumed by Claude

- "Ten times" is about ten firms; no load test was run.
- Line numbers are from the files on the Mac on 20 December 2026 at 18:30 UTC (commit `cd79884` plus an unrelated change to `.claude/launch.json`).
- The 46 `catch {` lines were counted by `grep`, not each read; only those named above were read.
- The free GitHub plan's limits for private repositories: merge blocking checked in GitHub's docs on 20 December 2026 (Pro or above for private repositories); the founder then chose the public fork (21 December). Actions minutes for private repositories not checked, since the public fork doesn't use them.
