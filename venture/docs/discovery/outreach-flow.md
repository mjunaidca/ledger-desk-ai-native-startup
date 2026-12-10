# Outreach flow, end to end (step 12)

Drafted by Claude at my request on 7 December 2026 (09:46 UTC), when I asked for the final flows to be reviewed end to end and improved. It adds no rule of its own: `outreach.md` (version 4), `consent.md` and `interview-guide.md` stay the rules, and where this file differs from them, they win. It holds tracker IDs and counts only. Times are Karachi time unless marked. The scheduled tasks are in [scheduled-tasks.md](scheduled-tasks.md).

## The sequence in use on 10 December 2026 (pointers only)

Put together by Claude on 10 December 2026 from the files named in the last column. The rest of this file is the record of 7 December 2026, and parts of it are out of date. This block adds no rule and changes no wording.

| # | Step | What is in use | Where it is written |
| --- | --- | --- | --- |
| 1 | First message | Version 6: one line about the firm from its own site, the free one-page guide and its link, one question about the last late payment, who I am, how answers are kept, and "reply no". It offers no call. That describes form A. Two other forms are under test and differ from it: B puts three numbered questions first and the guide last, and C asks one question with no link and sends the guide only after an answer | `venture/toolkit/outreach-pipeline/message.md`; the test's rules are in `experiments.md` in the same folder; decision log, 7 December 2026 |
| 2 | Follow-up 1 | Due 2 working days after the first message, as a reply in the same thread. It does not repeat the question. The approved wording is for form A only, and it asks about the guide, which form C has not sent. Forms B and C have no approved follow-up 1. A newer draft with a one-letter answer is not approved. A firm that replied, said no or bounced gets no follow-up | `message.md`, "Follow-ups" |
| 3 | Follow-up 2 | Due 5 working days after the first message, then nothing more. Not drafted yet | `message.md`, "Follow-ups" |
| 4 | A reply | I read every reply myself. "No" means never contacted again. What counts as an answer in writing is the rule in `outreach.md`, "What counts in writing now" (7 December 2026), which the target profile points to. How I handle a reply is not written for version 6 yet: the table "When a reply arrives" in `outreach.md` was written for the three-question message, and its offer of 10 minutes is one of the two call lengths not settled | `outreach.md`; `target-profile.md`; section 1 below, rows 7 and 8 |
| 5 | A call | Offered only after a reply. The consent script first, then the must-ask list. The length I offer is not settled: the files say 10 minutes in one place and 15 in another | `consent.md`; `interview-guide.md`, section 7 |
| 6 | After a call | The same day: my anonymized notes, the interview file and the tracker row | Section 1 below, row 11 |

Four things in this sequence don't yet match the rules or each other, and all are mine to settle before the next send (the last two were found by Codex's second review on 10 December 2026). `consent.md` says every message tells the reader that a course reviewer and an AI assistant read the no-name notes; the version 6 wording in `message.md` says only "in notes for a public course project". And `venture/AGENTS.md` allows my own name only in `venture/founder-bio.md`, while `message.md` and other files in that folder sign the message with my first name. Third, `message.md` calls an event plus a length of time "a full answer", while the counting rule needs the payroll follow-up as well, or a plain statement that it hasn't happened in 12 months; how a reply to form B is counted isn't written. Fourth, my call opening and `consent.md` say "an independent founder with accounting training", and the version 6 email says only "an independent founder", so the same description is not used everywhere, as `interview-guide.md` says it is.

Out of date below: row 1 of section 1 (version 4), row 6 of section 3 (the old follow-up text), section 7 (a review of version 4) and every count. The newest counts are in `venture/toolkit/outreach-pipeline/README.md`.

**State when this was written (7 December 2026):** 175 firms in the tracker (124 Florida, 51 Arizona), all `listed`, all by contact form: 79 in the plain group and 96 in the guide group. 40 plain drafts are in my private sheet. Nothing has been sent.

## 1. One firm, from list to evidence

