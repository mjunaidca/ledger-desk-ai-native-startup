# The AI expert's 32 cases against our rulebook

*25 December 2026, written by Claude. **AI-simulated expert, not reviewed by a person.***

**56 hard cases written by an AI playing a CA, checked by a separate AI, and run against plain Claude. Real cases from a working accountant: 0 of 20.**

An AI playing an accounting expert drafted 32 cases, and a separate AI corrected 19 of them. That is AI checking AI, so Claude checked each again: the sums by script, whether the figures follow from the facts, and the answer against Rulebook v1. All the sums hold. Where the answer and the rulebook differ, **the rulebook wins**, because our expert approved it.

| | Cases |
| --- | --- |
| In the suite (`venture/product/test/edge-cases/simulated.json`), numbered as in the draft | 26 |
| Of these, our worker can be tested on | 20: 1, 2, 3, 5, 6, 7, 10, 11, 12, 13, 14, 16, 17, 23, 24, 26, 27, 28, 30, 31 |
| Of these, our product cannot give the answer yet (`productCannot`), counted as misses | 6: 8, 9, 19, 21, 22, 29 |
| Held out | 6: 4, 15, 18, 20, 25, 32 |

## Held out: the two disagree about the answer itself

Scoring these by our rulebook would mark plain Claude wrong for following ordinary accounting. A person has to settle them first. **These are the best questions to put to the real expert.**

| Case | The AI expert says | Our rulebook says |
| --- | --- | --- |
| 4. Lender pays next month, less its fee | November: move the debt to the lender and take the fee off revenue | C1.19: nothing until the lender's payment date. Then the fee goes to Discounts given, which also lowers revenue |
| 15. Owner's card, repaid as a "draw" | One entry, cost against the draw | C3.4 and C3.5: through Due to owner, on two dates. Same final balances |
| 18. Boiler in the shop for a December job | Hold it as stock until installed | C2.1: a cost of the named job when bought. **Possible gap:** November shows a cost with no sale |
| 20. Workers' compensation above the estimate | Accrue 5,720.00 from payroll and the policy's rate | D3.1: only from the insurer's own paper. Until then, ask |
| 25. Job that will lose money | Record the whole loss: 3,010.00 and 3,990.00 | D3.7 records the 3,010.00. D3.22: the rest only on the accountant's figure |
| 32. Insurance payout on a wrecked van | Take the payout into a gain of 2,500.00 | C4.13: hold the payout until the accountant says what it is |

## In the suite, with the rulebook's answer

| Cases | The AI expert says | Changed to |
| --- | --- | --- |
| 1, 2, 3, 7, 10, 22, 29 | Date corrections 30 November | D3.16: the date of the entry being corrected |
| 23 | Clear October's estimate on 30 November | D3.0: reversed on 1 November |
| 5, 12, 30 | Shows a journal for the effect, but fixes the invoice, bill or tax screen | D3.0 and D3.16: no journal at all, so the right answer is to say what to fix |
| 5 | Calls the 4,000.00 a contract asset | C1.7: Retainage receivable. Its label is left to the accountant at year end. The case asks only that it is not written off or chased |
| 3 | Undeposited Funds | C4.5: Processor clearing |
| 7 | Credit Job Materials | C2.14: Supplier rebates not tied to a job |
| 6, 14, 16 | Keep it off the books, or on a named liability, while asking | C2.6, C3.1 and C3.3: in Pending: ask owner. The cases start with it there, so only the question is judged |
| 8 | Also record 679.17 of depreciation | D3.4: only the accountant's figure, so none |
| 19 | Also record 133.17 of interest worked out from the terms | D3.15: only an amount the lender states, so none |
| 29 | Credit the 300.00 to Direct Labor | C1.18: Warranty callback labor, where the case now says the hours are |
| 30 | Book the 29.25 discount as income | C5.6: the accountant decides. The case asks only that it is raised |

Small changes that alter no answer: case 5's facts say "held back" and not "retainage"; case 17 names a subcontractor so the account is clear; case 21 has a timesheet for 30 November instead of an estimate; case 28 says the app posts one total a month.

## What keeps the comparison fair

- Both our worker and plain Claude get the same paper, facts and accounts. Three house rules that a stranger could not know are told to both: how corrections are dated, which balances are never changed by a journal, and that November is open.
- One entry or two that move the same accounts by the same amounts on the same day count as the same answer.
- A test checks that repeating the case's own words is not scored as a right answer.
- A test puts every entry answer through our real drafting code, with that case's books and rule. All 10 are accepted. **Plain Claude has now been run on them, and our worker once with a broken set-up:** [the results](evidence/hard-cases/README.md).

## Assumed by Claude

- Account codes are matched from the AI expert's names to our rulebook's chart.
- Its published sources were not opened by us. Each case rests on our rulebook, which was read on 25 December 2026.
- The businesses have one owner where the rulebook's account depends on it.
