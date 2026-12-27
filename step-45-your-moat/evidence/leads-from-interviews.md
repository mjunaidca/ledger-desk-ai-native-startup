# Real mistakes told in interviews, and why none is a hard case yet

*Written by Claude, 26 December 2026, after reading the five talks of that day ([INT-06](../../venture/evidence/interviews/INT-06.md) to [INT-10](../../venture/evidence/interviews/INT-10.md)). Everything here was **told in an interview, not taken from the books**.*

**Seven real mistakes, none of them complete enough to test. The count stays: real cases from a working accountant, 0 of 20.** They are leads: places to ask again.

*Added 27 December 2026:* three more came in a later talk, with what was right and what gave it away, and versions with made-up amounts were read back to the person. They have [a page of their own](three-mistakes-from-a-ca.md). The count is still 0 of 20.

## The bar

[Our sheet for the expert](../for-the-expert.md) asks what a case needs. The three answers below are the ones a test can't do without, and [our own process](../../venture/product/docs/edge-cases.md#adding-one) also needs the person to read the case back and agree.

1. What landed on the desk, and what it said.
2. What was already in the books.
3. What was right: which accounts, which month, and how much of the total.

Made-up amounts are allowed in a case. A made-up situation or answer is not, and here Claude would have to make up both.

## The seven

| Talk | What the person told | What they said was done | What is missing |
| --- | --- | --- | --- |
| INT-06 | A personal cost of the owner's was among the business's expenses | Moved to drawings | The paper or bank line, and how they knew it was personal |
| INT-07 | A rent accrual was missing | Not said, only that the check found it | The rent terms, what was booked before, and the entry |
| INT-07 | A repair was recorded as a fixed asset | Not said | What was repaired, and why it was a repair and not an improvement. That is the whole difficulty of the case |
| INT-08 | A loan payment was recorded wholly as an expense | "Fixed", not how | The lender's paper, and the split between loan and interest |
| INT-08 | **Claude, given a whole month in Excel, put two transfers in income** | Not said how they were corrected | What the two lines looked like, and what showed they were transfers |
| INT-09 | A supplier's bill came late and wasn't booked, so one store's margin looked too good | Claude reads it as booked in November | The bill, and what it was for. The person works in a company's own finance |
| INT-10 | One supplier's bill was entered twice, and the owner found it | Not said | What the two entries looked like, and why nobody saw it. The person works for a restaurant |

## What they do show

- **One real case of a general AI getting a month wrong** (INT-08), told by the person who found it. Our own tests never showed one with a real accountant's data. It says nothing about whether our worker would have done better.
- Most were found by an ordinary check, so they may not be hard at all. The AI-written set already holds two of the same kind, a loan payment wholly expensed and a bill recorded twice (`sim-010`, `sim-012`).
- They are about books kept in Pakistan or by firms there. Our rulebook is for US contractors.

## The nearest to a case, and what would finish it

INT-08's transfers and loan payment, because the same person met both and their firm keeps books for at least one US client. Three questions would do: what did the line say, what was already booked, and what did you change it to?

## Assumed by Claude

- Seven is Claude's count. INT-07's "small things" and INT-08's "something else" are left out, because nobody remembers what they were.
- Matching the talks to `sim-010` and `sim-012` is Claude's reading of the kinds, not of the facts.
