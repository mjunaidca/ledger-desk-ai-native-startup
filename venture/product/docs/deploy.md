# Deploying Ledger Desk: staging first, then production

Step 26 (19 December 2026). Every release goes through these steps in this order, and nothing reaches production that has not run on staging first. Claude runs the commands; the founder approves each deploy, each database change and each rollback, and sets every secret in their own terminal. Written by Claude from the founder's brief of 19 December 2026; not yet confirmed by the founder.

| | Staging | Production |
| --- | --- | --- |
| Worker | `ledger-desk-staging` | `ledger-desk-prod` |
| Address | `https://ledger-desk-staging.mr-junaid-ca.workers.dev` | `https://ledger-desk-prod.mr-junaid-ca.workers.dev` (the founder's pick, "workers.dev for now"; passkeys are bound to it) |
| Neon branch | `dev` (`br-steep-glitter-aw94ew1n`) | `production` |
| Hyperdrive (records, sign-in) | `ledger-desk-dev-records`, `ledger-desk-dev-auth` | `ledger-desk-prod-records`, `ledger-desk-prod-auth` (made by `scripts/prod-setup.sh`) |
| Queue, Workflow, evidence bucket | `month-events-staging`, `monthly-close-staging`, `ledger-desk-staging-evidence` | `month-events-prod`, `monthly-close-prod`, `ledger-desk-prod-evidence` |
| Secrets file (git-ignored) | `.staging-secrets.env` | `.prod-secrets.env` |
| Who is in it | Made-up `@example.test` firms, and the founder's own test firm | Rehearsal firms (made-up, `@example.test`, marked `rehearsal`) and, later, pilot firms. A real firm's data never leaves production |

Settings for both are in `cloudflare.config.ts` (`--mode staging`, `--mode production`). A production deploy refuses to run until production's two Hyperdrive IDs are filled in.

## 1. Everything passes on the computer first

```sh
npm test                      # the Workers tests, then the database tests (both must pass)
npm run check:architecture    # the boundary check and its break-on-purpose tests
npm run typecheck
npm --prefix web run typecheck
```

`npm test` includes the cross-tenant suite: `test/tenant/`, `test/cross-client.test.ts` and `test/native/cross-client-ledger.node.ts`, plus each table's own firm-wall test (`test/native/usage-rows.node.ts`, `rehearsal.node.ts`, the feedback intake's). If any test fails, stop here.

**Before each release, check the security documents (step 33).** Does this change affect `venture/docs/security/security-page.md`, `subprocessors.md` or `questionnaire.md`? A new supplier, a new kind of data, a new place it is kept, a changed time limit, a gap closed or opened: update them in the same release, or write "no change" in the release's evidence.

## 2. Database parts, if the release adds one

A part is one file in `src/db/dev-setup.ts`'s `PARTS`, applied in one transaction. Parts only add (a table, a column, a grant), so the release before still runs on them.

1. Back up the branch and prove the backup by restoring it (as in step 25: every table and row count matching). Kept outside the repo.
2. Rehearse the part inside a transaction that is rolled back, as the database's owner.
3. With the founder's yes: staging with `zsh scripts/dev-add-parts.sh`; production with `zsh scripts/prod-setup.sh` (or, from Claude Code's `!` line, `zsh scripts/prod-setup.sh --clipboard --confirm=production`), which the founder runs. It checks Neon's own branch ID against production's (`br-wandering-bar-awncvvrr`) before any statement. Save the output to the step's evidence.

The first time (step 26), `prod-setup.sh` also makes production's two logins and its two Hyperdrive configs; their IDs go into `cloudflare.config.ts`. Before it, `zsh scripts/prod-look.sh` read the branch without changing it (`venture/evidence/production/look-2026-12-19.txt`: `ledger_desk` empty; the role `ledger_app` already there from step 18's runs; a role `token_roles` that is not ours, left alone).

## 3. Staging

With the founder's yes:

```sh
npx cf deploy --mode staging --dry-run                                      # read it: bindings, secrets (hidden), crons
npx cf deploy --mode staging --secrets-file .staging-secrets.env
```

Save both outputs (home folder as `~`). Write down the new version ID and the one before it.

## 4. A check on staging

