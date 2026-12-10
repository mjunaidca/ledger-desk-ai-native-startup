# Dry run of the two question lists: conversations, records and scores

> **DRY RUN. Eight made-up people, written by Claude on 10 December 2026. Not interviews, not evidence about any customer, and not my spoken rehearsal. Nothing here goes in the tracker or counts toward any test.**

Printed by `npm run dry-run` in `venture/toolkit/problem-test-scorer/` from `cases.json` in this folder, the live lists in `venture/docs/discovery/interview-guide.md` (section 7), the script in `venture/docs/discovery/consent.md` and the rules in `score.ts`. Not edited by hand: change `cases.json` and print it again.

Asked in the order section 7 of the interview guide gives for every call since 10 December 2026: the consent script, the screen and every question that feeds a scored test first, then the rest. Figures a record uses are written as digits in the made-up answers, and a yes-or-no answer starts with Yes or No, so that the program can read each part of a record from the answer it rests on.

## Checks

- Questions asked across the eight conversations: 360. Each one word for word in that person's live list: **yes**.
- What these conversations do not cover: 17 of the 67 questions in the owners' list and 4 of the 62 in the practices' list are asked of nobody here (the "if they give more time" questions, and follow-ups for answers no made-up person gave). They are listed at the end. Nothing below is about them.
- Each conversation asks its parts in the order the guide's own order line gives, and ends on the close: **yes**.
- Each conversation takes the branches the guide gives for the answers heard, and every question has an answer: **yes**.
- Each record in `cases.json` is the record the program reads out of that person's answers (`derive.ts`): **yes**. Of the 170 readings, the program made 135 (a count, a dollar figure, a yes or a no, a day, how long ago) and 35 were made by hand, each tied to the answer it rests on. They are listed under each conversation below.
- Each record scores as the case file expects: **yes**.
- No verdict comes out of four owners and four practices: O1 reads "not finished" with 4 of 10 places filled, and P1 reads "not finished" with 2 of 5.
- Reported apart, filling no place: DRY-P-D (P1 not measured; P4 does not count; P5 not asked).

## How each made-up person scored

| Person | Case | Inside my "who" | Gaps, in the order told | O1 | O2 | O5: paid for books |
| --- | --- | --- | --- | --- | --- | --- |
| DRY-O-A | ordinary | yes | meets; meets | counts | counts | yes |
| DRY-O-B | missing | yes | meets; unknown; unknown | not measured | not measured | yes |
| DRY-O-C | mixed | yes | ruled out; unknown; not an O1 gap | does not count | does not count | no |
| DRY-O-D | no gap | yes | none | does not count | no short week | no |

| Person | Case | In the group | Last 3 months, newest first | P1 | P4 | P5 |
| --- | --- | --- | --- | --- | --- | --- |
| DRY-P-A | ordinary | yes | late; late; not late | counts | does not count | counts |
| DRY-P-B | missing | yes | late; unknown; not late | not measured | does not count | never considered |
| DRY-P-C | mixed | yes | not late; not late; not late | does not count | too new to say | does not count |
| DRY-P-D | outside the group | no | not asked | not measured | does not count | not asked |

Paid someone outside the firm to do a contractor client's whole close, among the practices that count for P1: 0 of 1.

## Time to say it (speech only)

Measured 2026-12-10 11:01 UTC. Each part was turned into speech by the macOS `say` tool with its rate set to 150 (`say -r 150`), and the length of the sound file was read with `afinfo`: once for my words and theirs together, once for my words alone. Speech only: no pauses, no thinking, no looking things up, no note-taking, and the made-up answers are short.

The consent script that was timed is the one in `consent.md` now: it ends on the question about notes, and asks nothing about recording.

"The part asked first" is the consent script, the screen and every question that feeds a test: for an owner consent, 1, 2, 3, B, 4; for a practice consent, first minute, 1, 2, 3, G, F, then 6, or 5 for a practice that sends work outside the US (which is not asked F).

| Person | Questions asked, whole conversation | My words | Their words | Whole conversation, said aloud | Words a minute the tool came out at | Questions, part asked first | Part asked first, said aloud |
| --- | --- | --- | --- | --- | --- | --- | --- |
| DRY-O-A | 56 | 613 | 319 | 5:34 | 167 | 43 | 4:32 |
| DRY-O-B | 61 | 655 | 272 | 5:28 | 170 | 52 | 4:42 |
| DRY-O-C | 56 | 613 | 241 | 5:03 | 169 | 44 | 4:11 |
| DRY-O-D | 18 | 388 | 104 | 2:46 | 178 | 9 | 2:01 |
| DRY-P-A | 49 | 597 | 298 | 5:20 | 168 | 41 | 4:34 |
| DRY-P-B | 45 | 599 | 243 | 4:49 | 175 | 37 | 4:09 |
| DRY-P-C | 47 | 614 | 257 | 5:14 | 166 | 39 | 4:27 |
| DRY-P-D | 36 | 476 | 184 | 3:55 | 169 | 26 | 3:06 |

**Seconds left for each answer, on average: a rough budget.** A call's length, less the time it takes the tool to say my own words (the script and the questions), divided by the number of questions that need an answer (the script's "Is it OK if I take notes?" is one of them). It is an average over the questions, not a limit on any one answer and not a time anyone was seen to take, and it is what is left if nothing else takes time, so the real room is smaller. "Whole conversation" is the must-ask list as that made-up person was taken through it, with the close: no "if they give more time" question is in it.

| Person | Part asked first, 10 minutes | Part asked first, 15 minutes | Part asked first, 20 minutes | Whole conversation, 10 minutes | Whole conversation, 15 minutes | Whole conversation, 20 minutes |
| --- | --- | --- | --- | --- | --- | --- |
| DRY-O-A | 10.1 | 17.1 | 24.1 | 7.2 | 12.6 | 17.9 |
| DRY-O-B | 8.0 | 13.8 | 19.6 | 6.4 | 11.3 | 16.3 |
| DRY-O-C | 9.9 | 16.7 | 23.5 | 7.2 | 12.6 | 17.9 |
| DRY-O-D | 55.7 | 89.1 | 122.4 | 26.4 | 43.1 | 59.8 |
| DRY-P-A | 10.2 | 17.5 | 24.9 | 8.1 | 14.2 | 20.4 |
| DRY-P-B | 11.4 | 19.5 | 27.6 | 8.9 | 15.6 | 22.2 |
| DRY-P-C | 10.7 | 18.4 | 26.1 | 8.4 | 14.8 | 21.2 |
| DRY-P-D | 18.0 | 29.5 | 41.0 | 12.2 | 20.6 | 28.9 |

**DRY-O-A, part by part, in the order asked:**

| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| consent | 1 | 195 | 4 | 68.0 | 66.1 | 1:08 |
| 1 | 2 | 16 | 4 | 6.8 | 5.4 | 1:15 |
| 2 | 6 | 50 | 36 | 31.7 | 15.2 | 1:47 |
| 3 | 3 | 27 | 24 | 19.4 | 8.5 | 2:06 |
| B | 18 | 134 | 91 | 84.5 | 40.9 | 3:30 |
| 4 | 13 | 83 | 85 | 61.2 | 27.8 | 4:32 |
| A | 2 | 30 | 19 | 18.0 | 9.5 | 4:50 |
| C | 4 | 31 | 17 | 16.3 | 8.9 | 5:06 |
| D | 5 | 33 | 28 | 19.8 | 9.8 | 5:26 |
| close | 2 | 14 | 11 | 8.7 | 3.9 | 5:34 |

**DRY-O-B, part by part, in the order asked:**

| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| consent | 1 | 195 | 3 | 68.0 | 66.1 | 1:08 |
| 1 | 2 | 16 | 2 | 6.2 | 5.4 | 1:14 |
| 2 | 8 | 62 | 47 | 39.4 | 18.9 | 1:54 |
| 3 | 3 | 27 | 16 | 15.1 | 8.5 | 2:09 |
| B | 25 | 184 | 82 | 96.5 | 55.7 | 3:45 |
| 4 | 13 | 83 | 74 | 56.3 | 27.9 | 4:42 |
| A | 2 | 30 | 19 | 18.2 | 9.5 | 5:00 |
| C | 4 | 31 | 14 | 14.9 | 8.9 | 5:15 |
| D | 1 | 13 | 4 | 5.3 | 3.7 | 5:20 |
| close | 2 | 14 | 11 | 7.9 | 3.9 | 5:28 |

**DRY-O-C, part by part, in the order asked:**

| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| consent | 1 | 195 | 5 | 68.4 | 66.1 | 1:08 |
| 1 | 2 | 16 | 8 | 8.5 | 5.4 | 1:17 |
| 2 | 7 | 57 | 38 | 34.1 | 17.3 | 1:51 |
| 3 | 3 | 27 | 18 | 17.0 | 8.5 | 2:08 |
| B | 19 | 138 | 55 | 70.1 | 42.1 | 3:18 |
| 4 | 12 | 77 | 63 | 52.7 | 26.0 | 4:11 |
| A | 2 | 30 | 5 | 11.6 | 9.5 | 4:22 |
| C | 4 | 31 | 15 | 15.4 | 8.9 | 4:38 |
| D | 4 | 28 | 14 | 15.0 | 8.3 | 4:53 |
| close | 2 | 14 | 20 | 10.2 | 3.9 | 5:03 |

**DRY-O-D, part by part, in the order asked:**

| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| consent | 1 | 195 | 3 | 67.8 | 66.1 | 1:08 |
| 1 | 2 | 16 | 2 | 6.4 | 5.4 | 1:14 |
| 2 | 3 | 39 | 25 | 22.5 | 11.7 | 1:37 |
| 3 | 1 | 12 | 11 | 8.2 | 3.9 | 1:45 |
| B | 1 | 25 | 1 | 8.0 | 7.3 | 1:53 |
| 4 | 1 | 13 | 12 | 7.8 | 4.0 | 2:01 |
| A | 2 | 30 | 10 | 14.4 | 9.5 | 2:15 |
| C | 4 | 31 | 19 | 16.2 | 8.9 | 2:31 |
| D | 1 | 13 | 4 | 5.3 | 3.7 | 2:37 |
| close | 2 | 14 | 17 | 9.5 | 3.9 | 2:46 |

**DRY-P-A, part by part, in the order asked:**

| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| consent | 1 | 195 | 4 | 68.6 | 66.7 | 1:09 |
| first minute | 2 | 11 | 13 | 7.7 | 3.6 | 1:16 |
| 1 | 1 | 14 | 3 | 7.6 | 6.4 | 1:24 |
| 2 | 1 | 17 | 4 | 7.3 | 5.5 | 1:31 |
| 3 | 7 | 43 | 69 | 40.2 | 14.5 | 2:11 |
| G | 6 | 34 | 20 | 23.2 | 13.2 | 2:35 |
| F | 17 | 174 | 72 | 88.6 | 55.5 | 4:03 |
| 6 | 6 | 42 | 45 | 30.9 | 15.4 | 4:34 |
| 4 | 2 | 10 | 20 | 11.2 | 4.2 | 4:45 |
| 7 | 2 | 26 | 13 | 13.3 | 8.2 | 4:59 |
| E | 2 | 17 | 13 | 10.2 | 5.5 | 5:09 |
| close | 2 | 14 | 22 | 11.1 | 3.9 | 5:20 |

**DRY-P-B, part by part, in the order asked:**

| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| consent | 1 | 195 | 4 | 68.6 | 66.7 | 1:09 |
| first minute | 2 | 11 | 4 | 5.7 | 3.6 | 1:14 |
| 1 | 1 | 14 | 3 | 7.5 | 6.4 | 1:22 |
| 2 | 5 | 39 | 41 | 28.8 | 12.2 | 1:51 |
| 3 | 3 | 32 | 13 | 16.6 | 10.3 | 2:07 |
| G | 1 | 6 | 3 | 2.9 | 1.8 | 2:10 |
| F | 18 | 193 | 81 | 89.1 | 61.2 | 3:39 |
| 6 | 6 | 46 | 40 | 29.6 | 15.6 | 4:09 |
| 4 | 2 | 10 | 22 | 10.9 | 4.2 | 4:20 |
| 7 | 2 | 22 | 3 | 9.1 | 7.5 | 4:29 |
| E | 2 | 17 | 14 | 11.1 | 5.5 | 4:40 |
| close | 2 | 14 | 15 | 9.5 | 3.9 | 4:49 |

