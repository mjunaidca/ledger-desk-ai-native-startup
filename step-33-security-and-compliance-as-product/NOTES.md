# Step 33 notes

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

**Done when** (my choice, 23 December 2026): Step 33 is done when:

1. A firm's owner can see who did what, and confirm who has access.
2. No other firm can see any of it, shown by a test.
3. Every security answer points to proof or is marked as a gap.

*(Options worded by Claude; I chose one for each line.)*

My first words for it: "Step 33 is done when we have security framework built in and all compliances reviewed and verified. And a firm's owner can see full trail of work done, no other firm can see any other firm info, and every security answer ___."

## Before the build: my answers (23 December 2026)

*(Placed by Claude with spelling fixed only.)*

- My guess at what a buyer asks: "Our db is secured and only the allowed roles can see the relevant data in company, no cross tenant leaks, and we have checks built in code for these."
- The framework, first pick: "Maybe SOC 2, why is it for?" Claude's case against it: it needs a paid outside examination nobody has asked for, and the FTC's Safeguards Rule names tax preparation firms today. **Final pick: SOC 2.** "We need to earn firms' trust, and this ensures we safeguard customer data properly. Will help closing deals."
- How long the log is kept: up to seven years while a firm is a customer, then deleted when it leaves. "Yes."
- A password alone signs someone in: "We will add email later."
- When the log is down, a document is not shown: refuse. "Your reasoning is sensible, I would have said the same."

## Things that could go wrong

I picked b, d and e before the build. The right column is filled in after the second review.

| My fear | What the review found |
| --- | --- |
| b: something happens and the log misses it | **It did.** A document opened through the chat or an AI app was not logged by name. Nor were a cancelled invitation, an address added to be told of a ready month, or who was meant when someone is removed by email. All fixed. Still missed, and said so: a sign-in where no firm is chosen, and a stop pressed while the database is down |
| d: the clean-up job deletes something still needed | **Two faults.** Deleting an old app connection also deleted its access tokens, some still inside their own limit. A very late confirmation would have made the whole clean-up fail. Both fixed |
| e: we tell a buyer something that isn't true | **It did.** The worst: "never sees", "deleted within 30 days" without the exceptions, and a plain "yes" on encryption. All reworded |

## Practice questions

Practice: 11 of 11, marked by Claude against the step's key. No missed domains.

## Tests (23 December 2026, on the computer)

App 1,755 of 1,755. Database 755 of 755. 26 guards broken on purpose in throwaway copies (17 before the review, 9 after), 26 caught. [The runs](evidence/tests/final-2026-12-23.md). [What the second review found, and what was done](evidence/codex-review/README.md).

## On staging (23 December 2026, made-up firms only)

- Backup proved first: [71 of 71 tables match](evidence/staging/db-release-2026-12-23.txt). The new part was rehearsed and rolled back, then added. [Deployed](evidence/staging/deploy-2026-12-23.txt) as version `bf526bad`; before it, `9ec5efd5`.
- [20 live checks, 0 wrong](evidence/staging/controls-live-2026-12-23.txt): the owner sees who opened a document and who searched; the reviewer and someone signed out get nothing; in firm B the page shows B's own log even when A is asked for; A's list can't be confirmed from B; the log refuses an edit from the database's owner.
- One whole made-up month, started to signed: [all passed, $0.03 of Claude](evidence/staging/month-firm-33-2026-12-23.txt). [44 attack tries, 0 not as they should be](evidence/staging/redteam-tools-2026-12-23.txt).
- What the owner sees: [the access list](evidence/staging/access-list-live.png), [the log](evidence/staging/activity-log-live.png).

**Not shown yet:** the 03:00 UTC run doing this by itself on staging. For the check, the same database functions were called directly: two firms' lists were made, and the clean-up ran and was rolled back. Its first own run is due on 24 December 2026. Nothing is on production.

