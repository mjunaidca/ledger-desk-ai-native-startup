# Support playbook

*Step 47, 24 December 2026. Drafted by Claude. **The founder agreed the support hours on 26 December 2026. The answer times are still proposals**, and no real firm has asked for help yet.*

## Channels

| Channel | For | Today |
| --- | --- | --- |
| The form on the [support page](../../product/web/public/support.html) | Anything | Live. Since 26 December 2026 our support worker reads each message and sends a serious one to the founder's Telegram. **That was tried once,** with a made-up message: Telegram accepted it after about 28 minutes, and nobody saw it arrive on the phone ([record](../../../step-46-the-company-runs-on-workers/evidence/production/README.md)). The founder also looks with `node scripts/support-inbox.mjs` |
| "Send Ledger Desk feedback: …" in Claude or ChatGPT | Wishes, confusion, small faults | Works; read once a week. Not for anything urgent |
| The founder's phone number, in each larger firm's contract | Severity 1 and 2 | Not given to anyone yet. It never goes in Git |
| The status page | "Is it only me?" | [For the live service](https://ledger-desk-status.mr-junaid-ca.workers.dev), open to anyone (this row said "not deployed" until 27 December 2026) |

A larger firm gets one named contact. Today that can only be the founder.

## Hours

**Monday to Friday, 7 to 11 PM in Karachi.** That is 9:00 to 13:00 US Eastern time in winter and 10:00 to 14:00 in summer. The founder's decision, 26 December 2026, accepting Claude's suggestion.

Outside these hours nobody answers. **Severity 1 by phone at any hour is still a proposal:** one person can't promise it.

## Severity, first answer and fix

The levels are the ones from our bug triage (step 42). Take the first question that gets a yes.

| Severity | The question | First answer | Work until | Aim for an answer that holds |
| --- | --- | --- | --- | --- |
| **1** | Could someone have seen or changed another firm's data? Is something wrong in the books, or posted twice or without approval? | Within 1 hour, any hour, by phone | It is stopped, then found | The same day: stopped and explained |
| **2** | Can people not get in? Is a month late, stopped or unknown? Is a figure on a page wrong? | Within 4 hours in support hours | It works again | The next working day |
| **3** | Is somebody blocked, with a way round it? | The next working day | Our next sprint | Two weeks |
| **4** | Anything else | A week | We choose or drop it, and say so | – |

**The times can't be kept today, so they go in no contract yet:** nobody answers when the founder sleeps or is away, and the alert for a serious message has been tried only once, with nobody seeing it arrive on the phone. The list at the end must be done first.

"Aim" is not a promise. We have never fixed anything for a real firm, so no fix time is measured.

## What to do when a message arrives

1. Write down the time, the firm's ID and the job number. **Never a person's name or a client's figures**, in any file of ours.
2. Give it a severity. If in doubt, take the higher one.
3. **Severity 1:** ask the firm to press its **stop switch** (we can't press it for them), then follow [runbook](../../product/docs/runbook.md) incident 5.
4. **Severity 2:** runbook incidents 1 to 4 and 6.
5. Answer with: what we know, what we don't, what we ask of them, and when they hear next.
6. Close it only when the firm agrees it works. For severity 1 and 2, add a test that failed before the fix.

## Escalation

| When | To |
| --- | --- |
| The founder doesn't answer two calls five minutes apart | The second person. **Nobody yet.** The runbook says one must be in place before the first real firm |
| The cause is a supplier | Cloudflare, Neon or Anthropic, through our own accounts. We have not checked how fast each plan's support answers |
| Personal or client data may have leaked | The founder at once, then a lawyer. **How many hours we have to tell the firm is not agreed.** Under the [Safeguards Rule](https://www.law.cornell.edu/cfr/text/16/314.4), a covered firm must itself tell the FTC within 30 days when 500 or more consumers are affected, so it needs to hear from us well before |
| A question about tax, or whether a treatment is right | The firm's own reviewer. We never answer it |

## Ready answers

- **"I can't sign in with my firm."** Has your owner invited this exact email? Is the domain proved on the owner's page? The sign-in page shows the reason it was refused. "Tied to another person": the address belonged to someone else before. The owner removes the old member and invites the address again; the new person gets their own account.
- **"The first question was slow or refused."** The check that hides personal details sleeps after ten quiet minutes. Ask again in a minute.
- **"The AI got it wrong."** Don't approve it: reject it, and nothing is posted. Send us the job number.
- **"Somebody left our firm."** The owner removes them on the home page. That ends their access at once, open sessions included.

## Before we may promise any of this

- [ ] A second person who can act
- [ ] An alert to the founder's phone when a support message arrives *(partly, 26 December 2026: serious messages go to Telegram, which accepted one; nobody has seen one arrive on the phone)*
- [x] The support and status pages on the live service *(both opened on 26 December 2026)*
- [x] The founder's yes to the hours (26 December 2026)
- [ ] The founder's yes or no to severity 1 at any hour

## Assumed by Claude

- US Eastern time is shown because the first target firms are in Florida and Arizona and US practices.
- The first answers for 1, 2 and 3 are step 42's; severity 4 there is "at the Friday review". The last column is new.
- (26 December 2026) "Live" means the pages answer and the worker's settings were seen on production; no real firm has written to us.