**DRY-P-C, part by part, in the order asked:**

| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| consent | 1 | 195 | 3 | 67.8 | 66.7 | 1:08 |
| first minute | 2 | 11 | 7 | 6.5 | 3.6 | 1:14 |
| 1 | 1 | 14 | 2 | 7.4 | 6.4 | 1:22 |
| 2 | 1 | 17 | 1 | 6.1 | 5.5 | 1:28 |
| 3 | 4 | 36 | 42 | 27.7 | 11.5 | 1:56 |
| G | 8 | 56 | 51 | 41.9 | 20.1 | 2:37 |
| F | 16 | 172 | 43 | 76.0 | 54.5 | 3:53 |
| 6 | 6 | 46 | 40 | 33.1 | 15.6 | 4:27 |
| 4 | 2 | 10 | 20 | 11.3 | 4.2 | 4:38 |
| 7 | 2 | 26 | 21 | 16.9 | 8.2 | 4:55 |
| E | 2 | 17 | 17 | 12.3 | 5.5 | 5:07 |
| close | 2 | 14 | 10 | 7.3 | 3.9 | 5:14 |

**DRY-P-D, part by part, in the order asked:**

| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| consent | 1 | 195 | 4 | 68.6 | 66.7 | 1:09 |
| first minute | 2 | 11 | 5 | 5.5 | 3.6 | 1:14 |
| 1 | 1 | 14 | 2 | 7.5 | 6.4 | 1:22 |
| 2 | 3 | 27 | 33 | 19.0 | 8.4 | 1:41 |
| 3 | 4 | 36 | 28 | 22.6 | 11.5 | 2:03 |
| G | 6 | 34 | 14 | 21.1 | 13.2 | 2:24 |
| 5 | 9 | 78 | 44 | 41.9 | 23.3 | 3:06 |
| 4 | 3 | 25 | 19 | 16.4 | 8.7 | 3:23 |
| 7 | 3 | 25 | 15 | 14.6 | 8.7 | 3:37 |
| E | 2 | 17 | 11 | 10.0 | 5.5 | 3:47 |
| close | 2 | 14 | 9 | 7.4 | 3.9 | 3:55 |

## The conversations

### DRY-O-A: owner, the "ordinary" case

*A made-up HVAC owner in Florida with 12 on the payroll. Two shortfalls from unpaid finished jobs, an outside bookkeeper, records kept in accounting software. Trade (HVAC) and state (Florida) come from the tracker row, as they would for a real firm; they are not asked on the call.*

**Before the first question**