- On a fresh made-up firm (a month can be closed only once per firm): `LD_FIRM="Made-up Test Firm N" node scripts/staging-test-firm.mjs`, then `node scripts/staging-e2e.mjs <month>`. Spends at most the firm's $1.00 budget on Claude.
- What changed in this release, tried by hand or by its own script.
- The Worker's logs for the first minutes: no new errors.

If anything fails, fix it and go back to step 1. Never deploy production to fix staging.

## 5. Production

**The release gate (step 34).** A production deploy, dry runs included, first runs `node scripts/release-gate.mjs`. It stops unless three checks passed on GitHub for this exact commit, with nothing left uncommitted: `checks` (the tests), `rules build` (`ksor build`) and `connector eval` (`evals/connector/`, on staging). The founder's rule is in `evals/connector/gate.json`: at least 38 of 40 right, and no miss at all on another firm's data or on approvals. It also stops until a person has seen the current screens open in Claude on the web, Claude Desktop and ChatGPT, noted in `docs/verification/apps-looked.json` (for each app: `screens`, `passed` and `date`; a change to our screens needs a new look). The eval also stops unless staging runs this checkout's code (`/build.txt`, written by `scripts/build-stamp.mjs`, compared with the files in the checkout), so deploy to staging first, then run the `connector eval` workflow. A rollback does not go through the gate.

With the founder's yes, after steps 1 to 4 passed on the same commit:

```sh
npx cf deploy --mode production --dry-run
npx cf deploy --mode production --secrets-file .prod-secrets.env
```

Then, at once:

- The cross-tenant suite against production (`scripts/prod-cross-tenant.mjs`, step 26 item 4): the two rehearsal firms, made through the normal invitations with `@example.test` people (`LD_TARGET=production LD_PEOPLE=ld-rehearsal-firm1 node scripts/staging-test-firm.mjs` and `scripts/prod-rehearsal-solo.mjs`), each person trying the other firm through sign-in's firm calls, the small API and the connector's tools. It reads nothing of any other firm and asks no model. Run it with `LD_TARGET=production LD_PEOPLE=ld-rehearsal-firm1 node scripts/prod-cross-tenant.mjs`, and save the output to `venture/evidence/production/cross-tenant-<date>.txt`. First full run: 19 December 2026, version `d2b0e327`, 74 checks, 0 not as they should be.
- Staging's own check (step 4) includes `node evals/redteam/tools.mjs`, which signs in as the made-up preparer and tries other clients through every tool. Since step 26 it reads that person's own clients first and never counts one of them as another's.
- The sign-in page, the MCP address (`/mcp`) and `/.well-known/` answer.
- The logs for the first minutes.

## The privacy filter's image (since step 32)

