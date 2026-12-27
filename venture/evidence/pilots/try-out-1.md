# Try-out 1: a CA tries the sample month with Claude's help

> **Not a pilot.** The client is made up, no agreement is signed, and nothing was signed in the product. It is also not an accountant's check of the figures, not a watched session, and not an iteration cycle. No count elsewhere changes.

On the founder's report, a CA tried Ledger Desk on production on 28 December 2026, Pakistan time, in the founder's own Claude account, because the CA's Claude limit was used up. **Claude wrote up both the notes and the answers this page rests on.** They were not checked against production's records.

| | What the notes and answers say |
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

## What it showed about the product

Claude checked each finding in the code on 27 December 2026 (UTC). **All are open; none is repaired.**

| Finding | What the code shows |
| --- | --- |
| The month says "No line explains the difference", though the preparer's note names lines that fit | Fault. The sentence is fixed and nothing is looked up first (`product/src/needs/needs.ts`) |
| A failed approval is easy to miss | Fault. The refusal is small grey text (`product/web/screens/approve/main.tsx`) |
| An agreeing balance has no link to its document on the signing page | Gap |
| A receipt for the same amount isn't named beside the question | Gap. It is listed apart, as not looked at |
| The month doesn't raise costs that sit in Retained Earnings | Gap. Our sample puts them there |
| "Waiting for signature" with a question still open | On purpose (18 December 2026), but the home page doesn't mention the question there |

The notes also call connecting Claude the slowest part: the connector appeared in one chat and not in another. Claude did not look into that.

## Assumed by Claude

- "A CA" is the founder's word; no qualification was checked.
- The CA made the choice of account and gave the answers. The write-up says "you" and "me" without naming anyone.
- The times are the notes' own.
