# Dry run of the two question lists: conversations, records and scores

> **DRY RUN. Six made-up people, written by Claude on 10 December 2026. Not interviews, not evidence about any customer, and not my spoken rehearsal. Nothing here goes in the tracker or counts toward any test.**

Printed by `npm run dry-run` in `venture/toolkit/problem-test-scorer/` from `cases.json` in this folder, the live lists in `venture/docs/discovery/interview-guide.md` (section 7), the script in `venture/docs/discovery/consent.md` and the rules in `score.ts`. Not edited by hand: change `cases.json` and print it again.

## Checks

- Questions asked across the six conversations: 294. Each one word for word in that person's live list: **yes**.
- Each record scores as the case file expects: **yes**.
- No verdict comes out of three people: O1 reads "not finished" with 3 of 10 places, and P1 reads "not finished" with 2 of 5.

## How each made-up person scored

| Person | Case | Inside my "who" | Gaps, in the order told | O1 | O2 | O5: paid for books |
| --- | --- | --- | --- | --- | --- | --- |
| DRY-O-A | ordinary | yes | meets; meets | counts | counts | yes |
| DRY-O-B | missing | yes | meets; unknown; unknown | not measured | not measured | yes |
| DRY-O-C | mixed | yes | ruled out; unknown; not an O1 gap | does not count | does not count | no |

| Person | Case | In the group | Last 3 months, newest first | P1 | P4 | P5 |
| --- | --- | --- | --- | --- | --- | --- |
| DRY-P-A | ordinary | yes | late; late; not late | counts | does not count | counts |
| DRY-P-B | missing | yes | late; unknown; not late | not measured | does not count | left out |
| DRY-P-C | mixed | yes | not late; not late; not late | does not count | left out | does not count |

Handed a whole close to someone outside the firm before, among the practices that count for P1: 0 of 1.

## Time to say it (speech only)

Measured 2026-12-10 09:46 UTC. Each part was turned into speech by the macOS `say` tool with its rate set to 150 (`say -r 150`), and the length of the sound file was read with `afinfo`: once for my words and theirs together, once for my words alone. Speech only: no pauses, no thinking, no looking things up, no note-taking, and the made-up answers are one line each.

"The part asked first" is the consent script, the screen and every question that feeds a scored test: for an owner consent, 1, 2, 3, B, 4; for a practice consent, first minute, 1, 2, 3, G, F, 6.

| Person | Questions, whole list | My words | Their words | Whole list, said aloud | Words a minute that came out at | Questions, part asked first | Part asked first, said aloud |
| --- | --- | --- | --- | --- | --- | --- | --- |
| DRY-O-A | 53 | 621 | 329 | 5:29 | 174 | 40 | 4:26 |
| DRY-O-B | 61 | 674 | 291 | 5:35 | 173 | 52 | 4:48 |
| DRY-O-C | 54 | 627 | 243 | 5:04 | 172 | 42 | 4:12 |
| DRY-P-A | 44 | 577 | 279 | 5:02 | 170 | 36 | 4:16 |
| DRY-P-B | 39 | 568 | 222 | 4:31 | 175 | 31 | 3:51 |
| DRY-P-C | 43 | 596 | 252 | 5:05 | 167 | 35 | 4:17 |

**Seconds left for each answer.** A call's length, less the time it takes me to say my own words (the script and the questions), divided by the number of questions. It is the room each answer has if nothing else takes time, so the real room is smaller.

| Person | Part asked first, 10 minutes | Part asked first, 15 minutes | Part asked first, 20 minutes | Whole list, 10 minutes | Whole list, 15 minutes | Whole list, 20 minutes |
| --- | --- | --- | --- | --- | --- | --- |
| DRY-O-A | 10.8 | 18.3 | 25.8 | 7.6 | 13.2 | 18.9 |
| DRY-O-B | 7.9 | 13.7 | 19.5 | 6.3 | 11.2 | 16.2 |
| DRY-O-C | 10.2 | 17.4 | 24.5 | 7.4 | 13.0 | 18.5 |
| DRY-P-A | 11.9 | 20.2 | 28.6 | 9.2 | 16.0 | 22.9 |
| DRY-P-B | 14.0 | 23.7 | 33.3 | 10.6 | 18.3 | 26.0 |
| DRY-P-C | 12.1 | 20.7 | 29.3 | 9.3 | 16.3 | 23.3 |

**DRY-O-A, part by part, in the order asked:**

| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| consent | 0 | 216 | 8 | 75.3 | 72.1 | 1:15 |
| 1 | 2 | 16 | 6 | 8.4 | 5.4 | 1:24 |
| 2 | 3 | 40 | 28 | 22.8 | 12.1 | 1:47 |
| 3 | 5 | 34 | 36 | 26.3 | 10.8 | 2:13 |
| B | 18 | 130 | 90 | 76.0 | 39.9 | 3:29 |
| 4 | 12 | 77 | 86 | 56.9 | 26.0 | 4:26 |
| A | 2 | 30 | 19 | 18.0 | 9.5 | 4:44 |
| C | 4 | 31 | 17 | 16.3 | 8.9 | 5:00 |
| D | 5 | 33 | 28 | 19.8 | 9.8 | 5:20 |
| close | 2 | 14 | 11 | 8.7 | 3.9 | 5:29 |

**DRY-O-B, part by part, in the order asked:**

| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| consent | 0 | 216 | 7 | 75.6 | 72.1 | 1:16 |
| 1 | 2 | 16 | 2 | 6.7 | 5.4 | 1:22 |
| 2 | 8 | 63 | 49 | 39.9 | 19.4 | 2:02 |
| 3 | 5 | 34 | 27 | 21.8 | 10.8 | 2:24 |
| B | 25 | 180 | 90 | 92.7 | 54.8 | 3:57 |
| 4 | 12 | 77 | 68 | 51.7 | 26.0 | 4:48 |
| A | 2 | 30 | 19 | 18.2 | 9.5 | 5:07 |
| C | 4 | 31 | 14 | 14.9 | 8.9 | 5:21 |
| D | 1 | 13 | 4 | 5.3 | 3.7 | 5:27 |
| close | 2 | 14 | 11 | 7.9 | 3.9 | 5:35 |

**DRY-O-C, part by part, in the order asked:**

| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| consent | 0 | 216 | 7 | 75.5 | 72.1 | 1:16 |
| 1 | 2 | 16 | 8 | 9.0 | 5.4 | 1:25 |
| 2 | 4 | 47 | 26 | 24.9 | 14.3 | 1:49 |
| 3 | 5 | 34 | 22 | 21.9 | 10.8 | 2:11 |
| B | 19 | 134 | 58 | 68.1 | 41.1 | 3:19 |
| 4 | 12 | 77 | 68 | 52.1 | 26.0 | 4:12 |
| A | 2 | 30 | 5 | 11.6 | 9.5 | 4:23 |
| C | 4 | 31 | 15 | 15.4 | 8.9 | 4:39 |
| D | 4 | 28 | 14 | 15.0 | 8.3 | 4:54 |
| close | 2 | 14 | 20 | 10.2 | 3.9 | 5:04 |

**DRY-P-A, part by part, in the order asked:**

| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| consent | 0 | 216 | 5 | 75.0 | 72.7 | 1:15 |
| first minute | 2 | 11 | 13 | 8.2 | 3.6 | 1:23 |
| 1 | 1 | 14 | 3 | 7.6 | 6.4 | 1:31 |
| 2 | 1 | 17 | 4 | 7.3 | 5.5 | 1:38 |
| 3 | 7 | 43 | 59 | 36.2 | 14.5 | 2:14 |
| G | 6 | 34 | 19 | 22.5 | 13.2 | 2:37 |
| F | 13 | 133 | 63 | 68.2 | 40.8 | 3:45 |
| 6 | 6 | 42 | 45 | 30.9 | 15.4 | 4:16 |
| 4 | 2 | 10 | 20 | 11.2 | 4.2 | 4:27 |
| 7 | 2 | 26 | 13 | 13.3 | 8.2 | 4:40 |
| E | 2 | 17 | 13 | 10.2 | 5.5 | 4:51 |
| close | 2 | 14 | 22 | 11.1 | 3.9 | 5:02 |

**DRY-P-B, part by part, in the order asked:**

| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| consent | 0 | 216 | 6 | 75.3 | 72.7 | 1:15 |
| first minute | 2 | 11 | 3 | 5.4 | 3.6 | 1:21 |
| 1 | 1 | 14 | 3 | 7.5 | 6.4 | 1:28 |
| 2 | 4 | 33 | 31 | 23.1 | 10.7 | 1:51 |
| 3 | 3 | 32 | 13 | 16.6 | 10.3 | 2:08 |
| G | 1 | 6 | 3 | 2.9 | 1.8 | 2:11 |
| F | 14 | 147 | 69 | 70.4 | 45.6 | 3:21 |
| 6 | 6 | 46 | 40 | 29.6 | 15.6 | 3:51 |
| 4 | 2 | 10 | 22 | 10.9 | 4.2 | 4:02 |
| 7 | 2 | 22 | 3 | 9.1 | 7.5 | 4:11 |
| E | 2 | 17 | 14 | 11.1 | 5.5 | 4:22 |
| close | 2 | 14 | 15 | 9.5 | 3.9 | 4:31 |

