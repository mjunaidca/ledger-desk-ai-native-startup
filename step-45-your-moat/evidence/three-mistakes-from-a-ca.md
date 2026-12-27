# Three real mistakes, told by a CA with the right answer

*Written by Claude, 27 December 2026, from the answers I pasted in the project chat that day at 17:39 and 18:13 UTC. **Real, reported by me, and not checked by anyone else.** They were told in a talk ([INT-11](../../venture/evidence/interviews/INT-11.md)), not taken from the books, by someone I had interviewed before. One of the seven earlier mistakes is also a loan payment, so the third may be the same event told twice. Who told that one isn't matched to this person. No name, firm, client, place or amount was given to this page.*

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

## Read back with made-up amounts, and corrected (27 December 2026)

Claude rewrote each one with **made-up amounts**, and I read them back to the same CA. The answers reached the project chat at 18:13 UTC. All three are right, each with something added. The additions are now part of the right answer.

| | What was read back (amounts made up) | The CA's answer, as I pasted it |
| --- | --- | --- |
| 1 | Invoice 200,000, paid 190,000, and 10,000 booked as discount. Right: ask for the tax deposit proof, then advance income tax | "Right, but check it's income tax. Some customers withhold sales tax too, and that's a different account. If the proof hasn't come, keep it in receivable, not discount." |
| 2 | A trader's 500,000 cash deposit, booked as sales. Right: ask the owner for the source in writing; if it's the owner's own money, the owner's account | "Right for a sole trader. If it's a company, it's a loan from the director or share money, not "owner's account". And his letter alone isn't enough, I want to see where the cash came from." |
| 3 | A van loan payment of 650, booked as vehicle expense. Right: get the lender's statement; 520 off the loan and 130 interest | "Right. Then check that the loan balance matches the lender's statement, and look at the earlier months. If one was wrong, they probably all were." |

**Not answered, and left open:** where the 500,000 stays until the owner answers, and which month gets each correction.

## Which rules they follow

- **1 and 2 are local cases, not US ones.** Withheld income tax and the proof behind it follow the rules of the client's own country. Our rulebook is written for US contractors, so 1 must not go in as a US case.
- **3 is from US back-office work.**

## Does our rulebook already say it?

Read by Claude in [Rulebook v1](../../venture/docs/rulebook/LedgerDesk_Rulebook_v1.md). Our worker was not run on any of the three.

| Case | What our rulebook says | Gap, and open work |
| --- | --- | --- |
| 1 | A payment below the invoice is recorded as paid and the rest stays open as owed by the customer (C1.2). That agrees with the CA. No rule found for tax that a customer withholds | **Gap.** Nothing on income tax or sales tax withheld, or on the proof. The rule asks a question only if the customer's own note disputes the rest, so a withheld tax could stay open without anyone asking. It matters only if we take clients outside the US |
| 2 | Money an owner puts in is never revenue. A sole owner and a company are booked differently, and for a company the accountant decides between a loan and capital (A2.5.4, 0.5.8, C3.1). That agrees with the CA | **Gap.** Our evidence is the bank line and the owner's written confirmation. This CA says that a letter alone isn't enough and wants to see where the cash came from |
| 3 | The payment is split by the lender's statement, and the balance is compared with the statement at each close (C4.8, check R04). A wrong entry in a locked month has its own rule (D3.17). That agrees with the CA | **Gap.** No line found that says to look at the earlier months when one payment was booked wrongly |

**None of the three gaps is closed.** A rule changes only when our expert approves the new words, and this CA isn't that expert. The second gap is the first to ask about, because it applies in the US as well.

Where our rules and the CA agree, that backs up the rules. It doesn't show that we do better than plain Claude. The AI-written set already holds a whole loan payment put in expense (`sim-010`).

## What is missing before they count

[Our process](../../venture/product/docs/edge-cases.md#adding-one) asks for these:

1. **The month and the rest of the books.** None of the three says which month was corrected, or what else was booked.
2. **The final wording, read back.** The CA said yes to a short version of each and added to it. Nobody has read them the version with the additions in.
3. **A place in the suite, and a run** of our worker and of plain Claude. The run costs money, so it needs my yes.
4. **For 1, a choice:** whether we take cases from outside the US at all.

## Assumed by Claude

- A, B and C in the CA's second answer are the cases 1, 2 and 3 here.
- "Share money" is what our rulebook calls paid in capital.
- "Keep it in receivable" means that the 10,000 stays as owed by the customer until the proof comes.
- "No line found" on earlier months comes from searching the rulebook, not from reading every line.
- "Advance tax" is an asset, tax already paid for the client. The notes say only that it isn't an expense.
- "His account" in the second case is the owner's account in the books.
- "The US firm" is the one that sends this practice its back-office work.
- "No rule found" comes from searching the rulebook for withheld tax, not from reading every line.