**Added on 25 December 2026 (by Claude):** production has run this code since 23 December ([step 34's release](../step-34-every-client-every-release/evidence/production/deploy-2026-12-23.txt)). The 03:00 UTC run is now shown working by itself, on both days and on both services, from rows read on 25 December 2026 (counts only, no firm or person named). **Staging** ([output](evidence/staging/0300-runs-2026-12-24-and-25.txt)): the clean-up ran at 03:01:08 UTC on 24 December and deleted 11 expired sign-in records, and at 03:01:13 UTC on 25 December and deleted nothing; December lists were made for 29 firms on 24 December and for 4 newer firms on 25 December. One firm's list has been confirmed by a person. **Production** ([output](evidence/production/0300-runs-2026-12-24-and-25.txt)): the clean-up ran at 03:00:24 UTC on 24 December and 03:00:25 UTC on 25 December and found nothing old enough to delete; the December lists were made on 24 December for the two firms there. Every firm on both is made up. The self-grade table below was written before this and is not changed.

## What I would do differently

*(Picked by me from options worded by Claude.)* Run the second review before writing the buyer documents. Ask a real firm for its security questions first.

## Playing the buyer: which gap loses the most deals

My answer: all of them (a password alone at sign-in, no incident plan, no SOC 2 or outside test, no export button).

Claude's order, a guess with no buyer behind it: the password first, because every questionnaire asks and it is quick to fix; then the incident plan, which costs only writing; then the export button; then the outside examination, the dearest and slowest.

## What this step cost

*(Written by Claude, 25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Claude, for the month | $0.03 | this step's `NOTES.md`, grade table |
| **Recorded in all** | **$0.03** | The row above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Closing interview

1. **What this solves for a firm:** it can answer "who touched our client's data, and who can reach it?" without asking us.
2. **Who would ask for it:** the firm's owner or partner, because they answer to their clients if data leaks. No firm has told us this yet.
3. **Why trust us with no certificate:** we show the test behind each answer and mark 10 of 24 as gaps ourselves.
4. **What I don't know yet:** whether any firm asks for SOC 2, and what its real questions are.
5. **What scares me most:** telling a buyer something that isn't true, as the first draft of our own page did.

## Gilsdorf round: self-grade against the rubric (by Claude, before the close)

| Rubric line | Points | Evidence, and what is missing |
| --- | --- | --- |
| Real evidence, 2 | 2 | Real runs on staging, with saved outputs and screenshots |
| Builds what the step asks, 2 | 1.5 | Every checklist part is there. The step says the monthly list is "sent"; ours waits on the owner's page, by my choice |
| Tested and measured, 2 | 2 | All tests pass, 26 guards broken and caught, 20 live checks. The 03:00 run by itself is not seen yet, and said so |
| Honest reasoning, 1 | 1 | My first picks, Claude's case against and my final picks are in the decision log |
| Safety, isolation, privacy, spend, 2 | 2 | Each owner sees their own firm only, tested and tried live. $0.03 of Claude for the month |
| NOTES in my own words, 1 | 0.5 | I picked the reflection from options worded by Claude; the interview is Claude's draft, confirmed by me |
| **Total** | **9 out of 10** | A pass at 7 |

## Assumed by Claude

- "Yes confirmed" covers the time limits in `retention.md` as well as the security documents.
- "A yes to all" confirms all five interview answers as drafted.
- That the 03:00 UTC runs started by themselves rests on their times in the saved rows, and on the files' own words; Claude in this thread did not open the databases.
- The self-grade table is this step's one Gilsdorf round; its heading was renamed on 25 December 2026 to say so, with the points unchanged.

## Reflection

*(23 December 2026. Lines 1 and 2 picked by me from options worded by Claude. Line 3: my first words were "comply for gdpr by 30th jan 27"; Claude said nobody could check "comply" and suggested this wording, which I took.)*

1. **What I learned:** A security page can lie by accident: "never" and "yes" need proof. SOC 2 is an outsider's report, not something we can give ourselves.
2. **What was hard and how I got past it:** Keeping the log seven years broke our promise to delete, so we tied it to being a customer. Choosing a framework: I heard the case against SOC 2 and kept it for trust.
3. **What I will learn next:** I will check Ledger Desk against 10 GDPR duties and list the gaps by 30 January 2027.
