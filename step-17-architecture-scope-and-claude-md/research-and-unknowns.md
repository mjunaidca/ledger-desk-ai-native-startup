# Step 17: research, experiments and unknowns

*Written by Claude on 10 December 2026, 15:15 to 15:45 UTC; the section "Challenge of version 1" and the second experiment added 15:41 to 15:51 UTC after I asked to "review everything, challenge and redesign fully" (15:34 UTC). Every source below was opened on 10 December 2026 unless the line says otherwise.*

## What I asked for

"At end do the complete research, planning, challenge everything, run unknowns so we at end we know what are we building and full details" (my message, 10 December 2026, 15:15 UTC, spelling fixed).

## Sources opened today, and what each settled

| Question | What the source says | Source (opened 10 December 2026) |
| --- | --- | --- |
| Is there a DSoR package to build on? | No. `@panaversity/dsor` is "Not started"; only the spec's schemas exist (`@panaversity/dsor-spec`, unpublished). Spec v1.4.0, draft. All five learning-path stages "Not started" | [dsor docs/status.md](https://github.com/panaversity/dsor/blob/main/docs/status.md), fetched 15:19 UTC |
| What exactly is the door's pipeline? | Section 21: 17 steps in order; decision recorded before the response, refusals included (DSOR-EXE-02); intent record before any side effect (DSOR-EXE-03a); no execution if the evidence store is down (DSOR-EXE-03b); an intent with no outcome is `OUTCOME_UNKNOWN` (DSOR-EXE-04b) | [dsor specs/dsor/03-execution.md](https://github.com/panaversity/dsor/blob/main/specs/dsor/03-execution.md), fetched 15:20 UTC |
| Can ksor serve the worker on Cloudflare? | `@panaversity/ksor` 0.0.61 on npm per its status page; `ksor serve` needs Node 24, Postgres with pgvector and a provider key; `ksor dev` is not implemented. So the Worker indexes admitted documents itself (step 32) and `ksor serve` stays a tool for the coding agent | [ksor docs/status.md](https://github.com/panaversity/ksor/blob/main/docs/status.md) (its own "last updated" is 2 September 2026), fetched 15:19 UTC |
| Can one user belong to many companies (firm staff)? | Yes. Better Auth 1.7.30: `organizationLimit` "By default, it's unlimited"; the active organization is set per session | [Better Auth organization plugin](https://better-auth.com/docs/plugins/organization), opened in a browser 15:22 UTC |
| How do we set the company per transaction on Neon? | The HTTP driver's `transaction([...])` is "a single, non-interactive transaction"; RLS claims are set with `set_config(..., true)` as its first query. Interactive transactions need `Pool`/`Client` over WebSockets, which in Workers "must be connected, used and closed within a single request handler". The owner role `neondb_owner` "bypasses Row-Level Security policies" | [Neon serverless driver](https://neon.com/docs/serverless/serverless-driver) (updated 18 November 2026) and [configuration](https://neon.com/docs/serverless/serverless-driver-configuration) (updated 5 October 2026), read through Neon's docs tool 15:21 UTC |
| Which Cloudflare CLI do steps use now? | `cf` 1.0, since 8 December 2026; installed per project as a development package; the agent runs it; secrets are set by me in my terminal | `docs/cloudflare-cli-with-your-agent.md` (academy commit 3b56c99, merged into my fork today) |
| What does the installed stack say? | `agents` 0.35.0, `pi-durable` 1.8.0, `pi-ai` 1.8.0, `vitest` 4.1.12, `wrangler` 4.171.1, `zod` 4.6.7; `cf` not installed in `venture/product` | `venture/product/node_modules/*/package.json`, read 15:19 UTC |

Not opened today, so not used for any decision here: Intuit's app publishing requirements (the page loads only with a script; tried 15:21 UTC). The QuickBooks adapter is "later" (step 45), so it waits for that step's own reading.

## Experiments run today

| Experiment | Result | Evidence |
| --- | --- | --- |
| Step 16's tests, re-run before any change | 23 of 24 pass; the 1 failure is the Agents SDK kill test, the same as step 16 recorded | `evidence/step16-baseline-tests.txt` |
| A firm assigned to many client companies, under forced row-level security (plain Postgres 16, made-up data) | 8 of 8 checks held | `evidence/tenant-shape-spike.sql`, `evidence/tenant-shape-spike-output.txt` |
| Each tenant guard broken on purpose | All 4 leaked: no FORCE (owner saw 4 of 4 rows), session-wide setting (carried into the next transaction), policy without the authority check (staff read an unassigned company), a BYPASSRLS role (saw 4 of 4) | `evidence/break-guards.sql`, `evidence/break-guards-output.txt` |
| The architecture boundary check (B1 to B4) | Passes on today's code with 1 known exception (step 16's `get_spend` reads books kept in code, until step 18); its 9 break tests pass; with the B2 pattern disabled, 2 of them fail; with the exception removed, today's code fails B1 | `evidence/architecture-check-breaks.txt`, `venture/product/scripts/` |

| The redesigned core's database guards G1 to G11 (plain Postgres 16.15, made-up data) | 11 of 11 held | `evidence/core-guards-spike.sql`, `evidence/core-guards-tests.sql`, `evidence/concurrency-test.sh`, `evidence/core-guards-output.txt` |
| Six of those guards broken on purpose | All 6 let the bad write through: unbalanced entry committed; one message made 2 intents; an expense landed in locked October; a superuser rewrote 2 case records; the app, given an UPDATE right, rewrote 2; the reviewer who posted approved | `evidence/core-guards-breaks.sql`, `evidence/core-guards-breaks-output.txt` |

Not run, and why: Neon's HTTP driver itself (no local Neon proxy here, and I would not change the live `ledger-desk` project without asking); Better Auth's real tables; speed with many rows (step 30).

## What the challenge found (Claude as devil's advocate)

1. **The rulebook is written for QuickBooks; the slice runs on our own ledger.** 61 of the 143 rule documents mention QuickBooks by name (`grep -l QBO venture/ksor/knowledge/rules/lr-*.md`, counted 15:29 UTC), for example the audit log in D4.2.1, the closing-date password in D5.7.2, items in B1.4, access in D5.6. Either the expert accepts our ledger standing in, or the slice moves to a QuickBooks sandbox, which needs Intuit's developer sign-up (mine, not done yet). This is the biggest open point between the rules and the build.
2. **The rulebook lets the AI post on its own at or above 0.95 confidence.** The academy fails "a side effect that can happen ... without approval". The expert's approved rule plus the monthly review may count as the approval, or the slice should ask a person for every posting. In the expert-pack test (9 December), only 20 of 104 made-up events reached 0.95, so most lines would go to a person anyway.
3. **No month can close without a named human reviewer who posted nothing in it (0.3.1).** For a made-up company the reviewer is a made-up test user. For a pilot it is the firm's own accountant or a named person; we have none yet (step 8's open gap).
4. **The slice is the academy's, not a customer's.** No owner and no firm has asked for a closed month from us; the accountants I talked to (my report, 9 December) said a reliable result and cost mattered. The build is a reference product on made-up data until the gate (step 15) says otherwise.
5. **QuickBooks in Claude (8 December 2026) already sorts and reconciles inside QuickBooks.** What it doesn't mention: the close journals, a reviewer's sign-off and books outside QuickBooks. That is where this slice is different, and also where Intuit could ship next.
6. **The Agents SDK test still fails in `npm test`.** Expected and recorded in step 16, but "tests pass" is false on every commit until step 18 retires or marks that worker.

