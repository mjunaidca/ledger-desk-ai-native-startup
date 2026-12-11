# What we are testing: the first message

Drafted by Claude on 7 December 2026 (19:25 UTC). The founder asked for this test in the step 12 thread at 19:07 UTC: test three templates on the first 150 firms, and if there is still no response, change the message again with the copywriting skill.

`<my first name>` in a message below stands for the founder's first name, which every sent email carried in that place. The name was replaced by this slot on 10 December 2026 at the founder's choice (decision log, 2026-12-10); no other word of any message was changed.

**State on 7 December 2026, 22:40 UTC: all three templates are out. First messages went to 83 firms and reached 80 (A 43, B 20, C 17). 3 firms' emails bounced and were not delivered. 0 replies are noted. 4 drafts are held for the founder's look.** The send is described in "The first send of B and C" below. On 7 December 2026 at 20:19 UTC the founder tapped "Yes, test both B and C" on a decision card that asked "Approve the two new emails, B and C, to test from tomorrow?". That approves the wording of B and C. It does not approve a send: each batch still needs his "send" on the day. The rules below were not on the card. Claude told him at 20:15 UTC that it would use them, and leave "AI researcher" out, unless he said otherwise, and he has not objected. Both stay Claude's proposal until he says "ok" in words.

## Why test at all

- 39 first messages went out with template A on Monday 7 December 2026. At 18:00 UTC there were 0 replies. The emails were hours old.
- That is not evidence yet. At the average reply rate in Hunter's 2026 report (4.5%), 0 replies from 39 happens about 1 time in 6, and 0 from 50 about 1 time in 10 (0.955 to the power 39 and 50; Claude's arithmetic, treating firms as independent).
- The founder read the sent email and asked whether it is clear what we want. Claude's reading, using the checks of the `cold-email-review` skill: it is not.

## What the review of template A found (Claude's reading, 7 December 2026)

| Finding | Where in the email |
| --- | --- |
| The ask comes third. A gift and a link come before the question | Paragraphs 2 and 3 |
| The subject is about the guide, not the question | "A one-page estimate guide for ..." |
| "Free" plus a link plus "AI" in the second paragraph reads as an ad to someone who skims | Paragraph 2 |
| Two things are asked for: open the guide, and answer a question | Paragraphs 2 and 3 |
| The question is softened twice ("one favor", "only if you want to") and holds two questions in one sentence | Paragraph 3 |

The skill's order for "why nobody replies" is delivery, list, offer, then copy. The copy is the fourth thing to check, not the first. Delivery has not been checked: see "If all three fail".

## The three templates

**A. Gift first, one question (sent).** The full text is in `message.md`. Subject: `A one-page estimate guide for <short firm name>`.

**B. Three questions first, guide last** (the founder's idea, Claude's draft; the founder approved the wording on 7 December 2026 at 20:19 UTC).

```text
Subject: Three questions for <short firm name>

Hi, I'm <my first name>. I saw that <one real detail from the firm's own site>.

I'm studying how small <heating and air / plumbing / electrical> companies deal with customers who pay late. I'm not selling anything. Could the owner, or whoever chases the invoices, answer three short questions? One line each is plenty.

1) When did a customer last pay late for a finished job?
2) How long did it take to get the money?
3) Who keeps your books today: you, someone on staff, or an outside bookkeeper?

As a thank-you, here is a free one-page estimate guide I made for your company: <the firm's guide link>

I keep answers without your name or company name, in notes for a public course project. Reply "no" and I won't write again.

<my first name>
```