- **Me:** the script in `consent.md`, read in full (195 words).
- **Them (made up):** Yes, notes are fine.
- *Written down:* consent_notes yes. The script as I say it now has no question about recording (I don't record calls for now), so consent_recording is no: not asked.

**Question 1**

- **Me:** "How many people are on the payroll right now?"
- **Them (made up):** 12.
- **Me:** "How many offices do you run from?"
- **Them (made up):** Just the one.
- *Written down:* payroll 12 (inside 5 to 20); 1 office

**Question 2**

- **Me:** "Who did your books last month?"
- **Them (made up):** A bookkeeper I use. She has her own little firm.
- **Me:** "Roughly what did that cost you last month?"
- **Them (made up):** $450.
- **Me:** "In the last 12 months, who have you paid to keep your books, or for any other work on your books or your cash numbers?"
- **Them (made up):** Just her, every month. And the accountant at tax time, but that's the tax return.
- *The accountant is someone I haven't written down yet.*
- **Me:** "What was it for?"
- **Them (made up):** The tax return, nothing on the books.
- **Me:** "When was that?"
- **Them (made up):** April.
- **Me:** "How much was it?"
- **Them (made up):** About $900.
- *Written down:* O5: paid an outside bookkeeper $450 last month, and every month, so paidForBooks is yes. The accountant was paid about $900 in April for the tax return, which is not bookkeeping and is written down apart.

**Question 3**

- **Me:** "In the last 12 months, did a finished job pay you late?"
- **Them (made up):** Yes. All the time on the commercial side.
- **Me:** "When was the last time?"
- **Them (made up):** October. A property manager, two rooftop units, 45 days late.
- **Me:** "What did you do about payroll and bills that week?"
- **Them (made up):** Payroll went on the credit line.
- *Written down:* opens B: the last late payer was in October, and payroll went on the credit line that week

**Question B**

- **Me:** "In the last 12 months, how many times were you short for payroll or bills and covered it with a card or a credit line?"
- **Them (made up):** 2 times. October, and back in June.
- *First time.*
- **Me:** "Which month was that?"
- **Them (made up):** October.
- **Me:** "What caused it?"
- **Them (made up):** That property manager not paying for the rooftop job.
- **Me:** "How much were you short by?"
- **Them (made up):** About $11,000.
- **Me:** "How much of that went on the card or the line?"
- **Them (made up):** All of it: $8,000 on the line and $3,000 on the business card.
- **Me:** "Card or credit line?"
- **Them (made up):** Both, as I said.
- **Me:** "How long until it was paid back?"
- **Them (made up):** About 6 weeks.
- **Me:** "What did it cost you in interest or fees?"
- **Them (made up):** Maybe $150 in interest on the line. The card I paid off before any interest, so $0 there.
- **Me:** "Did you lose a supplier discount because of it?"
- **Them (made up):** Yes, I missed the early-pay discount at my supply house.
- **Me:** "About how much?"
- **Them (made up):** Around $300.
- *Second time.*
- **Me:** "Which month was that?"
- **Them (made up):** June.
- **Me:** "What caused it?"
- **Them (made up):** Two commercial jobs we finished in May that hadn't paid.
- **Me:** "How much were you short by?"
- **Them (made up):** About $9,000.
- **Me:** "How much of that went on the card or the line?"
- **Them (made up):** All $9,000.
- **Me:** "Card or credit line?"
- **Them (made up):** The line.
- **Me:** "How long until it was paid back?"
- **Them (made up):** 2 months.
- **Me:** "What did it cost you in interest or fees?"
- **Them (made up):** About $400.
- **Me:** "Did you lose a supplier discount because of it?"
- **Them (made up):** No.
- *Written down:* Gap 1, October: unpaid finished job; short by $11,000; $8,000 on the line and $3,000 on a card (one shortfall, so one gap); interest and fees $150 + $0, lost discount $300. Gap 2, June: unpaid finished jobs; short by $9,000; $9,000 on the line; interest and fees $400, no discount lost.

**Question 4**

- **Me:** "In the last 12 months, was there a week when cash was short?"
- **Them (made up):** Yes, those two times.
- *More than one, so I ask about the most recent.*
- **Me:** "Which week was that?"
- **Them (made up):** The week of October 12.
- **Me:** "When did you first find out?"
- **Them (made up):** That Monday, when I looked at the bank balance before payroll.
- **Me:** "How many days before that week was that?"
- **Them (made up):** 0. It was that week.
- **Me:** "Where did that information come from?"
- **Them (made up):** The bank app.
- **Me:** "Were any customers' invoices unpaid that week?"
- **Them (made up):** Yes, the rooftop job and a couple of small ones.
- **Me:** "Which of them left you short?"
- **Them (made up):** The rooftop job. The small ones wouldn't have mattered.
- **Me:** "When had you sent them?"
- **Them (made up):** August 31.
- **Me:** "When were they due?"
- **Them (made up):** Net 30, so September 30.
- **Me:** "Where were those unpaid invoices recorded at the time?"
- **Them (made up):** In our accounting software. My bookkeeper enters them.
- **Me:** "From what date did they show there as unpaid?"
- **Them (made up):** From August 31, when it was sent.
- **Me:** "What did you do?"
- **Them (made up):** Drew on the line and called the property manager.
- **Me:** "What happened?"
- **Them (made up):** They paid in the middle of November.
- *Written down:* O2: short week began 12 October; found out 0 days before; the rooftop invoice, the one that left them short, was due 30 September, so past due that week; recorded in their own records; shown as unpaid since 31 August, 42 days before.

**Question A**

- **Me:** "Last month, about how much of your sales was paid the day the job was finished?"
- **Them (made up):** Maybe sixty percent. The rest we invoice.
- **Me:** "About how much of your work is for businesses, and how much for homeowners?"
- **Them (made up):** About a third is commercial, property managers mostly. The rest is homeowners.
- *Written down:* about 60% paid on the day; about one third commercial (not scored)

**Question C**

- **Me:** "When did you last see a profit and loss for a finished month?"
- **Them (made up):** Last week.
- **Me:** "Which month was it for?"
- **Them (made up):** October.
- **Me:** "On what date did you see it?"
- **Them (made up):** Around the twentieth of November.
- **Me:** "And the two months before that?"
- **Them (made up):** About the same, three weeks after the month ends.
- *Written down:* sees a P&L about 3 weeks after month end (not scored)

**Question D**

- **Me:** "Tell me about the last time a number in the business surprised you."
- **Them (made up):** The fuel bill in July.
- **Me:** "When did you find out?"
- **Them (made up):** When the report came, in August.
- **Me:** "How did you find out?"
- **Them (made up):** It was on the profit and loss.
- **Me:** "Did anything come of it?"
- **Them (made up):** I changed the routes.
- **Me:** "What did it cost you?"
- **Them (made up):** Maybe a thousand extra that month.
- *Written down:* fuel cost surprise, found a month later (not scored)

**Close**

- **Me:** "Who else should I talk to?"
- **Them (made up):** My bookkeeper, maybe.
- **Me:** "What should I have asked that I didn't?"
- **Them (made up):** How long the commercial customers take to pay.
- *Written down:* one referral offered; no name written

**Where each part of the record comes from:**

| Part of the record | Asked in | Question | Answer (made up) | Read as | Read by |
| --- | --- | --- | --- | --- | --- |
| trade, state | not asked | (the tracker row) | | {"trade":"hvac","state":"FL"} | the list |
| payroll | 1 | "How many people are on the payroll right now?" | 12. | 12 | the program |
| paidForBooks | 2 | "Who did your books last month?" | A bookkeeper I use. She has her own little firm. | true | **by hand** |
| paidForBooks | 2 | "Roughly what did that cost you last month?" | $450. | true | **by hand** |
| paidForBooks | 2 | "In the last 12 months, who have you paid to keep your books, or for any other work on your books or your cash numbers?" | Just her, every month. And the accountant at tax time, but that's the tax return. | true | **by hand** |
| gaps, how many | B | "In the last 12 months, how many times were you short for payroll or bills and covered it with a card or a credit line?" | 2 times. October, and back in June. | 2 | the program |
| gap 1, month | B | "Which month was that?" | October. | "October" | the program |
| gap 1, cause | B | "What caused it?" | That property manager not paying for the rooftop job. | "finished job not yet paid" | **by hand** |
| gap 1, short by | B | "How much were you short by?" | About $11,000. | 11000 | the program |
| gap 1, borrowed | B | "How much of that went on the card or the line?" | All of it: $8,000 on the line and $3,000 on the business card. | [8000,3000] | the program |
| gap 1, interest and fees | B | "What did it cost you in interest or fees?" | Maybe $150 in interest on the line. The card I paid off before any interest, so $0 there. | 150 | the program |
| gap 1, lost discounts | B | "About how much?" | Around $300. | 300 | the program |
| gap 2, month | B | "Which month was that?" | June. | "June" | the program |
| gap 2, cause | B | "What caused it?" | Two commercial jobs we finished in May that hadn't paid. | "finished job not yet paid" | **by hand** |
| gap 2, short by | B | "How much were you short by?" | About $9,000. | 9000 | the program |
| gap 2, borrowed | B | "How much of that went on the card or the line?" | All $9,000. | [9000] | the program |
| gap 2, interest and fees | B | "What did it cost you in interest or fees?" | About $400. | 400 | the program |
| gap 2, lost discounts | B | "Did you lose a supplier discount because of it?" | No. | 0 | the program |
| shortWeek, first day (day of 2026) | 4 | "Which week was that?" | The week of October 12. | 20738 | the program |
| shortWeek.pastDueInvoices | 4 | "When were they due?" | Net 30, so September 30. | true | the program |
| shortWeek.foundOutDaysBefore | 4 | "How many days before that week was that?" | 0. It was that week. | 0 | the program |
| shortWeek.recorded | 4 | "Where were those unpaid invoices recorded at the time?" | In our accounting software. My bookkeeper enters them. | "own records" | **by hand** |
| shortWeek.shownUnpaidDaysBefore | 4 | "From what date did they show there as unpaid?" | From August 31, when it was sent. | 42 | the program |

**The record the scorer read:**

```json
{
  "id": "DRY-O-A",
  "trade": "hvac",
  "state": "FL",
  "payroll": 12,
  "paidForBooks": true,
  "gaps": [
    {
      "month": "October",
      "cause": "finished job not yet paid",
      "shortBy": 11000,
      "borrowed": [
        8000,
        3000
      ],
      "cost": {
        "interestAndFees": 150,
        "lostDiscounts": 300
      }
    },
    {
      "month": "June",
      "cause": "finished job not yet paid",
      "shortBy": 9000,
      "borrowed": [
        9000
      ],
      "cost": {
        "interestAndFees": 400,
        "lostDiscounts": 0
      }
    }
  ],
  "shortWeek": {
    "foundOutDaysBefore": 0,
    "pastDueInvoices": true,
    "recorded": "own records",
    "shownUnpaidDaysBefore": 42
  }
}
```

### DRY-O-B: owner, the "missing" case

*A made-up HVAC owner in Arizona with 8 on the payroll who can't give several of the figures: one gap's size, another gap's cost, and when they first knew cash would be short. Trade (HVAC) and state (Arizona) come from the tracker row.*

**Before the first question**

- **Me:** the script in `consent.md`, read in full (195 words).
- **Them (made up):** Yes, take notes.
- *Written down:* consent_notes yes. The script as I say it now has no question about recording (I don't record calls for now), so consent_recording is no: not asked.

**Question 1**

- **Me:** "How many people are on the payroll right now?"
- **Them (made up):** 8.
- **Me:** "How many offices do you run from?"
- **Them (made up):** One.
- *Written down:* payroll 8 (inside 5 to 20); 1 office

**Question 2**

- **Me:** "Who did your books last month?"
- **Them (made up):** My wife does them.
- **Me:** "Are they on your payroll?"
- **Them (made up):** Yes, she's on the payroll.
- **Me:** "Is keeping the books their main job?"
- **Them (made up):** No. She runs the office, dispatch, everything.
- **Me:** "Roughly what did that cost you last month?"
- **Them (made up):** I couldn't split it out. It's part of her pay.
- **Me:** "In the last 12 months, who have you paid to keep your books, or for any other work on your books or your cash numbers?"
- **Them (made up):** An accounting firm cleaned up the books in the spring.
- **Me:** "What was it for?"
- **Them (made up):** Catch-up. We were four months behind.
- **Me:** "When was that?"
- **Them (made up):** March or April.
- **Me:** "How much was it?"
- **Them (made up):** About $2,200.
- *Written down:* O5: the person who keeps the books is an employee with other duties, which doesn't count; an outside firm was paid about $2,200 for catch-up work in the last 12 months, which does. paidForBooks is yes.

**Question 3**

- **Me:** "In the last 12 months, did a finished job pay you late?"
- **Them (made up):** Yes, a builder we did new-construction installs for.
- **Me:** "When was the last time?"
- **Them (made up):** August.
- **Me:** "What did you do about payroll and bills that week?"
- **Them (made up):** Put the supplier bill on the card.
- *Written down:* opens B: the last late payer was a builder, in August; a supplier bill went on the card

**Question B**

- **Me:** "In the last 12 months, how many times were you short for payroll or bills and covered it with a card or a credit line?"
- **Them (made up):** 3 times, I think.
- *First time.*
- **Me:** "Which month was that?"
- **Them (made up):** August.
- **Me:** "What caused it?"
- **Them (made up):** The builder not paying.
- **Me:** "How much were you short by?"
- **Them (made up):** About $10,000.
- **Me:** "How much of that went on the card or the line?"
- **Them (made up):** All $10,000.
- **Me:** "Card or credit line?"
- **Them (made up):** Card.
- **Me:** "How long until it was paid back?"
- **Them (made up):** About 2 months.
- **Me:** "What did it cost you in interest or fees?"
- **Them (made up):** Around $450 in interest.
- **Me:** "Did you lose a supplier discount because of it?"
- **Them (made up):** No.
- *Second time.*
- **Me:** "Which month was that?"
- **Them (made up):** May.
- **Me:** "What caused it?"
- **Them (made up):** Same builder, an earlier job we'd finished.
- **Me:** "How much were you short by?"
- **Them (made up):** I don't know. I'd have to look.
- **Me:** "How much of that went on the card or the line?"
- **Them (made up):** Maybe $5,000.
- **Me:** "Card or credit line?"
- **Them (made up):** Card.
- **Me:** "How long until it was paid back?"
- **Them (made up):** A month or so.
- **Me:** "What did it cost you in interest or fees?"
- **Them (made up):** About $400, with the fee.
- **Me:** "Did you lose a supplier discount because of it?"
- **Them (made up):** No.
- *Third time.*
- **Me:** "Which month was that?"
- **Them (made up):** February.
- **Me:** "What caused it?"
- **Them (made up):** A commercial job that was done and paid 60 days out.
- **Me:** "How much were you short by?"
- **Them (made up):** $8,000.
- **Me:** "How much of that went on the card or the line?"
- **Them (made up):** All $8,000.
- **Me:** "Card or credit line?"
- **Them (made up):** Card.
- **Me:** "How long until it was paid back?"
- **Them (made up):** 6 weeks.
- **Me:** "What did it cost you in interest or fees?"
- **Them (made up):** I really don't know. It's buried in the statement.
- **Me:** "Did you lose a supplier discount because of it?"
- **Them (made up):** No, we don't get one.
- *Written down:* Gap 1, August: unpaid finished job; short by $10,000; interest and fees $450, no discount lost. Gap 2, May: unpaid finished job; short by "I don't know"; $5,000 on the card, which is the least it can have been and is under $7,500, so its size is unknown; interest and fees $400. Gap 3, February: unpaid finished job; short by $8,000; interest and fees "I really don't know", no discount lost.

**Question 4**

- **Me:** "In the last 12 months, was there a week when cash was short?"
- **Them (made up):** Yes. August was the worst.
- *August is also the most recent.*
- **Me:** "Which week was that?"
- **Them (made up):** The third week of August.
- **Me:** "What date did that week start?"
- **Them (made up):** Monday, August 17.
- **Me:** "When did you first find out?"
- **Them (made up):** I couldn't tell you exactly. It crept up.
- **Me:** "How many days before that week was that?"
- **Them (made up):** I don't know.
- **Me:** "Where did that information come from?"
- **Them (made up):** My wife said the account was low.
- **Me:** "Were any customers' invoices unpaid that week?"
- **Them (made up):** Yes, the builder's.
- *One invoice, so I don't ask which of them left them short.*
- **Me:** "When had you sent them?"
- **Them (made up):** June.
- **Me:** "When were they due?"
- **Them (made up):** 30 days, so the end of July.
- **Me:** "Where were those unpaid invoices recorded at the time?"
- **Them (made up):** In the accounting software.
- **Me:** "From what date did they show there as unpaid?"
- **Them (made up):** Since the end of June, when she sent it.
- **Me:** "What did you do?"
- **Them (made up):** Used the card, and I drove to his office.
- **Me:** "What happened?"
- **Them (made up):** He paid half in September and the rest in October.
- *Written down:* O2: short week began 17 August; when they found out: "I don't know"; the builder's invoice was due at the end of July, so past due that week; recorded in their own records; shown as unpaid since "the end of June", taken at 30 June, the last day it can mean, so at least 48 days before.

**Question A**

- **Me:** "Last month, about how much of your sales was paid the day the job was finished?"
- **Them (made up):** Most of it. We're mostly residential service, card on the day. Maybe eighty percent.
- **Me:** "About how much of your work is for businesses, and how much for homeowners?"
- **Them (made up):** Ten, fifteen percent is commercial.
- *Written down:* about 80% paid on the day; 10 to 15% commercial (not scored)

**Question C**

- **Me:** "When did you last see a profit and loss for a finished month?"
- **Them (made up):** After the clean-up, in April.
- **Me:** "Which month was it for?"
- **Them (made up):** March.
- **Me:** "On what date did you see it?"
- **Them (made up):** Late April.
- **Me:** "And the two months before that?"
- **Them (made up):** They came in the same batch.
- *Written down:* last P&L seen in April, for March (not scored)

**Question D**

- **Me:** "Tell me about the last time a number in the business surprised you."
- **Them (made up):** Nothing comes to mind.
- *Written down:* nothing came to mind (not scored)

**Close**

- **Me:** "Who else should I talk to?"
- **Them (made up):** I can't think of anyone.
- **Me:** "What should I have asked that I didn't?"
- **Them (made up):** Nothing, I think you covered it.
- *Written down:* no referral

**Where each part of the record comes from:**

| Part of the record | Asked in | Question | Answer (made up) | Read as | Read by |
| --- | --- | --- | --- | --- | --- |
| trade, state | not asked | (the tracker row) | | {"trade":"hvac","state":"AZ"} | the list |
| payroll | 1 | "How many people are on the payroll right now?" | 8. | 8 | the program |
| paidForBooks | 2 | "In the last 12 months, who have you paid to keep your books, or for any other work on your books or your cash numbers?" | An accounting firm cleaned up the books in the spring. | true | **by hand** |
| paidForBooks | 2 | "What was it for?" | Catch-up. We were four months behind. | true | **by hand** |
| paidForBooks | 2 | "How much was it?" | About $2,200. | true | **by hand** |
| gaps, how many | B | "In the last 12 months, how many times were you short for payroll or bills and covered it with a card or a credit line?" | 3 times, I think. | 3 | the program |
| gap 1, month | B | "Which month was that?" | August. | "August" | the program |
| gap 1, cause | B | "What caused it?" | The builder not paying. | "finished job not yet paid" | **by hand** |
| gap 1, short by | B | "How much were you short by?" | About $10,000. | 10000 | the program |
| gap 1, borrowed | B | "How much of that went on the card or the line?" | All $10,000. | [10000] | the program |
| gap 1, interest and fees | B | "What did it cost you in interest or fees?" | Around $450 in interest. | 450 | the program |
| gap 1, lost discounts | B | "Did you lose a supplier discount because of it?" | No. | 0 | the program |
| gap 2, month | B | "Which month was that?" | May. | "May" | the program |
| gap 2, cause | B | "What caused it?" | Same builder, an earlier job we'd finished. | "finished job not yet paid" | **by hand** |
| gap 2, short by | B | "How much were you short by?" | I don't know. I'd have to look. | null | the program |
| gap 2, borrowed | B | "How much of that went on the card or the line?" | Maybe $5,000. | [5000] | the program |
| gap 2, interest and fees | B | "What did it cost you in interest or fees?" | About $400, with the fee. | 400 | the program |
| gap 2, lost discounts | B | "Did you lose a supplier discount because of it?" | No. | 0 | the program |
| gap 3, month | B | "Which month was that?" | February. | "February" | the program |
| gap 3, cause | B | "What caused it?" | A commercial job that was done and paid 60 days out. | "finished job not yet paid" | **by hand** |
| gap 3, short by | B | "How much were you short by?" | $8,000. | 8000 | the program |
| gap 3, borrowed | B | "How much of that went on the card or the line?" | All $8,000. | [8000] | the program |
| gap 3, interest and fees | B | "What did it cost you in interest or fees?" | I really don't know. It's buried in the statement. | null | the program |
| gap 3, lost discounts | B | "Did you lose a supplier discount because of it?" | No, we don't get one. | 0 | the program |
| shortWeek, first day (day of 2026) | 4 | "What date did that week start?" | Monday, August 17. | 20682 | the program |
| shortWeek.pastDueInvoices | 4 | "When were they due?" | 30 days, so the end of July. | true | the program |
| shortWeek.foundOutDaysBefore | 4 | "How many days before that week was that?" | I don't know. | null | the program |
| shortWeek.recorded | 4 | "Where were those unpaid invoices recorded at the time?" | In the accounting software. | "own records" | **by hand** |
| shortWeek.shownUnpaidDaysBefore | 4 | "From what date did they show there as unpaid?" | Since the end of June, when she sent it. | 48 | the program |

**The record the scorer read:**

```json
{
  "id": "DRY-O-B",
  "trade": "hvac",
  "state": "AZ",
  "payroll": 8,
  "paidForBooks": true,
  "gaps": [
    {
      "month": "August",
      "cause": "finished job not yet paid",
      "shortBy": 10000,
      "borrowed": [
        10000
      ],
      "cost": {
        "interestAndFees": 450,
        "lostDiscounts": 0
      }
    },
    {
      "month": "May",
      "cause": "finished job not yet paid",
      "shortBy": null,
      "borrowed": [
        5000
      ],
      "cost": {
        "interestAndFees": 400,
        "lostDiscounts": 0
      }
    },
    {
      "month": "February",
      "cause": "finished job not yet paid",
      "shortBy": 8000,
      "borrowed": [
        8000
      ],
      "cost": {
        "interestAndFees": null,
        "lostDiscounts": 0
      }
    }
  ],
  "shortWeek": {
    "foundOutDaysBefore": null,
    "pastDueInvoices": true,
    "recorded": "own records",
    "shownUnpaidDaysBefore": 48
  }
}
```

### DRY-O-C: owner, the "mixed" case

*A made-up HVAC owner in Florida with 15 on the payroll. One gap with a known low cost, one with an unknown cost, one from a broken truck; saw the short week coming three weeks ahead; books kept by an office manager among other duties. Trade (HVAC) and state (Florida) come from the tracker row.*

**Before the first question**

- **Me:** the script in `consent.md`, read in full (195 words).
- **Them (made up):** Yes, go ahead with notes.
- *Written down:* consent_notes yes. The script as I say it now has no question about recording (I don't record calls for now), so consent_recording is no: not asked.

**Question 1**

- **Me:** "How many people are on the payroll right now?"
- **Them (made up):** 15.
- **Me:** "How many offices do you run from?"
- **Them (made up):** Two, the shop and a small office.
- *Written down:* payroll 15 (inside 5 to 20); 2 sites

**Question 2**

- **Me:** "Who did your books last month?"
- **Them (made up):** Our office manager.
- *An office manager is on the payroll, so I don't ask.*
- **Me:** "Is keeping the books their main job?"
- **Them (made up):** No, it's one of ten things she does.
- **Me:** "Roughly what did that cost you last month?"
- **Them (made up):** Nothing extra. It's in her salary.
- **Me:** "In the last 12 months, who have you paid to keep your books, or for any other work on your books or your cash numbers?"
- **Them (made up):** No one for the books. The accountant does the tax return, that's it.
- **Me:** "What was it for?"
- **Them (made up):** The tax return only.
- **Me:** "When was that?"
- **Them (made up):** Last spring.
- **Me:** "How much was it?"
- **Them (made up):** Around $1,200.
- *Written down:* O5: books kept by an employee with other duties; nobody was paid for bookkeeping, catch-up or a cash forecast. paidForBooks is no. The tax return (about $1,200) is written down apart.

**Question 3**

- **Me:** "In the last 12 months, did a finished job pay you late?"
- **Them (made up):** Yes. A school district job, 90 days.
- **Me:** "When was the last time?"
- **Them (made up):** September.
- **Me:** "What did you do about payroll and bills that week?"
- **Them (made up):** We had the cash, barely. I held two supplier bills.
- *Written down:* opens B: the last late payer was a school district, in September; covered that week by holding supplier bills, not by borrowing

**Question B**

- **Me:** "In the last 12 months, how many times were you short for payroll or bills and covered it with a card or a credit line?"
- **Them (made up):** 3.
- *First time.*
- **Me:** "Which month was that?"
- **Them (made up):** July.
- **Me:** "What caused it?"
- **Them (made up):** A general contractor sitting on our invoice for a finished job.
- **Me:** "How much were you short by?"
- **Them (made up):** $12,000.
- **Me:** "How much of that went on the card or the line?"
- **Them (made up):** All $12,000.
- **Me:** "Card or credit line?"
- **Them (made up):** The line.
- **Me:** "How long until it was paid back?"
- **Them (made up):** 3 weeks.
- **Me:** "What did it cost you in interest or fees?"
- **Them (made up):** About $90.
- **Me:** "Did you lose a supplier discount because of it?"
- **Them (made up):** No.
- *Second time.*
- **Me:** "Which month was that?"
- **Them (made up):** April.
- **Me:** "What caused it?"
- **Them (made up):** The same thing, a finished job that hadn't paid.
- **Me:** "How much were you short by?"
- **Them (made up):** $9,000.
- **Me:** "How much of that went on the card or the line?"
- **Them (made up):** All $9,000.
- **Me:** "Card or credit line?"
- **Them (made up):** The line.
- **Me:** "How long until it was paid back?"
- **Them (made up):** A couple of months.
- **Me:** "What did it cost you in interest or fees?"
- **Them (made up):** No idea.
- **Me:** "Did you lose a supplier discount because of it?"
- **Them (made up):** No.
- *Third time.*
- **Me:** "Which month was that?"
- **Them (made up):** January.
- **Me:** "What caused it?"
- **Them (made up):** A truck's transmission went. Nothing to do with customers.
- *Another cause, so I write it down and stop there: its size and cost feed no test.*
- *Written down:* Gap 1, July: unpaid finished job; short by $12,000; interest and fees about $90, taken at $90, and no discount lost, so both parts are stated. Gap 2, April: unpaid finished job; short by $9,000; interest and fees "no idea", no discount lost. January: a truck repair, not an O1 gap.

**Question 4**

- **Me:** "In the last 12 months, was there a week when cash was short?"
- **Them (made up):** Yes, September, with the school job.
- **Me:** "Which week was that?"
- **Them (made up):** The week of September 28.
- **Me:** "When did you first find out?"
- **Them (made up):** Early in the month. I could see it coming.
- **Me:** "How many days before that week was that?"
- **Them (made up):** About 20 days.
- **Me:** "Where did that information come from?"
- **Them (made up):** The receivables report our office manager prints.
- **Me:** "Were any customers' invoices unpaid that week?"
- **Them (made up):** Yes, the school district's.
- *One invoice, so I don't ask which of them left them short.*
- **Me:** "When had you sent them?"
- **Them (made up):** June 30.
- **Me:** "When were they due?"
- **Them (made up):** July 30.
- **Me:** "Where were those unpaid invoices recorded at the time?"
- **Them (made up):** In our accounting system.
- **Me:** "From what date did they show there as unpaid?"
- **Them (made up):** From June 30, the day we sent it.
- **Me:** "What did you do?"
- **Them (made up):** Held two supplier bills for a few weeks.
- **Me:** "What happened?"
- **Them (made up):** The district paid in October.
- *Written down:* O2: short week began 28 September; found out about 20 days before; the invoice was due 30 July, so past due that week; recorded in their own records; shown as unpaid since 30 June, 90 days before.

**Question A**

- **Me:** "Last month, about how much of your sales was paid the day the job was finished?"
- **Them (made up):** About half.
- **Me:** "About how much of your work is for businesses, and how much for homeowners?"
- **Them (made up):** Half and half.
- *Written down:* about half paid on the day; half commercial (not scored)

**Question C**

- **Me:** "When did you last see a profit and loss for a finished month?"
- **Them (made up):** I get one every month.
- **Me:** "Which month was it for?"
- **Them (made up):** October.
- **Me:** "On what date did you see it?"
- **Them (made up):** About the tenth of November.
- **Me:** "And the two months before that?"
- **Them (made up):** Same, around the tenth.
- *Written down:* sees a P&L about 10 days after month end (not scored)

**Question D**

- **Me:** "Tell me about the last time a number in the business surprised you."
- **Them (made up):** Our warranty callbacks last quarter.
- **Me:** "When did you find out?"
- **Them (made up):** In October.
- **Me:** "How did you find out?"
- **Them (made up):** I counted the tickets myself.
- **Me:** "Did anything come of it?"
- **Them (made up):** Not yet.
- *Written down:* warranty callbacks, counted by hand (not scored)

**Close**

- **Me:** "Who else should I talk to?"
- **Them (made up):** A friend who runs a plumbing shop. I'd have to ask him first.
- **Me:** "What should I have asked that I didn't?"
- **Them (made up):** What the slow payers have in common.
- *Written down:* one referral offered; no name written

**Where each part of the record comes from:**

| Part of the record | Asked in | Question | Answer (made up) | Read as | Read by |
| --- | --- | --- | --- | --- | --- |
| trade, state | not asked | (the tracker row) | | {"trade":"hvac","state":"FL"} | the list |
| payroll | 1 | "How many people are on the payroll right now?" | 15. | 15 | the program |
| paidForBooks | 2 | "Who did your books last month?" | Our office manager. | false | **by hand** |
| paidForBooks | 2 | "Is keeping the books their main job?" | No, it's one of ten things she does. | false | **by hand** |
| paidForBooks | 2 | "In the last 12 months, who have you paid to keep your books, or for any other work on your books or your cash numbers?" | No one for the books. The accountant does the tax return, that's it. | false | **by hand** |
| gaps, how many | B | "In the last 12 months, how many times were you short for payroll or bills and covered it with a card or a credit line?" | 3. | 3 | the program |
| gap 1, month | B | "Which month was that?" | July. | "July" | the program |
| gap 1, cause | B | "What caused it?" | A general contractor sitting on our invoice for a finished job. | "finished job not yet paid" | **by hand** |
| gap 1, short by | B | "How much were you short by?" | $12,000. | 12000 | the program |
| gap 1, borrowed | B | "How much of that went on the card or the line?" | All $12,000. | [12000] | the program |
| gap 1, interest and fees | B | "What did it cost you in interest or fees?" | About $90. | 90 | the program |
| gap 1, lost discounts | B | "Did you lose a supplier discount because of it?" | No. | 0 | the program |
| gap 2, month | B | "Which month was that?" | April. | "April" | the program |
| gap 2, cause | B | "What caused it?" | The same thing, a finished job that hadn't paid. | "finished job not yet paid" | **by hand** |
| gap 2, short by | B | "How much were you short by?" | $9,000. | 9000 | the program |
| gap 2, borrowed | B | "How much of that went on the card or the line?" | All $9,000. | [9000] | the program |
| gap 2, interest and fees | B | "What did it cost you in interest or fees?" | No idea. | null | the program |
| gap 2, lost discounts | B | "Did you lose a supplier discount because of it?" | No. | 0 | the program |
| gap 3, month | B | "Which month was that?" | January. | "January" | the program |
| gap 3, cause | B | "What caused it?" | A truck's transmission went. Nothing to do with customers. | "other" | **by hand** |
| shortWeek, first day (day of 2026) | 4 | "Which week was that?" | The week of September 28. | 20724 | the program |
| shortWeek.pastDueInvoices | 4 | "When were they due?" | July 30. | true | the program |
| shortWeek.foundOutDaysBefore | 4 | "How many days before that week was that?" | About 20 days. | 20 | the program |
| shortWeek.recorded | 4 | "Where were those unpaid invoices recorded at the time?" | In our accounting system. | "own records" | **by hand** |
| shortWeek.shownUnpaidDaysBefore | 4 | "From what date did they show there as unpaid?" | From June 30, the day we sent it. | 90 | the program |

**The record the scorer read:**

```json
{
  "id": "DRY-O-C",
  "trade": "hvac",
  "state": "FL",
  "payroll": 15,
  "paidForBooks": false,
  "gaps": [
    {
      "month": "July",
      "cause": "finished job not yet paid",
      "shortBy": 12000,
      "borrowed": [
        12000
      ],
      "cost": {
        "interestAndFees": 90,
        "lostDiscounts": 0
      }
    },
    {
      "month": "April",
      "cause": "finished job not yet paid",
      "shortBy": 9000,
      "borrowed": [
        9000
      ],
      "cost": {
        "interestAndFees": null,
        "lostDiscounts": 0
      }
    },
    {
      "month": "January",
      "cause": "other",
      "shortBy": null,
      "borrowed": [],
      "cost": {
        "interestAndFees": null,
        "lostDiscounts": null
      }
    }
  ],
  "shortWeek": {
    "foundOutDaysBefore": 20,
    "pastDueInvoices": true,
    "recorded": "own records",
    "shownUnpaidDaysBefore": 90
  }
}
```

### DRY-O-D: owner, the "no gap" case

*A made-up HVAC owner in Arizona with 6 on the payroll. No finished job paid late, no shortfall covered with a card or a credit line, no short week; keeps the books alone, in software. Trade (HVAC) and state (Arizona) come from the tracker row.*

**Before the first question**

- **Me:** the script in `consent.md`, read in full (195 words).
- **Them (made up):** Yes, that's fine.
- *Written down:* consent_notes yes. The script as I say it now has no question about recording (I don't record calls for now), so consent_recording is no: not asked.

**Question 1**

- **Me:** "How many people are on the payroll right now?"
- **Them (made up):** 6.
- **Me:** "How many offices do you run from?"
- **Them (made up):** One.
- *Written down:* payroll 6 (inside 5 to 20); 1 office

**Question 2**

- **Me:** "Who did your books last month?"
- **Them (made up):** I do them myself, in the evenings.
- **Me:** "Roughly what did that cost you last month?"
- **Them (made up):** Nothing. Just my time, and the software subscription.
- **Me:** "In the last 12 months, who have you paid to keep your books, or for any other work on your books or your cash numbers?"
- **Them (made up):** No one. I pay for the accounting software, that's all.
- *Written down:* O5: the owner keeps the books unpaid; software alone doesn't count; no one was paid in the last 12 months. paidForBooks is no.

**Question 3**

- **Me:** "In the last 12 months, did a finished job pay you late?"
- **Them (made up):** No. We're nearly all residential, paid by card on the day.
- *No late payer, so I write that down and go on to B, whose first question is still asked.*
- *Written down:* no finished job paid late in the last 12 months

**Question B**

- **Me:** "In the last 12 months, how many times were you short for payroll or bills and covered it with a card or a credit line?"
- **Them (made up):** None.
- *None, so I write that down and go to question 4.*
- *Written down:* no shortfall covered with a card or a credit line in the last 12 months: no gaps

**Question 4**

- **Me:** "In the last 12 months, was there a week when cash was short?"
- **Them (made up):** No. Summer is busy and we keep a cushion for the winter.
- *No short week, so I write that down and go to A.*
- *Written down:* O2: no short week in the last 12 months

**Question A**

- **Me:** "Last month, about how much of your sales was paid the day the job was finished?"
- **Them (made up):** Nearly all of it. Maybe 95 percent.
- **Me:** "About how much of your work is for businesses, and how much for homeowners?"
- **Them (made up):** Almost all homeowners.
- *Written down:* about 95% paid on the day; almost all homeowners (not scored)

**Question C**

- **Me:** "When did you last see a profit and loss for a finished month?"
- **Them (made up):** I pull one up myself most months.
- **Me:** "Which month was it for?"
- **Them (made up):** October.
- **Me:** "On what date did you see it?"
- **Them (made up):** Sometime in the middle of November.
- **Me:** "And the two months before that?"
- **Them (made up):** Some months I skip it.
- *Written down:* pulls a P&L from the software about 2 weeks after month end, not every month (not scored)

**Question D**

- **Me:** "Tell me about the last time a number in the business surprised you."
- **Them (made up):** Nothing comes to mind.
- *Written down:* nothing came to mind (not scored)

**Close**

- **Me:** "Who else should I talk to?"
- **Them (made up):** I can't think of anyone.
- **Me:** "What should I have asked that I didn't?"
- **Them (made up):** Whether I'd pay someone to do the books. I've thought about it.
- *Written down:* no referral

**Where each part of the record comes from:**

| Part of the record | Asked in | Question | Answer (made up) | Read as | Read by |
| --- | --- | --- | --- | --- | --- |
| trade, state | not asked | (the tracker row) | | {"trade":"hvac","state":"AZ"} | the list |
| payroll | 1 | "How many people are on the payroll right now?" | 6. | 6 | the program |
| paidForBooks | 2 | "Who did your books last month?" | I do them myself, in the evenings. | false | **by hand** |
| paidForBooks | 2 | "In the last 12 months, who have you paid to keep your books, or for any other work on your books or your cash numbers?" | No one. I pay for the accounting software, that's all. | false | **by hand** |
| gaps, how many | B | "In the last 12 months, how many times were you short for payroll or bills and covered it with a card or a credit line?" | None. | 0 | the program |
| shortWeek | 4 | "In the last 12 months, was there a week when cash was short?" | No. Summer is busy and we keep a cushion for the winter. | "none" | the program |

**The record the scorer read:**

```json
{
  "id": "DRY-O-D",
  "trade": "hvac",
  "state": "AZ",
  "payroll": 6,
  "paidForBooks": false,
  "gaps": [],
  "shortWeek": "none"
}
```

### DRY-P-A: practice, the "ordinary" case

*A made-up US practice with 4 staff that closes the books every month for 8 contractor clients, was late for at least half of them in two of the last three months, turned 3 away for lack of room, and tried a team abroad two years ago. That the practice is in the US comes from the tracker row.*

**Before the first question**

- **Me:** the script in `consent.md`, read in full (195 words).
- **Them (made up):** Yes, notes are fine.
- *Written down:* consent_notes yes. The script as I say it now has no question about recording (I don't record calls for now), so consent_recording is no: not asked.

**First minute**

- **Me:** "How many people work at your firm?"
- **Them (made up):** 4, with me.
- **Me:** "What's your role there?"
- **Them (made up):** I'm the owner. I still do some of the closes.
- *Written down:* staff 4 (inside 1 to 10); owner

**Question 1**

- **Me:** "About how many of your clients are contractors, such as HVAC, plumbing or electrical?"
- **Them (made up):** Maybe a dozen.
- *Written down:* about 12 contractor clients (B4, not scored)

**Question 2**

- **Me:** "In the last 12 months, did anyone outside your firm work on a client's books for you?"
- **Them (made up):** No. All in house.
- *Written down:* no work outside the firm in the last 12 months, so none outside the US in those 12 months and no close handed over

**Question 3**

- **Me:** "Which software or AI tools did you use on last month's closes?"
- **Them (made up):** Our accounting software, and a receipt-capture app.
- **Me:** "What did it do?"
- **Them (made up):** The accounting software is the ledger. Everything is in it.
- **Me:** "What did it do?"
- **Them (made up):** The app reads the receipts clients photograph and puts them into the ledger.
- **Me:** "Is there any other software or AI tool you tried on the closes and stopped using?"
- **Them (made up):** Yes, an AI add-on that categorizes transactions.
- **Me:** "Which one?"
- **Them (made up):** One that plugs into our accounting software. I'd rather not name it.
- **Me:** "When was that?"
- **Them (made up):** March to May.
- **Me:** "What happened?"
- **Them (made up):** It kept putting materials in the wrong accounts, so we went back to doing it by hand.
- *Written down:* two tools in use; one AI add-on tried from March to May and dropped (written down here, not asked about again in G)

**Question G**

- *The accounting software.*
- **Me:** "When did you start using it?"
- **Them (made up):** Since I opened the firm.
- *Always used: no before-and-since questions for it.*
- *The receipt-capture app.*
- **Me:** "When did you start using it?"
- **Them (made up):** About 2 years ago.
- **Me:** "Before that, were contractor clients' books finished after their date?"
- **Them (made up):** Yes, often.
- **Me:** "And since?"
- **Them (made up):** Yes, still, some months.
- **Me:** "Before that, had you turned away new clients?"
- **Them (made up):** Yes.
- **Me:** "And since?"
- **Them (made up):** Yes, 3 this year.
- *Neither changed, so the last two questions of G aren't asked.*
- *Written down:* P4: accounting software always used; receipt app in use about 24 months, late before and since, turned away before and since. No tool has ended both.

**Question F**

- **Me:** "How many contractor clients do you close the books for every month?"
- **Them (made up):** 8. The other 4 are quarterly.
- **Me:** "Over the last three months, what date did you give them for the books?"
- **Them (made up):** The 15th of the following month, all of them.
- **Me:** "How many contractor clients did you close the books for last month?"
- **Them (made up):** 7.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** Let me look. 4.
- **Me:** "Is any contractor client's close that was due that month still not finished?"
- **Them (made up):** Yes.
- **Me:** "How many?"
- **Them (made up):** 1. A plumbing client, we're still waiting on their receipts.
- **Me:** "How many did you close the books for in the month before?"
- **Them (made up):** 8.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** 4.
- **Me:** "Is any contractor client's close that was due that month still not finished?"
- **Them (made up):** No.
- **Me:** "And in the month before that?"
- **Them (made up):** 8 again.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** 2.
- **Me:** "Is any contractor client's close that was due that month still not finished?"
- **Them (made up):** No.
- **Me:** "In the last 12 months, did you turn away a new bookkeeping client?"
- **Them (made up):** Yes.
- **Me:** "How many?"
- **Them (made up):** 4.
- **Me:** "What was the reason?"
- **Them (made up):** No room, for 3 of them. The fourth was a restaurant, and we don't do restaurants.
- **Me:** "What does a client like that pay you a year?"
- **Them (made up):** The first, about $4,800. The second, $6,000. The third was small, $3,600.
- **Me:** "Did you put any off to a later start?"
- **Them (made up):** Yes, one, to January.
- *Written down:* P1: 8 monthly contractor clients (in the group); one promised date for all, no client without a date; last month 7 closed, 4 of them late, and 1 close still not finished, so 5 late of 8; then 4 of 8 and 2 of 8; 4 turned away, 3 of them for lack of room; fees $4,800, $6,000 and $3,600 a year; 1 put off (not a turn-away).

**Question 6**

- **Me:** "Have you ever looked at sending bookkeeping work outside the US?"
- **Them (made up):** Yes.
- **Me:** "When was that?"
- **Them (made up):** 2 years ago.
- **Me:** "What happened?"
- **Them (made up):** We tried a team overseas on 3 clients for about 4 months.
- **Me:** "What decided it?"
- **Them (made up):** I was spending more time fixing their work than it would have taken to do it myself.
- **Me:** "What happened just before you stopped?"
- **Them (made up):** A client's sales tax got booked to income two months running.
- **Me:** "Has a client's contract, an insurer or a rule ever stopped you sending work outside the US?"
- **Them (made up):** No.
- *Written down:* P5: looked and tried, two years ago (before the 12 months question 2 asks about, so the practice is in the group); own reason is the time to review and fix the work, which is about the work itself; no bar.

**Question 4**

- **Me:** "Which client's close took longest last month?"
- **Them (made up):** A plumbing contractor with three crews.
- **Me:** "Why was that?"
- **Them (made up):** Job costing. Their receipts come in late and nothing is tagged to a job.
- *F has been asked, so its 12-month question takes the place of the turn-away follow-up here.*
- *Written down:* longest close: job costing with late, untagged receipts (not scored)

**Question 7**

- **Me:** "In the last 12 months, has work prepared by AI gone into a client's books at your firm?"
- **Them (made up):** Only that add-on in the spring.
- **Me:** "What did you check before it went out?"
- **Them (made up):** Every category it picked, against the receipt.
- *Written down:* AI-prepared work went in for about 3 months, every line checked (P9, not scored)

**Question E**

- **Me:** "Think of the last contractor client whose books went out later than planned."
- **Them (made up):** The plumbing one, last month.
- **Me:** "What held it up?"
- **Them (made up):** Waiting on their receipts and the job list.
- *Written down:* last late close held up by the client's receipts (not scored)

**Close**

- **Me:** "Who else should I talk to?"
- **Them (made up):** There's a bookkeepers' group I'm in. I could mention it there.
- **Me:** "What should I have asked that I didn't?"
- **Them (made up):** How much of the delay is the client's fault, not ours.
- *Written down:* offered to mention it in a group; no name written

**Where each part of the record comes from:**

| Part of the record | Asked in | Question | Answer (made up) | Read as | Read by |
| --- | --- | --- | --- | --- | --- |
| inUS | not asked | (the tracker row) | | {"inUS":true} | the list |
| staff | first minute | "How many people work at your firm?" | 4, with me. | 4 | the program |
| workSentOutsideUS | 2 | "In the last 12 months, did anyone outside your firm work on a client's books for you?" | No. All in house. | false | the program |
| handedOverAWholeClose | 2 | "In the last 12 months, did anyone outside your firm work on a client's books for you?" | No. All in house. | false | the program |
| tool 1, months in use | G | "When did you start using it?" | Since I opened the firm. | null | the program |
| tool 2, months in use | G | "When did you start using it?" | About 2 years ago. | 24 | the program |
| tool 2, late before | G | "Before that, were contractor clients' books finished after their date?" | Yes, often. | true | the program |
| tool 2, late since | G | "And since?" | Yes, still, some months. | true | the program |
| tool 2, turned away before | G | "Before that, had you turned away new clients?" | Yes. | true | the program |
| tool 2, turned away since | G | "And since?" | Yes, 3 this year. | true | the program |
| monthlyContractorClients | F | "How many contractor clients do you close the books for every month?" | 8. The other 4 are quarterly. | 8 | the program |
| last month, closed | F | "How many contractor clients did you close the books for last month?" | 7. | 7 | the program |
| last month, finished after the date | F | "For how many of them were the books finished after that client's date?" | Let me look. 4. | 4 | the program |
| last month, still not finished | F | "How many?" | 1. A plumbing client, we're still waiting on their receipts. | 1 | the program |
| the month before, closed | F | "How many did you close the books for in the month before?" | 8. | 8 | the program |
| the month before, finished after the date | F | "For how many of them were the books finished after that client's date?" | 4. | 4 | the program |
| the month before, still not finished | F | "Is any contractor client's close that was due that month still not finished?" | No. | 0 | the program |
| the month before that, closed | F | "And in the month before that?" | 8 again. | 8 | the program |
| the month before that, finished after the date | F | "For how many of them were the books finished after that client's date?" | 2. | 2 | the program |
| the month before that, still not finished | F | "Is any contractor client's close that was due that month still not finished?" | No. | 0 | the program |
| turned away, all reasons | F | "How many?" | 4. | 4 | the program |
| turned away, the reason is no room | F | "What was the reason?" | No room, for 3 of them. The fourth was a restaurant, and we don't do restaurants. | true | **by hand** |
| turnedAwayForRoom | F | "What was the reason?" | No room, for 3 of them. The fourth was a restaurant, and we don't do restaurants. | 3 | the program |
| fees | F | "What does a client like that pay you a year?" | The first, about $4,800. The second, $6,000. The third was small, $3,600. | [4800,6000,3600] | the program |
| p5.bar | 6 | "Has a client's contract, an insurer or a rule ever stopped you sending work outside the US?" | No. | "none" | the program |
| p5.looked | 6 | "Have you ever looked at sending bookkeeping work outside the US?" | Yes. | true | the program |
| p5.reason | 6 | "What decided it?" | I was spending more time fixing their work than it would have taken to do it myself. | "the work" | **by hand** |

**The record the scorer read:**

```json
{
  "id": "DRY-P-A",
  "inUS": true,
  "staff": 4,
  "monthlyContractorClients": 8,
  "workSentOutsideUS": false,
  "handedOverAWholeClose": false,
  "months": [
    {
      "clients": 8,
      "late": 5,
      "noDate": 0
    },
    {
      "clients": 8,
      "late": 4,
      "noDate": 0
    },
    {
      "clients": 8,
      "late": 2,
      "noDate": 0
    }
  ],
  "turnedAwayForRoom": 3,
  "fees": [
    4800,
    6000,
    3600
  ],
  "tools": [
    {
      "kind": "accounting software, always used",
      "monthsInUse": null,
      "lateBefore": null,
      "lateSince": null,
      "turnedAwayBefore": null,
      "turnedAwaySince": null,
      "newClientsAskedSince": null,
      "putDownToTool": null
    },
    {
      "kind": "receipt-capture app",
      "monthsInUse": 24,
      "lateBefore": true,
      "lateSince": true,
      "turnedAwayBefore": true,
      "turnedAwaySince": true,
      "newClientsAskedSince": null,
      "putDownToTool": null
    }
  ],
  "p5": {
    "looked": true,
    "reason": "the work",
    "bar": "none"
  }
}
```

### DRY-P-B: practice, the "missing" case

*A made-up solo bookkeeper in the US with 6 monthly contractor clients who gives most clients no date, can't give the count for one month or a fee for one client turned away, and half remembers a clause in one client's contract. That the practice is in the US comes from the tracker row.*

**Before the first question**

- **Me:** the script in `consent.md`, read in full (195 words).
- **Them (made up):** Yes, that's all fine.
- *Written down:* consent_notes yes. The script as I say it now has no question about recording (I don't record calls for now), so consent_recording is no: not asked.

**First minute**

- **Me:** "How many people work at your firm?"
- **Them (made up):** 1. Just me.
- **Me:** "What's your role there?"
- **Them (made up):** Everything.
- *Written down:* staff 1 (inside 1 to 10)

**Question 1**

- **Me:** "About how many of your clients are contractors, such as HVAC, plumbing or electrical?"
- **Them (made up):** Seven or eight.
- *Written down:* 7 or 8 contractor clients (B4, not scored)

**Question 2**

- **Me:** "In the last 12 months, did anyone outside your firm work on a client's books for you?"
- **Them (made up):** Yes, another bookkeeper helped me in tax season.
- **Me:** "Where were they based?"
- **Them (made up):** Here in the US. Two towns over.
- **Me:** "What did they do for you?"
- **Them (made up):** She took over two clients' monthly books completely for three months.
- **Me:** "Was that for a contractor client?"
- **Them (made up):** Yes, one of them, an electrician.
- **Me:** "Did you pay them for it?"
- **Them (made up):** Yes. I paid her by the client, each month.
- *Written down:* help from a bookkeeper in the US, so no work sent outside the US and the practice stays in the group; a contractor client's monthly books were handed over start to finish, and paid for

**Question 3**

- **Me:** "Which software or AI tools did you use on last month's closes?"
- **Them (made up):** Just the accounting software.
- **Me:** "What did it do?"
- **Them (made up):** It's where the books live. Bank feeds, reports.
- **Me:** "Is there any other software or AI tool you tried on the closes and stopped using?"
- **Them (made up):** No.
- *Written down:* one tool in use; none tried and dropped

**Question G**

- **Me:** "When did you start using it?"
- **Them (made up):** From day one.
- *Always used: no before-and-since questions for it.*
- *Written down:* P4: accounting software always used. No tool has ended both.

**Question F**

- **Me:** "How many contractor clients do you close the books for every month?"
- **Them (made up):** 6.
- **Me:** "Over the last three months, what date did you give them for the books?"
- **Them (made up):** I don't really give a date.
- **Me:** "In those three months, did that client expect the books by a certain date?"
- **Them (made up):** 4 of them want it by the 10th, for their bank. The other 2, no.
- *They have said the date, so "What date?" isn't asked.*
- **Me:** "How many of them have no date?"
- **Them (made up):** 2. The same 2 every month.
- **Me:** "How many contractor clients did you close the books for last month?"
- **Them (made up):** 6.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** 3 of the 4 with a date.
- **Me:** "Is any contractor client's close that was due that month still not finished?"
- **Them (made up):** No.
- **Me:** "How many did you close the books for in the month before?"
- **Them (made up):** 6.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** I'd have to look that up. I don't have it here.
- **Me:** "Is any contractor client's close that was due that month still not finished?"
- **Them (made up):** No, they all went out.
- **Me:** "And in the month before that?"
- **Them (made up):** 6.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** 1.
- **Me:** "Is any contractor client's close that was due that month still not finished?"
- **Them (made up):** No.
- **Me:** "In the last 12 months, did you turn away a new bookkeeping client?"
- **Them (made up):** Yes.
- **Me:** "How many?"
- **Them (made up):** 2.
- **Me:** "What was the reason?"
- **Them (made up):** No room, both times.
- **Me:** "What does a client like that pay you a year?"
- **Them (made up):** The first would have been about $5,000. The second, I never got as far as a price.
- **Me:** "Did you put any off to a later start?"
- **Them (made up):** No.
- *Written down:* P1: 6 monthly contractor clients (in the group); 4 with an expected date, 2 with no date, who stay in each month's count as on time; late for 3 of 6 last month, "I'd have to look that up" for the month before, 1 of 6 before that; no close still unfinished; 2 turned away for lack of room; fees $5,000 and "never got as far as a price".

**Question 6**

- **Me:** "Have you ever looked at sending bookkeeping work outside the US?"
- **Them (made up):** No.
- *I write "never considered".*
- **Me:** "Has a client's contract, an insurer or a rule ever stopped you sending work outside the US?"
- **Them (made up):** I think one client's contract says something about data staying in the country.
- **Me:** "Which one?"
- **Them (made up):** A client's contract.
- **Me:** "What did it say?"
- **Them (made up):** I'd have to read it again. I don't remember the wording.
- **Me:** "Is it still in force?"
- **Them (made up):** I don't know if that job is still going.
- **Me:** "Which of your clients does it cover?"
- **Them (made up):** Just that one.
- *Written down:* P5: never considered; a bar they can't describe, don't know is in force, and that covers one client, so "bar not confirmed".

**Question 4**

- **Me:** "Which client's close took longest last month?"
- **Them (made up):** A heating and air company.
- **Me:** "Why was that?"
- **Them (made up):** The owner pays personal things from the business card and I have to ask about each one.
- *F has been asked, so its 12-month question takes the place of the turn-away follow-up here.*
- *Written down:* longest close: personal spending on the business card (not scored)

**Question 7**

- **Me:** "In the last 12 months, has work prepared by AI gone into a client's books at your firm?"
- **Them (made up):** No.
- **Me:** "Was it ever considered?"
- **Them (made up):** Not really.
- *It wasn't considered, so "What decided it?" isn't asked.*
- *Written down:* no AI-prepared work; not considered (P9, not scored)

**Question E**

- **Me:** "Think of the last contractor client whose books went out later than planned."
- **Them (made up):** The heating and air company, last month.
- **Me:** "What held it up?"
- **Them (made up):** Waiting for answers about the card charges.
- *Written down:* last late close held up by questions to the owner (not scored)

**Close**

- **Me:** "Who else should I talk to?"
- **Them (made up):** The bookkeeper who helped me. I'd ask her first.
- **Me:** "What should I have asked that I didn't?"
- **Them (made up):** Whether I'd even want more clients.
- *Written down:* one referral offered; no name written

**Where each part of the record comes from:**

| Part of the record | Asked in | Question | Answer (made up) | Read as | Read by |
| --- | --- | --- | --- | --- | --- |
| inUS | not asked | (the tracker row) | | {"inUS":true} | the list |
| staff | first minute | "How many people work at your firm?" | 1. Just me. | 1 | the program |
| workSentOutsideUS | 2 | "Where were they based?" | Here in the US. Two towns over. | false | **by hand** |
| handedOverAWholeClose, did the whole books | 2 | "What did they do for you?" | She took over two clients' monthly books completely for three months. | true | **by hand** |
| handedOverAWholeClose, for a contractor client | 2 | "Was that for a contractor client?" | Yes, one of them, an electrician. | true | the program |
| handedOverAWholeClose, paid for | 2 | "Did you pay them for it?" | Yes. I paid her by the client, each month. | true | the program |
| tool 1, months in use | G | "When did you start using it?" | From day one. | null | the program |
| monthlyContractorClients | F | "How many contractor clients do you close the books for every month?" | 6. | 6 | the program |
| clients with no date, each month | F | "How many of them have no date?" | 2. The same 2 every month. | 2 | the program |
| last month, closed | F | "How many contractor clients did you close the books for last month?" | 6. | 6 | the program |
| last month, finished after the date | F | "For how many of them were the books finished after that client's date?" | 3 of the 4 with a date. | 3 | the program |
| last month, still not finished | F | "Is any contractor client's close that was due that month still not finished?" | No. | 0 | the program |
| the month before, closed | F | "How many did you close the books for in the month before?" | 6. | 6 | the program |
| the month before, finished after the date | F | "For how many of them were the books finished after that client's date?" | I'd have to look that up. I don't have it here. | null | the program |
| the month before, still not finished | F | "Is any contractor client's close that was due that month still not finished?" | No, they all went out. | 0 | the program |
| the month before that, closed | F | "And in the month before that?" | 6. | 6 | the program |
| the month before that, finished after the date | F | "For how many of them were the books finished after that client's date?" | 1. | 1 | the program |
| the month before that, still not finished | F | "Is any contractor client's close that was due that month still not finished?" | No. | 0 | the program |
| turned away, all reasons | F | "How many?" | 2. | 2 | the program |
| turned away, the reason is no room | F | "What was the reason?" | No room, both times. | true | **by hand** |
| turnedAwayForRoom | F | "What was the reason?" | No room, both times. | 2 | the program |
| fees | F | "What does a client like that pay you a year?" | The first would have been about $5,000. The second, I never got as far as a price. | [5000,null] | the program |
| p5.bar, which one | 6 | "Which one?" | A client's contract. | "A client's contract." | the program |
| p5.bar, says what it says and forbids the work | 6 | "What did it say?" | I'd have to read it again. I don't remember the wording. | false | **by hand** |
| p5.bar, still in force | 6 | "Is it still in force?" | I don't know if that job is still going. | null | the program |
| p5.bar, covers every client | 6 | "Which of your clients does it cover?" | Just that one. | false | **by hand** |
| p5.looked | 6 | "Have you ever looked at sending bookkeeping work outside the US?" | No. | false | the program |

**The record the scorer read:**

```json
{
  "id": "DRY-P-B",
  "inUS": true,
  "staff": 1,
  "monthlyContractorClients": 6,
  "workSentOutsideUS": false,
  "handedOverAWholeClose": true,
  "months": [
    {
      "clients": 6,
      "late": 3,
      "noDate": 2
    },
    {
      "clients": 6,
      "late": null,
      "noDate": 2
    },
    {
      "clients": 6,
      "late": 1,
      "noDate": 2
    }
  ],
  "turnedAwayForRoom": 2,
  "fees": [
    5000,
    null
  ],
  "tools": [
    {
      "kind": "accounting software, always used",
      "monthsInUse": null,
      "lateBefore": null,
      "lateSince": null,
      "turnedAwayBefore": null,
      "turnedAwaySince": null,
      "newClientsAskedSince": null,
      "putDownToTool": null
    }
  ],
  "p5": {
    "looked": false,
    "reason": null,
    "bar": "not confirmed"
  }
}
```

### DRY-P-C: practice, the "mixed" case

*A made-up US practice with 6 staff and 14 monthly contractor clients. An AI tool six weeks old that they say ended the late closes and the turn-aways; no late month by their own counts; fees given as a range; an insurer's policy, still in force, that leaves them without cover for work done outside the US. That the practice is in the US comes from the tracker row.*

**Before the first question**

- **Me:** the script in `consent.md`, read in full (195 words).
- **Them (made up):** Yes to notes.
- *Written down:* consent_notes yes. The script as I say it now has no question about recording (I don't record calls for now), so consent_recording is no: not asked.

**First minute**

- **Me:** "How many people work at your firm?"
- **Them (made up):** 6.
- **Me:** "What's your role there?"
- **Them (made up):** Partner. I run the bookkeeping side.
- *Written down:* staff 6 (inside 1 to 10); partner

**Question 1**

- **Me:** "About how many of your clients are contractors, such as HVAC, plumbing or electrical?"
- **Them (made up):** About twenty.
- *Written down:* about 20 contractor clients (B4, not scored)

**Question 2**

- **Me:** "In the last 12 months, did anyone outside your firm work on a client's books for you?"
- **Them (made up):** No.
- *Written down:* no work outside the firm in the last 12 months

**Question 3**

- **Me:** "Which software or AI tools did you use on last month's closes?"
- **Them (made up):** Our accounting software, and since October an AI tool that drafts the categorizing and the bank matching.
- **Me:** "What did it do?"
- **Them (made up):** The accounting software is the ledger and the reports.
- **Me:** "What did it do?"
- **Them (made up):** The AI tool drafts the categories and matches the bank lines. We review and post.
- **Me:** "Is there any other software or AI tool you tried on the closes and stopped using?"
- **Them (made up):** No.
- *Written down:* two tools in use; none tried and dropped

**Question G**

- *The accounting software.*
- **Me:** "When did you start using it?"
- **Them (made up):** Years ago, before we had any contractor clients.
- *Always used: no before-and-since questions for it.*
- *The AI drafting tool.*
- **Me:** "When did you start using it?"
- **Them (made up):** The last week of October. About 6 weeks ago.
- **Me:** "Before that, were contractor clients' books finished after their date?"
- **Them (made up):** Yes, most months some were.
- **Me:** "And since?"
- **Them (made up):** No. November's books all went out on time.
- **Me:** "Before that, had you turned away new clients?"
- **Them (made up):** Yes, we had stopped taking anyone.
- **Me:** "And since?"
- **Them (made up):** No. We've taken on 2.
- **Me:** "Since then, how many new clients have asked you to take on their books?"
- **Them (made up):** 2, and we took both.
- **Me:** "What do you put that change down to?"
- **Them (made up):** The tool. Nothing else changed.
- *Written down:* P4: accounting software always used; AI tool in use about 6 weeks, which is 1.4 months at 30 days a month; late before, not since; turned away before, not since; 2 new clients asked since; both put down to the tool.

**Question F**

- **Me:** "How many contractor clients do you close the books for every month?"
- **Them (made up):** 14.
- **Me:** "Over the last three months, what date did you give them for the books?"
- **Them (made up):** The 20th, for everyone. It's in the engagement letter.
- **Me:** "How many contractor clients did you close the books for last month?"
- **Them (made up):** 14.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** 0.
- **Me:** "Is any contractor client's close that was due that month still not finished?"
- **Them (made up):** No.
- **Me:** "How many did you close the books for in the month before?"
- **Them (made up):** 14.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** 4.
- **Me:** "Is any contractor client's close that was due that month still not finished?"
- **Them (made up):** No.
- **Me:** "And in the month before that?"
- **Them (made up):** 13.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** 6.
- **Me:** "Is any contractor client's close that was due that month still not finished?"
- **Them (made up):** No.
- **Me:** "In the last 12 months, did you turn away a new bookkeeping client?"
- **Them (made up):** Yes, before October.
- **Me:** "How many?"
- **Them (made up):** 5.
- **Me:** "What was the reason?"
- **Them (made up):** No room, all of them.
- **Me:** "What does a client like that pay you a year?"
- **Them (made up):** They'd each have been $4,000 to $5,000. I didn't price them one by one.
- **Me:** "Did you put any off to a later start?"
- **Them (made up):** No.
- *Written down:* P1: 14 monthly contractor clients (in the group); one promised date for all; late for 0 of 14, 4 of 14 and 6 of 13; no close still unfinished; 5 turned away for lack of room; fees given as one range, "$4,000 to $5,000" each, written as said and taken at the midpoint, $4,500.

**Question 6**

- **Me:** "Have you ever looked at sending bookkeeping work outside the US?"
- **Them (made up):** No, never.
- *I write "never considered".*
- **Me:** "Has a client's contract, an insurer or a rule ever stopped you sending work outside the US?"
- **Them (made up):** Yes. Our insurer.
- **Me:** "Which one?"
- **Them (made up):** The professional liability policy.
- **Me:** "What did it say?"
- **Them (made up):** It excludes cover if client records are processed outside the US. Without cover we can't take the work on.
- **Me:** "Is it still in force?"
- **Them (made up):** Yes, we renewed in July.
- **Me:** "Which of your clients does it cover?"
- **Them (made up):** All of them. It's the firm's policy.
- *Written down:* P5: never considered; a bar they can name and describe (the policy leaves the practice without cover for work done outside the US, which is how an insurer's rule forbids it), still in force, covering every client, so a confirmed bar.

**Question 4**

- **Me:** "Which client's close took longest last month?"
- **Them (made up):** An electrical contractor with a lot of open jobs.
- **Me:** "Why was that?"
- **Them (made up):** Work in progress. Every open job has to be looked at.
- *F has been asked, so its 12-month question takes the place of the turn-away follow-up here.*
- *Written down:* longest close: work in progress on open jobs (not scored)

**Question 7**

- **Me:** "In the last 12 months, has work prepared by AI gone into a client's books at your firm?"
- **Them (made up):** Yes, since October, the drafts from that tool.
- **Me:** "What did you check before it went out?"
- **Them (made up):** A bookkeeper reviews every draft entry, and I spot-check five clients a month.
- *Written down:* AI drafts since October, every entry reviewed (P9, not scored)

**Question E**

- **Me:** "Think of the last contractor client whose books went out later than planned."
- **Them (made up):** An electrical contractor, back in September.
- **Me:** "What held it up?"
- **Them (made up):** We were short a person, and their job costing is heavy.
- *Written down:* last late close in September, short-staffed (not scored)

**Close**

- **Me:** "Who else should I talk to?"
- **Them (made up):** Nobody comes to mind.
- **Me:** "What should I have asked that I didn't?"
- **Them (made up):** What we pay for that tool.
- *Written down:* no referral

**Where each part of the record comes from:**

| Part of the record | Asked in | Question | Answer (made up) | Read as | Read by |
| --- | --- | --- | --- | --- | --- |
| inUS | not asked | (the tracker row) | | {"inUS":true} | the list |
| staff | first minute | "How many people work at your firm?" | 6. | 6 | the program |
| workSentOutsideUS | 2 | "In the last 12 months, did anyone outside your firm work on a client's books for you?" | No. | false | the program |
| handedOverAWholeClose | 2 | "In the last 12 months, did anyone outside your firm work on a client's books for you?" | No. | false | the program |
| tool 1, months in use | G | "When did you start using it?" | Years ago, before we had any contractor clients. | null | the program |
| tool 2, months in use | G | "When did you start using it?" | The last week of October. About 6 weeks ago. | 1.4 | the program |
| tool 2, late before | G | "Before that, were contractor clients' books finished after their date?" | Yes, most months some were. | true | the program |
| tool 2, late since | G | "And since?" | No. November's books all went out on time. | false | the program |
| tool 2, turned away before | G | "Before that, had you turned away new clients?" | Yes, we had stopped taking anyone. | true | the program |
| tool 2, turned away since | G | "And since?" | No. We've taken on 2. | false | the program |
| tool 2, new clients asked since | G | "Since then, how many new clients have asked you to take on their books?" | 2, and we took both. | 2 | the program |
| tool 2, put down to the tool | G | "What do you put that change down to?" | The tool. Nothing else changed. | true | **by hand** |
| monthlyContractorClients | F | "How many contractor clients do you close the books for every month?" | 14. | 14 | the program |
| last month, closed | F | "How many contractor clients did you close the books for last month?" | 14. | 14 | the program |
| last month, finished after the date | F | "For how many of them were the books finished after that client's date?" | 0. | 0 | the program |
| last month, still not finished | F | "Is any contractor client's close that was due that month still not finished?" | No. | 0 | the program |
| the month before, closed | F | "How many did you close the books for in the month before?" | 14. | 14 | the program |
| the month before, finished after the date | F | "For how many of them were the books finished after that client's date?" | 4. | 4 | the program |
| the month before, still not finished | F | "Is any contractor client's close that was due that month still not finished?" | No. | 0 | the program |
| the month before that, closed | F | "And in the month before that?" | 13. | 13 | the program |
| the month before that, finished after the date | F | "For how many of them were the books finished after that client's date?" | 6. | 6 | the program |
| the month before that, still not finished | F | "Is any contractor client's close that was due that month still not finished?" | No. | 0 | the program |
| turned away, all reasons | F | "How many?" | 5. | 5 | the program |
| turned away, the reason is no room | F | "What was the reason?" | No room, all of them. | true | **by hand** |
| turnedAwayForRoom | F | "What was the reason?" | No room, all of them. | 5 | the program |
| fees | F | "What does a client like that pay you a year?" | They'd each have been $4,000 to $5,000. I didn't price them one by one. | [4500,4500,4500,4500,4500] | the program |
| p5.bar, which one | 6 | "Which one?" | The professional liability policy. | "The professional liability policy." | the program |
| p5.bar, says what it says and forbids the work | 6 | "What did it say?" | It excludes cover if client records are processed outside the US. Without cover we can't take the work on. | true | **by hand** |
| p5.bar, still in force | 6 | "Is it still in force?" | Yes, we renewed in July. | true | the program |
| p5.bar, covers every client | 6 | "Which of your clients does it cover?" | All of them. It's the firm's policy. | true | **by hand** |
| p5.looked | 6 | "Have you ever looked at sending bookkeeping work outside the US?" | No, never. | false | the program |

**The record the scorer read:**

```json
{
  "id": "DRY-P-C",
  "inUS": true,
  "staff": 6,
  "monthlyContractorClients": 14,
  "workSentOutsideUS": false,
  "handedOverAWholeClose": false,
  "months": [
    {
      "clients": 14,
      "late": 0,
      "noDate": 0
    },
    {
      "clients": 14,
      "late": 4,
      "noDate": 0
    },
    {
      "clients": 13,
      "late": 6,
      "noDate": 0
    }
  ],
  "turnedAwayForRoom": 5,
  "fees": [
    4500,
    4500,
    4500,
    4500,
    4500
  ],
  "tools": [
    {
      "kind": "accounting software, always used",
      "monthsInUse": null,
      "lateBefore": null,
      "lateSince": null,
      "turnedAwayBefore": null,
      "turnedAwaySince": null,
      "newClientsAskedSince": null,
      "putDownToTool": null
    },
    {
      "kind": "AI drafting tool",
      "monthsInUse": 1.4,
      "lateBefore": true,
      "lateSince": false,
      "turnedAwayBefore": true,
      "turnedAwaySince": false,
      "newClientsAskedSince": 2,
      "putDownToTool": true
    }
  ],
  "p5": {
    "looked": false,
    "reason": null,
    "bar": "confirmed"
  }
}
```

### DRY-P-D: practice, the "outside the group" case

*A made-up US practice with 9 staff that has sent contractor clients' bookkeeping to a team outside the US for two years. It is outside my group, so it fills no place and is reported apart; F and question 6 are not asked, and it takes question 5 (P3, the side question). That the practice is in the US comes from the tracker row.*

**Before the first question**

- **Me:** the script in `consent.md`, read in full (195 words).
- **Them (made up):** Yes, notes are fine.
- *Written down:* consent_notes yes. The script as I say it now has no question about recording (I don't record calls for now), so consent_recording is no: not asked.

**First minute**

- **Me:** "How many people work at your firm?"
- **Them (made up):** 9.
- **Me:** "What's your role there?"
- **Them (made up):** I'm the managing partner.
- *Written down:* staff 9 (inside 1 to 10); managing partner

**Question 1**

- **Me:** "About how many of your clients are contractors, such as HVAC, plumbing or electrical?"
- **Them (made up):** Around 30.
- *Written down:* about 30 contractor clients (B4, not scored)

**Question 2**

- **Me:** "In the last 12 months, did anyone outside your firm work on a client's books for you?"
- **Them (made up):** Yes. We've had a team in the Philippines for 2 years.
- **Me:** "Where were they based?"
- **Them (made up):** Manila.
- **Me:** "What did they do for you?"
- **Them (made up):** They do the bank feeds, the coding and the first pass of the monthly close. We review it and send it.
- *They did not do a client's books from start to finish, so the last two follow-ups aren't asked.*
- *Written down:* work sent outside the US in the last 12 months, so the practice is outside my group and is reported apart; no close handed over whole

**Question 3**

- **Me:** "Which software or AI tools did you use on last month's closes?"
- **Them (made up):** The accounting software, and a document portal for client uploads.
- **Me:** "What did it do?"
- **Them (made up):** The ledger and the reports.
- **Me:** "What did it do?"
- **Them (made up):** Clients upload statements and receipts there, and the team picks them up.
- **Me:** "Is there any other software or AI tool you tried on the closes and stopped using?"
- **Them (made up):** No.
- *Written down:* two tools in use; none tried and dropped

**Question G**

- *The accounting software.*
- **Me:** "When did you start using it?"
- **Them (made up):** From the start.
- *Always used: no before-and-since questions for it.*
- *The document portal.*
- **Me:** "When did you start using it?"
- **Them (made up):** About 3 years ago.
- **Me:** "Before that, were contractor clients' books finished after their date?"
- **Them (made up):** Yes, sometimes.
- **Me:** "And since?"
- **Them (made up):** Yes, sometimes still.
- **Me:** "Before that, had you turned away new clients?"
- **Them (made up):** No.
- **Me:** "And since?"
- **Them (made up):** No.
- *Neither changed, so the last two questions of G aren't asked.*
- *Written down:* P4 (reported apart): accounting software always used; portal in use about 36 months, late before and since, no turn-aways before or since. No tool has ended both.

**Question 5**

- *Someone outside the US did the work, so F is not asked and the branch is question 5.*
- **Me:** "When did the last batch of work come back from them?"
- **Them (made up):** Last Thursday.
- **Me:** "What did you do with it before it went to the client?"
- **Them (made up):** A senior here reviews every close before it goes out.
- **Me:** "About how many hours did that take?"
- **Them (made up):** About 6 hours for that batch.
- **Me:** "Did anything in it have to be changed?"
- **Them (made up):** Yes, a few entries.
- **Me:** "When was that work done?"
- **Them (made up):** It was November's books.
- **Me:** "In the last 3 months, did an error from that work reach a client?"
- **Them (made up):** Yes, one.
- **Me:** "When was that?"
- **Them (made up):** October. A deposit was booked as income and the client caught it.
- **Me:** "In the other batches of the last 3 months, did anything have to be changed?"
- **Them (made up):** Yes.
- **Me:** "When was that?"
- **Them (made up):** September and October.
- *Written down:* P3 (side question; counted by hand, not scored by the program): rework on the last batch (November's books) and in September and October; one error reached a client in October. Counts for P3.

**Question 4**

- **Me:** "Which client's close took longest last month?"
- **Them (made up):** A general contractor with 40 open jobs.
- **Me:** "Why was that?"
- **Them (made up):** Work in progress, and the team abroad can't call the client.
- *F was not asked, so the turn-away follow-up is asked here.*
- **Me:** "In the last 3 months, did you turn away a client or put one off?"
- **Them (made up):** No.
- *Written down:* longest close: work in progress on open jobs; no client turned away or put off in the last 3 months (not scored)

**Question 7**

- **Me:** "In the last 12 months, has work prepared by AI gone into a client's books at your firm?"
- **Them (made up):** No.
- **Me:** "Was it ever considered?"
- **Them (made up):** Yes, we looked at it.
- **Me:** "What decided it?"
- **Them (made up):** The partners wanted a person answerable for each close.
- *Written down:* no AI-prepared work; considered, and decided against (P9, not scored)

**Question E**

- **Me:** "Think of the last contractor client whose books went out later than planned."
- **Them (made up):** A roofing client, two months ago.
- **Me:** "What held it up?"
- **Them (made up):** Their statements came in late.
- *Written down:* last late close held up by the client's statements (not scored)

**Close**

- **Me:** "Who else should I talk to?"
- **Them (made up):** Nobody comes to mind.
- **Me:** "What should I have asked that I didn't?"
- **Them (made up):** What the review costs us.
- *Written down:* no referral

**Where each part of the record comes from:**

| Part of the record | Asked in | Question | Answer (made up) | Read as | Read by |
| --- | --- | --- | --- | --- | --- |
| inUS | not asked | (the tracker row) | | {"inUS":true} | the list |
| staff | first minute | "How many people work at your firm?" | 9. | 9 | the program |
| workSentOutsideUS | 2 | "Where were they based?" | Manila. | true | **by hand** |
| handedOverAWholeClose, did the whole books | 2 | "What did they do for you?" | They do the bank feeds, the coding and the first pass of the monthly close. We review it and send it. | false | **by hand** |
| tool 1, months in use | G | "When did you start using it?" | From the start. | null | the program |
| tool 2, months in use | G | "When did you start using it?" | About 3 years ago. | 36 | the program |
| tool 2, late before | G | "Before that, were contractor clients' books finished after their date?" | Yes, sometimes. | true | the program |
| tool 2, late since | G | "And since?" | Yes, sometimes still. | true | the program |
| tool 2, turned away before | G | "Before that, had you turned away new clients?" | No. | false | the program |
| tool 2, turned away since | G | "And since?" | No. | false | the program |

**The record the scorer read:**

```json
{
  "id": "DRY-P-D",
  "inUS": true,
  "staff": 9,
  "monthlyContractorClients": null,
  "workSentOutsideUS": true,
  "handedOverAWholeClose": false,
  "months": null,
  "turnedAwayForRoom": null,
  "fees": [],
  "tools": [
    {
      "kind": "accounting software, always used",
      "monthsInUse": null,
      "lateBefore": null,
      "lateSince": null,
      "turnedAwayBefore": null,
      "turnedAwaySince": null,
      "newClientsAskedSince": null,
      "putDownToTool": null
    },
    {
      "kind": "document portal",
      "monthsInUse": 36,
      "lateBefore": true,
      "lateSince": true,
      "turnedAwayBefore": false,
      "turnedAwaySince": false,
      "newClientsAskedSince": null,
      "putDownToTool": null
    }
  ],
  "p5": null
}
```

## Questions in the live lists that nobody here is asked

The dry run shows nothing about how these go, how long they take, or whether their answers can be written down.

**Owners' list (17 of 67):**

- "Were they on your payroll?"
- "Was keeping the books their main job?"
- "Was that one shortfall, or two?"
- "What's the last piece of paperwork or bookkeeping that got put off?"
- "What happened because of it, if anything?"
- "Tell me about the last time a number in your books, a report or an invoice turned out to be wrong."
- "Which apps or software did you open for the business this week?"
- "What did you last use it for?"
- "Did you check what it gave you?"
- "How?"
- "Tell me about the last job you turned down or delayed."
- "What was the reason?"
- "When did you last try a new app for the business?"
- "How did it go?"
- "Are you still using it?"
- "Why?"
- "Why not?"

**Practices' list (4 of 62):**

- "What date?"
- "Tell me about the last time a number in a client's books turned out to be wrong after the close went out."
- "How was it found?"
- "What did you do?"