## Challenge of version 1 and what changed

I asked at 15:34 UTC for a full review and redesign. Claude re-read the "What you will build" sections of steps 18 to 24, the rulebook's roles and settings (0.3, 0.5, D5.2, B1.2) and my 9 December design requirements, and challenged its own version 1. Version 1 is kept unchanged in `evidence/drafts-v1/`.

| # | Problem in version 1 | Why it matters | Version 2 |
| --- | --- | --- | --- |
| 1 | Invented roles (preparer, firm staff) that step 20 doesn't build | Step 20 builds `owner`, `reviewer`, `viewer`; two role lists drift | The three roles, each rulebook role mapped onto them; the AI is a service identity |
| 2 | A `firm_assignments` table and a two-branch wall policy | More code in the one place a mistake is an automatic fail | A firm's accountant is a `reviewer` member of each client company (Better Auth already allows many); one policy; tested (G5) |
| 3 | Door operations named differently from step 18 (`entry.post`, `close.approve`) | Step 18 names `LedgerPort` and its operations; renaming later costs tests | `LedgerPort` names, plus `importLines` and `submitForReview` |
| 4 | Tools that no later step builds (`propose_close_journal`, `ask_accountant`, `review_close`) and missing ones (`get_close_status`, `answer_question`, `approve_close`, `start_close`) | The spec must match what steps 18, 21, 22 and 23 build | Tools table taken from those steps |
| 5 | No answer to "who else can write this month at the same moment?" | A late expense during the close is the most likely real race | Coordinator lock per company and month (step 19) and a database share lock; tested (G11); failure case 10 |
| 6 | No answer to "what if the next step fails after the save?" | A posted entry with a lost reply makes the owner send it again | Outbox row in the same transaction; tested (G8); failure case 8 |
| 7 | Every rail was a promise of our code | A bug or a prompt injection in a tool could break it | The rails are enforced by Postgres; 11 guards tested, 6 broken on purpose |
| 8 | "Post at 0.95 on the AI's own" presented as a clash with the academy's approval rail | Step 18 itself has an approval threshold, so the clash is smaller than said | Post alone only under S15 and at or above S18 and not D5.2.3; otherwise the reviewer approves; expert question C |
| 9 | S08 says the reviewer is "a named Ledger Desk person" | That is the hiring dependency I objected to on 9 December | For a firm customer, the firm's own accountant is the reviewer; expert question A |
| 10 | Nothing in the design for my requirement to grow to other standards and ledgers | I asked for it on 9 December | Four company settings (`framework`, `ledger_adapter`, `currency`, `rulebook_version`) read only by the door and the KSoR |
| 11 | The native ledger had no jobs | B1.2 puts every job cost on a QuickBooks Project; without jobs, job costing can't be closed | A job on each job-cost line, a "Job not identified" holding job; failure case 19 |
| 12 | "Durable Object per conversation or per company" left as my open decision | Step 18 names the per-conversation object and step 19 adds a per-company coordinator, so both exist | Recorded as academy defaults; not a decision for me |

