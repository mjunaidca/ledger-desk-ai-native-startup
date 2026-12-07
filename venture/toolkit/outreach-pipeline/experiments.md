# What we are testing: the first message

Drafted by Claude on 7 December 2026 (19:25 UTC). The founder asked for this test in the step 12 thread at 19:07 UTC: test three templates on the first 150 firms, and if there is still no response, change the message again with the copywriting skill.

**State: wording approved, 48 drafts ready, 44 approved for sending on Tuesday 8 December 2026, none of B or C sent yet.** On 7 December 2026 at 20:19 UTC the founder tapped "Yes, test both B and C" on a decision card that asked "Approve the two new emails, B and C, to test from tomorrow?". That approves the wording of B and C. It does not approve a send: each batch still needs his "send" on the day. The rules below were not on the card. Claude told him at 20:15 UTC that it would use them, and leave "AI researcher" out, unless he said otherwise, and he has not objected. Both stay Claude's proposal until he says "ok" in words.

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
- **Send approval, 7 December 2026, 21:33 UTC.** The founder tapped "Send 44, hold the 4 doubtful" on a card that asked "Send Tuesday's 48 drafted emails from your Gmail?". He did not read the drafts first. The 44 go on Tuesday 8 December about 7 pm Karachi time (14:00 UTC), from his Gmail in his Chrome; a one-time reminder wakes Claude then. Claude wrote `approved` in column U for the 44 because the card delegated it. The tap covers this one batch only.
- The 4 held firms all had template C. Tuesday's batch is therefore 4 A, 22 B, 18 C, and the totals after it are A 43, B 22, C 18. The four C positions are not refilled, so C reaches 50 later than B.

## What this test cannot tell (so nobody reads too much into it)

- Fifty firms a template is small. A template that gets 0 from 50 could still be an average one about 1 time in 10.
- A was sent on a Monday to heating and air firms found on Google Maps. B and C go out on later days to a mix that includes firms found by web search and, from Wednesday, plumbers and electricians. A difference between A and the others may be the list, not the words.
- The 12 candidates found by web search all sit in positions 37 to 48, so they are spread over B and C but none is in A's first 39.
- A reply rate is reach. Only what the answers say tests the problem (`venture/docs/problem.md`).

## Results

| Template | Sent | Bounced | Any reply | Counted answers | Said "no" | Read on |
| --- | --- | --- | --- | --- | --- | --- |
| A | 39 | 1 (sent again to the firm's other address) | 0 at 18:00 UTC on 7 December | 0 | 0 | |
| B | 0 | | | | | |
| C | 0 | | | | | |

## Where the ideas came from

- The `cold-email-review` and `cold-email-write` skills in the founder's Claude account: the order "delivery, list, offer, copy"; one clear ask per email; a first email of 50 to 125 words; a subject of two to six words that says what the email is about; "free" should not be the main hook.
- Hunter, "State of Email Outreach 2026 Report", https://hunter.io/the-state-of-cold-email (stored copy read on 7 December 2026): average reply rate 4.5% across 31 million emails by Hunter's users; three messages got 6.8% against 3.3% for one; manually edited emails 5.2% against 4.4% for automated; the day of the week made no measurable difference. One vendor's users, and what goes together, not what causes what.
- Jonathan Stark, "Market Research Cold Email Template", https://jonathanstark.com/market-research-cold-email-template (read on 7 December 2026): a research email with no link, one small ask, and something useful offered in return. The response rate he reports for his students is his claim, not evidence, and is not used here.
