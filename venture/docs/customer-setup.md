# Setting up Ledger Desk in a firm

*Drafted by Claude, confirmed by me on 25 December 2026. **Partly walked through on staging with made-up firms on 24 December 2026; see the end.** The hosts' steps come from their help pages, opened that day: [Claude custom connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp), [Claude Code plugins](https://code.claude.com/docs/en/discover-plugins.md), [ChatGPT admin controls](https://help.openai.com/en/articles/11509118-admin-controls-security-and-compliance-in-apps-enterprise-edu-and-business).*

Our own steps for a pilot firm (contract, permission, first month) are in [onboarding.md](onboarding.md). This page is about the AI app.

## 1. The firm opens its account

1. The owner opens `https://ledger-desk-prod.mr-junaid-ca.workers.dev/sign-in`, creates an account and names the firm. *(Open to strangers since 24 December 2026.)*
2. The owner adds a passkey, then invites the others and sends each their link.
3. The firm starts with the made-up client. Real books open after we approve the firm.

## 2. The administrator lets the app in

| App | What the administrator does |
| --- | --- |
| Claude, one person's own plan | Nothing. The person adds the connector themselves |
| Claude Team or Enterprise | An Owner opens **Organization settings > Connectors**, presses **Add**, then **Custom** and **Web**, and enters `https://ledger-desk-prod.mr-junaid-ca.workers.dev/mcp` |
| ChatGPT Enterprise or Edu | New plugins are off by default. An admin opens **Admin Console > Plugins**, reviews Ledger Desk and enables it, then sets which roles may use it. Needs our ChatGPT listing first |
| ChatGPT Business | Apps are on by default; an admin can turn them off |

**What to tell the administrator:** each person signs in as themselves and sees only the clients they are assigned to. No tool approves, posts, signs or moves money. The privacy page and the list of companies that handle data are ready to read.

## 3. Each person connects

1. In the app's list of connectors, find Ledger Desk and press **Connect**. *(It is there once the administrator has added it, step 2. On your own Claude plan, add it yourself first: a custom connector with the address in step 2. Ledger Desk is not in Claude's public directory yet.)*
2. Sign in on Ledger Desk's page, check the firm's name and press **Allow**.
3. Ask: "Which clients do I have, and what needs me?"

To leave, press the disconnect button on Ledger Desk's home page.

## 4. The plugin (optional: a setup guide, a month-close guide and two ready-made commands)

In Claude Code: `/plugin install ledger-desk --marketplace <owner>/<repository>`. The public repository doesn't exist yet, so this can't be done today.

Then say "help me set up Ledger Desk". The `get-started` skill takes the person through one whole month on the made-up client: sign-in, passkey, adding the client, starting the month, the questions, and approving on our page.

## 5. How an update reaches them

| What changed | What the firm does |
| --- | --- |
| Our server: tools, screens, rules | Nothing. The next question uses it. A new tool may ask for permission again |
| The plugin's commands and guides | Claude Code updates it by itself only if auto-update is on for that marketplace. For other people's marketplaces it is off by default: open `/plugin`, choose **Installed**, then update |
| The ChatGPT listing | We send a new version for review first |

Each plugin version is in its [changelog](../plugin/CHANGELOG.md).

## The walk-through

First on staging, 24 December 2026, by scripts and Claude Code with made-up firms ([evidence](../../step-40-plugins-and-the-directories/evidence/staging/)). Again on production after the release.

| Part | On staging |
| --- | --- |
| The owner opens the account | Worked, with no invitation. From sign-up to a signed month in 190 seconds, $0.03 of AI |
| The administrator adds the connector | Not tried: needs a Team or Enterprise plan |
| A second person connects and asks | Not tried in this step |
| The plugin is installed | Worked, from a folder on this computer. Both commands answered from the firm's records |
| `get-started` takes a new person to a signed made-up month | Began well: it asked first and added the made-up client only after a yes. It saw that the person was not a reviewer yet and stopped there. Not taken to the end |
| An update from 0.1.0 to 0.1.1 arrives | Not proven: Claude Code read the folder live. To try from GitHub |
| The person disconnects | Not tried in this step |

## Assumed by Claude

- (28 December 2026) Ledger Desk is taken as not listed yet, because no record here shows that Claude's directory accepted it.
- "A new tool may ask for permission again" is how these apps usually behave; not checked.
- The walk-through uses Claude first, because ChatGPT needs the listing.
