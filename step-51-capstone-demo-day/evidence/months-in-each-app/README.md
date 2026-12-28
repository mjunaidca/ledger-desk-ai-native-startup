# One made-up month in ChatGPT, and one in Claude

*Written by Claude, 27 December 2026, from staging's own database. It was only read, and no AI model was asked. Times are UTC.*

**On 26 December the founder took one month from its start to the signature with ChatGPT, and one with Claude.** Both firms, the client and the books are made up. It ran on staging, build `e2b036c3`. No customer has done this.

| | ChatGPT, "Made-up ChatGPT Month" | Claude, "Made-up Claude Month" |
| --- | --- | --- |
| The app is asked to start November | 13:51:40 | 15:00:43 |
| The month opens | 13:52:43 | 15:00:49 |
| The question is answered through the app | 13:55:33 | 15:02:25 |
| A person approves the entry, on our own page | 14:02:32 | 15:36:31 |
| The entry is posted | 14:02:36 | 15:36:38 |
| The reviewer signs 10 balances, on our own page | 14:15:33 | 15:43:06 |
| The month is finished | 14:15:38 | 15:43:17 |
| The app is asked how the month stands | 14:16:41 | 15:43:17 and after |

The yes to starting was given in Claude itself. In ChatGPT, our product gives a link instead, and the person presses Start on our page; by our code, that is the minute between the first two times.

Everything else is in [the record of the two months](month-records.txt). What had to be in it was written down before it was read: the start, the answer, a person's approval, the posting, the signature and the end. All of it is there, for both.

## How we know which app it was

**This is worked out, not read off a label: our call log doesn't keep the app's name.** A call needs a token. A token lives [15 minutes](../../../venture/product/src/auth/auth.ts), and each new one leaves a row with its app and its time. [The second record](app-records.txt) puts each call beside the tokens that were alive then, with one minute to spare.

- In the ChatGPT month, all 6 calls from 13:50:36 on had only ChatGPT with a living token.
- In the Claude month, all 24 calls from 14:31:53 on had only Claude. That is Claude on the web, on the desktop or on a phone; the record doesn't say which.
- Claude Code was connected to each firm once, about three hours earlier, for somebody else, by the script that made the firms. It got no newer token.

This covers the calls made through the apps. It says nothing about where the approval and the signature were given. Those are always given on our own page, on purpose, and never in an app.

## What it doesn't show

- That a customer can do it, or would. The founder ran both months, with a list of what to type.
- Today's build. Both months ran before the releases of 27 December.
- What the screens looked like, or what the apps answered.
- An easy start in Claude. The app was asked to start the month twice before, at 14:43:41 and 14:57:25, and nothing opened. By our code, that is what the log looks like when the app is asked "are you sure?" and no yes comes back. The record doesn't say why none came.

## To read it again

Copy [month-record.mjs](month-record.mjs) and [app-record.mjs](app-record.mjs) into `venture/product/scripts/`, and run each from `venture/product` with the two firms' names. They only read, and refuse any database but staging's. Disconnecting the apps deletes the rows that the second one needs.

## Assumed by Claude

- The person who signed is the founder. The record says that both apps were connected for the person who signed.
- The database branch that both scripts check for is staging's, as [step 46's record](../../../step-46-the-company-runs-on-workers/evidence/staging/2026-12-26-try.txt) says.
- Better Auth 1.7.30 adds a row for each new token and keeps the old one, as its code says.
