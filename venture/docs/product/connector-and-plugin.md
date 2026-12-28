# The connector and the plugin

*24 December 2026. What an administrator does in each app, with sources, is in [customer setup](../customer-setup.md).*

## The connector

Add Ledger Desk's address, ending in `/mcp`, as a custom connector in Claude or ChatGPT. Sign in on our page, check the firm's name, and press **Allow**. Every answer then says who you are signed in as.

| Ask | You get |
| --- | --- |
| "What needs me?" | Questions, entries and signatures waiting |
| "Where is this client's November?" | The month on one screen |
| "Why doesn't the bank agree?" | The difference, and what we can and can't explain |
| "What did they spend on fuel, against last month?" | Figures from the books, not from the AI's arithmetic |
| "How are all my clients doing?" | A dashboard. 1.3 to 2.0 seconds for three clients on our test service on 26 December 2026. Longer with more, and forty was never timed |
| "What does the policy say about phones?" | The line in your own documents, or "they don't answer that" |
| "Start December" | It asks you first |

It never approves, posts, signs or moves money. If you ask, it gives you the link to our page.

**What your AI app keeps:** answers appear in your own Claude or ChatGPT account, under that account's terms. Ask your administrator which plan and settings you use before working on real clients there.

**To stop:** press **Disconnect all my AI apps** on the home page.

## The plugin

For Claude Code: the connector, a setup guide, a month-close guide and two commands, `/ledger-desk:close-status` and `/ledger-desk:open-questions`. It holds no key and no client data. *Its public repository doesn't exist yet, so it can't be installed today, and Ledger Desk is not in Claude's or ChatGPT's directory.*

## Assumed by Claude

- The example questions are worded by Claude; each matches a tool that exists.
