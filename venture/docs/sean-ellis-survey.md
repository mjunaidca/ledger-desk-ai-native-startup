# The Sean Ellis survey (step 25)

The survey asks the people who use Ledger Desk how they would feel without it. A common signal of product-market fit is 40 percent or more answering "very disappointed". It is one signal among the targets in `metrics.md`, never the verdict on its own.

## Who is asked, and when

- **Who:** each person in a pilot firm who has approved or signed a month in Ledger Desk (an owner, reviewer or preparer). The firm's clients are not asked: they did not choose Ledger Desk.
- **When:** after the firm's **second** client month is signed, so the answer is about using it, not about the first impression. Each person is asked once. Ask again only when the product changes a lot, and keep the two rounds apart in the results.
- **How it reaches them:** Ledger Desk sends no email. During the pilot (step 26) I send the survey myself, as a link to a form that asks no name and no contact details, and I write the firm's ID and the person's role beside each answer. Building the survey into Ledger Desk's home page can wait until there are more firms than I can ask myself.

## The questions

1. **How would you feel if you could no longer use Ledger Desk?**
   - Very disappointed
   - Somewhat disappointed
   - Not disappointed (it isn't really that useful)
   - I no longer use Ledger Desk
2. **What is the main benefit you get from Ledger Desk?** (free text)
3. **What would you use instead if Ledger Desk were no longer available?** (free text)

Optional, only if the form allows it without making it longer than a minute:

4. **What kind of person do you think would benefit most from Ledger Desk?** (free text; it tells us who to sell to next)

## How answers are kept

- **No names, no email addresses, no phone numbers, no client names.** Each answer is stored with the firm's ID, the person's role, the date and the survey round. Nothing else.
- Free-text answers are read before they are saved: any name, address, client detail or figure from a client's books is removed, and the removal is noted as "[removed]".
- Answers live in `venture/evidence/survey/` as one file per round, anonymized like interview notes (`docs/privacy-and-evidence.md` in the academy). The form's own copy is deleted once the anonymized copy is saved.
- A firm that leaves the pilot can ask for its answers to be deleted; they are deleted from the evidence folder and the deletion is noted in the round's file.

## How the result is read

- **The score:** the share of "very disappointed" among people who still use Ledger Desk (answer 4 of question 1 is left out of the base and counted separately).
- **With fewer than about 30 answers the percentage is not reliable.** In the pilot, report the count ("3 of 5 very disappointed") and read the free-text answers for why, rather than claiming a percentage.
- **The free text matters more than the score at this size:** the main benefit (question 2) is the sentence to use on the website; what they would use instead (question 3) names the real competitor.

## The 14-day question (change B, 19 December 2026; not part of the score)

- **When:** an activated firm has had no activity for 14 days. The weekly report names it ("Activated firms quiet for 14 days").
- **How:** I ask one person at the firm, by hand, one question: **"Busy, or not useful?"** Ledger Desk sends nothing.
- **How the answer is kept:** like the survey's answers: the firm's ID, the person's role, the date and the answer. No names, no email addresses, no phone numbers, no client names; a free-text answer is cleaned the same way before it is saved. One line per answer in `venture/evidence/survey/quiet-14-days.md`.
- It is never added to the Sean Ellis score. It answers my open question from the co-founder interview: does a quiet firm mean no time or no value?

## Assumed by Claude

- The survey goes to firm staff who approved or signed, not to the firms' clients.
- "After the second signed client month" is the academy's "after a customer's second completed job", read for Ledger Desk.
- I send it by hand during the pilot, because Ledger Desk sends no email (invite-only sign-up, 16 December 2026).
- The fourth question is optional and comes from the common form of the survey.
- Written 19 December 2026 for my review; read and OK'd by me, 19 December 2026.
- The 14-day answers get a file of their own, so they never mix with a survey round. The person asked is the one I know at the firm, usually the reviewer who signed; asked once for each quiet spell.
