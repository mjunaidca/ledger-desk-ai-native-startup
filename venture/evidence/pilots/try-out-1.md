# Try-out 1: a CA tries the sample month with Claude's help, then judges the review

> **Not a pilot.** The client is made up, no agreement is signed, and nothing was signed in the product. It is also not proof of the figures, not a watched session, and not an iteration cycle. No count elsewhere changes.

On the founder's report, a CA tried Ledger Desk on production on 28 December 2026, Pakistan time, in the founder's own Claude account, because the CA's Claude limit was used up. **Claude wrote up the notes and the first answers. The CA's own five answers came afterwards and are quoted below.** None of it was checked against production's records.

| | What the notes and the first answers say |
| --- | --- |
| Client | Ledger Desk's second made-up sample client, November 2026 |
| Set-up (account, firm, passkey, connector) | Not settled. The founder reports that the CA did most of it. The notes, written by Claude, list all four as done by the founder |
| What Claude did, with approvals | Added the sample client, started the month, recorded the answer about the 87.50, and wrote the review, the proposed entries and the draft words for the signing page |
| What a person chose | 62100 Vehicle fuel for the 87.50, after Claude recommended it. Ledger Desk then drafted the entry |
| Times | Start page 1:39 AM, month started 1:47, ready to sign 1:48, review drafted 1:50 |
| "Do you agree with it?" (the review) | "I can't independently agree." |
| "Would you have signed it?" | On a real client, no |
| Signed | Nothing |
| "May we use the notes?" | "yes" |

The review found the bank 420.00 apart, the card 50.00 apart and 87.50 with no category. We planted all three, so this doesn't show how it would do on real books. It also doesn't show that a CA can do a month alone, that it saves time, or that a firm would trust or pay for it.

## The CA's own answers to Claude's review

Sent through the founder on the same day, to five questions that asked for the CA's own words without AI. Whether AI was used can't be checked. Copied word for word.

1. **The bank is 420.00 apart. Is the parts payment entered twice the right reason? What would you check first?**
   "Most likely yes, parts entered twice. But both are marked cleared, so first I'd look at the bank statement. One payment there or two?"
2. **The card is 50.00 apart. Is it right to leave it open and not post a balancing entry?**
   "Yes, leave it. Never plug it. First check someone didn't type 990 for 940, then go through the card statement."
3. **Which of the four proposed entries would you accept, change or refuse, and why?**
   "First one, just void the duplicate, no journal. Fuel 87.50 ok. The other two I'd hold. Parts needs a bill and a job. And the 88.15 fuel is the same day as the 87.50, could be the same bill twice."
4. **What did the review miss?**
   "There's no sales account in the list, but customers owe 6,400. How? Also cheque 1042 shouldn't sit in retained earnings. Put it in pending till the owner tells us."
5. **What would stop you using this for one of your own clients next month?**
   "I can't open the papers behind the balances. I won't sign what I can't see"

Beside the earlier "I can't independently agree", this is a judgement on most of the review, not agreement with all of it:

| Point | Claude's review | The CA |
| --- | --- | --- |
| Repeated parts payment, 420.00 | Void it rather than post a journal, after checking the statement | **Accepts:** "most likely", void it, no journal, statement first |
| Card, 50.00 | Leave it open, no balancing entry | **Accepts,** and would first check for a typing slip |
| Fuel, 87.50 to 62100 | Move it, once the owner confirms the receipt | **Accepts** |
| Parts, 420.00 to job materials | Proposed, if the client says which job | **Holds** until there is a bill and a job |
| Fuel, 88.15 to 62100 | Proposed, if it was a second fill-up | **Holds:** it could be the same bill twice |
| Customers owe 6,400.00 | Asked whether any of it is November's income | **Adds:** the account list has no sales account at all |
| Cheque 1042, 300.00 | Asked who was paid, and proposed no entry | **Differs:** move it to pending until the owner answers |

**Candidates for later, not added to any test or rule:** a sales account missing while customers owe money; an unexplained cheque goes to pending, not equity; two same-day payments to one supplier may be one bill.

## What it showed about the product

Claude checked each finding in the code on 27 December 2026 (UTC). **All are open; none is repaired.**

| Finding | What the code shows |
| --- | --- |
| The month says "No line explains the difference", though the preparer's note names lines that fit | Fault. The sentence is fixed and nothing is looked up first (`product/src/needs/needs.ts`) |
| A failed approval is easy to miss | Fault. The refusal is small grey text (`product/web/screens/approve/main.tsx`) |
| An agreeing balance has no link to its document on the signing page | Gap, and the CA's reason not to use it for a client: "I won't sign what I can't see" |
| A receipt for the same amount isn't named beside the question | Gap. It is listed apart, as not looked at |
| The month doesn't raise costs that sit in Retained Earnings | Gap. Our sample puts them there |
| "Waiting for signature" with a question still open | On purpose (18 December 2026), but the home page doesn't mention the question there |

The notes also call connecting Claude the slowest part: the connector appeared in one chat and not in another. Claude did not look into that.

## Assumed by Claude

- "A CA" is the founder's word; no qualification was checked.
- The CA made the choice of account and gave the first answers. The write-up says "you" and "me" without naming anyone.
- The times are the notes' own.
- The five questions reached the CA as written here, and the founder passed the answers on unchanged.
- "Accepts", "holds", "adds" and "differs" are Claude's words for the CA's answers.