**C. One question, no link** (Claude's draft; the founder approved the wording on 7 December 2026 at 20:19 UTC). The guide goes only to owners who answer, so no page is built until then.

```text
Subject: A question for <short firm name>

Hi, I'm <my first name>. I saw that <one real detail from the firm's own site>.

I'm studying how small <heating and air / plumbing / electrical> companies deal with customers who pay late, and I'm not selling anything. One question for the owner, or whoever chases the invoices:

When did a customer last pay late for a finished job, and how long did it take to get the money?

One line back is plenty. If you answer, I'll send you a free one-page guide I wrote for companies like yours. I keep answers without your name or company name, in notes for a public course project. Reply "no" and I won't write again.

<my first name>
```

| | A | B | C |
| --- | --- | --- | --- |
| What comes first | The gift | The ask | The ask |
| Questions | 1 (two parts) | 3, numbered | 1 (two parts) |
| Link in the email | Yes | Yes, at the end | No |
| Guide page built before sending | Yes | Yes | No, only for owners who answer |
| Subject is about | The guide | The questions | The question |

The templates differ in several ways at once. The test can show which message gets answers. It cannot show which single change did it.

Open question for the founder: he suggested writing "as an AI researcher". The drafts say "I'm studying how small ... companies deal with customers who pay late", because Claude cannot give him a title he has not given himself. Asked in the thread at 19:10 UTC. Not answered by 20:39 UTC, so the title stays out.

## Rules, fixed before any reply is read (Claude's proposal)

1. **Who gets which.** The 39 firms already sent to count as A. The next 111 firms are taken in the order they are sent, by sheet row: every tenth firm gets A, and the others take B and C in turn. That gives 50 of each. Nobody chooses a template for a firm. The letter goes in the sheet's variant column.
2. **Follow-up.** Every firm gets one follow-up 2 working days after its first message, in the same thread. The follow-ups for B and C are not drafted yet (the approved one mentions the guide, which C has not sent).
3. **What counts.** A counted answer is a reply from the firm that answers at least one question, or says plainly that late payment has not happened in the last 12 months. The founder reads replies and says which IDs count; Claude sees thread ids only. Replies of "no" and bounces are counted beside it, not as answers.
4. **When it is read.** Tuesday 15 December 2026, for first messages sent by Thursday 10 December.
5. **What happens.** A template with 3 or more counted answers from its 50 is kept for everything after. If two pass, the one with more answers is kept; on a tie, C, because it needs no guide page. If none has 3 but the three together have 3 or more, the best one is kept and marked "not proven".
6. **If all three fail** (2 or fewer counted answers from 150): do not write a fourth template first. Check delivery: the founder sends each template to an address of his own at another mail provider and looks at which folder it lands in. Then the list, then the offer, then the wording.

## The first assignment (7 December 2026, 20:22 to 20:39 UTC)

- 48 firms were drafted: the 36 listed heating and air firms that publish an email and were not yet contacted, then the 12 lead finder candidates (`C-001` to `C-012`), in sheet row order. That order is positions 1 to 48 of the 111.
- Positions 10, 20, 30 and 40 got A. The others took B and C in turn, starting with B. Result: 4 A, 22 B, 22 C. The letter is in the sheet's column R, the subject in S.
- A firm the founder skips keeps its letter, and its position is not refilled. New firms (later candidates, and one listed firm whose email the lead finder found on a re-check) take positions from 49 on, in the order their drafts are written.
- Before drafting, Claude re-read the home page of 41 firms (the 36 listed ones and `C-001` to `C-005`) on the evening of 7 December 2026 for the sentence "I saw that ...". The reader served a stored copy for six of them, the oldest made at 01:10 UTC the same day. `C-006` to `C-012` were not read again: their details come from the lead finder's read at 18:52 to 19:05 UTC. Of the 41, 4 details in the list were only partly supported (`H-161`, `H-169`, `H-191`, `C-005`), and the sentence uses only what the page says. No page was opened in a real browser.
- Guide pages were built for the 26 A and B firms, opened to anyone with the link in the founder's Chrome, and each checked as public. C firms have no page.
- Six firms' published email sits on a different domain from their website. Four were re-read on the firm's own page on 7 December 2026 (`H-123`, `H-169`, `H-171`, `H-220`); two candidates (`C-007`, `C-011`) were read from the page when they were found.
- Doubts the founder should see before he approves a row: `C-001` (its site says it joined forces with another company), `C-008` (set up in 2024, and the address looks like one person's mailbox), `C-010` (may be part of a larger group), `C-012` (lists 23 cities, so it may have more than 20 staff).
- If all 48 are sent, the totals are A 43, B 22, C 22.
- **Send approval, 7 December 2026, 21:33 UTC.** The founder tapped "Send 44, hold the 4 doubtful" on a card that asked "Send Tuesday's 48 drafted emails from your Gmail?". He did not read the drafts first. The plan at that minute: the 44 go on Tuesday 8 December about 7 pm Karachi time (14:00 UTC), from his Gmail in his Chrome, with a one-time reminder to wake Claude. Claude wrote `approved` in column U for the 44 because the card delegated it. The tap covers this one batch only. **The timing changed four minutes later: see the next section.**
- The 4 held firms all had template C. The batch is therefore 4 A, 22 B, 18 C, and the totals after it are A 43, B 22, C 18. The four C positions are not refilled, so C reaches 50 later than B.

## The first send of B and C (7 December 2026, 21:43 to 22:03 UTC)

Written by Claude on 7 December 2026 at 22:15 UTC, from the send log, the sheet, the tracker and Gmail searches that return ids and senders only.

- **The founder's words.** At 21:37 UTC, four minutes after the card tap, he wrote "approved al now send noww". Claude read that as: send the 44 approved rows now instead of on Tuesday evening, and keep the 4 doubtful ones held. Claude told him that reading before the first email went out. The one-time reminder for Tuesday 7 pm had nothing left to do, so Claude deleted it.
- **Check before sending.** A script compared the sheet with the send list: 44 rows marked approved, 44 addresses the same, and the three message bodies it sampled identical to what the sheet builds.
- **The send.** 44 emails from the founder's Gmail in his Chrome, in sheet row order, from 21:43:59 to 22:03:20 UTC. That is 2:43 to 3:03 am on Tuesday in Karachi, and Monday 4:43 to 5:03 pm Eastern time (2:43 to 3:03 pm in Arizona). Each email was checked on a screenshot before Send (address, subject, the firm's sentence, the link where there is one) and showed "Message sent" after. About 27 seconds an email.
- **Bounces from this batch: 3 of 44.** `H-165` (B), `H-167` (C) and `H-221` (B) came back "address not found" within seconds. Each address was the one the firm's own site shows. The sites were read again at about 22:05 UTC (`H-221` from a copy stored at 13:49 UTC) and show no other address. Their forms: `H-165` has one with no robot check seen (whether it needs a phone number is not known), `H-167` has a robot check, `H-221` needs a phone number. All three are back to `listed` in the tracker.
- **A bounce from the first batch, found late.** After the batch Claude compared every thread id in the sheet with sent mail (38 rows, 0 mismatches) and looked at every bounce notice of the last two days (5). One had never been recorded: `H-079` (template A), sent at 17:53 UTC, "address not found" at 17:59 UTC. The "1 bounce" written at 18:00 UTC missed it; Claude cannot tell whether that search ran before 17:59 or its result was misread. `H-079` is back to `listed`. Its contact page (read at 22:12 UTC) shows a second address. Claude asked the founder on a decision card: "Send H-079's email again to the second address its site shows?". He tapped "Yes, send to the second address" at 22:28 UTC; that was the option Claude recommended. The tracker was marked first (22:29:04 UTC, check OK), then the same approved email went from his Gmail in his Chrome at 22:29:44 UTC, checked on a screenshot before Send and showing "Message sent" after. No bounce notice had come back by 22:39 UTC (searched at 22:31, 22:35 and 22:39; one earlier bounce took 6 minutes). His yes covers this one row.
- **Delivered.** From this batch: A 4 of 4, B 20 of 22, C 17 of 18. With the first batch: A 42 of 43, B 20, C 17, which is 79 firms reached. The sheet's Pipeline tab and the tracker both said 79 at 22:13 UTC. After `H-079` was sent again at 22:29 UTC: A 43 of 43, which is 80 firms reached, and the Pipeline tab and the tracker both said 80 at 22:36 UTC. "Reached" here means sent with no bounce notice; it does not mean read.
- **Bounce rate.** 83 emails were typed and sent on 7 December (38 in the first batches, 1 sent again, 44 in this one; the 39th first message was a contact form). 5 came back "address not found", which is 6 in 100. (`H-079` sent again at 22:29 UTC makes it 84 emails and still 5 bounces.) Every one of those addresses was read on the firm's own site. Nothing is known about how a rate like that affects a personal Gmail account. Checking addresses before a batch is possible with a paid lookup, which needs the founder's go.
- **IDs.** The 8 lead finder candidates that were sent got the next tracker IDs in sheet row order and a tracker row each: `C-002` to `C-007` became `H-238` to `H-243`, `C-009` became `H-244`, `C-011` became `H-245`. The 4 held ones keep their `C-` IDs. Two listed firms that had no tracker row (`H-142`, `H-191`) got one before their send.
- **How the tracker records the letter.** The tracker's variant column allows only `plain`, `video`, `tip_video` and `guide`. Template A and B rows are written as `guide` (the email carries the guide link) and template C rows as `plain`. The letter itself is only in the sheet's column R.
- **Bounced firms and the 50 (Claude's proposal).** A firm whose email bounced did not receive its template. It keeps its letter and its position, and it does not count in that template's 50. If it is later reached at another address, it counts from then.
- **Follow-up 1** for this batch falls due on Thursday 10 December 2026 (the sheet's column AH). The wording for B and C is not drafted yet.

## Positions 49 to 59 (drafted 7 December 2026, 22:43 to 22:50 UTC)

Written by Claude at 22:52 UTC. Nothing was sent.

- **Who.** 11 heating and air firms, in sheet row order: 3 listed firms whose email the lead finder's re-check found (`H-009`, `H-041`, `H-046`) and the 8 heating and air candidates of the first scheduled lead finder run (`C-013`, `C-014`, `C-015`, `C-026`, `C-033`, `C-034`, `C-035`, `C-036`).
- **Letters by the order rule.** Position 49 is B, 50 is A, 51 is C, then B and C in turn: 1 A (`H-041`), 5 B (`H-009`, `C-013`, `C-015`, `C-033`, `C-035`), 5 C (`H-046`, `C-014`, `C-026`, `C-034`, `C-036`).
- **Addresses.** The 3 listed firms' addresses were opened in the founder's Chrome before they went into the email column. Each is on the firm's own contact page: one as a mail link, one as text and a mail link, one as text. One is a sales-leads inbox. The 8 candidates' addresses were read by the page reader during the run, not in a browser.
- **Details.** The 3 listed firms' details were read again (two home pages by the reader, one in Chrome), and each sentence uses the page's own words. The 8 candidates' details were read by the reader between 22:17 and 22:30 UTC and were not read again.
- **Guide pages.** `H-009` already had one. 4 new pages were built, opened to anyone with the link in Chrome and checked as public (`H-041`, `C-013`, `C-015`, `C-033`). The fifth, for `C-035`, hit a limit of 100 new pages a day at about 22:46 UTC. It was made on 8 December at 03:30 UTC, after the count started again, opened to anyone with the link and checked as public. Its link is in the sheet.
- **Doubts for the founder's look.** `C-013`: its site states 15 or more technicians, so it may have over 20 staff. `C-015` and `C-035`: the address is one person's own mailbox. `C-013`, `C-014` and `C-035`: the address is on a different domain from the website. `H-046`: a sales-leads inbox.
- **What waits.** His mark in column U for each row, and his "send". The sheet's Pipeline tab said 15 drafts wait at 22:51 UTC (these 11 and the 4 held).

## Guide pages for plumbers and electricians (8 December 2026)

Written by Claude at 03:35 UTC, before the founder's second answer; the last two points were brought up to date at 03:59 UTC. Nothing was sent.

- **The founder's choice.** The first scheduled lead finder run found 30 plumbing and electrical firms with an email. Templates A and B link a guide page written for heating and air. Claude asked on a card (7 December, about 22:42 UTC): own guide page, only email C, or hold them. He tapped "Make them their own guide page" on 8 December at 03:23 UTC. That was the option Claude recommended; the card also said what it costs: a few hours of work before any owner has replied.
- **What was built.** Two pages: the heating and air page with four things changed. The line "For small ... companies", the spoken example job (a water heater swap; a panel upgrade), the answer that came back, and the line under it. Step 2 of the page is the same for every trade.
- **The answers are real.** Each example was typed into claude.ai in the founder's Chrome and the answer read back. Both add up (checked by hand: $2,700 and $3,175), and in both the item said without a price came back as "Price needed", not as a number. The page shows the table, the subtotal and two of the notes word for word, and says "From a real answer".
- **What the runs do not prove.** They ran on the founder's paid account with the model set to Sonnet 5.5, in incognito chats. A Free account was not used. A first plumbing run in an ordinary chat was thrown out because the account's saved memory shaped the answer (it mentioned earlier test estimates); that chat is still in his history.
- **Checked on a phone-size screen.** The answer's table has four columns. At the page's normal size it ran off a 390-pixel screen, so the table is set smaller on phones; at 360 and 390 pixels wide nothing runs off the page. The answer box is longer than on the heating and air page.
- **Where the files are.** In this folder since 8 December 2026: `guide-page/template-plumbing.html`, `guide-page/template-electrical.html`, the record of the three runs in `guide-page/trade-runs.md`, and the script that makes the two templates from the heating and air one, `scripts/build_trade_templates.py`.
- **His second answer.** Claude showed him both pages at 03:32 UTC on a card. He tapped "Yes, use both" at 03:39 UTC. What followed is in the next section. His numbers for these trades in `venture/docs/discovery/target-profile.md` still say "not decided".

## Positions 60 to 89: plumbers and electricians (drafted 8 December 2026, 03:38 to 03:57 UTC)

Written by Claude at 03:59 UTC. Nothing was sent.

- **Who.** The 30 plumbing and electrical candidates of the first scheduled lead finder run: 11 plumbing, 19 electrical (`C-016` to `C-025`, `C-027` to `C-032`, `C-037` to `C-050`), in sheet row order.
- **Letters by the order rule.** A at positions 60, 70 and 80 (`C-016`, `C-027`, `C-041`). 14 B: `C-017`, `C-019`, `C-021`, `C-023`, `C-025`, `C-029`, `C-031`, `C-037`, `C-039`, `C-042`, `C-044`, `C-046`, `C-048`, `C-050`. 13 C: `C-018`, `C-020`, `C-022`, `C-024`, `C-028`, `C-030`, `C-032`, `C-038`, `C-040`, `C-043`, `C-045`, `C-047`, `C-049`. The sheet swaps the trade words by itself: "small plumbing companies", "small electrical companies".
- **The order the work was done in.** Claude wrote the 30 first lines into the sheet at about 03:38 UTC from the lead finder's details, a minute or two before the founder's "use both" at 03:39 UTC. A draft is four cells that can be changed, and nothing was built for any firm before his answer. After it, between 03:39 and 03:48 UTC, every firm's own contact page was opened in the founder's Chrome.
- **What the browser check found.** All 30 addresses are on the firm's own page as written in the sheet. 16 of the 30 first lines were changed. In 8 of them a fact from the lead finder's reader was not on the pages opened (contact page, home page and the About page where one was found): "family owned" where the site says veteran owned or locally owned, a founding year, a pricing claim (`C-017`, `C-020`, `C-024`, `C-025`, `C-037`, `C-040`, `C-045`, `C-048`). That does not prove the reader was wrong, since it read service pages too, but a first line now says only what Claude saw in the browser. The other 8 were reworded closer to the site's own words (`C-016`, `C-018`, `C-022`, `C-030`, `C-039`, `C-044`, `C-049`, `C-050`). 14 matched as drafted. The result for each row is in the sheet's column AI.
- **Guide pages.** 16 firm pages were built with `scripts/build_pages.py` from the two trade templates (6 plumbing, 10 electrical), published at 03:49 to 03:50 UTC, opened to anyone with the link in Chrome, each checked as public from the publishing tool, filed in the "Personalised guides" folder, and their links written in column AD by 03:57 UTC. `C-042` has no page: Claude would hold it, so its message shows "[guide link]" and it cannot join a batch.
- **Doubts the founder should see before he marks them.** `C-042`: its site says 3 locations and the only address shown is for its construction side, so it may have more than 20 staff. `C-043`: two offices. `C-029`: its site is written by one person ("I have over 25 years of experience"), so it may be a one-person shop, smaller than 5 staff. 7 addresses are one person's own mailbox (`C-021`, `C-025`, `C-032`, `C-040`, `C-041`, `C-046`, `C-047`). 12 use a free mailbox, not the firm's own domain (`C-016`, `C-022`, `C-023`, `C-027`, `C-028`, `C-029`, `C-030`, `C-038`, `C-039`, `C-044`, `C-049`, `C-050`). 4 first lines are thin (`C-020`, `C-031`, `C-041`, `C-046`).
- **What this does to the test.** Positions 1 to 59 are heating and air firms and 60 to 89 are other trades. A, B and C can only be compared inside one trade: 3 A, 14 B and 13 C among plumbers and electricians is too few to say anything about A.
- **Before the first send to one of them.** The tracker's checker ties the first letter of an ID to the profile: `P-` for plumbing owners, `E-` for electrical owners. So these rows get `P-` and `E-` IDs at send time, not `H-` ones. Tried at 04:00 UTC on a copy of the tracker with one made-up `P-` row and one made-up `E-` row: `scripts/mark_sent.py` marked both and the checker passed. Guard broken on purpose: a plumbing row under an `H-` ID was refused by the checker. The real tracker was not touched.
- **What waits.** His mark in column U for each row, and his "send". The sheet's Pipeline tab said 45 drafts wait at 03:57 UTC: these 30, the 11 at positions 49 to 59 and the 4 held.
- **His answer on sending (added at 04:16 UTC).** At 04:09 UTC he asked why the send card should wait for the afternoon run: "why not ask now so at 3:15 if i am not here even then you send". Claude posted the card at 04:10 UTC with four options: send 39 at 7 pm and hold 2 (Claude's pick), send all 41 at 7 pm, send the 39 now, or not yet. He tapped "Send 39 at 7 pm, hold 2" at 04:15 UTC. That approves 39 rows and no others: 10 heating and air firms from positions 49 to 59 (all but `C-013`) and 29 plumbers and electricians (all but `C-042`). Claude wrote "approved" in column U for those rows at 04:16 UTC and created a one-time scheduled task for 14:00 UTC (7 pm in Karachi, 9 am in Florida, 7 am in Arizona). `C-013`, `C-042` and the 4 firms held earlier are not sent. Firms the lead finder adds after 04:15 UTC are not covered. The send needs the founder's Chrome to be open; if it cannot be reached, nothing is sent.

## The practice route: 24 bookkeeping practices (8 December 2026, from 11:27 UTC)

Written by Claude at 11:54 UTC, with the points on the changed wording and the second card added at 11:57 UTC, the rejection, the rewrite and the guide page added at 12:18 UTC, the approval of wording 3 added at 12:32 UTC, its withdrawal, the skill guide and wording 4 added at 12:51 UTC, and his tap and the test of the saved skill added at 13:27 UTC. Nothing was sent to a practice by 13:27 UTC.

- **Why now.** At 11:20 UTC the founder asked "Be honest will this work and what is plan for now". The sheet's Pipeline tab, read at 11:21 UTC, said 80 first messages sent and 0 replies noted; most were one day old and no follow-up had gone out. Claude's answer, its own judgment with no source: email alone will probably not get 5 owner conversations by 19 December. Claude put four second routes on a card (email the 24 practices, the founder calls 10 owners this week, a paid 20-minute interview, email only until Thursday) and picked the practices. He tapped "Email the 24 practices" at 11:27 UTC. That tap asks for a check and a draft. It does not approve a send.
- **Who.** The 24 practices already in the sheet (`A-001` to `A-024`), all "listed". They are the second buyer in `venture/docs/problem.md` and Profile 4 in `venture/docs/discovery/target-profile.md`. They are not part of the A, B, C test, which is for owners.
- **The browser check.** Between about 11:30 and 11:48 UTC every practice's contact page was opened in the founder's Chrome. 19 show an email and 5 show a form or a phone number only (`A-002`, `A-005`, `A-008`, `A-012`, `A-019`). Of the 19: 12 are a shared office inbox, 5 are one person's own mailbox (`A-003`, `A-006`, `A-010`, `A-021`, `A-022`), and 2 (`A-023`, `A-024`) show the same single address on a third domain. The addresses and one check note per row are in the sheet (columns O and AI) and nowhere else.
- **The message.** The practice template in `venture/docs/discovery/outreach.md` (drafted by Claude, confirmed by the founder on 7 December at 05:53 UTC), without the postal address line (his card of 7 December, 14:11 UTC), with "Hi there," for every firm and the subject "3 quick questions about contractor clients". It says upfront that he is a founder in Pakistan with accounting training (his decision of 6 December, 03:03 UTC), asks three questions about the last 12 months and the last month, offers 10 minutes as the other way to answer, says how answers are kept, and ends with "Reply "no" and I won't write again". It has no guide link and no pitch.
- **First lines.** One detail per firm, read on the firm's own site on 8 December. 7 of the 15 drafted firms mention contractors, construction or the trades (`A-001`, `A-004`, `A-006`, `A-007`, `A-009`, `A-011`, `A-017`). 6 first lines are thin, years in business only (`A-010`, `A-013`, `A-014`, `A-015`, `A-020`, `A-022`). A detail is true for the day it was read: if the send is on another day, each one is read again.
- **Drafted: 15.** `A-001`, `A-004`, `A-006`, `A-007`, `A-009`, `A-010`, `A-011`, `A-013`, `A-014`, `A-015`, `A-016`, `A-017`, `A-018`, `A-020`, `A-022`. In the sheet: the route in Q, the subject in S, the whole message in T, the check result in AI. Column R stays empty, because R holds an owner template letter.
- **Held by Claude, no draft: 4.** `A-003`: its contact page did not load in two tries, so the address from an older check is not confirmed. `A-021`: its site is about real estate and law firms and does not mention contractors. `A-023` and `A-024`: the shared address on a third domain means one network or a lead page, not a practice of 1 to 10 staff.
- **A trap in the sheet, and its guard.** Column AA pulls an owner's first line out of column T with the pattern "I saw that ... I'm <my first name>", and column AB builds an owner message with a guide link from it. The practice template has both phrases, so a practice message beginning "I saw that" would get an owner message beside it. Guard: practice first lines begin "I saw your" or "I saw contractors", never "I saw that". Read back after writing: AA and AB are empty on all 24 practice rows. Guard broken on purpose at 11:52 UTC on empty row 400 with a made-up line beginning "I saw that": AA filled and AB built the owner message with "[guide link]". The test cell was cleared and rows 398 to 401 read back empty.
- **Doubts put to the founder with the send card.** One: "founder in Pakistan" beside the question about work done outside the firm can read like an outsourcing pitch, and a spam mark would hurt the same Gmail account the owner emails use. Two: question 3 ("Which client's close took longest last month?") can read as asking for a client's name; Claude offered "What kind of client took longest to close last month?". Three: only 7 of the 15 mention contractors. Also: `A-010`, `A-015` and `A-020` were set aside in step 11 for a video message, and no video exists, so one card option keeps them unsent.
- **The send card.** Posted at about 11:50 UTC with four options: send 15 and hold 4 (Claude's pick), send 12 and keep 3 for a video, change the words first, or don't email practices. The founder tapped "Send 15, hold 4" at 11:53 UTC. The option he read says the 15 go from his Gmail tonight after the 7 pm owner emails, or the next US morning if he taps late. The tap approves these 15 rows and this wording, and no other row: Claude wrote "approved" in column U for the 15 right after it. At that moment he had asked for no change to the words; a minute later he did (see "The wording changed after the approval" below). `A-010`, `A-015` and `A-020` leave the video groups and get the plain message.
- **Tracker rows, added before any send (11:54 UTC).** The tracker had no `A-` rows. Claude added 15, one per approved practice: profile `practice`, trade `accounting`, state `FL` for `A-001` and `A-004` and `US_other` for the rest, offshore and trades-client band `unknown`, channel `email`, variant `plain`, status `listed`. The checker passed on a copy first and then on the real file (203 lines: the header, 187 owner rows and 15 practice rows). Guard broken on purpose on a copy: a practice row with offshore `n_a` was refused ("must not be n_a for a practice"). At send time `scripts/mark_sent.py` marks each row sent before its email goes; the script writes the variant `guide`, so it is put back to `plain` for these rows.
- **The wording changed after the approval, so the approval no longer holds (11:54 to 11:57 UTC).** At 11:54 UTC, a minute after his tap, the founder wrote in the project chat: "Yes and teach coord how to reach and talk we habe nw knowlesge so accoutning and bookkeping firsm and evenfor hvacs you ahve real pain poitns to ask so make the emails better". The "Yes" answered the coordinator's question whether to change the wording first. The new knowledge is what a qualified accountant told him that day: accounting software already sorts bank lines, and the hard part of a close is the month-end adjusting entries (bills and wages owed, allowances such as warranty repairs, invoices written off, half-finished jobs), which a qualified person must check. Claude's reading: this is one accountant's view from larger companies, not yet a fact about small US practices, so the email asks about it and does not assert it. What Claude changed in the 15 drafts: the question about work done outside the firm left the first email (beside "founder in Pakistan" it read like an outsourcing pitch; it is asked by reply once a practice answers, because it still sorts the sample into those that send work offshore and those that do not); question 2 became "What kind of client took longest to close last month?"; question 3 became "On that close, what took the most time? For example: sorting bank lines, waiting for the client's paperwork, or month-end adjusting entries (bills and wages owed, half-finished jobs, invoices that won't be paid)." The middle example is not from the accountant: Claude added it so a practice can say his view is wrong. Claude removed "approved" from column U on the 15 rows, because his tap was for the old words.
- **The second card (11:57 UTC).** One card for the whole evening: the revised practice email after the 39 owner emails as approved (Claude's pick); the revised practice email and hold the owners; owners only; or nothing tonight. Claude told him what happens with no tap: the 39 owner emails go as he approved at 04:15 UTC, and the practices stay unsent. He tapped "New practice email, owners as approved" at 11:57 UTC. The option he read: at 7 pm the 39 owner emails go as approved that morning, then the 15 practices get the revised email shown with the card. That approves the 15 rows with the revised words and no other row or wording. Claude wrote "approved" in column U for the 15 again after the tap.
- **He rejected the revised wording a minute later, so the second approval does not hold either (11:58 UTC).** At 11:58:51 UTC the founder wrote in the project chat: "This not good at all use all copywritng. and email skills thinki like the firm the perosn sitting there and what can you make back eply and add that claude guide as well maye make skills and 10x your work don;t us e claude th eold wya..." and quoted the revised text. Claude removed "approved" from column U on the 15 rows again and told him nothing goes to a practice without a new approval. The 39 owner emails keep their 04:15 UTC approval: his 11:57 tap said "owners as approved". What Claude took from it: changing two questions was not what he asked for. He asked for the email to be written from the reader's side, with a gift and an easy reply, using the cold-email skills.
- **The rewrite, wording 3 (12:00 to 12:17 UTC).** Made with the cold-email skills in this order: brief, hooks, write, review, check. What changed: the email opens with the practice's own work (one fact from its site, worded "Your site says ..." or "Your site lists ..."), asks one question that takes one letter to answer, gives a free guide whether or not they answer, and puts "a founder in Pakistan with accounting training" after the question instead of in the first line. The outside-the-firm question and the count of contractor clients left the first email; they are asked by reply once a practice answers.

  ```text
  Subject: Slowest part of a contractor close

  Hi there,

  <one fact from the firm's own site, or nothing>

  On your last month-end close for a contractor client, which part took longest?

  A. Sorting bank lines
  B. Waiting for the client's paperwork
  C. Month-end adjustments (accruals, unfinished jobs, bad debts)
  D. Something else

  One letter back is plenty. A chartered accountant told me their answer this week, and I'd like to know if small US practices agree. Reply and I'll tell you what it was.

  Either way, this one-page guide is yours: paste a client's month-end reports (names removed) into Claude, a free AI assistant, and it lists adjusting entries that may be missing, for you to check.
  <the guide link>

  I'm <my first name>, a founder in Pakistan with accounting training. This is research and I have nothing to sell. I keep answers without your name or firm name, in notes for a public course project. Reply "no" and I won't write again.
  ```

  The 7 firms whose sites mention contractors get that version. The other 8 get the subject "Slowest part of a month-end close", the question "On your last month-end close, which part took longest?" and option C "(accruals, prepaid costs, bad debts)". 4 of those 8 (`A-010`, `A-014`, `A-015`, `A-020`) get no first line, because their sites gave only a generic fact such as years in business. The messages are 138 to 157 words, more than the skill's guide of 50 to 125; 41 of the words are the lines about who he is and how answers are kept, which he decided earlier.
- **Why the accountant's answer is held back.** The first rewrite shown to the founder at 12:03 UTC said the accountant's answer was C. That leads the reader. Wording 3 says only that an accountant answered and promises the answer to whoever replies. That promise is the founder's to keep, by reply, and he reads the replies, not Claude. Option B is not from the accountant: it is there so a practice can say the accountant is wrong.
- **What the review and the pre-send check changed.** "what a chartered accountant answered" became "told me their answer", because nobody put the four options to the accountant. "for one of them" became "for a contractor client", because after a first line that lists industries "them" was unclear. Three first lines were reworded to the site's own verb ("serve", "support", "work with"). The check leaves two things open and does not clear them: whether US email law treats a research email with no offer as advertising (he decided on 7 December to send without a postal address; not legal advice), and the first lines, which are true for 8 December only.
- **Two follow-ups, drafted, not approved.** Follow-up 1, 3 working days after the first email, in the same thread, 76 words:

  ```text
  Hi again,

  One thing I left out: on 19 December I'll write to everyone who answered with what the other small practices said, no names in it.

  On your last month-end close, was the slow part A the bank lines, B the client's paperwork, C the month-end adjustments, or D something else? One letter is enough.

  <my first name>, a founder in Pakistan with accounting training. Research only, nothing to sell. Reply "no" and I won't write again.
  ```

  Follow-up 2, the last note, 50 words:

  ```text
  Hi, this is my last note. The guide stays free at the link in my first email, whether or not you answer. If one letter (A, B, C or D) is ever easy to send, I'd value it.

  <my first name>, a founder in Pakistan with accounting training. I won't write again.
  ```

  The date in follow-up 1 is a promise he would have to keep. If the first emails go later than 9 December, the date moves.
- **The guide page for practices (12:03 to 12:12 UTC).** At 12:03 UTC Claude put four guides on a card: a month-end adjustments finder (Claude's pick), a client paperwork chaser, the owners' estimate guide, or no guide. With no answer by 12:18 UTC, Claude built its pick so he can see it: "Paste the month-end reports. Get the entries to check." (`guide-page/template-practice.html`). It is one page for all practices, not one per firm, and it is private until he approves it. It is built on one real answer from Claude for a made-up heating and air company (`guide-page/practice-runs.md`): nine entries to check, each with the question to ask the client, and no dollar amount the reports did not hold. The page says the bookkeeper decides every entry, says to take the client's name out, and offers the made-up reports to try first. It does not name Ledger Desk. Not proven: a Free account, cash-basis books, a second run. No qualified accountant has read it.
- **In the sheet (12:17 UTC).** Wording 3 replaced the rejected text in columns S and T on the 15 rows. Column U is empty on all 15. Read back: AA and AB empty, AH says "Email drafted: waits for approval" on each, and the Pipeline tab counts 21 drafts waiting (these 15 and 6 held owner rows).
- **Owner follow-up 1, a new draft.** The same thinking applied to the owner emails: follow-up 1 asks the late-payer question again as one letter (how late the money came, with "still waiting, or gave up on it" and "nobody paid late in the last 12 months" as answers). The text is in `message.md`. It is not approved; the follow-up he approved on 7 December stands until he says otherwise.
- **49 more practices found, none contacted (12:24 to 12:29 UTC).** 15 emails is too small a list, so Claude searched the web for small practices that say on their own site that they serve contractors or the trades. 14 searches, 61 page reads (2 did not load). Of the 59 sites read, 49 fit and went into the sheet as candidates `A-025` to `A-073` (rows 319 to 367): firm, town, domain, contact page, the phrase from the site, and a note on the email. 10 did not fit: 6 sell outsourced bookkeeping or name a large client count (one says its team is in India, which is a rival, not a practice to interview), 2 do not mention contractors, 1 is a directory and 1 is a remote firm with no local office. By state: Florida 5, Texas 5, Michigan 4, Wisconsin 4, Arizona 3, Arkansas 3, 23 across 16 other states, and 2 with no town shown. 19 show a shared address to the page reader (18 are in column O; one firm shows two different ones), 12 show one person's own mailbox, and 18 show none or hide it. 7 carry a "CHECK" note (size, no town, or a free mailbox). Every email here came from a page reader, not a browser, so none is confirmed: each contact page is opened in the founder's Chrome before a first line is written, and none is contacted until he approves a drafted message for that row. The lead finder's next free row is now 368 (its next ID is still `C-083`).
- **The send card for wording 3, and his tap (12:20 to 12:31 UTC).** One card: send to all 15 tonight after the owner emails (Claude's pick), send to the 7 firms that mention contractors, have his accountant read the guide first, or change it again. Under it Claude showed the email in full and said three things plainly: a practice that replies is promised his accountant's answer and he sends it, no qualified accountant has read the guide, and 8 of the 15 do not mention contractors. He tapped "Send to all 15 tonight" at 12:31 UTC. The option he read: after the 39 owner emails at 7 pm, the guide page is opened to anyone with the link and this email goes to the 15 practices from his Gmail. That approves these 15 rows, these words and making that one page public. It does not cover the held rows, the 49 new candidates or any follow-up. Claude wrote "approved" in column U for the 15 at 12:32 UTC. (Note written at 12:32 UTC.)
- **That approval did not hold either: he asked for a real skill (12:32 UTC).** At 12:32:27 UTC, 73 seconds after the tap, the founder wrote in the project chat: "there is. problem you are not teching skill value i expect those firms to bea lreayd using clade give them at least soem value'". Claude read it as: a practice that already uses Claude gets nothing from a page that says "paste this into Claude", so the gift must be a skill. Words typed after a tap replace the tap (the third time on 8 December), so Claude took "approved" out of column U on the 15 rows at 12:38 UTC and told him the 15 wait. The 39 owner emails were not touched. (Note written at 12:51 UTC.)
- **The guide rebuilt around a skill, version 2 (12:39 to 12:47 UTC).** Two real runs in the founder's Chrome, both in `guide-page/practice-runs.md` with their full text. Run 2, an incognito chat: `/skill-creator` plus one sentence gave no Save card ("I can't save or package a file in this incognito chat") and a general skill, so it is not used. Run 3, a normal chat on Sonnet 5.5: the sentence plus a ten-point contractor checklist (tie-out, wages, bills, open jobs, customer deposits, prepaid costs, depreciation, loans, old receivables, sales and payroll tax) gave a card headed "Save plugin" for a skill named `contractor-month-end-adjustments-check` about 90 seconds after sending. Asked in the same chat to test it on the made-up reports, it returned a status table of the ten checks (8 found, 1 nothing found, 1 could not be done) and, for each finding, the question for the client and a draft entry with no dollar amount the reports did not support. Claude checked five of its sums by hand. Save was not pressed. The page now has three numbered stages: make the skill, test it before you keep it, keep it. Same link, still private, republished at 12:47 UTC. Title: "Teach Claude ten month-end checks once. Use them on every client."
- **Wording 4: one paragraph changed (12:48 UTC).** Only the guide paragraph differs from wording 3. Contractor variant: "Either way, this is yours: ten month-end checks for contractor clients, ready to save in Claude as a skill. Paste a client's reports (names removed) and it lists the adjusting entries that may be missing, with the question to ask the client, for you to check." General variant: "Either way, this is yours: ten month-end checks, ready to save in Claude as a skill (written for contractor clients, yours to change). Paste a client's reports (names removed) and it lists the adjusting entries that may be missing, with the question to ask the client, for you to check." The emails are now 155 to 170 words. Each claim rests on run 3: ten checks, a Save card, the entries listed with a question each. "Claude, a free AI assistant" is gone because he expects these firms to use Claude already; the page still tells a newcomer that signing up is free. In column T on the 15 rows since 12:48 UTC; column U is empty.
- **The card for wording 4 (about 12:48 UTC).** Four options: he presses Save on the skill card in his own Claude, Claude tries the saved skill once in a new chat, then the 15 go after the owner emails (Claude's pick); send to the 15 tonight as it is; his accountant reads it first; or change it. Claude's reason for its pick: the page's last line tells a practice to press Save and say "month-end check" in a new chat, and nobody has done that. Told to him with the card: a Free account was not tried, no qualified accountant has read the ten checks (Claude drafted them), and one test chat is left in his Claude history. No tap by 12:51 UTC.
- **His tap, his Save, and the saved skill tried once (13:13 to 13:27 UTC).** He tapped "I press Save first, then send" at 13:13 UTC and asked for the chat link. His first "done" (13:21 UTC) did not hold: Claude looked at 13:22 UTC, the card still showed Save and no skill was listed, and told him. His second "done" (13:23 UTC) came with his screenshot of the card reading "Saved as /contractor-month-end-adjustments-check". Claude then tried it (run 4 in `guide-page/practice-runs.md`): in a new chat the words "Month-end check." and the made-up reports brought "I'll run this through the contractor month-end adjustments checklist", a "Loaded skill" line and the ten-check table with eight findings. One difference from run 3, told to him: the saved skill wrote one amount (insurance, 1,200 a month) on the stated assumption that 14,400 is the full premium. The tap's condition is met, so the 15 rows are marked approved again and go after the 39 owner emails at 7 pm, once the guide page is opened to anyone with the link and checked signed out. Claude never pressed Save. (Note written at 13:27 UTC.)
- **Sent on 8 December (14:32 to 14:40 UTC).** All 15 went out after the owner emails; see "The 7 pm send of 8 December 2026" below. Follow-ups 1 and 2 above are drafted and not approved. Follow-up 1 promises a tally on 19 December, and three working days after 8 December is Friday 11 December.
- **Still open for practices (step 11).** How many to contact in all, and the sample of about 5 that send work offshore and 5 that do not, which can only be known from their answers to question 2.

## The 7 pm send of 8 December 2026: 39 owner emails, then 15 practice emails (14:05 to 14:40 UTC)

Written by Claude at 14:45 UTC from the send screenshots, the sheet, the tracker and Gmail searches that return ids and recipients only. Claude read no reply.

- **Under which approvals.** The 39 owner emails: the founder's card tap "Send 39 at 7 pm, hold 2" (04:15 UTC). The 15 practice emails: his card tap "I press Save first, then send" (13:13 UTC), his own Save (13:23 UTC) and the saved skill tried once (run 4 in `guide-page/practice-runs.md`). Claude read the thread at the start (about 14:00 UTC), at 14:28 and at 14:32 UTC: no "stop" and no new message from him.
- **Tracker first.** Before the first owner email the 36 candidate rows got tracker rows and all 39 were marked sent. The 15 practice rows were marked at 14:29 UTC, before the first practice email. The checker said "OK" each time.
- **New IDs.** The 7 heating and air candidates became `H-246` to `H-252`, the 10 plumbers `P-006` to `P-015` and the 19 electricians `E-006` to `E-024`. The stored text of the one-time task said plumbing and electrical IDs start at 001. That was wrong: the sheet's column A already held `P-001` to `P-005` and `E-001` to `E-005` from an older list, so Claude started at 006. `C-013` and `C-042` keep their `C-` IDs because they are held.
- **Owner emails, 14:05:50 to 14:25:40 UTC** (7:05 to 7:25 pm in Karachi; Tuesday 9:05 to 9:25 am Eastern, 7:05 to 7:25 am in Arizona). 39 emails typed into Gmail's compose page in the founder's Chrome, each one showing "Message sent". By letter: A 4 (`H-041`, `P-006`, `P-009`, `E-019`), B 17, C 18. By trade: 10 heating and air (A 1, B 4, C 5), 10 plumbing (A 2, B 4, C 4), 19 electrical (A 1, B 9, C 9).
- **One came back.** The bounce search at 14:26 UTC found one new failure notice, in a thread of its own, matched by its time to `P-008` (template C). Claude did not read the reason. The tracker row went back to `listed`. The sheet row went back to `listed` with a note, no sent time and no thread id, and its route now says the email bounced, so no follow-up can go to that address. Reached tonight: 38 owners (10 heating and air, 9 plumbing, 19 electrical).
- **The browser window got shorter mid-run.** At `E-017` the window lost 56 pixels of height. The click on Send had landed, but the close-up of the "Message sent" notice failed because it asked for a part of the screen that was no longer there. Claude took a plain screenshot, saw the notice and did not click again. From then on the Send button's place was read from each screenshot.
- **The practice guide page was opened to anyone with the link (about 14:28 UTC).** Done in the founder's Chrome; the publishing tool then reported the page as public. Its two pictures were looked at first: neither shows an account name or an email address.
- **The signed-out check did not finish, and Claude sent anyway.** The card said the page would be opened signed out once before the practice emails. From Claude's cloud machine a browser with no sign-in got claude.ai's "Performing security verification" page, which Claude does not try to get past. A plain request with no cookies returned the public viewer's frame (the title "Claude Artifact" and the line "Content is user-generated and unverified.", with no sign-in wall), but the page's own content is drawn by script, so Claude has not seen what a signed-out reader sees. Claude sent on the page's public status. That was Claude's call, made while the founder was away, and he is asked to open the link once in a private window. The owner guide pages went out on the same footing on 7 and 8 December.
- **Practice emails, 14:32 to 14:40 UTC** (7:32 to 7:40 pm in Karachi; 9:32 to 9:40 am Eastern). 15 emails with wording 4, the subject and body taken from the sheet's columns S and T as read at 14:32 UTC: `A-001`, `A-004`, `A-006`, `A-007`, `A-009`, `A-010`, `A-011`, `A-013`, `A-014`, `A-015`, `A-016`, `A-017`, `A-018`, `A-020`, `A-022`. 7 got the contractor variant and 8 the general one (4 of those with no first line). Each showed "Message sent". On the first one Claude checked at full size that Gmail left the lines "A." to "D." as plain text and the link on a line of its own. The sheet has L = sent, the Karachi time in V and the thread id in AE on all 15. A search of sent mail (ids and recipients only) showed 15 threads, one per row.
- **Bounce search after the practice emails (14:40 UTC).** Six threads from the mail system in the last two days, the same six as at 14:26 UTC. No practice email had come back by then. The evening reply check at 16:42 UTC searches again; a seventh thread there would be a new bounce.
- **Counts at 14:45 UTC.** Tracker: 238 rows, 133 sent (80 before tonight, 38 owners and 15 practices tonight), 105 listed, 53 dated 2026-12-08, checker "OK". Heating and air owners reached: 90 of the 200 in the kill rule. The sheet's reply column was empty on every row at 14:41 UTC. Next position in the test: 90, an A.
- **Volume.** 54 emails left this Gmail account on 8 December, after 84 on 7 December (82 first emails and 2 sent again). Gmail showed no warning. Nothing here proves that this pace is safe for a personal account.
- **What was not sent.** `C-013` and `C-042` (held on the 04:15 UTC card), `C-001`, `C-008`, `C-010` and `C-012` (held on 7 December), the practices `A-003`, `A-021`, `A-023` and `A-024`, the 32 candidates of the second lead finder run and the 49 practice candidates. No follow-up was sent to anyone.

## After the send: the founder's verdict on wording 4, the hold and draft 5 (8 December 2026, 16:29 to 16:35 UTC)

Written by Claude on 9 December 2026 at 06:07 UTC from the thread. Nothing in this section was sent to anyone.

- **His verdict (16:29 UTC, his words as typed):** "Just looked at the open email its worse my intro at bottom is hateful and the openingis too abrubt you need to upskill yourself first no ne will reply wit this - feels like you are doing them a favor anda re there boss". He was reading the compose tab Claude had left open in his Chrome after the last practice email. The 15 practice emails with wording 4 had gone out about two hours earlier.
- **What was wrong (Claude's reading, told to him at 16:30 UTC):** wording 4 read like marketing copy. "One letter back is plenty" reads as an order. "Either way, this is yours" reads as a favour handed down. "Your site says ..." straight after "Hi there," gives no hello and no reason. The closing block reads like a legal notice. Claude had also moved his introduction to the bottom on a guess with no source, against his decision of 6 December 2026 that every message to a practice says upfront that he is a founder in Pakistan with accounting training.
- **The hold.** From 16:29 UTC on 8 December no email and no follow-up goes to a practice or an owner until he says he likes the words. That holds owner follow-up 1 (due 9 December for the 38 owners emailed on 7 December, 10 December for the rest) and every practice follow-up.
- **What Claude read before drafting again** (the reader's stored copies, 8 December 2026): the framing "vision, framing, weakness, pedestal, ask" from *The Mom Test* (goodreads.com/quotes/10670156); customerdevlabs.com/?p=1810 (greet, a personal opener, not selling, one ask, thanks, about five sentences; its reply figure is the author's own claim); "The Anatomy of a Research Recruitment Email" (researchmethodscommunity.sagepub.com: the introduction comes right after the greeting, then why them); and fastcompany.com/3036672 (1,000 cold emails, 12 replies, where wording tweaks made no clear difference). The last one is the honest limit: better words may not bring replies.
- **Draft 5 (shown to him at 16:35 UTC with the question "Does this sound like you? If a line is off, tell me which one"; no answer by 06:07 UTC on 9 December):**

  > Subject: One question about contractor month-ends
  >
  > Hello [firm name] team,
  >
  > My name is <my first name>. I'm a founder in Pakistan with accounting training, and I'm trying to learn how small US practices close the books each month for contractor clients. I have nothing to sell.
  >
  > I'm writing to you because your site says [the fact read on the firm's own site]. You do this work every month, and I have only studied it.
  >
  > May I ask one thing? On your last month-end close for a contractor client, which part took you the longest?
  >
  > A line or two would help me a lot. I keep answers without your name or your firm's name, in notes for a public course project.
  >
  > [One sentence offering the ten-point checklist as a Claude skill, with the guide link, as a thank-you.]
  >
  > Thank you for your time. If you would rather I didn't write again, reply "no" and I won't.
  >
  > <my first name>

  The thank-you sentence is given here in outline, not word for word. The open question replaced the lettered list, and the line about the chartered accountant's answer is gone.
- **Rules Claude took from this** (its own, until he changes them): agree how the email should sound in a line or two before drafting more versions; before a send card, show the email as it will look in the inbox and ask him to read it once as the reader; never leave a sent compose tab open in his Chrome; never answer criticism by pointing at his approval.
- **Cost of the mistake.** 15 practices have wording 4 and cannot be asked for a first impression again. If he approves a new voice, their follow-up can carry it.

## What this test cannot tell (so nobody reads too much into it)

- Fifty firms a template is small. A template that gets 0 from 50 could still be an average one about 1 time in 10.
- A's first 39 went out on Monday 7 December between about 9 am and 1 pm Eastern time, to heating and air firms found on Google Maps. B and C (and 4 more A) went out the same Monday between 4:43 and 5:03 pm Eastern, near the end of the working day, and 8 of those 44 firms were found by web search. Later positions will include plumbers and electricians. A difference between A and the others may be the hour or the list, not the words.
- The 12 candidates found by web search all sit in positions 37 to 48, so they are spread over B and C but none is in A's first 39.
- The 38 owner emails of 8 December reached their firms on a Tuesday between 9:05 and 9:25 am Eastern (7:05 to 7:25 am in Arizona), a third hour of the day. 28 of the 38 are plumbers and electricians.
- A reply rate is reach. Only what the answers say tests the problem (`venture/docs/problem.md`).

## Results

State on 9 December 2026 at 06:10 UTC. It was last written on 8 December at 14:45 UTC; since then one more bounce was found (`H-046`, template C), so the C row, the heating and air row and the totals each went down by one. "0 noted" means the sheet's reply column was empty when read at 03:08 UTC on 9 December; the evening reply check of 8 December (16:43 UTC) found no reply in any sent thread. Claude reads no reply.

Owners, all three trades:

| Template | Sent | Bounced | Delivered | Any reply | Counted answers | Said "no" | Read on |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 47 | 2 (`H-033` and `H-079`: each was sent again to the firm's other published address, and no bounce notice came back for the second email) | 47 | 0 noted | 0 | 0 | |
| B | 39 | 2 (`H-165`, `H-221`) | 37 | 0 noted | 0 | 0 | |
| C | 36 | 3 (`H-167`, `P-008`, `H-046`) | 33 | 0 noted | 0 | 0 | |

Delivered, by trade. A template can only be compared inside one trade.

| Trade | A | B | C | All |
| --- | --- | --- | --- | --- |
| Heating and air | 44 | 24 | 21 | 89 |
| Plumbing | 2 | 4 | 3 | 9 |
| Electrical | 1 | 9 | 9 | 19 |
| All | 47 | 37 | 33 | 117 |

**Found on 9 December 2026 (06:10 UTC), from Gmail notices from the mail system only; no reply was opened.** (1) `H-046`: a failure notice dated 8 December 14:07 UTC, "address not found", had arrived as a thread of its own, which is why the evening check could not name its row. The tracker row is back to `listed`, the sheet row is `listed` with a note and no thread id, and that address gets nothing more. The site has a contact form. (2) `H-240` (template A, sent 7 December): Gmail said on 8 December at 22:54 UTC that delivery is delayed and that it keeps trying for 47 more hours. It is still counted as delivered above, though that is not known; if a failure notice follows, A becomes 46 and heating and air 88. (3) The `P-008` notice was opened to check the earlier match by time: it is the right row, and the notice says the message was blocked. Matching a notice by its time alone was a weak method; the address in the notice is the proof.

Practices, which are not part of the A, B, C test: 15 sent on 8 December 2026 (7 with the contractor variant, 8 with the general one), no bounce notice by 14:40 UTC, 0 replies noted.

## Where the ideas came from

- The `cold-email-review` and `cold-email-write` skills in the founder's Claude account: the order "delivery, list, offer, copy"; one clear ask per email; a first email of 50 to 125 words; a subject of two to six words that says what the email is about; "free" should not be the main hook.
- Hunter, "State of Email Outreach 2026 Report", https://hunter.io/the-state-of-cold-email (stored copy read on 7 December 2026): average reply rate 4.5% across 31 million emails by Hunter's users; three messages got 6.8% against 3.3% for one; manually edited emails 5.2% against 4.4% for automated; the day of the week made no measurable difference. One vendor's users, and what goes together, not what causes what.
- Jonathan Stark, "Market Research Cold Email Template", https://jonathanstark.com/market-research-cold-email-template (read on 7 December 2026): a research email with no link, one small ask, and something useful offered in return. The response rate he reports for his students is his claim, not evidence, and is not used here.

## Assumed by Claude

- 10 December 2026: "the email wording" in the founder's choice covers the message texts recorded in this file, and the one sentence that quotes the sheet's pattern for them.
