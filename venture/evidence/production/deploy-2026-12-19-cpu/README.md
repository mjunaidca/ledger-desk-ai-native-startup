# Building Better Auth once per Worker, deployed 19 December 2026

The founder's choices that day: "Cut the CPU first", then "Fix now; stay Free, park 4", then "done it confirms if prod will work or not go" and "Add them, then deploy both". Production and staging stay on the Workers Free plan. Only made-up `@example.test` people and made-up firms were used. No model was asked.

## Why

On the Workers Free plan each request may use 10 ms of CPU (https://developers.cloudflare.com/workers/platform/limits/, opened 19 December 2026). Earlier that day 14 of 30 plain session checks to production were cut off ("Worker exceeded CPU time limit", 503). Measured in Node against a throwaway local Postgres, about half of an everyday call's CPU was `src/app.ts` building Better Auth again for every request (`step-26-first-users/NOTES.md`).

## What changed

- `src/auth/shared-auth.ts` (new): Better Auth is kept once per copy of the Worker. It holds no connection: each query goes to the pool of the request it runs in (AsyncLocalStorage), and outside a request it refuses. A copy whose setup failed, or has not finished within 5 seconds, is built again.
- `src/app.ts`: builds Better Auth through it, keyed by the origin, the secret and the owner list; each request still opens and ends its own pool.
- `src/auth/auth.ts`: counts each build (`authsBuilt`), so a test can see one build for many requests.
- Tests: `test/shared-auth.test.ts` (8) and two in `test/app.test.ts`, each seen failing first. Five guards were broken on purpose, and each break was caught.

## Commands, in order

| Step | Command (run by Claude) | Result |
| --- | --- | --- |
| Tests | `npx vitest run`; `npx vitest run --config vitest.native.config.ts`; `npm run typecheck`; `npm --prefix web run typecheck`; `npm run check:architecture` | 1,368 of 1,368; 634 of 634; clean; clean; passed, 0 exceptions |
| CPU, local | Node against a throwaway Postgres 17, the same calls before and after | Median CPU per call: session check without a cookie 5.1 → 1.3 ms; signed in 5.3 → 1.5 ms; `/api/v1/me` signed in 4.3 → 0.7 ms; OAuth metadata 4.5 → 0.9 ms |
| Staging's database | The same setup production used, on the dev branch, no passwords given | `staging-db-parts.txt`: the two step 26 parts added; every other part and both logins left as they were |
| Staging | `npx cf deploy --mode staging --dry-run`, then `--secrets-file .staging-secrets.env` | `staging-deploy.txt`: version `23c606dd-302c-4d7c-b559-e571b2a80d83` (before: `50e50c00-5937-45a2-b3c6-6954dcf79f62`) |
| Staging check | Smoke calls, 30 session checks with Cloudflare's log, `node evals/redteam/tools.mjs` | `staging-check.txt`: 0 of 30 failed; `staging-redteam-tools.txt`: 44 checks, 0 not as they should be |
| Production | `npx cf deploy --mode production --dry-run`, then `--secrets-file .prod-secrets.env` | `prod-deploy.txt`: version `d2b0e327-a363-4a70-8b57-66301ceb2b0b` (before: `00f55049-39b5-4a68-9d79-0c3da46d1096`) |
| Production check | Smoke calls, 30 warm-up and 30 measured session checks with Cloudflare's log | `prod-check.txt`: 0 of 60 failed (before: 14 of 30); median 11 ms; 15 of 30 still over 10 ms, none cut off |
| Cross-tenant suite | `LD_TARGET=production LD_PEOPLE=ld-rehearsal-firm1 node scripts/prod-cross-tenant.mjs` | `../cross-tenant-2026-12-19.txt`: 74 checks, 0 not as they should be; 0 of 148 calls needed a retry |

Rollback, if needed (the version before):

```bash
npx cf workers deployments create --worker ledger-desk-prod --strategy percentage --versions '[{"version_id":"00f55049-39b5-4a68-9d79-0c3da46d1096","percentage":100}]'
```

## What it does not fix

- A password check costs about 108 ms of CPU by design (Better Auth's native scrypt), so every password sign-in is over the Free plan's 10 ms. It went through in these runs because Cloudflare let it; nothing promises that it always will.
- Half the measured session checks on production were still between 10 and 20 ms, and a copy of the Worker that has just started pays 50 to 150 ms once. Workers Paid ($5 a month minimum for the account) removes the risk; the founder chose to stay on Free for now.

## Assumed by Claude

- Cloudflare let calls over 10 ms through on both Workers in these runs; why, and for how long, is not documented.
