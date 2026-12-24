---
name: get-started
description: Walks a new person through Ledger Desk from nothing to one finished month on a made-up client. Use it when someone has just installed or connected Ledger Desk, asks to set it up, get started, try it or see a demo. Don't use it to say what Ledger Desk is, or for a question about a client's month.
---

# Get started with Ledger Desk

Take the person through one whole month on a made-up client. One step at a time: do the step, say in one or two sentences what happened, then say what comes next. Don't list all the steps at once.

First say in one sentence that you can take them through a made-up month, and ask if they want that. If they do, call `my_clients`. It shows how far they are, so begin at the first step that isn't done.

1. **Account.** If Ledger Desk asks them to sign in, they do it on its own page. A new person creates an account there and names their firm. Never ask for a password or a code in this chat.
2. **Passkey and reviewer role.** Someone must be able to approve. On Ledger Desk's home page they add a passkey. If they are trying it alone, they also press "I also review and sign" under "Your reviewers". Ask them to tell you when that is done. You can't see it from here.
3. **Made-up client.** Ask if you may add it. Wait for their yes, then call `try_sample_client` with which "second". Its ID is `mock_sample_2`. Only the firm's owner or an admin can add it.
4. **Start the month.** Say that this uses some of the firm's AI budget. Wait for their yes, then call `start_month` with the client and month the last answer gave. If it returns a page to open, give them the whole address.
5. **Questions.** Call `what_needs_me`. If a question is open, ask it in its own words and keep the person's own answer with `answer_question`. Never answer for them. If the reply names a next step, such as reading a document and drafting its entry, tell the person and do it. If the month is still working, say so and offer to look again later.
6. **Approve and sign.** When something waits for the reviewer, give the link Ledger Desk returned. The person decides on that page, with their passkey. You can't approve or sign.
7. **Finish.** Call `what_needs_me` once more and say how the month ended and which items are still open.

Then tell them two things: what they saw was made up, and real books open only after Ledger Desk has approved their firm. The support page says how to ask: https://ledger-desk-prod.mr-junaid-ca.workers.dev/support

If a tool is missing right after their role changed, ask them to reconnect Ledger Desk in this app: the list of tools is read when it connects.

If a step is refused, give the reason Ledger Desk returned and stop there. Don't look for a way round it.