**DRY-P-C, part by part, in the order asked:**

| Part | Questions | My words | Their words | Seconds, both of us | Seconds, my words alone | Running total |
| --- | --- | --- | --- | --- | --- | --- |
| consent | 0 | 216 | 8 | 75.8 | 72.7 | 1:16 |
| first minute | 2 | 11 | 7 | 7.0 | 3.6 | 1:23 |
| 1 | 1 | 14 | 2 | 7.4 | 6.4 | 1:30 |
| 2 | 1 | 17 | 1 | 6.1 | 5.5 | 1:36 |
| 3 | 4 | 36 | 42 | 27.7 | 11.5 | 2:04 |
| G | 8 | 56 | 51 | 41.9 | 20.1 | 2:46 |
| F | 13 | 133 | 41 | 60.8 | 40.8 | 3:47 |
| 6 | 6 | 46 | 32 | 30.5 | 15.6 | 4:17 |
| 4 | 2 | 10 | 20 | 11.3 | 4.2 | 4:29 |
| 7 | 2 | 26 | 21 | 16.9 | 8.2 | 4:45 |
| E | 2 | 17 | 17 | 12.3 | 5.5 | 4:58 |
| close | 2 | 14 | 10 | 7.3 | 3.9 | 5:05 |

## The conversations

### DRY-O-A: owner, the ordinary case

*A made-up HVAC owner in Florida with 12 on the payroll. Two shortfalls from unpaid finished jobs, an outside bookkeeper, records kept in accounting software. Trade (HVAC) and state (Florida) come from the tracker row, as they would for a real firm; they are not asked on the call.*

**Before the first question**

- **Me:** the script in `consent.md`, read in full (216 words).
- **Them (made up):** Notes are fine. I'd rather you didn't record.
- *Written down:* consent_notes yes, consent_recording no

**Question 1**

- **Me:** "How many people are on the payroll right now?"
- **Them (made up):** Twelve, counting me.
- **Me:** "How many offices do you run from?"
- **Them (made up):** Just the one.
- *Written down:* payroll 12 (inside 5 to 20); 1 office

**Question 2**

- **Me:** "Who did your books last month?"
- **Them (made up):** A bookkeeper I use. She has her own little firm.
- **Me:** "Roughly what did that cost you last month?"
- **Them (made up):** Four hundred and fifty.
- **Me:** "In the last 12 months, did you pay anyone else to keep your books, or for any other work on your books or your cash numbers?"
- **Them (made up):** No, just her. And the accountant at tax time, but that's the tax return.
- *Written down:* O5: paid an outside bookkeeper, $450 last month, so paidForBooks is yes. The tax return is not bookkeeping and is written down apart.

**Question 3**

- **Me:** "In the last 12 months, did a finished job pay you late?"
- **Them (made up):** Yes. All the time on the commercial side.
- **Me:** "When was the last time?"
- **Them (made up):** October. A property manager, two rooftop units, forty-five days late.
- **Me:** "What did you do about payroll and bills that week?"
- **Them (made up):** Payroll went on the credit line.
- **Me:** "How much was it?"
- **Them (made up):** The invoice was about eighteen thousand.
- **Me:** "For how long?"
- **Them (made up):** About six weeks until they paid.
- *Written down:* context for B: October, an $18,000 invoice about 6 weeks late

**Question B**

- **Me:** "In the last 12 months, how many times did you put payroll or bills on a card or a credit line?"
- **Them (made up):** Twice. October, and back in June.
- *First time.*
- **Me:** "Which month was that?"
- **Them (made up):** October.
- **Me:** "What caused it?"
- **Them (made up):** That property manager not paying for the rooftop job.
- **Me:** "How much were you short by?"
- **Them (made up):** About eleven thousand.
- **Me:** "How much of that went on the card or the line?"
- **Them (made up):** All of it.
- **Me:** "Card or credit line?"
- **Them (made up):** Eight on the line and three on the business card.
- **Me:** "How long until it was paid back?"
- **Them (made up):** About six weeks.
- **Me:** "What did it cost you in interest or fees?"
- **Them (made up):** The line was maybe a hundred and fifty in interest. The card I paid off before any interest.
- **Me:** "Did you lose a supplier discount because of it?"
- **Them (made up):** Yes, I missed the early-pay discount at my supply house.
- **Me:** "About how much?"
- **Them (made up):** Around three hundred.
- *Second time.*
- **Me:** "Which month was that?"
- **Them (made up):** June.
- **Me:** "What caused it?"
- **Them (made up):** Two commercial jobs we finished in May that hadn't paid.
- **Me:** "How much were you short by?"
- **Them (made up):** Nine thousand, about.
- **Me:** "How much of that went on the card or the line?"
- **Them (made up):** All nine.
- **Me:** "Card or credit line?"
- **Them (made up):** The line.
- **Me:** "How long until it was paid back?"
- **Them (made up):** Two months.
- **Me:** "What did it cost you in interest or fees?"
- **Them (made up):** About four hundred.
- **Me:** "Did you lose a supplier discount because of it?"
- **Them (made up):** No.
- *Written down:* Gap 1, October: unpaid finished job; short by $11,000; $8,000 on the line and $3,000 on a card (one shortfall, so one gap); cost $150 + $0 + $300 = $450. Gap 2, June: unpaid finished jobs; short by $9,000; $9,000 on the line; cost $400.

