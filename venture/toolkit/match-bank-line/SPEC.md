# SPEC: match a bank line

*Rules and expected answers decided by the founder on 3 December 2026 (short answers and decision cards); typed by Claude, confirmed by me.*

## What it does

`matchBankLine(line, recorded, businessCurrency)` takes one bank line, the transactions already recorded in the books, and the business's own currency. It returns either the recorded transaction(s) the bank line pays for, or "no match". It never changes anything; it only answers.

## Inputs and output

- An amount is a whole number of **cents**, signed: money out is negative, money in is positive. `-120.00` is `-12000`. No decimals, so no rounding.
- A date is a calendar day, `YYYY-MM-DD`.
- A bank line has an `id`, `date`, `amountCents`, `currency` (for example `USD`) and an optional `reference`.
- A recorded transaction has the same fields, plus `alreadyMatched` (true when it is already matched to another bank line).
- The result is one of:
  - `{ status: "matched", transactionIds, note? }`
  - `{ status: "no_match", note?, candidateIds? }`
- Notes: `closest_date`, `split`, `reference_differs`, `ambiguous`, `invalid_date`. `candidateIds` lists the transactions the owner should look at when the note is `reference_differs` or `ambiguous`.

## Rules

1. **Currency.** A bank line in a currency other than the business's own is no match. Only recorded transactions in the same currency can match.
2. **Amount.** Exact to the cent, sign included. A refund (money in) never matches a purchase (money out).
3. **Date.** The recorded date is within 3 days of the bank date, either side.
4. **Already matched.** A transaction already matched to another bank line is skipped.
5. **Reference.** When both the bank line and the transaction have a reference and they differ, it is not a match. If that leaves nothing, the answer is no match with note `reference_differs` and those transactions as `candidateIds`.
6. **Two or more fit.** Pick the one with the closest date, with note `closest_date`. If two are equally close, no match with note `ambiguous` and the tied ones as `candidateIds`.
7. **Split payment.** If no single transaction fits, two or more transactions that each pass rules 1 to 5 and add up exactly to the bank amount are a match, with note `split`, ids in the order given.
8. **Real dates only.** A bank date that is not a real calendar day (for example 30 February) is no match with note `invalid_date`. A recorded transaction with such a date is skipped. *Added 3 December 2026 after the review; decided by the founder on a card.*

## Cases

Business currency USD; dates in 2026 (November, except case 13); all made up.

| # | Bank line | Recorded | Expected |
| --- | --- | --- | --- |
| 1 | −120.00, 10 Nov, ref INV-101 | T1 −120.00, 9 Nov, INV-101 | matched T1 |
| 2 | −80.00, 20 Nov | T2 −80.00, 15 Nov | no match (5 days apart) |
| 3 | −45.10, 4 Nov | T3 −45.00, 4 Nov | no match (amount) |
| 4 | −200.00, 5 Nov, ref INV-7 | T4 −200.00, 5 Nov, ref INV-8 | no match, `reference_differs`, candidates T4 |
| 5 | −60.00, 12 Nov | T5 −60.00 10 Nov; T6 −60.00 13 Nov | matched T6, `closest_date` |
| 6 | −60.00, 12 Nov | T7 −60.00 10 Nov; T8 −60.00 14 Nov | no match, `ambiguous`, candidates T7, T8 |
| 7 | −300.00, 3 Nov | T9 −120.00 2 Nov; T10 −180.00 3 Nov | matched T9 + T10, `split` |
| 8 | +50.00, 8 Nov (refund) | T11 −50.00, 8 Nov | no match (direction) |
| 9 | −100.00 **EUR**, 6 Nov | T12 −100.00 USD, 6 Nov | no match (currency) |
| 10 | −75.00, 7 Nov | T13 −75.00, 7 Nov, already matched | no match |
| 11 | −0.30, 9 Nov | T14 −0.10 9 Nov; T15 −0.20 9 Nov | matched T14 + T15, `split` |
| 12 | −10.00, 1 Nov | none | no match |
| 13 | −120.00, **30 Feb** | T16 −120.00, 2 Mar | no match, `invalid_date` |
| 14 | −300.00, 3 Nov, ref INV-7 | X −300.00 ref INV-8; P −100.00; Q −200.00 (all 3 Nov) | matched P + Q, `split` |
| 15 | −50.00, 10 Nov | T17 −50.00, 7 Nov (exactly 3 days) | matched T17 |
| 16 | −100.00 USD, 6 Nov | T18 −100.00 **EUR**, 6 Nov | no match |
| 17 | −120.00, 2 Mar | T19 −120.00, **30 Feb** | no match (book line skipped) |

Awkward cases: 4, 5, 6, 7, 8, 9, 11, 13, 14, 16, 17. Cases 14 to 17 added 3 December 2026 after the second review; expected answers decided by the founder on cards.

## Open questions (from the review, not yet decided)

- Several different splits add up: the code answers `ambiguous` with all their ids; this spec doesn't say what to do.
- Case and spaces in references and currency codes; a transaction listed twice; very long candidate lists; credit notes inside a split.
