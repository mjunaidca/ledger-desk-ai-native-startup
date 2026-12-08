# What we are testing: the first message

Drafted by Claude on 7 December 2026 (19:25 UTC). The founder asked for this test in the step 12 thread at 19:07 UTC: test three templates on the first 150 firms, and if there is still no response, change the message again with the copywriting skill.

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

Hi, I'm Muhammad. I saw that <one real detail from the firm's own site>.

I'm studying how small <heating and air / plumbing / electrical> companies deal with customers who pay late. I'm not selling anything. Could the owner, or whoever chases the invoices, answer three short questions? One line each is plenty.

1) When did a customer last pay late for a finished job?
2) How long did it take to get the money?
3) Who keeps your books today: you, someone on staff, or an outside bookkeeper?

As a thank-you, here is a free one-page estimate guide I made for your company: <the firm's guide link>

I keep answers without your name or company name, in notes for a public course project. Reply "no" and I won't write again.

Muhammad
```

**C. One question, no link** (Claude's draft; the founder approved the wording on 7 December 2026 at 20:19 UTC). The guide goes only to owners who answer, so no page is built until then.

```text
Subject: A question for <short firm name>

Hi, I'm Muhammad. I saw that <one real detail from the firm's own site>.

I'm studying how small <heating and air / plumbing / electrical> companies deal with customers who pay late, and I'm not selling anything. One question for the owner, or whoever chases the invoices:

When did a customer last pay late for a finished job, and how long did it take to get the money?

One line back is plenty. If you answer, I'll send you a free one-page guide I wrote for companies like yours. I keep answers without your name or company name, in notes for a public course project. Reply "no" and I won't write again.

Muhammad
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

Written by Claude at 03:35 UTC. Nothing was sent, and no plumber or electrician has a draft yet.

- **The founder's choice.** The first scheduled lead finder run found 30 plumbing and electrical firms with an email. Templates A and B link a guide page written for heating and air. Claude asked on a card (7 December, about 22:42 UTC): own guide page, only email C, or hold them. He tapped "Make them their own guide page" on 8 December at 03:23 UTC. That was the option Claude recommended; the card also said what it costs: a few hours of work before any owner has replied.
- **What was built.** Two pages: the heating and air page with four things changed. The line "For small ... companies", the spoken example job (a water heater swap; a panel upgrade), the answer that came back, and the line under it. Step 2 of the page is the same for every trade.
- **The answers are real.** Each example was typed into claude.ai in the founder's Chrome and the answer read back. Both add up (checked by hand: $2,700 and $3,175), and in both the item said without a price came back as "Price needed", not as a number. The page shows the table, the subtotal and two of the notes word for word, and says "From a real answer".
- **What the runs do not prove.** They ran on the founder's paid account with the model set to Sonnet 5.5, in incognito chats. A Free account was not used. A first plumbing run in an ordinary chat was thrown out because the account's saved memory shaped the answer (it mentioned earlier test estimates); that chat is still in his history.
- **Checked on a phone-size screen.** The answer's table has four columns. At the page's normal size it ran off a 390-pixel screen, so the table is set smaller on phones; at 360 and 390 pixels wide nothing runs off the page. The answer box is longer than on the heating and air page.
- **Where the files are.** The two templates, the script that makes them and the record of the three runs are in the project's files folder (`step-12/guide-trades/`), not yet in this repo folder. They move here when the founder says "use both".
- **What waits.** His "use both" or his changes (card posted at 03:32 UTC). After that: a page for each plumber and electrician whose position gives email A or B, the 30 drafts, his marks and his "send". The founder's numbers for these trades in `venture/docs/discovery/target-profile.md` still say "not decided", and the tracker has held only heating and air rows so far.

## What this test cannot tell (so nobody reads too much into it)

- Fifty firms a template is small. A template that gets 0 from 50 could still be an average one about 1 time in 10.
- A's first 39 went out on Monday 7 December between about 9 am and 1 pm Eastern time, to heating and air firms found on Google Maps. B and C (and 4 more A) went out the same Monday between 4:43 and 5:03 pm Eastern, near the end of the working day, and 8 of those 44 firms were found by web search. Later positions will include plumbers and electricians. A difference between A and the others may be the hour or the list, not the words.
- The 12 candidates found by web search all sit in positions 37 to 48, so they are spread over B and C but none is in A's first 39.
- A reply rate is reach. Only what the answers say tests the problem (`venture/docs/problem.md`).

## Results

State on 7 December 2026 at 22:40 UTC. No reply check has run since the last send; "0 noted" means the sheet's reply column is empty.

| Template | Sent | Bounced | Delivered | Any reply | Counted answers | Said "no" | Read on |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 43 | 2 (`H-033` and `H-079`: each was sent again to the firm's other published address, and no bounce notice came back for the second email) | 43 | 0 noted | 0 | 0 | |
| B | 22 | 2 (`H-165`, `H-221`) | 20 | 0 noted | 0 | 0 | |
| C | 18 | 1 (`H-167`) | 17 | 0 noted | 0 | 0 | |

## Where the ideas came from

- The `cold-email-review` and `cold-email-write` skills in the founder's Claude account: the order "delivery, list, offer, copy"; one clear ask per email; a first email of 50 to 125 words; a subject of two to six words that says what the email is about; "free" should not be the main hook.
- Hunter, "State of Email Outreach 2026 Report", https://hunter.io/the-state-of-cold-email (stored copy read on 7 December 2026): average reply rate 4.5% across 31 million emails by Hunter's users; three messages got 6.8% against 3.3% for one; manually edited emails 5.2% against 4.4% for automated; the day of the week made no measurable difference. One vendor's users, and what goes together, not what causes what.
- Jonathan Stark, "Market Research Cold Email Template", https://jonathanstark.com/market-research-cold-email-template (read on 7 December 2026): a research email with no link, one small ask, and something useful offered in return. The response rate he reports for his students is his claim, not evidence, and is not used here.