**Question 4**

- **Me:** "In the last 12 months, was there a week when cash was short?"
- **Them (made up):** Yes, those two times.
- *More than one, so I ask about the most recent.*
- **Me:** "Which week was that?"
- **Them (made up):** The week of October twelfth.
- **Me:** "When did you first find out?"
- **Them (made up):** That Monday, when I looked at the bank balance before payroll.
- **Me:** "How many days before that week was that?"
- **Them (made up):** None. It was that week.
- **Me:** "Where did that information come from?"
- **Them (made up):** The bank app.
- **Me:** "Were any customers' invoices unpaid that week?"
- **Them (made up):** Yes, the rooftop job and a couple of small ones.
- **Me:** "When had you sent them?"
- **Them (made up):** The rooftop one at the end of August.
- **Me:** "When were they due?"
- **Them (made up):** Net thirty, so the end of September.
- **Me:** "Where were those unpaid invoices recorded at the time?"
- **Them (made up):** In our accounting software. My bookkeeper enters them.
- **Me:** "From what date did they show there as unpaid?"
- **Them (made up):** From when it was sent, the end of August.
- **Me:** "What did you do?"
- **Them (made up):** Drew on the line and called the property manager.
- **Me:** "What happened?"
- **Them (made up):** They paid in the middle of November.
- *Written down:* O2: short week began 12 October; found out 0 days before; the rooftop invoice was due at the end of September, so past due that week; recorded in their own records; shown as unpaid since 31 August, 42 days before.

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
      "costs": [
        150,
        0,
        300
      ]
    },
    {
      "month": "June",
      "cause": "finished job not yet paid",
      "shortBy": 9000,
      "borrowed": [
        9000
      ],
      "costs": [
        400
      ]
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

### DRY-O-B: owner, the missing case

*A made-up HVAC owner in Arizona with 8 on the payroll who can't give several of the figures: one gap's size, another gap's cost, and when they first knew cash would be short. Trade (HVAC) and state (Arizona) come from the tracker row.*

**Before the first question**

- **Me:** the script in `consent.md`, read in full (216 words).
- **Them (made up):** Sure, take notes. Recording is fine too.
- *Written down:* consent_notes yes, consent_recording yes

**Question 1**

- **Me:** "How many people are on the payroll right now?"
- **Them (made up):** Eight.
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
- **Me:** "In the last 12 months, did you pay anyone else to keep your books, or for any other work on your books or your cash numbers?"
- **Them (made up):** Yes, an accounting firm cleaned up the books in the spring.
- **Me:** "What was it for?"
- **Them (made up):** Catch-up. We were four months behind.
- **Me:** "When was that?"
- **Them (made up):** March or April.
- **Me:** "How much was it?"
- **Them (made up):** About twenty-two hundred.
- *Written down:* O5: the person who keeps the books is an employee with other duties, which doesn't count; an outside firm was paid about $2,200 for catch-up work in the last 12 months, which does. paidForBooks is yes.

**Question 3**

- **Me:** "In the last 12 months, did a finished job pay you late?"
- **Them (made up):** Yes, a builder we did new-construction installs for.
- **Me:** "When was the last time?"
- **Them (made up):** August.
- **Me:** "What did you do about payroll and bills that week?"
- **Them (made up):** Put the supplier bill on the card.
- **Me:** "How much was it?"
- **Them (made up):** He owed us around fourteen thousand.
- **Me:** "For how long?"
- **Them (made up):** Two months, give or take.
- *Written down:* context for B: August, about $14,000 owed for about 2 months

**Question B**

- **Me:** "In the last 12 months, how many times did you put payroll or bills on a card or a credit line?"
- **Them (made up):** Three times, I think.
- *First time.*
- **Me:** "Which month was that?"
- **Them (made up):** August.
- **Me:** "What caused it?"
- **Them (made up):** The builder not paying.
- **Me:** "How much were you short by?"
- **Them (made up):** About ten thousand.
- **Me:** "How much of that went on the card or the line?"
- **Them (made up):** All of it.
- **Me:** "Card or credit line?"
- **Them (made up):** Card.
- **Me:** "How long until it was paid back?"
- **Them (made up):** About two months.
- **Me:** "What did it cost you in interest or fees?"
- **Them (made up):** Around four hundred and fifty in interest.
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
- **Them (made up):** Maybe five thousand.
- **Me:** "Card or credit line?"
- **Them (made up):** Card.
- **Me:** "How long until it was paid back?"
- **Them (made up):** A month or so.
- **Me:** "What did it cost you in interest or fees?"
- **Them (made up):** About four hundred, with the fee.
- **Me:** "Did you lose a supplier discount because of it?"
- **Them (made up):** No.
- *Third time.*
- **Me:** "Which month was that?"
- **Them (made up):** February.
- **Me:** "What caused it?"
- **Them (made up):** A commercial job that was done and paid sixty days out.
- **Me:** "How much were you short by?"
- **Them (made up):** Eight thousand.
- **Me:** "How much of that went on the card or the line?"
- **Them (made up):** All eight.
- **Me:** "Card or credit line?"
- **Them (made up):** Card.
- **Me:** "How long until it was paid back?"
- **Them (made up):** Six weeks.
- **Me:** "What did it cost you in interest or fees?"
- **Them (made up):** I really don't know. It's buried in the statement.
- **Me:** "Did you lose a supplier discount because of it?"
- **Them (made up):** No, we don't get one.
- *Written down:* Gap 1, August: unpaid finished job; short by $10,000; cost $450. Gap 2, May: unpaid finished job; short by "I don't know"; $5,000 on the card, which is the least it can have been and is under $7,500, so its size is unknown; cost $400. Gap 3, February: unpaid finished job; short by $8,000; cost "I really don't know".

**Question 4**

- **Me:** "In the last 12 months, was there a week when cash was short?"
- **Them (made up):** Yes. August was the worst.
- *August is also the most recent.*
- **Me:** "Which week was that?"
- **Them (made up):** The third week of August.
- **Me:** "When did you first find out?"
- **Them (made up):** I couldn't tell you exactly. It crept up.
- **Me:** "How many days before that week was that?"
- **Them (made up):** I don't know.
- **Me:** "Where did that information come from?"
- **Them (made up):** My wife said the account was low.
- **Me:** "Were any customers' invoices unpaid that week?"
- **Them (made up):** Yes, the builder's.
- **Me:** "When had you sent them?"
- **Them (made up):** June.
- **Me:** "When were they due?"
- **Them (made up):** Thirty days, so July.
- **Me:** "Where were those unpaid invoices recorded at the time?"
- **Them (made up):** In the accounting software.
- **Me:** "From what date did they show there as unpaid?"
- **Them (made up):** Since the end of June, when she sent it.
- **Me:** "What did you do?"
- **Them (made up):** Used the card, and I drove to his office.
- **Me:** "What happened?"
- **Them (made up):** He paid half in September and the rest in October.
- *Written down:* O2: short week began 17 August; when they found out: "I don't know"; the builder's invoice was due in July, so past due that week; recorded in their own records; shown as unpaid since 30 June, 48 days before.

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
      "costs": [
        450
      ]
    },
    {
      "month": "May",
      "cause": "finished job not yet paid",
      "shortBy": null,
      "borrowed": [
        5000
      ],
      "costs": [
        400
      ]
    },
    {
      "month": "February",
      "cause": "finished job not yet paid",
      "shortBy": 8000,
      "borrowed": [
        8000
      ],
      "costs": [
        null
      ]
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

### DRY-O-C: owner, the mixed case

*A made-up HVAC owner in Florida with 15 on the payroll. One gap with a known low cost, one with an unknown cost, one from a broken truck; saw the short week coming three weeks ahead; books kept by an office manager among other duties. Trade (HVAC) and state (Florida) come from the tracker row.*

**Before the first question**

- **Me:** the script in `consent.md`, read in full (216 words).
- **Them (made up):** Go ahead with notes. No recording, please.
- *Written down:* consent_notes yes, consent_recording no

**Question 1**

- **Me:** "How many people are on the payroll right now?"
- **Them (made up):** Fifteen.
- **Me:** "How many offices do you run from?"
- **Them (made up):** Two, the shop and a small office.
- *Written down:* payroll 15 (inside 5 to 20); 2 sites

**Question 2**

- **Me:** "Who did your books last month?"
- **Them (made up):** Our office manager.
- **Me:** "Is keeping the books their main job?"
- **Them (made up):** No, it's one of ten things she does.
- **Me:** "Roughly what did that cost you last month?"
- **Them (made up):** Nothing extra. It's in her salary.
- **Me:** "In the last 12 months, did you pay anyone else to keep your books, or for any other work on your books or your cash numbers?"
- **Them (made up):** No. The accountant does the tax return, that's it.
- *Written down:* O5: books kept by an employee with other duties; nobody else paid for bookkeeping, catch-up or a cash forecast. paidForBooks is no. The tax return is written down apart.

**Question 3**

- **Me:** "In the last 12 months, did a finished job pay you late?"
- **Them (made up):** Sure. A school district job, ninety days.
- **Me:** "When was the last time?"
- **Them (made up):** September.
- **Me:** "What did you do about payroll and bills that week?"
- **Them (made up):** We had the cash, barely. I held two supplier bills.
- **Me:** "How much was it?"
- **Them (made up):** Twenty-six thousand.
- **Me:** "For how long?"
- **Them (made up):** Three months.
- *Written down:* context for B: September, a $26,000 invoice about 3 months late; covered that week by holding supplier bills, not by borrowing

**Question B**

- **Me:** "In the last 12 months, how many times did you put payroll or bills on a card or a credit line?"
- **Them (made up):** Three.
- *First time.*
- **Me:** "Which month was that?"
- **Them (made up):** July.
- **Me:** "What caused it?"
- **Them (made up):** A general contractor sitting on our invoice for a finished job.
- **Me:** "How much were you short by?"
- **Them (made up):** Twelve thousand.
- **Me:** "How much of that went on the card or the line?"
- **Them (made up):** All twelve.
- **Me:** "Card or credit line?"
- **Them (made up):** The line.
- **Me:** "How long until it was paid back?"
- **Them (made up):** Three weeks.
- **Me:** "What did it cost you in interest or fees?"
- **Them (made up):** About ninety dollars.
- **Me:** "Did you lose a supplier discount because of it?"
- **Them (made up):** No.
- *Second time.*
- **Me:** "Which month was that?"
- **Them (made up):** April.
- **Me:** "What caused it?"
- **Them (made up):** The same thing, a finished job that hadn't paid.
- **Me:** "How much were you short by?"
- **Them (made up):** Nine thousand.
- **Me:** "How much of that went on the card or the line?"
- **Them (made up):** All nine.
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
- *Written down:* Gap 1, July: unpaid finished job; short by $12,000; cost $90, every part stated. Gap 2, April: unpaid finished job; short by $9,000; cost "no idea". January: a truck repair, not an O1 gap.

**Question 4**

- **Me:** "In the last 12 months, was there a week when cash was short?"
- **Them (made up):** Yes, September, with the school job.
- **Me:** "Which week was that?"
- **Them (made up):** The last week of September.
- **Me:** "When did you first find out?"
- **Them (made up):** Early in the month. I could see it coming.
- **Me:** "How many days before that week was that?"
- **Them (made up):** About three weeks. Twenty days or so.
- **Me:** "Where did that information come from?"
- **Them (made up):** The receivables report our office manager prints.
- **Me:** "Were any customers' invoices unpaid that week?"
- **Them (made up):** The school district's.
- **Me:** "When had you sent them?"
- **Them (made up):** The end of June.
- **Me:** "When were they due?"
- **Them (made up):** The end of July.
- **Me:** "Where were those unpaid invoices recorded at the time?"
- **Them (made up):** In our accounting system.
- **Me:** "From what date did they show there as unpaid?"
- **Them (made up):** From the day we sent it.
- **Me:** "What did you do?"
- **Them (made up):** Held two supplier bills for a few weeks.
- **Me:** "What happened?"
- **Them (made up):** The district paid in October.
- *Written down:* O2: short week began 28 September; found out about 20 days before; the invoice was due at the end of July, so past due that week; recorded in their own records; shown as unpaid since 30 June, 90 days before.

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
      "costs": [
        90
      ]
    },
    {
      "month": "April",
      "cause": "finished job not yet paid",
      "shortBy": 9000,
      "borrowed": [
        9000
      ],
      "costs": [
        null
      ]
    },
    {
      "month": "January",
      "cause": "other",
      "shortBy": null,
      "borrowed": [],
      "costs": []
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

### DRY-P-A: practice, the ordinary case

*A made-up US practice with 4 staff that closes the books every month for 8 contractor clients, was late for at least half of them in two of the last three months, turned 3 away for lack of room, and once tried a team abroad. That the practice is in the US comes from the tracker row.*

**Before the first question**

- **Me:** the script in `consent.md`, read in full (216 words).
- **Them (made up):** Notes are fine. No recording.
- *Written down:* consent_notes yes, consent_recording no

**First minute**

- **Me:** "How many people work at your firm?"
- **Them (made up):** Four, with me.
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
- *Written down:* no work outside the firm in the last 12 months, so none outside the US and no close handed over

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
- **Them (made up):** [names it]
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
- **Them (made up):** About two years ago.
- **Me:** "Before that, were contractor clients' books finished after their date?"
- **Them (made up):** Yes, often.
- **Me:** "And since?"
- **Them (made up):** Still, some months.
- **Me:** "Before that, had you turned away new clients?"
- **Them (made up):** Yes.
- **Me:** "And since?"
- **Them (made up):** Yes, three this year.
- *Neither changed, so the last two questions of G aren't asked.*
- *Written down:* P4: accounting software always used; receipt app in use about 24 months, late before and since, turned away before and since. No tool has ended both.

**Question F**

- **Me:** "How many contractor clients do you close the books for every month?"
- **Them (made up):** Eight. The other four are quarterly.
- **Me:** "Over the last three months, what date did you give them for the books?"
- **Them (made up):** The fifteenth of the following month, all of them.
- **Me:** "How many contractor clients did you close the books for last month?"
- **Them (made up):** Eight.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** Let me look. Five.
- **Me:** "How many did you close the books for in the month before?"
- **Them (made up):** Eight.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** Four.
- **Me:** "And in the month before that?"
- **Them (made up):** Eight again.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** Two.
- **Me:** "In the last 12 months, did you turn away a new bookkeeping client?"
- **Them (made up):** Yes.
- **Me:** "How many?"
- **Them (made up):** Four.
- **Me:** "What was the reason?"
- **Them (made up):** Three of them, we just had no room. The fourth was a restaurant, and we don't do restaurants.
- **Me:** "What does a client like that pay you a year?"
- **Them (made up):** The first, about forty-eight hundred. The second, six thousand. The third was small, thirty-six hundred.
- **Me:** "Did you put any off to a later start?"
- **Them (made up):** One, to January.
- *Written down:* P1: 8 monthly contractor clients (in the group); one promised date for all, no client without a date; late for 5 of 8, 4 of 8 and 2 of 8; 4 turned away, 3 of them for lack of room; fees $4,800, $6,000 and $3,600 a year; 1 put off (not a turn-away).

**Question 6**

- **Me:** "Have you ever looked at sending bookkeeping work outside the US?"
- **Them (made up):** Yes.
- **Me:** "When was that?"
- **Them (made up):** Two years ago.
- **Me:** "What happened?"
- **Them (made up):** We tried a team overseas on three clients for about four months.
- **Me:** "What decided it?"
- **Them (made up):** I was spending more time fixing their work than it would have taken to do it myself.
- **Me:** "What happened just before you stopped?"
- **Them (made up):** A client's sales tax got booked to income two months running.
- **Me:** "Has a client's contract, an insurer or a rule ever stopped you sending work outside the US?"
- **Them (made up):** No.
- *Written down:* P5: looked and tried; own reason is the time to review and fix the work, which is about the work itself; no bar.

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

### DRY-P-B: practice, the missing case

*A made-up solo bookkeeper in the US with 6 monthly contractor clients who gives most clients no date, can't give the count for one month or a fee for one client turned away, and half remembers a clause in one client's contract. That the practice is in the US comes from the tracker row.*

**Before the first question**

- **Me:** the script in `consent.md`, read in full (216 words).
- **Them (made up):** That's all fine, notes and recording.
- *Written down:* consent_notes yes, consent_recording yes

**First minute**

- **Me:** "How many people work at your firm?"
- **Them (made up):** Just me.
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
- **Them (made up):** One of them, an electrician.
- *Written down:* help from a bookkeeper in the US, so no work sent outside the US and the practice stays in the group; a contractor client's monthly books were handed over start to finish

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
- **Them (made up):** Six.
- **Me:** "Over the last three months, what date did you give them for the books?"
- **Them (made up):** I don't really give a date.
- **Me:** "In those three months, did that client expect the books by a certain date?"
- **Them (made up):** Four of them want it by the tenth, for their bank. The other two, no.
- *They have said what date and how many have none, so those two follow-ups aren't asked.*
- **Me:** "How many contractor clients did you close the books for last month?"
- **Them (made up):** Six.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** Three of the four with a date.
- **Me:** "How many did you close the books for in the month before?"
- **Them (made up):** Six.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** I'd have to look that up. I don't have it here.
- **Me:** "And in the month before that?"
- **Them (made up):** Six.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** One.
- **Me:** "In the last 12 months, did you turn away a new bookkeeping client?"
- **Them (made up):** Yes.
- **Me:** "How many?"
- **Them (made up):** Two.
- **Me:** "What was the reason?"
- **Them (made up):** No room, both times.
- **Me:** "What does a client like that pay you a year?"
- **Them (made up):** The first would have been about five thousand. The second, I never got as far as a price.
- **Me:** "Did you put any off to a later start?"
- **Them (made up):** No.
- *Written down:* P1: 6 monthly contractor clients (in the group); 4 with an expected date, 2 with no date, who stay in each month's count as on time; late for 3 of 6 last month, "I'd have to look that up" for the month before, 1 of 6 before that; 2 turned away for lack of room; fees $5,000 and "never got as far as a price".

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

### DRY-P-C: practice, the mixed case

*A made-up US practice with 6 staff and 14 monthly contractor clients. An AI tool six weeks old that they say ended the late closes and the turn-aways; no late month by their own counts; fees given as a range; an insurer's rule that is still in force. That the practice is in the US comes from the tracker row.*

**Before the first question**

- **Me:** the script in `consent.md`, read in full (216 words).
- **Them (made up):** Yes to notes. I'd rather not be recorded.
- *Written down:* consent_notes yes, consent_recording no

**First minute**

- **Me:** "How many people work at your firm?"
- **Them (made up):** Six.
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
- **Them (made up):** The last week of October. About six weeks ago.
- **Me:** "Before that, were contractor clients' books finished after their date?"
- **Them (made up):** Yes, most months some were.
- **Me:** "And since?"
- **Them (made up):** No. November's books all went out on time.
- **Me:** "Before that, had you turned away new clients?"
- **Them (made up):** Yes, we had stopped taking anyone.
- **Me:** "And since?"
- **Them (made up):** No. We've taken on two.
- **Me:** "Since then, how many new clients have asked you to take on their books?"
- **Them (made up):** Two, and we took both.
- **Me:** "What do you put that change down to?"
- **Them (made up):** The tool. Nothing else changed.
- *Written down:* P4: accounting software always used; AI tool in use about 6 weeks (1.4 months); late before, not since; turned away before, not since; 2 new clients asked since; both put down to the tool.

**Question F**

- **Me:** "How many contractor clients do you close the books for every month?"
- **Them (made up):** Fourteen.
- **Me:** "Over the last three months, what date did you give them for the books?"
- **Them (made up):** The twentieth, for everyone. It's in the engagement letter.
- **Me:** "How many contractor clients did you close the books for last month?"
- **Them (made up):** Fourteen.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** None.
- **Me:** "How many did you close the books for in the month before?"
- **Them (made up):** Fourteen.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** Four.
- **Me:** "And in the month before that?"
- **Them (made up):** Thirteen.
- **Me:** "For how many of them were the books finished after that client's date?"
- **Them (made up):** Six.
- **Me:** "In the last 12 months, did you turn away a new bookkeeping client?"
- **Them (made up):** Yes, before October.
- **Me:** "How many?"
- **Them (made up):** Five.
- **Me:** "What was the reason?"
- **Them (made up):** No room, all of them.
- **Me:** "What does a client like that pay you a year?"
- **Them (made up):** They'd each have been four to five thousand. I didn't price them one by one.
- **Me:** "Did you put any off to a later start?"
- **Them (made up):** No.
- *Written down:* P1: 14 monthly contractor clients (in the group); one promised date for all; late for 0 of 14, 4 of 14 and 6 of 13; 5 turned away for lack of room; fees given as one range, "four to five thousand" each, written as said and taken at the midpoint, $4,500.

**Question 6**

- **Me:** "Have you ever looked at sending bookkeeping work outside the US?"
- **Them (made up):** No, never.
- *I write "never considered".*
- **Me:** "Has a client's contract, an insurer or a rule ever stopped you sending work outside the US?"
- **Them (made up):** Yes. Our insurer.
- **Me:** "Which one?"
- **Them (made up):** The professional liability policy.
- **Me:** "What did it say?"
- **Them (made up):** It excludes cover if client records are processed outside the US.
- **Me:** "Is it still in force?"
- **Them (made up):** Yes, we renewed in July.
- **Me:** "Which of your clients does it cover?"
- **Them (made up):** All of them. It's the firm's policy.
- *Written down:* P5: never considered; a bar they can name and describe, still in force, covering every client, so a confirmed bar.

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

