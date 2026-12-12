# Step 18: what you decide, and in what order (version 2)

*Rewritten by Claude on 12 December 2026, 05:30 to 05:40 UTC, after step 17 closed with architecture version 3. Version 1 (10 December, written for the old one-shop slice) is kept as `evidence/decisions-for-you-v1-10dec.md`. Nothing here is decided. The main decision shows no pick from me; I fixed mine in my notes before writing this and will show it only after you choose, with your reason.*

## What step 17 already settled, so step 18 doesn't ask again

- **What waits for approval:** nothing posts until the firm's reviewer approves, by exception (one batch, plus a single approval for each break, new vendor and entry over the limit). That was version 1's main decision; your step 17 slice answered it.
- **Where the books are:** the client's QuickBooks, through our adapter, Intuit's sandbox first; spreadsheets are read and proved only; our own ledger in Neon is out of the slice.
- **Two walls:** the firm is the company, and each client is walled inside it by assignment.

## Before anything: your three risks

Name three things that could go wrong in step 18. After the build and the reviews, I'll put them beside what the tests and Codex found.

## The main decision (yours first, then I argue against it)

**A post to QuickBooks times out, and we don't know whether the entry went in. How is that settled before anything is sent again?** (Spec failure case 3; the door's rail says the outcome reads "unknown" and is settled by reconciliation, never by the AI.)

- **A.** Send our idempotency key as Intuit's `requestid` on every post; after a timeout, send the same request with the same `requestid`, and QuickBooks returns the first result if the entry already went in.
- **B.** Write our key into the entry itself (for example its memo or document number); after a timeout, read QuickBooks for an entry carrying that key, and post again only if none is found.
- **C.** Never post again automatically: the entry stays "outcome unknown", the door reads the books, and the reviewer decides whether to post it again.
- **D.** A and B together: `requestid` on every post, the key in the entry, and a read-back before any second attempt.

Things to weigh, not a recommendation: Intuit's behaviour for `requestid` was found only in a 2015 Intuit blog post and third-party docs; Intuit's own documentation page did not load here (it needs a browser), so how long QuickBooks remembers a `requestid` is unverified. Someone else (the client, the firm's staff) can change the books between our post and our read. A read-back by key only works if nobody edits the field we put the key in. Every case that goes to the reviewer costs their time, which the price has to pay for.

Please give: your letter (or your own option), one reason, and what would make you change it (a number or an event, and the step).

## Smaller choices (my pick marked; one letter each)

1. **The two other foundations from step 16** (their kill test fails by design, so `npm test` is never fully green): a) move them and their tests to `venture/toolkit/foundation-trial/`, still runnable *(my pick)*; b) delete them from the product; the step 16 commit keeps them; c) keep them in the product.
2. **Order of work:** a) start with what needs no Intuit account: failing tests for the door on the `fake` and `spreadsheet-export` adapters, the two walls, approvals and the crash, then the QuickBooks adapter once your sandbox exists *(my pick)*; b) QuickBooks first.
3. **Your Intuit developer account and sandbox company** (the sign-up and password are yours; I never type them): a) you create them before the QuickBooks adapter work, and tell me when it's done *(my pick)*; b) already done (tell me where the app's keys should go; you set them in your own terminal).
4. **The expert's sheet** (`expert-check-failure-cases.md`, cases 2, 8, 10, 11 and 13 and questions A to G, not sent): a) you send it now; until answers come, those cases' tests are marked "waiting for the expert" and never count as passing *(my pick)*; b) build them as drafted and change them later.
5. **Neon dev branch** (project `ledger-desk`): firms, clients, assignments, approvals, the case file and the outbox, forced row-level security for both walls, and an app role that doesn't own the tables: a) yes, dev branch only, production untouched *(my pick)*; b) not yet.
6. **R2 on the dev Worker,** for copies of the source documents we pull, each with its fingerprint: a) yes, one dev bucket *(my pick)*; b) wait.
7. **The conversation's name** (one Durable Object each): a) `firm:<firmId>:client:<clientId>:conversation:<conversationId>`, so a conversation is about one client and the second wall holds in the object too *(my pick)*; b) the README's `company:<firmId>:conversation:<conversationId>`, with the client chosen per call.
8. **Where the wait for approval lives in step 18:** a) the worker parks the post with Pi's gate (tested in the 10 December spike), so step 18's approve, reject and expiry tests run now; step 19's Workflow takes the wait over with the same door commands and tests *(my pick)*; b) build the Workflow's wait now, in step 18.
9. **How long an approval link lives** (the spec doesn't say; the link carries firm, client, month and the fingerprint, checked again in the database): a) 7 days *(my pick)*; b) 3 days; c) until the firm's close date for that month.
10. **The fifty priced jobs** (live model calls on my key; a "job" is now one piece of a client's month: sorting a line, building a workpaper, answering a question): a) cap at $2; I price it from the pricing page that day and stop at the cap *(my pick)*; b) cap at $1; c) your number.
11. **KSoR version the worker cites:** the build lock still says `dirty: true` (built 10 December 09:23 UTC from uncommitted files). a) rebuild with `ksor build` from your latest commit, and the worker cites that build *(my pick)*; b) use today's lock as it is.
12. **`agents` 0.35.0 to 0.35.1** (a patch; Pi stays on 1.8 either way): a) stay on 0.35.0 *(my pick)*; b) take 0.35.1.

## Deviations from the step 18 README you'll need to explain (facts only; the paragraph is yours)

- The README builds `native-neon` and `fake` adapters in step 18 and the first outside adapter in step 45. Our slice builds `quickbooks-online` (sandbox), `spreadsheet-export` and `fake`, and no `native-neon` (step 17, architecture version 3).
- The README's `record_expense` with a receipt photo, and its checklist item (unreadable receipt, duplicate, over threshold), are not in our slice: no owner channel, no WhatsApp. The closest cases are spec cases 1, 9 and 11.
- The README's conversation name has one level (company); ours has two (firm, then client), if you pick 7a.

## Yours to write (I'll grade a draft and give a frame, never the words)

- **Done when**, at the top of `NOTES.md`. A frame: "Step 18 is done when [which tests] pass on [which commit], [the crash, the two walls and the approval tests] fail when their guard is broken, one made-up client's month runs against [the QuickBooks sandbox and a spreadsheet export], [fifty] jobs cost [what, compared with step 13], by [date]."
- Later: what you found with book lesson 33.8's five mistakes (by hand, not me), the co-founder interview, the three reflection lines, the deviation paragraph.

## Assumed by Claude

- Step 18's main decision is the unknown QuickBooks outcome, because step 17 settled the approval question and this is the remaining choice that can post an entry twice in a customer's real books. If you think another is the main one (smaller choice 7 or 8), say so and it becomes the main one.
- Intuit's `requestid` works as the 2015 Intuit blog post and the third-party docs describe; Intuit's current documentation page did not load here, so it is unverified.
- Smaller choices 5 and 6 create cloud resources, so they wait for your yes; nothing was created.
- The $2 cap is a guess from step 16's measured cost per question; I have not opened today's prices.
