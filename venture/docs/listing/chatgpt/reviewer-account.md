# The account OpenAI's reviewer signs in with

*27 December 2026. Not made yet. Everything in it is made up. The password is typed by the founder, first on our page and later into OpenAI's form, and is never in a chat or in Git.*

OpenAI asks for a test account with sample data that works at once, with [no second step, code or email link](https://developers.openai.com/plugins/deploy/submission). Ours can: a person signs in with an email and a password, and no tool asks for a passkey.

## Make it (about 10 minutes, about $0.04 of AI for one month)

1. In a private browser window, open `https://ledger-desk-prod.mr-junaid-ca.workers.dev/sign-in` and create an account.
   - Email: `openai-review@example.com`. That address can't belong to anybody, and we send no email.
   - Password: a new one from your password manager, at least 12 characters, used nowhere else.
   - Firm: `Made-up Review Firm`.
2. Add a passkey on your own device, then press **I also review and sign**. The month needs a reviewer to wait for. OpenAI's reviewer never needs this passkey.
3. Connect Ledger Desk to an AI app as this person, and ask: "Add both sample clients, then start November 2026 for mock_sample_2."
4. Wait until "What needs me for client mock_sample_2 in November 2026?" says that something waits for the reviewer. **Don't approve or sign.**

## Try it before it is given to anyone

1. In another browser, where the passkey isn't, sign in with only the email and the password. If a second step is asked for, stop: the account won't do.
2. In ChatGPT, connect Ledger Desk as this person and ask the [eight tests](listing.md), each in a new chat. Write down every miss.

## Keep it

- Look again on the day you submit: a request for approval waits seven days, so the month may read differently by then. The five tests ask for what is true either way.
- Keep the account and its data for later reviews. OpenAI asks for that.
- The firm must never be approved for real books.

## Assumed by Claude

- Signing in without the passkey works on another device. The code has no such second step at sign-in; it wasn't tried with this account.
- $0.04 is what one made-up month cost on staging on 26 December 2026.
- A made-up address at `example.com` is accepted at sign-up on production. It wasn't tried.