## Unknowns, who settles each, and when

| Unknown | Who | Checked in |
| --- | --- | --- |
| My slice, my sketch, my "Done when" | Me | Step 17 (now) |
| May the firm's own accountant be the S08 reviewer? Does our ledger stand in for QuickBooks? Is "≥ S18 and under S15" the line for posting without a person? Which failure cases are wrong or missing? | The expert | `expert-check-failure-cases.md`, before step 18's tests |
| Does a client's owner sign in when a firm is the customer? | Me, then the first firm | Step 17 (my guess), step 26 (a firm) |
| Which books systems do a firm's clients use? | Real firms | Step 12 conversations |
| Neon HTTP transaction with the company set first, on the real driver | Claude | Step 18 |
| Cross-tenant suite on Neon with Better Auth's tables | Claude | Steps 20 and 30 |
| The database guards on Neon, through its driver and pooler | Claude | Step 18 |
| A pilot customer's written permission | Me | Step 26 |
| Intuit's production requirements for a QuickBooks adapter | Me (sign-up), Claude (reading) | Step 45 |

## Assumed by Claude

- Plain Postgres 16 behaves like Neon for row-level security (same engine; not tested on Neon).
- The ksor status page is current although its own date is 2 September 2026; the npm version it names may be older than what `npx @panaversity/ksor@latest` installs today.
- The challenge points are Claude's reading of the rulebook's documents in `venture/ksor/`, not the expert's.
- Challenge point 2 above (version 1) is superseded by row 8 of "Challenge of version 1"; it is kept as written.
- The second spike gave the AI preparer an `owner` membership to post; a separate service identity is designed but not tested.

## Added 12 December 2026 (after the Idea gate; the sections above were written for the earlier product)

Checked by web search on 12 December 2026:
- Intuit publishes an official QuickBooks Online MCP server (MIT licence, runs locally, described as an early look). No hosted version for third parties was found.
- API access is through our own developer app, signed in per company. The sandbox is free and development keys need no approval. Production keys need Intuit's app assessment questionnaire.

Not known:
- Whether one firm sign-in can cover many client companies, or each client must connect its own.
- Whether the firms I can reach have clients on QuickBooks or on spreadsheets.
- Whether Intuit will add tie-outs to its accountant plugin, which already does routine categorizing and reconciling in beta.
- Whether QuickBooks' API can do each of the door's operations. Read in Intuit's documentation on 12 December 2026: the trial balance, general ledger and aging reports, and creating a journal entry (table in `venture/product/docs/architecture.md`). Not found or not looked up: a repeat-safe create, marking items reconciled, the closing date, the sales tax liability report. Nothing was run against a sandbox.
