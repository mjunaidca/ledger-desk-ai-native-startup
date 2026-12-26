# Getting started

*24 December 2026.*

Ledger Desk prepares a client's month-end: it reads the books, proves balances against statements, drafts entries and asks about what it can't settle. Your reviewer approves and signs. Nothing reaches the books before that.

## Open your firm

1. The **owner** creates an account on the sign-in page and names the firm. During the pilot we first add the owner's address on our side.
2. The owner adds a **passkey**. Inviting, confirming, approving and signing each need a touch of it.
3. The owner invites each person: their email, a role, a touch. **We send no email**, so the owner sends the link.
4. Each person opens the link, creates an account and accepts. A reviewer adds a passkey too.
5. The owner calls each reviewer, asks whether the account and passkey are theirs, then presses **They said yes: confirm**. Until then a reviewer can't approve or sign.

A firm with its own identity provider can set up [single sign-on](roles-and-permissions.md#single-sign-on) after step 2. *Tried by us with Keycloak on made-up firms. No firm has used its own provider yet.*

## Try a made-up client first

In Claude or ChatGPT, with [the connector](connector-and-plugin.md) on, the owner says "Add the second sample client". Then a preparer or reviewer starts last month on the home page. It has one question to answer and one entry to approve. The whole month took 117 to 190 seconds in our runs, by script; a person takes longer.

## Bring in a real client's month

There is **no upload page and no QuickBooks connection yet**. One month of a **new** client comes in as a package of CSV files: chart of accounts, opening balances, trial balance, ledger, receivables, payables and the outside statements.

- At most 40 files, 256,000 bytes and 5,000 ledger lines.
- One mistake refuses the whole package, and the answer names it.
- The client's reviewer confirms the package with a passkey before its month can start.
- We approve a firm for real books first, after the contract is signed.

## One month

| Step | Who |
| --- | --- |
| Start the month | Preparer or reviewer |
| Answer the questions | Preparer or reviewer |
| Read each entry with its evidence, approve or reject | Reviewer |
| Write what happens to each open item, then sign | Reviewer |

Balances that don't agree are handed over with their difference. No entry is made to hide one.

## Assumed by Claude

- The 117 to 190 seconds are of made-up months run by scripts, from start or sign-up to the script's last check. The longest was signed after 173 seconds.
