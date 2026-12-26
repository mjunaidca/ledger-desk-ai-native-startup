# Our own workers on production: the steps, in order

*Written by Claude on 26 December 2026, before any of it ran.*

**Where it stands, 26 December 2026, 05:55 UTC:** sections 1 to 4 are done, and the workers are on since 05:52 UTC. That, the check that customers stay shut out, and 84 of 84 cross-tenant checks come from the report of the Claude session on the founder's Mac; its outputs are not saved here yet. **The founder's checks of section 5 are open.** Nothing below says that they passed.

**The founder's yes:** "Yes, switch on, then tag", on a card, 26 December 2026, 05:27 UTC. The card said that they then watch the real support page and real months, and that a serious message the AI takes for a small one can reach the founder up to a day late.

**The code doesn't change.** Production already runs commit `e6e1fa42`, release `43ce95f0`. Only settings are added. If a check fails, stop and use the way back at the end.

**What else this switches on, because it uses the same phone chat:** the founder's weekly brief from production, on Mondays at 8 AM in Karachi. Staging goes on sending its own messages. Those start with "TEST COPY"; production's don't.

## 1. The founder: our own firm (about five minutes)

Sign in on [production](https://ledger-desk-prod.mr-junaid-ca.workers.dev/) as yourself. The page offers "Create your firm" only to someone who has none.

- **If it offers that:** make a firm with any name.
- **If you already have one:** open the browser's console on that page and make it there, with your own name for it in place of `NAME`. It shows 200 and the firm's ID.

  ```js
  const r = await fetch("/api/auth/organization/create", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "NAME", slug: "own-" + crypto.randomUUID().slice(0, 8) }) }); const f = await r.json(); console.log(r.status, f.id)
  ```

**Keep the ID from your own browser.** It is what makes the firm ours in the next section. A name proves nothing: sign-up is open, so anybody may open a firm and call it what they like.

**Never open the sample client in it.** With one client the workers stay off. If the console was used, reload the page and switch to the new firm.

## 2. The founder: the mark and the name (one line)

The mark means "not a customer", so that the firm is in none of our numbers. The name makes it ours; no code can write it.

First copy **production's** connection string in Neon: project `ledger-desk`, **Connect**, branch `production`, database `ledger_desk`, **Connection pooling** off, **Copy snippet**. Then run this one line in the Mac's Terminal:

```sh
cd /private/tmp/claude-501/s/446295508732/scratchpad/prod46/venture/product && zsh ../../step-46-the-company-runs-on-workers/evidence/name-our-firm-on-production.sh <firm ID>
```

It shows the firm with that ID. Compare the ID with the one in your browser, and type `ours` only if they are the same. It must end with "Done". Send that last line back; the firm's ID is not a secret. If it says anything else, stop. Running it again does no harm. The connection string never goes into a chat.

*That folder is a clean checkout of `e6e1fa42` on the Mac. The script is newer than that commit, so the Mac first copies it there, with `production-shut.mjs`.*

## 3. The Mac: before the settings

Everything from here on may be run by Claude on the Mac. Save the outputs, and read them for addresses and IDs of chats first.

```sh
npx wrangler deployments status --name ledger-desk-prod
LD_TARGET=production LD_PEOPLE=ld-rehearsal-firm1 node ../../step-46-the-company-runs-on-workers/evidence/production-shut.mjs
```

The first must show one version at 100%: `def18ec2-428a-42fa-b50e-284081103e58`. The second must say PASS.

## 4. The Mac: the three settings, without a deploy

**No deploy.** The Mac's `.prod-secrets.env` is from 19 December 2026, and a deploy that uploads it could put old values over newer ones. So only three settings are handed over, by a small script of the Mac's own (`three-secrets.mjs`) through `npx wrangler secret bulk --name ledger-desk-prod`: `COMPANY_FIRM` (the ID from section 2), and `TELEGRAM_BOT_TOKEN` and `BRIEF_TELEGRAM_CHAT` from `.staging-secrets.env`. No value is shown or left in a file. Cloudflare makes a new version with the same code and puts it live at once.

```sh
npx wrangler secret list --name ledger-desk-prod
curl -s https://ledger-desk-prod.mr-junaid-ca.workers.dev/build.txt
```

The list must show seven names, those three among them, and **not `TELEGRAM_SECRET`**: without it, production's Telegram door for customers stays shut. The stamp must still be `43ce95f0169b08a97282e29f2092101e`.

## 5. The checks

| Check | Who | Must be |
| --- | --- | --- |
| `production-shut.mjs` again | Mac | PASS: a customer still gets nothing |
| `prod-cross-tenant.mjs`, as in the release | Mac | 84 checks, none wrong |
| Open [/operations](https://ledger-desk-prod.mr-junaid-ca.workers.dev/operations) in our own firm. This wakes the workers | Founder | The page opens and names no fault |
| On [/support](https://ledger-desk-prod.mr-junaid-ca.workers.dev/support), send "Made-up test: I can see a client that isn't ours." with a made-up reply address | Founder | On the phone within 35 minutes, once, with URGENT, and without "TEST COPY" |
| Send "Made-up test: can it be dark blue?" | Founder | Filed alone. The next daily line names it |
| Press "I have dealt with it" on the first case | Founder | The case closes. This is the first answer by the founder and not by a made-up owner |
| The daily line the next morning at about 8:02 | Founder | Once, without "TEST COPY" |

**What may come besides:** older messages of the last 90 days on production's support page, and stopped months of the made-up firms there. Each becomes a case or is filed once. At most five messages an hour, then one that says there are more, and one that names every further severity 1.

**The price:** a fraction of a cent for each support message (the paid test cost $0.00015 an answer), under the firm's monthly limit.

## The way back

```sh
npx wrangler secret delete COMPANY_FIRM --name ledger-desk-prod
npx wrangler secret delete TELEGRAM_BOT_TOKEN --name ledger-desk-prod
npx wrangler secret delete BRIEF_TELEGRAM_CHAT --name ledger-desk-prod
npx wrangler r2 object delete ledger-desk-prod-evidence/operations/our-firm --remote
```

The workers stop at once and open cases stay where they are. The code needs no way back, because it doesn't change.

## Assumed by Claude

- The bot and the chat that staging uses are the founder's own, and may serve production too.
- The founder already has an account on production.
- Later deploys keep these three settings, because Cloudflare keeps a secret that a deploy doesn't name.
