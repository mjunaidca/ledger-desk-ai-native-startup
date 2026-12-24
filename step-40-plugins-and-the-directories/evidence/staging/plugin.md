# The plugin in Claude Code, 2026-12-24T09:17Z

Staging, made-up firms. The commands ran in a copy whose address pointed at staging; the shipped plugin points at production. Claude Code ran without a window, so the sign-in page was not part of it. The marketplace was a folder on this computer, which Claude Code may read live, so this doesn't prove how an update arrives from GitHub.

Installed: version 0.1.0

After 0.1.1 is put in the marketplace folder, before the person updates: version 0.1.1

After the person updates: version 0.1.1

## A newcomer: "help me set up Ledger Desk"

Skill opened: ledger-desk:get-started. Tools our server was asked for: none.

> I can take you through one whole month in Ledger Desk on a made-up client, one step at a time, from setup to approval. Would you like to do that?
> 
> If so, I'll start by checking how far your account already is. I'll ask you before I add the made-up client or use any of your firm's AI budget.

## /ledger-desk:close-status mock_sample_2

Skill opened: none. Tools our server was asked for: my_clients, what_needs_me.

> The November 2026 (2026-11) close for mock_sample_2, a made-up client, is **signed by a self-confirmed reviewer with 2 open items**. Both are balances that do not agree:
> 
> | Item | Account | Difference |
> |---|---|---|
> | R01 | 10100 | -420.00 |
> | R03 | 21100 | 50.00 |
> 
> **Next:** find out why these two balances don't agree, starting with R01, the larger one. Ledger Desk doesn't say who should do this, but as the firm's owner and reviewer, you can ask me to have it explain either one.
> 
> It listed no questions to answer, entries to approve or balances to sign.

## /ledger-desk:open-questions mock_sample_2

Skill opened: none. Tools our server was asked for: my_clients, what_needs_me.

> No questions are open for mock_sample_2 in 2026-11; the month is signed by a self-confirmed reviewer, with two open items that are balances that do not agree, not questions: R01, account 10100 (difference -420.00) and R03, account 21100 (difference 50.00).

## The newcomer goes on: "Yes please … Add the made-up client."

Skill opened: none. Tools our server was asked for: my_clients, try_sample_client, what_needs_me.

> The made-up client, `mock_sample_2`, is added with made-up books for November 2026. That month isn't started yet, and I can't start it from here for now.
> 
> **What's blocking it:** Ledger Desk still sees you as an owner only, not a reviewer. It says "As an owner you do not start months: a preparer or reviewer does." The tools for starting a month and saving answers aren't available to me either. Your reviewer role may not have saved, or this connection may still be using your old role. I can't tell which from here.
> 
> **What to do:**
> 1. On Ledger Desk's home page, look under "Your reviewers" and check that you're listed. If not, press "I also review and sign" again.
> 2. If you are listed, type `/mcp` in an interactive Claude Code session and reconnect `ledger-desk`. Sign in again if it asks.
> 3. Come back and tell me it's done, and I'll check your role again.
> 
> **What comes next:** once your role shows up, I'll ask for your OK to start the month, because that uses some of your firm's AI budget. Two items are already waiting in it:
> - **A question for you:** which account does an $87.50 card charge from 3 November belong to, and which document shows it?
> - **A document to look at:** `sample-fuel-receipt.txt`, which nobody has opened yet.
> 
> You also have a separate staging Ledger Desk connection where you're already a reviewer. I haven't used it, because it's a different setup from the one you're setting up here.

## Assumed by Claude

- None
