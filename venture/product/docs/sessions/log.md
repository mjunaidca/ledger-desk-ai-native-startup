# Session log

Newest entry first. Each entry follows `template.md`.

## 2026-12-12: step 17 restarted for the firm product (Claude Code, in the step 17 thread)

- **Goal:** plan step 17 again after the Idea gate, one section at a time, with me choosing and Claude sharing facts and suggestions.
- **Done when:** my Done when at the top of the step 17 `NOTES.md` (six items, by 19 December 2026).
- **In scope:** `docs/architecture.md`, `AGENTS.md`, `spec.md`, `../docs/scope.md`, `../docs/data-permission.md`, `../docs/decision-log.md`, the step 17 folder.
- **Not in scope:** worker code, `scripts/check-architecture*.mjs` (updated in step 18), Neon or Cloudflare changes, `../ksor/`, commits.
- **What changed:** all five documents rewritten as version 3; version 2 kept in the step 17 folder's `evidence/drafts-v2/`; the expert sheet rewritten (13 cases, 7 questions, not sent). After an independent review by Codex the same day, one round of fixes: the spreadsheet change carried into every description of the slice, the reviewer rule aligned with rulebook 0.3.1, and the gates before real data stated the same way everywhere.
- **Tests:** `npm run check:architecture` 9 of 9 break tests passed after the rewrite (output saved in the step 17 folder, `evidence/check-architecture-2026-12-12.txt`); it still checks the version 2 boundaries. A new experiment later the same day: the version 3 guards in plain PostgreSQL 17.7, 20 of 20 held and 7 broken on purpose, each letting the bad write through (step 17 folder, `evidence/v3-guards-*`). Intuit's API documentation read for five of the door's operations; nothing run against a sandbox.
- **Decisions (all in the decision log, 12 December 2026):** the slice; the gate decision changed to "posts only what the reviewer approved"; approval by exception; two levels of company; the evidence rule; retention while a customer; spreadsheets as read and prove only (an exception to the evidence rule); the reviewer may confirm an export; the evidence rule replaced by "a real engagement needs it".
- **Refused under the evidence rule:** financial statements (fails three of four tests).
- **Open questions:** Intuit's terms and whether one firm sign-in covers many clients; whether firms' clients use QuickBooks; the expert's six questions; client consent.
- **Secret scan:** run on 12 December 2026 over the day's changed files for names, key patterns and home-folder paths: 0 found. No spending: no eval was run.

## 2026-12-10, 15:15 to 15:45 UTC: step 17 drafts (Claude Code, in the step 17 thread)

- **Goal:** research, test and draft step 17's architecture, scope, spec and permission, leaving my decisions open.
- **Done when:** every draft exists with its "Assumed by Claude" list, the boundary check and the tenant experiment pass with their guards broken on purpose, and my decisions are asked in one message.
- **In scope:** `docs/architecture.md`, `AGENTS.md`, `spec.md`, `../docs/scope.md`, `../docs/data-permission.md`, `scripts/check-architecture*.mjs`, the step 17 folder.
- **Not in scope:** worker code, Neon or Cloudflare changes, the decision log (waits for my picks), commits.
- **What changed:** the files above; `package.json` gained `check:architecture`; step 16's spec moved to `docs/specs/`.
- **Tests:** step 16's tests 23 of 24 (the expected Agents SDK failure); boundary check passed with 1 known exception; 9 of 9 break tests; tenant experiment 8 of 8; guards broken: B2 disabled (2 tests failed), exception removed (B1 failed), 4 tenant guards (all leaked).
- **Decisions:** none of mine yet; Claude's drafts only.
- **Refused under the evidence rule:** the lead outreach system (applied by Claude, waiting for my yes).
- **Open questions:** my slice, sketch and "Done when"; the expert's 3 questions; whether a client's owner signs in.
- **Secret scan:** run before the review message.

## 2026-12-10, 15:41 to 15:51 UTC: step 17 redesign (version 2)

- **Goal:** review, challenge and redesign the step 17 drafts fully, as I asked at 15:34 UTC.
- **Done when:** every draft is aligned with steps 18 to 23, each design-habit question (two writers, failure after the save, the same call twice, true error messages, the client's own example) has an answer and a test, and version 1 is kept as evidence.
- **In scope:** the same files as the entry above, the step 17 folder's `evidence/` (core guards, `drafts-v1/`).
- **Not in scope:** worker code, Neon or Cloudflare changes, the files switched to `cf` outside this thread, the decision log, commits.
- **What changed:** architecture, AGENTS.md, spec (19 failure cases), scope, data permission, expert sheet (19 cases, 4 questions), research ("Challenge of version 1", 12 rows).
- **Tests:** core guards 11 of 11 held in plain Postgres 16.15; 6 broken on purpose, all let the bad write through; the boundary check re-run on the Mac (below).
- **Decisions:** none of mine yet.
- **Open questions:** as above, plus the expert's question A (may a firm's own accountant be the S08 reviewer).
- **Secret scan:** run before the review message.

## Assumed by Claude (updated 10 December 2026, 15:51 UTC)

- The core guards behave the same on Neon; not tested there yet.