| # | Step | Who does it | Where it is recorded |
| --- | --- | --- | --- |
| 1 | The draft is written from version 4, with one real detail from the firm's own site (true when this was written; since later on 7 December 2026 the message is version 6: `outreach.md`, "What changed on 7 December 2026 after version 4", item 2) | Claude, in a live chat | Sheet, draft columns |
| 2 | I read the draft and change what I want. The reason for a change goes in the Corrections table in `outreach.md` | Me | Sheet; `outreach.md` |
| 3 | I say "sending" with the IDs | Me | Chat |
| 4 | Those rows become `sent` with today's date and `touches` 1, and the check runs | Claude | Tracker; sheet "Sent at" |
| 5 | Form: I open the contact page, re-read the detail, paste, type my own name and email, and submit. Email: Claude sends the rows I approved when I say "send" | Me (forms), Claude on my word (email) | Nothing new |
| 6 | A form that fails (no message box, demands a phone or a service address, cuts the text) goes back to `listed` with the reason | Claude, when I give the ID | Tracker; sheet note |
| 7 | A reply arrives in my Gmail. The reply check tells me which ID it belongs to. I read it | Reply check; me | Sheet "Reply status" |
| 8 | "No": `opted_out`, never contacted again on any channel. An answer: I ask the payroll follow-up. "Yes" to a call: I offer two times in their time zone | Me; Claude gives the fixed line from `outreach.md` | Tracker status |
| 9 | No reply: follow-up 1 after 2 working days, follow-up 2 after 5, then stop. Each one adds 1 to `touches` | Me (forms, calls), Claude on my word (email) | Tracker |
| 10 | The call: consent script first, the must-ask questions, my own notes | Me | My private notes |
| 11 | The same day: my anonymized notes go through the `interview-debrief` skill, the interview file is written, the row becomes `held` with both consent answers, and the thank-you note is drafted | Claude drafts; I check and send the note | `venture/evidence/interviews/`; tracker |
| 12 | After 5 and after 10 interviews: a synthesis | Claude drafts; I decide what it means | `synthesis-1.md`, `synthesis-2.md` |
| 13 | Each evening I say "sync": the tracker is brought in line with the sheet, the check runs, and I commit and push | Claude; me | Tracker; GitHub |

## 2. Two records, one rule

- **The sheet is my desk.** It has the firm names, the drafts, when each went out and what came back. It is private and never in Git.
- **The tracker is the record.** It has IDs and statuses only, and it is what a grader reads.
- The tracker changes only in a live chat, never in a scheduled run. It changes at two moments: when I say "sending", and when I say "sync".
- A scheduled run reads the tracker from GitHub, so it only knows what I pushed. The morning report compares the two and says so when they differ ("sheet: 40 sent; tracker on GitHub: 0; commit and push").

## 3. What the review found, and the fix

