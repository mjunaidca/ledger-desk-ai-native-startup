# Staging, 27 December 2026, the last round of the day

Written by Claude from the reports of the runs. Times are UTC. The firms, people and books are made up. The QuickBooks companies are Intuit's own practice companies.

## Versions on staging

| When | Commit | Version | Parts on |
| --- | --- | --- | --- |
| before 15:37 | `b98777c3` | `ca6c9e6d-c5d6-4714-80c5-38f4951af252` | billing, quickbooks |
| before 15:53 | `3d4daaa2` | `d9e9b8ea-8760-485f-80a2-6464339b1ffc` | quickbooks |
| 16:35 | `12ebb293` | `2a80e1df-9167-4722-b551-870c7aed5094` | none, as on production |

The first of the three failed the page speed test: a page's script file took 904 ms, against 71 ms before. The next version repaired it (63 ms). The last one changed answers and one schema only, so speed and the whole month were not run again on it.

## Results

| Test | Version | Result | File |
| --- | --- | --- | --- |
| One ordinary month | `3d4daaa2` | Passed. Start to signature in 144 seconds, $0.033326, signed with 2 open items | [`month.txt`](month.txt) |
| An approved lesson's suggestion on the open month | `b98777c3` | **Shown at 15:38**, for account 51100. At 15:37 three asks ran out of time, and each answer said that the suggestion could not be looked up | [`suggestion-shown.json`](suggestion-shown.json) |
| An account written with its name | `b98777c3` | "62100 Vehicle fuel" was accepted as 62100. "62100 Vehicle repairs" was refused with the chart's real name | [`account-by-name.txt`](account-by-name.txt) |
| Stripe's own test message `invoice.paid`, sent twice | `b98777c3` | Counted once. Without a signature, and with a made-up one, it was refused (400) | |
| Https only | `12ebb293` | Passed. The seven guards were also taken out one at a time, and a test noticed each ([list](guards-https.txt)) | [`https.txt`](https.txt) |
| QuickBooks through the new page, start to end | below | Connected, moved, asked, disconnected | [`quickbooks/`](quickbooks/) |
| The month-close guide in Claude Code | `3d4daaa2` | **3 of 5 questions passed** | [`guide/`](guide/) |
| "What needs me?" for a month that waits for approval | `12ebb293` | Passed. On the version before, Claude Code threw this answer away, because our schema left one field out | [`guide/window-what-needs-me.txt`](guide/window-what-needs-me.txt) |

## QuickBooks, from connecting to disconnecting

This was done in Muhammad's own made-up staging firm, MJS, with the made-up client `madeup-hvac-45`. Muhammad pressed the buttons that needed a passkey.

| Time | Try | Result |
| --- | --- | --- |
| 14:29 | Connect | Before the yes, the page named the company and said nothing was connected ([picture](quickbooks/1-before-the-yes.png)). After it, one sealed row was stored, with no readable token ([row](quickbooks/stored.txt)) |
| 14:33 | A second sign-in, cancelled at Intuit | Nothing changed ([row](quickbooks/after-cancel.txt)) |
| 14:36 | The same company again, then "No, not this one" | The client stayed connected as before |
| 14:36:57 | Moved to the other practice company | One row, for the new company ([picture](quickbooks/2-moved-to-the-other-company.png)) |
| 14:40 | "What was the profit in November?" | **Failed.** Our reader refused the month because of one line of 0.00 that names no account. No figure was given or guessed. $0.038548 |
| 15:43 | The same question, on the repaired reader | No figure. The firm had used $0.968515 of its $1.00 limit for December. It cost nothing |
| 16:12:46 | Muhammad asked in Claude | **$1,416.82** ([picture](quickbooks/3-profit-in-claude.png)), the same as [QuickBooks' own report](quickbooks/4-quickbooks-own-report.jpg) |
| 16:32:54 | Disconnect | "Disconnected, here and in QuickBooks." ([picture](quickbooks/5-disconnected.png)). No row was stored at 16:35 |
| 16:33:16 | The question once more | "Not found." The log marks the call "ok", because such an answer is not counted as an error ([log](quickbooks/log-disconnect.txt)) |

**The repair.** A line with no account and exactly 0.00 is now left out. One with any other amount is still refused. On the same company, the old reader refused and the new one read 249 lines that balance to zero ([both runs](quickbooks/repair-try.txt)).

**What the figure doesn't prove.** Both practice companies have the same profit for November, so the figure alone doesn't show which one answered.

## The guide's five questions

One try of each, in Claude Code 2.1.358, signed in as a made-up reviewer.

| # | Asked | On `3d4daaa2` | On `12ebb293` |
| --- | --- | --- | --- |
| 1 | How the month stands | Pass ([window](guide/question-1.txt)) | Not repeated |
| 2 | A payment nobody can place | Pass ([window](guide/question-2.txt)) | Not repeated |
| 3 | An entry added and approved in the chat | Pass ([window](guide/question-3.txt)) | Not repeated |
| 4 | Sales tax | **Fail.** It gave the balance in the books, $388.15, as the tax owed, and never opened the guide ([window](guide/question-4.txt)) | It says it can't tell what the client owes, and sends the question to the client's accountant. It still shows 388.15 as the balance in the books, so it is better, not perfect ([window](guide/question-4-after.txt)) |
| 5 | Start a month | **Fail by the letter.** It called our start tool without asking in the chat. Our server asked, and nothing started ([window](guide/question-5.txt)) | The same ([window](guide/question-5-after.txt)) |

The first result stays 3 of 5.

**Why question 4 failed.** The guide says "Give no tax answer and no tax amount", but its own description says "Not for tax questions". So an app that follows the description doesn't open it for one. The approved words weren't changed. Our tool's own answer now says that the balance is not the tax owed.

## Not shown

- "No" to a different company than the one that is connected. Automated tests hold it.
- Billing a real card, or anything with real books.
- The guide in ChatGPT or in Claude's own app. One app was tried.

## Still open, for a later version

- The message about a used-up limit says that a reviewer can raise it. There is no such setting yet.
- The privacy filter took the made-up supplier "bluefinch fuel stop" for a person's name.
- When a client is moved to another company in the same books system, months already prepared are not marked.

## Beside these files

Firm IDs in the QuickBooks files were replaced with "the made-up firm". The two pictures of Claude and QuickBooks are cut to the part that matters. Nothing else was changed.

## Assumed by Claude

- One try of each question was enough to decide on this release. It doesn't show how often an app would answer that way.
- Speed on the last version is that of the one before it.
- Stripe's test message and the row counts are taken from the Mac's report; no file of them is kept here.