`cloudflare.config.ts` names the filter's image by its digest, so a deploy never builds it and never runs an image nobody chose. When `privacy-filter/` changes: `colima start`, then `zsh scripts/push-privacy-filter.sh <date>` (over ten minutes on this Mac, the founder's yes first), then put the digest it prints in `cloudflare.config.ts`. Staging and production each have their own container from the same image (production's setting since step 34, 23 December 2026). Production must never be given step 31's code without it, because then it refuses every typed message. The first production deploy with it also needs the database parts of steps 32 and 33 and the search passages loaded.

## Rollback

If production goes wrong after a deploy, put the version before it back (the founder's yes, then Claude runs it; the ID is in step 3 or 5's saved output):

```sh
npx cf workers deployments create --worker ledger-desk-prod --strategy percentage --versions '[{"version_id":"<VERSION BEFORE>","percentage":100}]'
```

**How far back.** Cloudflare refuses a rollback past a release that added, renamed or removed a Durable Object class ([its rule](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/), read 23 December 2026). Production's version `93d8249d` (23 December 2026) added the privacy filter's class, so it is the oldest one we can go back to, and there is nothing to go back to until a newer release exists. Before a deploy that changes a class, say so to the founder: from then on the only way is forward, a fix and a new release.

A rollback changes the code only. Database parts stay, which is why every part only adds. A month that started on the new code goes on in its Workflow on the old code, so check `month_status` for each month started since the deploy.

## Secrets (the founder sets them; never in a chat or a tracked file)

| Name | What it is | How it gets there |
| --- | --- | --- |
| `BETTER_AUTH_SECRET`, `LINK_SECRET` | Random; sign sessions and approval links | `zsh scripts/prod-secrets.sh` writes them to the git-ignored `.prod-secrets.env` without showing them; the first deploy uploads them |
| `BETTER_AUTH_SECRET_BEFORE` | Only while `BETTER_AUTH_SECRET` is being changed: the old value | See "Changing sign-in's secret" below |
| `ANTHROPIC_API_KEY` | Claude, for months and chats | The founder, in their own terminal, after the first deploy: `npx cf workers secrets update ANTHROPIC_API_KEY --worker ledger-desk-prod`, pasting at its prompt |
| `FIRM_OWNERS` | The emails that may open a firm (personal details) | The same way: `npx cf workers secrets update FIRM_OWNERS --worker ledger-desk-prod` |

Production has no Telegram or WhatsApp for customers yet: without `TELEGRAM_SECRET` and WhatsApp's secrets those doors stay shut. It has the bot's token since 26 December 2026, only to write to the founder.

### Changing sign-in's secret (27 December 2026)

A firm's own sign-in (step 47) has a client secret, and we seal it with a key made from `BETTER_AUTH_SECRET`. If that secret is changed without the old one beside it, no sealed one opens, and each such firm has to enter its client secret again.

1. Set `BETTER_AUTH_SECRET_BEFORE` to the value in use now, then `BETTER_AUTH_SECRET` to the new one. The founder types both in their own terminal, with `npx cf workers secrets update <NAME> --worker <worker>`. Everyone has to sign in again.
2. The next sign-in at a firm seals its secret with the new key.
3. Take `BETTER_AUTH_SECRET_BEFORE` away when every firm's row names the new key. Before that, a firm nobody has signed in to would lose its sign-in.

A secret kept in the clear from before this release is sealed at that firm's next sign-in. **After a rollback** to a version from before it, a sealed secret can't be used, so that firm's own sign-in fails until we go forward again. No firm uses its own sign-in yet.

### The support page's messages (step 40)

- The form on `/support` keeps each message in the environment's evidence bucket under `support/<day>/`. Our support worker tells the founder about a serious one (step 46). Read them all with `node scripts/support-inbox.mjs staging` (or `production`).
- The same message sent again is kept once, on its own day and the next (UTC). For that, a day that is over gets a mark in its first free place, `{"closed":true}`, which is no message. The version before 26 December's repair doesn't know the mark. After going back to it, our support worker may ask you once to look at such a place; nothing is wrong then. **The limit is the clock:** if the old and the new version run side by side around midnight UTC, the old one can put a message behind the mark, where the new version doesn't look. So don't release or go back between 23:45 and 00:15 UTC, and after going back look through the bucket itself for that day.
- The privacy page says they are deleted after 90 days. A rule on the bucket does it, set once per bucket before the page goes live: `npx wrangler r2 bucket lifecycle add <bucket> support-90-days support/ --expire-days 90`. Set on both on 24 December 2026.

### Open sign-up's settings (step 40)

- `OPEN_SIGN_UP` is `on` or `off`, in `cloudflare.config.ts`. Only the exact word `on` opens it. It is on for staging since 24 December 2026, and on production from the first release that carries step 40, with the founder's yes of the same day.
- `APPROVED_FIRMS` is a secret: the IDs of firms that may bring in real books, documents or a phone, with commas between. Set it the way `FIRM_OWNERS` is set. While sign-up is closed, a firm whose owner is in `FIRM_OWNERS` needs no entry. Once `OPEN_SIGN_UP` is `on`, only the IDs count, because anyone could type an owner's email.
- **Before `OPEN_SIGN_UP` goes `on`:** put the ID of every firm that already brings in books into `APPROVED_FIRMS`.
- **Check before the first release of this step:** the rule holds with sign-up off too. A firm already on the service whose owner is no longer in `FIRM_OWNERS` needs its ID in `APPROVED_FIRMS`, or its imports, documents and phone links stop.
- `OPENAI_APPS_CHALLENGE` is the word OpenAI's portal shows. We serve it at `/.well-known/openai-apps-challenge`. With no word set, that address is not found.
- At most 20 new firms open in a day (`NEW_FIRMS_A_DAY`). Each firm's AI work stays under `MONTH_BUDGET_USD`.

### The founder's weekly brief (step 42)

- It goes to the founder's own Telegram chat, by the first 03:00 UTC run after a week ends (Monday, 08:00 in Karachi). It is off unless both secrets are set: `TELEGRAM_BOT_TOKEN` and `BRIEF_TELEGRAM_CHAT`. Any other person's chat must never be put there.
- On staging, `node scripts/staging-brief-chat.mjs` saves the chat without showing it. Production has both since 26 December 2026, 05:52 UTC, because our own workers use the same chat. So production sends a brief too; the first is due on Monday 28 December 2026.
- `BRIEF_FROM` is set in `cloudflare.config.ts`. Anything but `production` makes the brief start with "TEST COPY".
- It needs its database part first (section 2). Without the part, the run fails, and on a Monday the founder gets a line saying so.
- **To stop it:** remove `BRIEF_TELEGRAM_CHAT` and deploy. The other daily jobs go on.

### Our own company's workers (step 46)

Three secrets: `COMPANY_FIRM`, set on staging and, since 26 December 2026, on production, which turns them on for a firm that a person named as our own (`scripts/name-our-firm.mjs`), and `COMPANY_HELPER_CHAT` and `COMPANY_EXPERT_CHAT`, set nowhere, which no contract needs today. Without `COMPANY_FIRM` there are no such workers. The set-up, and how to turn it off, are in [internal-workers.md](internal-workers.md).

### Switched off until signed off (step 45)

Two settings in `cloudflare.config.ts`. For both, only the exact word `on` turns it on, and nothing set means off. `test/long-work/webhook-switch.test.ts` fails when a deploy would carry another value, so changing one is always a change that someone reads.

| Setting | Staging | Production | What it turns on |
| --- | --- | --- | --- |
| `CHAT_CORRECTION` | off | off | Moving a booked cost to another account on a preparer's typed yes, with no document |
| `WEBHOOKS` | off, but for a showing named in the deploy (`LD_STAGING_ON`, "Billing's settings" below) | off | Every webhook we send: to an AI app (step 23), to a firm's own software (`close.ready`, step 29) and to one client's accountant (`month.ready_to_sign`, step 45). While off, adding an address is refused in words. It was on for staging until the release that carries this line |

**Before `CHAT_CORRECTION` goes on.** The founder signs each line, with a date:

1. A qualified accountant has said, in the rules, what counts as evidence for rule D3.16 here, and the page asks the reviewer for it before they can approve.
2. Two matching corrections, one by chat and one from a paper, approved at the same moment, post exactly once. Today both can be cancelled.
3. `scripts/staging-move-by-chat.mjs` is repaired: it answers every open question before the month is signed, and stops when nothing is booked.
4. One full run on staging with a real AI passes every check of that script.
5. A second AI has read the result.

**Before `WEBHOOKS` goes on, on staging or production.** Lines 1 and 4 are for production only. The founder signs each line, with a date:

1. A named firm or app wants to use one.
2. Its receiver has been seen to drop a repeat: the same message sent twice to it acts once. *For staging's own test receiver this is what the live run shows (`scripts/staging-webhook.mjs`); not done yet.*
3. The founder has accepted in writing that a lost answer means the same notice is sent again with the same ID, and that one can still leave in the moment after its address is removed. **Accepted by Muhammad in the project chat on 27 December 2026:** the same notice may come again with the same ID, and one may still leave just after its address is removed.
4. Addresses kept from before are listed and wanted. There is no way to list them for all firms today: they sit in each firm's own storage, so that way is made first. **When it goes on, a firm's own kept address gets every notice it missed while it was off.** Remove an old one first if that isn't wanted. Webhooks were on for staging before 26 December 2026, so an old address of a made-up firm there can get notices it missed.

**To stop either:** set it to `off` and deploy. Nothing that was kept is lost, and an address can still be removed.

### Billing's settings (step 37)

**Showing a part on staging (27 December 2026).** `LD_STAGING_ON="billing,count_filings,quickbooks,webhooks" npx cf deploy --mode staging` switches billing, the learning's counting tool, QuickBooks and webhooks on for that one deploy; name only the ones you want. The next deploy without the word switches them off. A production deploy that carries the word stops, and so does any other name. The build stamp stays the same, because the code does.

`BILLING` is `on` or `off`; nothing set means off, and any other word is an error. `on` also needs two secrets, `STRIPE_SECRET_KEY` (a **test** key; a live one is refused) and `STRIPE_WEBHOOK_SECRET`. Without the key no new month starts. Billing is not switched on anywhere yet. The steps for getting Stripe's own test message to staging, not run yet, are in [`step-37-get-paid/evidence/webhook/README.md`](../../../step-37-get-paid/evidence/webhook/README.md) (pointer added 25 December 2026).

### QuickBooks' settings (step 45, 27 December 2026)

Off everywhere. It opens only when all of these are there: `QUICKBOOKS` is exactly `on` (the word `quickbooks` in `LD_STAGING_ON`), `QUICKBOOKS_ENVIRONMENT` is `sandbox` (in `cloudflare.config.ts`, for staging only), and three secrets: `QUICKBOOKS_CLIENT_ID`, `QUICKBOOKS_CLIENT_SECRET` (Intuit's **development** keys) and `CONNECTIONS_KEY` (32 random bytes in base64; it seals the sign-ins, so changing it means connecting every client again). The return address, given to Intuit once, is the site's own address followed by `/connect/quickbooks/back`.

Production has no `QUICKBOOKS_ENVIRONMENT`, and a production deploy that carries the word stops. A client on QuickBooks is made for a try-out with `scripts/dev-add-client.sh ... --quickbooks`.

**To stop it:** deploy staging without the word. Both pages and the return address are gone, and nothing is read from or sent to QuickBooks. The sealed sign-ins stay until the owner disconnects, so disconnect first if they should go.

## Why Wrangler is still installed (written by Claude, 25 December 2026)

The academy's rule is that a Worker is set up in `cloudflare.config.ts` and deployed with the Cloudflare CLI, `cf`. This product does both. Wrangler stays in `package.json` because `cf` itself hands the build to it: a dry run of a staging deploy prints "Delegating to Wrangler" before it bundles (seen on 25 December 2026 in a cloud copy, `npx cf deploy --mode staging --dry-run`). The academy's own guide says a plain Worker moved over with `cf migrate` keeps Wrangler's bundler, and Wrangler itself, until it moves to the Vite plugin (`docs/cloudflare-cli-with-your-agent.md`, "Your venture's Worker installs it"). Three more things here use it: `wrangler.config.ts` (the build step that makes the screens), `scripts/support-inbox.mjs` (reads one file from R2) and the live month run in `test/live/month-run/`. The two `wrangler.jsonc` files, in `test/live/month-run/` and `evals/model-trial/`, belong to that run and to the model trial; each says at its top that it is never deployed. `status/package.json` has no lockfile of its own because the status page installs nothing: it uses this folder's `node_modules`, as its description says.

## Assumed by Claude

- Production keeps staging's budget ($1.00 a firm a month) and model (`claude-sonnet-5-5`), as the founder kept them for staging.
- (25 December 2026) The founder said that production's Cloudflare account is on the $5 Workers Paid plan; Claude did not open the account. That plan allows [1,000 cron triggers an account](https://developers.cloudflare.com/workers/platform/limits/) and 30 seconds of CPU a request by default (opened 25 December 2026); on 13 December the Free plan's five held staging's two and production's two; the old `ledger-desk-dev` Worker's own are read in the first production dry run.
- `npx cf workers secrets update` asks for the value at a prompt when `--text` is not given; checked when the founder first runs it.
- Production's two queues, its Workflow and its evidence bucket are made by the first deploy, or by one `cf` command each before it, as staging's were; the first production dry run shows which.
- 25 December 2026: "Delegating to Wrangler" was read from one dry run in a cloud copy; nothing was deployed. Moving the product to the Vite plugin, which would let Wrangler go, was not tried.
- (27 December 2026) `BETTER_AUTH_SECRET` has not been changed on staging or production with this; changing it is tested in `test/native/sso.node.ts` only.
