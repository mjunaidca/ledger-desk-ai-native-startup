# Staging, 27 December 2026: what was run and what it showed

**A last round the same day has its own page:** [the last round](last-round/README.md). It shows connecting QuickBooks from start to end, a suggestion in an open month, and the month-close guide in an AI app.

Written by Claude from the files beside it. Times are UTC. Everything here is made up: firms, people, books and the sign-in. The QuickBooks checks used Intuit's practice companies.

## Versions on staging

| When | Commit | Version | Parts on |
| --- | --- | --- | --- |
| 07:51 | `c461339f` | `35a592ca-bb67-4986-8790-5e469f0b5cae` | billing, count_filings, webhooks |
| 10:47 | `e0f1ccbd` | `6c8e25ef-926c-4d12-ae2f-7ccc82bb1b0d` | billing, count_filings, quickbooks, webhooks |
| 11:15 | `e0f1ccbd` | `9b1a4ca6-c8f8-4d33-8ed9-4097f8eb2da2` | none, as on production |

The stamp of `e0f1ccbd` read `44e004d2e7eb21f4ab6215030b04c1e5` both times. A first upload of it at 09:26 was cut off when the Mac slept; staging stayed on `35a592ca`. Between 11:11 and 11:12 two more versions held the same code with a wrong and then the right Stripe test key.

## Results

| Test | Result | File |
| --- | --- | --- |
| Three database parts, rehearsed, then added | done | `parts.txt` |
| Ordinary month on `c461339f` | first try stopped by the test script, second passed, $0.036621 | `e2e-first-try.txt`, `e2e.txt` |
| 17 shared QuickBooks checks at Intuit | passed (19 tests with set-up and take-back) | `quickbooks-17-checks.txt` |
| Ordinary month on `e0f1ccbd` | passed in 151 s, $0.032850 | `e2e-2.txt` |
| Signed webhook, answer lost once | passed on the third try. The first two never reached staging's part: the temporary address was not usable | `webhook.txt`, `webhook-2.txt`, `webhook-3.txt`, `staging-webhook-fix.diff` |
| Learning's off switch, and a lesson's words | passed on a firm whose release is being tried | `off-and-sealed.txt`, `lessons-1-on.png`, `lessons-2-off.png` |
| A firm's sign-in secret is stored sealed | passed; the sign-in was removed again | `off-and-sealed.txt` |
| Billing: free month, wrong key, right key | passed | `billing.txt` |
| One paid learning run | ran for $0.004278, but its lesson was **rejected** | below |

**The learning run.** The worker proposed "fuel stop" to account 62100. The code checks passed (1 of 1 about this supplier right). The judge refused it, because the two words could fit other suppliers and "Sample" was missing. So a suggestion of 62100 in an open month was not shown. A second run, on another made-up firm at 14:13 UTC, gave a lesson that passed and was approved, but its suggestion did not show either: [record](second-learning-run/README.md).

## Not shown

- Connecting a practice company through the new page. Muhammad's login can't open a second firm ("One person opens one firm"), so the new made-up firm the instructions ask for could not be made that way. That rule was left in place. It was shown later that day in their own made-up staging firm, MJS, with one new made-up client ([the last round](last-round/README.md)).
- The Approve button hiding while learning is off: this firm's lesson was approved earlier. The "Use release 1" button did hide.
- A Stripe key that worked and is then taken back. The wrong key was another key, tried about two minutes after the last start instead of ten.

## The one warning in the log

The staging log kept during the second month has 295 events, no errors and one warning: "A month event could not be handled yet (Error). It will be tried again." (10:49:46). It is not from that month. The webhook test ran at the same moment on another firm, and its receiver answered 500 on purpose. The same log entry names the webhook firm, with `failed: 1`. The message went back on the queue, and at 10:50:17 the notice was posted again with the same ID.

## Beside these files

- Not run live: a conversation's deleted files and the one answer in WhatsApp and Telegram. Both need a real phone, so they are held by tests only.
- Not run live: a month that ended with "outcome unknown" and is carried on. A lost entry can't be made on staging on purpose; two tests of whole months hold it (`venture/product/test/month/resume-month.test.ts`).
- The path of a temporary folder on the Mac was cut out of three text files. Nothing else in them was changed.
- `staging-webhook-fix.diff` is the test script's repair that made the third webhook run possible. It is in the product's script since the next round of the same day.

## Assumed by Claude

- The list price the firm's own count uses is what a month costs.
- The Mac's own power log is right about when it slept.
