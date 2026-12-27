# Ledger Desk

Ledger Desk prepares a client's month-end books for an accounting firm. This plugin lets you ask about that work from your AI app. It adds a setup guide, a month-close guide, two commands and the connector to Ledger Desk.

## What you can do

- Ask "help me set up Ledger Desk" and the `get-started` skill walks you through one whole month on a made-up client.
- Ask it to prepare, continue or check a client's month, and the `ledger-desk-month-close` guide gives your AI app the order of work: documents, open questions, balances, hand-over. An accountant approved its text.
- `/ledger-desk:close-status` shows where a client's month stands and what comes next.
- `/ledger-desk:open-questions` lists the questions still open and who must answer each.

You can also ask in your own words, for example "why doesn't the bank balance agree for this client?"

## The month-close guide and updates

An app that supports it also gets the same guide from Ledger Desk's server, always the newest approved one. The copy in this plugin changes only when you update the plugin, so keep it up to date. A guide never gives an app more rights: Ledger Desk checks every request itself.

## Before you start

You need a Ledger Desk account at your firm. When you first use the plugin, Ledger Desk asks you to sign in on its own page. You see only the clients you are assigned to.

## What it never does

It never approves, posts or signs. A reviewer at your firm does that on Ledger Desk's own page. The AI can be wrong, so nothing is posted until the reviewer approves it.

## What data it sends

What you ask Ledger Desk goes to Ledger Desk's server, and the answer is shown in your AI app under your own account. The plugin's files hold no client data, no password and no key.
