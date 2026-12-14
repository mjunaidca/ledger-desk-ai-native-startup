# Stage 8h: tested on the Mac, then deployed as `ledger-desk-staging`

Run by Claude on Muhammad's Mac on 14 December 2026, 06:37 to 06:49 UTC (Node 24.24.0, npm 11.21.3), in `venture/product`. The deploy was approved by Muhammad in the project chat. Nothing was committed, tagged or pushed.

## Result

- **Address:** https://ledger-desk-staging.mr-junaid-ca.workers.dev. It is exactly `APP_ORIGIN`, so passkeys can be added.
- **Worker version:** `2e0caa21-4d33-48f9-a8da-8a4dc7cc75c4`, on 100% of traffic.
- **One live check differed from the plan:** `GET /approve` gave 200, not a 4xx. See "Live checks".

## What ran

| When (UTC) | What | Result | File |
| --- | --- | --- | --- |
| 06:37:59 | `npm install` | exit 0 | `mac-tests.txt` |
| 06:38:03 | `npm --prefix web ci` | exit 0 | `mac-tests.txt` |
| 06:38:07 | `npm test` | 767 Worker tests (51 files) and 278 native database tests (21 files) passed, 0 failed | `mac-tests.txt` |
| 06:40:16 | `npm run typecheck` | exit 0 | `mac-tests.txt` |
| 06:40:19 | `npm run check:architecture` | exit 0; its 11 break-on-purpose tests passed | `mac-tests.txt` |
| 06:40:20 | `npm --prefix web run build` | exit 0 | `mac-tests.txt` |
| 06:40:39 | `zsh scripts/staging-secrets.sh` | made `BETTER_AUTH_SECRET` and `LINK_SECRET`, not shown; the file is git-ignored, mode 600 | none |
| 06:40:39 | `npx cf deploy --dry-run --mode staging` | right Worker, both Hyperdrives, staging queue and Workflow, no SdkWorker | `dry-run.txt` |
| 06:41:02 | `npx cf queues create --queue-name month-events-staging` | created, `c6b16811502844a5aac03141b744e925` | none |
| 06:41:06 | `npx cf queues create --queue-name month-events-staging-failed` | created, `a532844f200f407f8b4be07987b25f36` | none |
| 06:41:19 | `npx cf deploy --mode staging --secrets-file .staging-secrets.env` | exit 0 | `deploy.txt` |
| 06:46:48 | live checks with `curl` | below | `smoke.txt` |

`npx cf queues list` showed 0 queues before. After the deploy, `month-events-staging` has this Worker as its producer and consumer, with 10 retries and `month-events-staging-failed` behind it.

## Live checks

| Check | Expected | Got |
| --- | --- | --- |
| `GET /` | 200, "Ledger Desk" | 200, "Ledger Desk" |
| `GET /sign-in` | 200 | 200 |
| `GET /api/v1/me` | 401 | 401 |
| `POST /api/v1/months/x/2026-11/start` from `https://evil.example` | 403 or 401 | 403 |
| `GET /approve`, no link | 4xx | **200, the Worker's own page** |
| `POST /approve/begin`, not signed in, no link | 401 | 401 |
| `POST /approve/begin` from `https://evil.example` | 403 | 403 |
| `POST /resume/begin`, not signed in | 401 | 401 |
| `GET /live/usage` (step 16's unsigned route) | 404 | 404 |
| `GET /channels/telegram` (not set up) | 404 | 404 |

**Why `/approve` gave 200.** `src/approval/page.ts` serves the same empty page to everyone. The page then calls `POST /approve/begin`, and that call checks the sign-in and the link. The plan's expected 4xx was wrong about the design. No code was changed. The three `begin` rows were added to check the refusal where it happens.

## Not proved at the first deploy

See "The made-up client" below for what has been proved since.

- **The live database path.** No check here signs anyone in, so Hyperdrive to Neon is first exercised by the first sign-up.
- Passkeys on a real device, a live Claude answer, and a month run on staging.

## Found on the way

- **Sign-up is open** to anyone who has the address, with no email check (`src/auth/auth.ts`).
- `npm install` changed two flags in `package-lock.json` from `devOptional` to `dev`. No version changed.
- `npm audit` reports 3 critical and 2 high, all in development packages. `npm audit --omit=dev` reports 0.
- `ledger-desk-dev` was not touched: Cloudflare still shows its last change as 10 December 2026, 17:07 UTC.
- At this first deploy `ANTHROPIC_API_KEY` was not set (added later, see "Second deploy"): the Worker's secrets were only `BETTER_AUTH_SECRET` and `LINK_SECRET`. No account, firm or client was created.

## Secret scan

The two secret values were searched for in every step 20 file and in the build output: 0 matches. These files were also searched for common key and password patterns: 0 matches. Home folder paths are shortened to `~`.

## Second deploy: the Anthropic key (07:35 to 07:38 UTC)

Muhammad added the key from his clipboard to the git-ignored `.staging-secrets.env`. Claude checked it by counts only (1 key line, and 1 starting `sk-ant-`), then ran the same deploy command. The secrets file was the only file changed in `venture/product` since the first deploy.

- **New version:** `675663cf-427f-46f8-b49b-3c5f06889c7a`, deployed 07:38:04 UTC, on 100% of traffic (`deploy-2-key.txt`).
- **Secret names on the Worker:** `ANTHROPIC_API_KEY`, `BETTER_AUTH_SECRET`, `LINK_SECRET` (`secret-names.txt`).
- **Live checks:** `GET /` 200, `GET /sign-in` 200, `GET /api/v1/me` 401 (end of `smoke.txt`).
- **Secret scan:** the three values were searched for in every step 20 file and in the build output: 0 matches.
- **Not proved yet:** that Anthropic accepts the key. No Claude call was made, so nothing was spent.

## The made-up client (07:42 UTC)

Muhammad signed up on staging, created the firm "MJS" (a test firm) and added a reviewer, his second account. Claude then ran `scripts/dev-add-client.sh` once. It confirmed the Neon dev branch before changing anything, and exited 0 (`dev-add-client.txt`, with the email and firm ID replaced).

- **Added:** client `madeup-hvac-1` with 12 made-up statements, and its AI preparer `ai-madeup-hvac-1`, which the script creates.
- **Assigned to the client:** the AI preparer and the reviewer.
- **Books:** 14 accounts. 2026-10 is closed and 2026-11 is open with 3 made-up lines.
- **Checked after, read-only:** 1 client, 2 assignments, 3 members (owner, reviewer, AI preparer).
- **Now proved:** the live database path, because the sign-ups, the firm and the invitation made on staging are in the dev database. A passkey was also added on a real device.
- **Still missing:** that passkey belongs to the owner account. The reviewer has none, so the reviewer cannot sign the month yet.
- No month was started.

## Assumed by Claude

- Making and uploading the two random secrets is covered by the approved deploy, although `venture/product/AGENTS.md` says Muhammad sets secrets himself. The Anthropic key stays his to set.
- Creating the two queues is covered by the approved deploy, because the staging Worker needs them.
- The vulnerable development packages do not block a staging deploy, because they are not in the production dependencies.
- `GET /approve` giving 200 is the intended design, read from the code and not confirmed by Muhammad.
- Muhammad's "4 done" (07:34 UTC) means he had put the key in the file for this Worker, as agreed at 04:36 UTC, so uploading it is what he wanted.
- Adding the made-up client is covered by Muhammad's "ok" (06:31 UTC) to the plan for one live month with a made-up client. It changed the dev database only.