| # | What was wrong | Why it matters | Fix | State |
| --- | --- | --- | --- | --- |
| 1 | The planned reply sweep had Claude read owners' replies. `consent.md` says a reply is never pasted into an AI | It breaks a rule I confirmed, and it would take me out of the conversations this step exists for | The reply check only counts new mail and names the tracker ID. It never reads a sender's name, a subject or the text. I read every reply myself. When I want help answering, I paste the reply with the name and the firm taken out | Settled, 09:52 UTC: it is an academy rail (`docs/privacy-and-evidence.md`), not ours to change. Decision log, step 12 |
| 2 | A form reply can come from any address (an owner's personal mailbox, a dispatcher), so "mail from firms on the list" misses it | A reply sits unread in a busy inbox | In forms I type my Gmail address with `+hvac` before the `@`. Mail to that address is a form reply, whoever sent it. If a form refuses the `+`, I use the plain address and tell Claude the ID | My pick, 09:52 UTC: the tagged address. To be tested with one email to myself |
| 3 | Status lived in two places with no rule for which is right | The tracker could say 0 sent while 40 are out, or the reverse | Section 2 above | Fixed here |
| 4 | The plain group is 79 firms: 40 today and 39 tomorrow. The other 96 wait for the guide link | From Wednesday 9 December there is nothing to send | The guide mechanism has to be chosen today or tomorrow, so the first guide forms go out on Wednesday | Needs my decision. A preview of the named page was shown to me at 09:54 UTC |
| 5 | Plain goes out Monday and Tuesday, guide from Wednesday | A difference between the groups could be the day of the week, not the guide | Hold back about 20 plain firms from Tuesday and send them on the first guide days. Compare replies, never page opens | Claude's suggestion |
| 6 | Follow-up 1 in `outreach.md` still says "even one line on question 2", from the old three-question message, and gives no new reason to answer | It points at a question the owner never got. Due Wednesday 9 December | A follow-up is never the first message again: each one is shorter and different, and there are two at most. Claude's drafts, for me to rewrite. Follow-up 1: "[my first name] again. One line is plenty: roughly when did a finished job last pay you late? 'Not this year' is a useful answer too." Follow-up 2, on another channel where the firm has one: "Last note from me. If late payers aren't a problem for you, that is worth knowing too, and one line tells me. Thank you either way." Both end with the "Reply 'no'" line. *(Claude's first draft asked for a yes or no, which clashed with that line, and was dropped.)* | Needs my words |
| 7 | Follow-ups were planned as if every firm had an email | About 80 of the roughly 200 heating and air firms in my sheet show a public email (Claude's hand count of the email column, 09:44 UTC, not exact). The rest are form or phone only | Email follow-ups where an email is shown; a call where it isn't; a second form only as the last choice | Blocked on 8 and 9 |
| 8 | No postal address | It blocks every email: the first messages to firms with no usable form, the two video groups, and every follow-up by email | I chose a virtual US address in the other thread, but it is not bought and not in the decision log | Mine to do |
| 9 | No US number | It blocks cold calls, and it also blocks any owner who answers "call me". The first yes could arrive this week. The trial has an identity check that can take time | Claude argued for starting the number now. Until it exists, a yes gets two times and the offer of a video link | My decision, 09:51 UTC: I buy it when the first owner asks for a call. Decision log, step 12 |
| 10 | No way to book a call | A "yes" with no time set goes cold | I offer two exact times in their time zone, taken from my call windows. The time goes in `booked_date`, and the morning report lists the day's calls in both time zones | Fixed here |
| 11 | My 6 to 7 pm window is 6 to 7 am in Arizona | 51 of the 175 firms are in Arizona | Arizona calls fit only my 2 to 4 am window, unless I add 8 to 10 pm (8 to 10 am there) | Needs my decision before the first Arizona call |
| 12 | "Held" was never defined for a short call | A 3-minute call could be counted as an interview | Claude's proposal: `held` means a live talk with the owner or the person who pays the bills, a yes to notes, and all the must-ask questions asked. A shorter talk is kept as a written answer would be | Needs my decision before the first call |
| 13 | Email sending had no safety list | A repeated "send" could mail a firm twice, or mail a firm that said no | Section 5 below | Fixed here; not yet tested |
| 14 | Three scheduled tasks | Drafting 175 messages is one job, not a daily one. A third task is one more thing to test and watch | Two tasks: a morning report and an evening reply check. Drafts are written in a live chat | Fixed in `scheduled-tasks.md` |
| 15 | Two threads could both mark the tracker | A row marked twice, or missed | While the outreach thread is paused, the step 12 thread alone writes the sheet's drafts and the tracker | Fixed here |
| 16 | Nobody has timed a form | 40 forms a day at about 2 minutes each is 80 minutes; that figure is Claude's guess | I time the first 10 and the real number replaces the guess | Mine to do today |
| 18 | Nobody adds new firms while the outreach thread is paused | 175 are ready, and going from 200 to 1,000 needs more | A weekly task that finds firms, checks their sites and adds them to the sheet as candidates for me to screen, with no credits spent. Claude's pick: start it after the 175 are out, because today the shortage is sends, not leads | Needs my pick: after the 175, or now |
| 17 | A guide message carries a link, and a contact form may refuse or strip links | The guide group could fail silently | Check the first 5 guide forms after submitting | To test on Wednesday |

Still open from before, unchanged: the size answer for H-002 and H-007; my number for "the system works" before going from 200 to 1,000; owner names from the state registries; my item "we are 2 co-founders", while every message says "I".

## 4. My day (Karachi time)

| When | What happens | My time |
| --- | --- | --- |
| 8:30 am | Morning report: replies since last night by ID, the count against 10 held by 19 December and the kill rule, follow-ups due, calls today, and any difference between the sheet and the tracker | 5 minutes to read |
| Any time before 6 pm | I read the day's drafts, say "sending", and submit the forms. 6 pm here is 8 am in Florida, so they are waiting when the office opens | About 90 minutes (a guess until I time it) |
| 6 to 7 pm | Call window, Florida morning | As booked |
| 10 pm | Evening reply check. I read and answer replies while Florida is at midday | 10 to 20 minutes |
| Before bed | "sync", then commit and push | 5 minutes |

Follow-up dates by first-message day (from `outreach.md`): Monday 7 gets follow-ups on Wednesday 9 and Monday 14; Tuesday 8 on Thursday 10 and Tuesday 15; Wednesday 9 on Friday 11 and Wednesday 16; Thursday 10 on Monday 14 and Thursday 17; Friday 11 on Tuesday 15 and Friday 18.

## 5. Before Claude sends any email (every time)

1. The row says `approved` in my Decision column, and I said "send" in the chat for those IDs.
2. The tracker row is not `opted_out` or `replied_no`.
3. My sent mail has nothing to that address already (for a first message), so a repeated "send" can't mail a firm twice.
4. The footer has my postal address, and the message has no empty `[...]` left in it.
5. The first email of a batch goes to me. I look at the sender name and the footer, then say "go".
6. The row is marked `sent` just before the send. If the send fails or bounces, it goes back to `listed`.
7. A follow-up goes in the same thread, from the same address. Never from a second address.
8. A daily limit that I set before the first batch.

## 6. What blocks what

| Not done yet | What it holds up |
| --- | --- |
| Guide mechanism | 96 of the 175 firms; everything from Wednesday 9 December |
| Postal address | Every email: first messages to firms with no form, both video groups, all email follow-ups, and any move to 1,000 |
| US number | Cold calls, call-backs to owners who say yes, follow-ups to form-only firms |
| My new follow-up line | Wednesday's follow-ups to today's 40 |
| My second rehearsal, and my answer to "why do you need to know what I pay?" | The first call |

## 7. The message itself, reviewed once

Run by Claude with the `cold-email-review` skill on the version 4 plain form message, 7 December 2026 (09:45 UTC). **Nothing was changed.** The skill's rules are dated 12 October 2026 and were not checked against its change log.

- **Holds up:** it says who I am and that I'm not selling, asks one question that can be answered in a line, lets the owner say "it hasn't happened", says how the answer is kept, and makes "no" easy.
- **The detail doesn't lead to the question.** "Family-run, round-the-clock service" is true but has nothing to do with being paid late. Where a site shows one, a detail about how the firm gets paid (financing, commercial work, new-build work, service plans) fits better. This is what the `cold-email-hooks` skill is for on the next drafts.
- **Two asks in one message:** the question, and a 15-minute call. The written answer feeds the kill rule and the call feeds my 10 interviews, so both stay, but the call could move to my reply after they answer. My call.
- **Follow-up 1 has no new reason** (row 6 above).
- **Compare replies, not opens.** A count of who opened a link is a weak signal, so the guide group is judged on replies.

## 8. What this flow can't do

A contact form reaches whoever answers service requests, so a perfect run of this flow can still end with few owners reached. Ten held interviews by 19 December most likely needs calls as well as forms, and calls wait for the number. Claude has no figure for the reply rate of a contact form; the first 40 give mine by 9 December.

## 9. State of the pipeline on 7 December 2026 (17:08 UTC; Claude's check, made when I asked for a thorough one)

| Stage | What does it | State |
| --- | --- | --- |
| Find new firms | Nothing | The lead finder in `scheduled-tasks.md` was never created. My sheet holds 201 heating and air firms, all in Florida and Arizona |
| Enrich and check | Claude, by hand, from each firm's own site | Site, contact page, phone and one detail for most firms; 83 publish an email. Staff size is checked for nobody (it is asked on the call). Of 20 details re-read on 7 December, 3 didn't match the site as worded, so each detail is re-read before it is used |
| Draft, approve, send | Sheet column AB (the draft), column U (my approved or skip), then my "send" | 19 first messages out on 7 December (18 emails, 1 form); 20 more drafted, waiting for my mark |
| Replies | The evening task, by Gmail thread ids only | Widened at 17:06 UTC; 0 replies and 0 bounces at 17:10 UTC. Not yet proven on a real reply |
| Follow-ups | The morning task lists who is due, from the tracker on GitHub | Works only after I push. The 19 fall due on Wednesday 9 December. The follow-up text needs rewriting for message version 6 |
| Records | My sheet (private), the tracker (this repo), GitHub | Sheet and tracker agree: 19 sent, the same IDs. GitHub shows 0 sent until I commit and push |

What this means: email reaches 83 of the 201 firms and contact forms almost none, so this list can't give 200 first messages by 19 December. More firms that publish an email, a phone number of my own, or forms I send myself are the three ways out, and none is in place yet.

**Update by Claude, 7 December 2026 (18:13 UTC):** 39 first messages are out (38 emails, 1 form), 1 bounce was sent again, 0 replies, no drafts wait, and 44 firms with an email have no draft. The lead finder's hand test is done (5 candidates in my sheet, not screened). The newest state and a rebuild guide are in `venture/toolkit/outreach-pipeline/README.md`.
