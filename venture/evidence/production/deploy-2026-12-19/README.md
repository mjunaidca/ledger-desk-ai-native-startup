# Production's first deploy, 19 December 2026

The founder said "yes" in Claude Code to steps 1 to 4 (queues and bucket, random secrets, deploy, checks). Claude ran
each command; outputs are in this folder with the home folder as `~`. No secret value is in any file here.

| Time (UTC) | Command | Result | File |
| --- | --- | --- | --- |
| 16:40 | `zsh scripts/prod-look.sh --clipboard` (the founder) | production branch `br-wandering-bar-awncvvrr`, `ledger_desk` empty | `../look-2026-12-19.txt` |
| 16:45 | `zsh scripts/prod-setup.sh --clipboard --confirm=production` (the founder) | 20 parts added, 1 already there (expected), two logins, two Hyperdrive configs | `../setup-2026-12-19.txt` |
| after | `npx cf deploy --mode production --dry-run` | bindings as staging's, with production's names | `../dry-run-2026-12-19.txt` |
| 16:49 | `npx cf queues create` (two) and `npx cf r2 buckets create` | `month-events-prod`, `month-events-prod-failed`, `ledger-desk-prod-evidence` | `resources.txt` |
| 16:50 | `zsh scripts/prod-secrets.sh` | `BETTER_AUTH_SECRET` and `LINK_SECRET` in the git-ignored `.prod-secrets.env` (names only shown) | none |
| 16:51 | `npx cf deploy --mode production --secrets-file .prod-secrets.env` | exit 0, version `8d17526e-5503-441d-8d16-4e0177f75d83`, both schedules and the queue consumer deployed | `deploy.txt` |
| 16:52 | `curl` without signing in | `/` and `/sign-in` 200; `/mcp` 401 with `WWW-Authenticate`; OAuth metadata 200 at the same paths as staging's | `smoke.txt` |

| 17:03 | `zsh scripts/prod-add-secret.sh FIRM_OWNERS` and `... ANTHROPIC_API_KEY` (the founder, from the clipboard) | `FIRM_OWNERS`: 4 emails, 2 of them the made-up rehearsal owners; the key: 106 characters, starts `sk-ant-` (counts only) | none |
| 17:05 | `npx cf deploy --mode production --secrets-file .prod-secrets.env` (the founder: "redeploy") | exit 0, version `00f55049-39b5-4a68-9d79-0c3da46d1096`; four secrets on the Worker, all hidden | `deploy-2-secrets.txt` |
| 17:05 | `curl` again | same answers as before | end of `smoke.txt` |

Secret scan after the second deploy: the secret values (the four, and each of the founder's own emails in `FIRM_OWNERS`) were searched for in every file under `venture/` and `step-26-first-users/` except the git-ignored secrets files: 0 matches in 1,471 files. No value was printed.

To roll back the second deploy: `8d17526e-5503-441d-8d16-4e0177f75d83` (the first, without `FIRM_OWNERS` and the key). Before the first there is no version, so the first rollback line in `product/docs/deploy.md` has nothing to roll back to yet.

