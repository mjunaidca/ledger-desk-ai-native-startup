# Three real mistakes, told by a CA with the right answer

*Written by Claude, 27 December 2026, from the answers I pasted in the project chat that day at 17:39 UTC. **Real, reported by me, and not checked by anyone else.** They were told in a talk ([INT-11](../../venture/evidence/interviews/INT-11.md)), not taken from the books, by someone I had interviewed before. One of the seven earlier mistakes is also a loan payment, so the third may be the same event told twice. Who told that one isn't matched to this person. No name, firm, client, place or amount was given to this page.*

**The count in our test suite stays: real cases from a working accountant, 0 of 20.** These three are the closest we have come. Each says what was booked, what was right and what gave it away, which the [seven earlier ones](leads-from-interviews.md) don't.

## The three

| | 1. A short payment | 2. Cash in the bank | 3. A loan payment |
| --- | --- | --- | --- |
| Whose books | A local client | A local client, a trader | Back-office work for a US firm |
| What landed | A customer paid less than the invoice | A cash deposit | The payment on a van loan |
| What was booked | A junior put the difference in discount | A junior booked it as sales | Software put all of it in vehicle expense |
| What was right | Income tax the customer had withheld: advance tax, not an expense | The owner's own money: the owner's account, not sales | Split: principal against the loan, interest to expense |
| What had to be asked first | Proof that the tax was deposited | Where the money came from, and something in writing from the owner | The lender's statement, asked of the US firm |
| What gave it away | Short by the same percentage every time. "Nobody gives a discount like that." | No invoice for it, and a round figure | The loan balance hadn't moved for months |

Asked for a fourth, the person said "Can't remember one properly." So there are three.

## Which rules they follow

- **1 and 2 are local cases, not US ones.** Withheld income tax and the proof behind it follow the rules of the client's own country. Our rulebook is written for US contractors, so 1 must not go in as a US case.
- **3 is from US back-office work.**

## Does our rulebook already say it?

Read by Claude in [Rulebook v1](../../venture/docs/rulebook/LedgerDesk_Rulebook_v1.md). Our worker was not run on any of the three.

| Case | Our rulebook |
| --- | --- |
| 1 | **No rule found** for income tax that a customer withholds from a payment |
| 2 | Yes: money an owner puts in is never revenue (A2.5.4, C3.1) |
| 3 | Yes: the payment is split by the lender's statement (C4.8), and the loan balance is compared with that statement at each close |

So 2 and 3 back up rules we have, and don't show that we do better than plain Claude. The AI-written set already holds a whole loan payment put in expense (`sim-010`).

## What is missing before they count

[Our process](../../venture/product/docs/edge-cases.md#adding-one) asks for these:

1. **The month and the rest of the books.** None of the three says which month was corrected, or what else was booked.
2. **A version with made-up amounts,** read back to the person, who says that it is right.
3. **A place in the suite, and a run** of our worker and of plain Claude. The run costs money, so it needs my yes.
4. **For 1, a choice:** whether we take cases from outside the US at all.

## Assumed by Claude

- "Advance tax" is an asset, tax already paid for the client. The notes say only that it isn't an expense.
- "His account" in the second case is the owner's account in the books.
- "The US firm" is the one that sends this practice its back-office work.
- "No rule found" comes from searching the rulebook for withheld tax, not from reading every line.
