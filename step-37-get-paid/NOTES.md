# Step 37 notes

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

**Done when:** I can show one test firm go from agreeing to the price to a credit after a dispute in under 10 minutes, with no payment inside a chat.

*(Worded by Claude, picked by me on 23 December 2026 after the run. **Met:** it took 9 minutes 13 seconds, about 9 of them waiting for the payment.)*

My first words, 23 December 2026: "Done when I can show one test firm go from ___ to ___ in under ___ minutes, with no payment inside a chat."

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Before the build

**My first pick** (23 December 2026): a price per person at the firm. **Claude's argument:** our cost follows client files, not people; the sums are in the [decision log](../venture/docs/decision-log.md). **My final pick:** a price for each client month the reviewer signs, with everyone at the firm free. My reason: "we undercharge, our business model makes it confusing for firms to calculate value".

**What could go wrong:** *(Three fears picked by me from Claude's five on 23 December 2026, **after** the build, so they did not shape it. The step's method asks for them before.)*

| My fear | What the reviews and the runs found |
| --- | --- |
| A firm is charged twice, or for a rejected month | Codex found two ways to charge wrongly: two months on one bill, and two free months. Both fixed. On Stripe, running the daily job again added nothing. A rejected month has no charge |
| A firm that paid is locked out | **Partly open.** After the payment, the firm could start a month only once the next daily check ran. Stripe's own message should do it at once, but that has not been tried with Stripe. Until it is, a late firm that pays could wait up to a day |
| The same, tried with Stripe on 25 December 2026 | **Shown on staging, in Stripe's test mode.** I paid a $25.00 test bill on Stripe's page. Stripe's own signed message reached staging at 14:46:09 UTC and our row said paid within a second; the paid check then let a new month start, about 12 hours before the daily run would have read the bill. The same message sent again wrote nothing, and with a wrong signing secret put on staging on purpose it was refused with 400 and nothing was written. The paid check was run from the Mac with its clock set ahead; nobody pressed Start on staging ([record](evidence/webhook/stripe-own-message-2026-12-25.txt), [Stripe's list of the deliveries](evidence/webhook/stripe-deliveries-2026-12-25.jpg)) |
| A firm sees another firm's bill | Not found. Each firm has its own Stripe customer, a test covers it, and that test fails when the guard is broken |

## What there is now

From this step's files and runs, 23 December 2026. **Billing is switched off on staging and production, and no real firm has agreed to a price.**

| Part of the step | What there is now | Shown by |
| --- | --- | --- |
| Price | $25 for a signed client month up to 200 transactions, $37 above, $0.25 for each one above 400. The first signed month is free | [`pricing.md`](../venture/docs/pricing.md), `venture/product/src/billing/rules.ts` |
| Charging | One charge for each signed month, taken from the usage rows. A rejected month has no row to charge | `src/billing/store.ts`, `test/billing/billing.node.ts` |
| Never twice | Our own reference for everything made at Stripe, looked for before it is made again | `src/billing/run.ts` |
| The paid check | On the server, in the one place that starts a month, for the website, the API, AI apps, the schedule and the chat | `src/month/start.ts`, `test/billing/paid-check.node.ts` |
| Paying outside the chat | An AI app is sent to our billing page. The bill is paid on Stripe's page | `src/api/billing.ts`, `web/src/pages/billing.tsx`, [screens](evidence/screens/) |
| Disputes | The owner disputes on the page, I decide with a script, and an upheld one is credited in full | `scripts/billing-dispute.sh` |
| Paperwork | Order form, terms, renewal and payments from abroad. A lawyer has not read them | `venture/docs/` |
| The whole flow on Stripe's test mode | It ran on 23 December 2026 with two made-up firms: bills of $64.50 and $25.00, a late firm stopped, the bill paid on Stripe's page with a test card, one month disputed and credited in full ($39.50), and the next bill of $37.00 paid from that credit. 553 seconds, 527 of them waiting for the payment | [`stripe-test-mode-run.txt`](evidence/stripe-test-mode-run.txt), [the paid bill](evidence/screens/stripe-bill-paid.jpg) |
| Guards broken on purpose | 26 of 26 noticed, each by a test | [`break-guards.txt`](evidence/break-guards.txt) |

**Second review (Codex):** two rounds. What was done about each finding, and what was not: [`what-we-did.md`](evidence/codex-review/what-we-did.md).

**Full test run with step 36 in, 23 December 2026 (evening, UTC):** 1,863 of 1,863 Workers tests passed in one run. All 801 database tests passed, run in two halves (530 and 271), after one test that starts the dispute script six times had first run out of its 30 seconds; its limit is now 120. 30 of 30 architecture checks passed. The 26 guards were broken before step 36 came in; no billing code changed after that, only one comment.

## Not done yet

- Stripe's own messages (the webhook) reaching us from Stripe. The test-mode run saw the payment through the daily check instead; the webhook is tested with messages we signed ourselves.
  - *Done on 25 December 2026, on staging in Stripe's test mode:* a finalized bill and my own payment of it each arrived as Stripe's signed message and were answered 200 ([record](evidence/webhook/stripe-own-message-2026-12-25.txt), [Stripe's list of the deliveries](evidence/webhook/stripe-deliveries-2026-12-25.jpg)). Billing was switched on for staging only for 25 minutes and is off again. **What it does not prove:** the bill was made by the billing code run from the Mac as the database's owner, not by the deployed daily run; the two signed months were written directly, so nobody clicked through agreeing to the price or signing; the refusal and the permission came from the paid check's code run from the Mac with a clock set ahead; that run was the owner's, so it says nothing about the wall between firms; production was not touched and billing is off there.
- The sign-up page and the billing page in that run. It called the same code the page calls, but nobody clicked through our own pages.
- A lawyer's reading of the terms.
- Billing switched on anywhere. Staging has the tables and the code since 23 December 2026, with billing off ([evidence](evidence/staging-release.txt)); switching it on needs Stripe's two test secrets.

## What I would do differently

Run one real bill through Stripe's test mode in the first hour. We tested against a stand-in for Stripe all day and learned only at the end that it matched.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| The whole billing flow | No real money moved: Stripe's test mode and a test card | this step's `NOTES.md` |
| Other calls to AI models and paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Self-grade against the rubric (by Claude, before the close)

| Rubric line | Points | Evidence, and what is missing |
| --- | --- | --- |
| Real evidence, 2 | 1 | A real run on Stripe's test mode, with a bill paid on Stripe's own page. The firms are made up, and nobody has paid or agreed to pay |
| Builds what the step asks, 2 | 1.5 | Every part of the checklist is there. Billing is switched off on staging and production, and Stripe's own messages have not reached us yet |
| Tested and measured, 2 | 2 | Every test passes, 26 of 26 broken guards noticed, the whole flow run and timed |
| Honest reasoning, 1 | 1 | My first pick, Claude's argument and my change are in the decision log, with "not given" where I gave no reason |
| Safety, isolation, privacy, spend, 2 | 1.5 | Test keys only, no card details touch us, one firm's use never reaches another's bill. Not every way in is tested with an unpaid firm *(since step 40 it is, see [the note of 26 December](#added-on-26-december-2026))*, and a wrong but well-formed key still lets months start |
| NOTES in my own words, 1 | 0.5 | My first pick and its reason are my words; the rest are picks from Claude's options, and my fears came after the build |
| **Total** | **7.5** | A pass at 7 |

*25 December 2026 (Claude):* the grade is not changed by today's Stripe test. "Builds what the step asks" stays at 1.5: Stripe's own message has now reached staging, but billing is still switched off on staging and on production, and the bill and the months in the test were made from the Mac, not by the deployed product. "Real evidence" stays at 1: the firm is made up and the money is Stripe's test money.

Codex graded the step far below the pass mark, before the Stripe run, these notes and my reasons existed. Codex has not reviewed the fixes made after it.

## A customer disputes a bill

Claude played the customer: "Your worker put a $1,900 repair in the wrong account. Our reviewer missed it and signed. We won't pay for that month."

**My answer** *(picked by me from Claude's three)*: "You're right, it was in the wrong account. That month is credited in full, and the rest of the bill stays due."

**Claude's reading:** the customer is likely to stay, and the rule holds: one month is credited and the rest stays due. Two things are missing. Our own terms say I read the workpapers and the signed record before deciding, and this answer agrees first. And the credit is for our $25 or $37, not the $1,900: the wrong entry is still in the client's books until the firm's reviewer corrects it, so the answer should say that.

## Closing interview, 23 December 2026

Claude's five questions. The answers are my picks.

1. *What problem does this billing solve?* "Firms pay only for work they accept."
   Claude's pushback: they accept by signing, and the example above was signed and wrong. The 30-day dispute is what makes this true.
2. *Who has it?* "Small firms that can't predict their bill."
   Claude's pushback: no firm has said so. This is a belief, not evidence.
3. *Why you?* "I read and decide every dispute myself."
   Claude's pushback: that works for a few firms, not for hundreds, and I am also the one who loses the money.
4. *What don't you know yet?* "Whether any firm will pay $25 or $37."
5. *What scares you?* "A wrong bill loses a firm's trust."

**What we agree on**

1. A firm pays for a signed client month, never for a person or a rejected month.
2. A signed month can still be wrong, so the dispute and the credit are part of the price.
3. Payment happens on Stripe's page, never in a chat.
4. The flow works in test mode with made-up firms, and that says nothing about whether a firm will pay.
5. Billing stays off until I turn it on.

**The three biggest unknowns:** whether any firm will pay $25 or $37; whether small firms really struggle to predict their bill; and through which company I can legally receive the money.

## Practice questions

Practice: 8 of 10 (Domain 7), 23 December 2026.

Missed: 4 (I chose A and B; the key is A and D) and 10 (C; D). Both are Domain 7, Unit Economics, Pricing and Growth (7.1).

## Added on 25 December 2026

From files already in the repository. The lines above are as they were on 23 December 2026.

- **Gilsdorf round:** the self-grade table above is the one Gilsdorf round for this step, by Claude: **7.5 out of 10**.
- **Payments evidence:** [`venture/evidence/payments/`](../venture/evidence/payments/README.md) now exists. It holds no invoice, because no customer has paid and no firm has agreed to a price. It lists the test payments of 23 December 2026, each labelled as a test.
- **Stripe's own message, before 25 December 2026** (out of date, see the next line)**:** still not tried. The steps for the Mac are written in [`evidence/webhook/`](evidence/webhook/README.md), with a script that takes each of Stripe's two test secrets from the clipboard into a git-ignored file and refuses a live key. The script's test passes 13 of 13 and fails when each of four guards is taken out ([`guards-broken.txt`](evidence/webhook/guards-broken.txt)). It has not been run on a Mac.
- **Stripe's own message, 25 December 2026:** tried, on staging in test mode, six deliveries in all ([record](evidence/webhook/stripe-own-message-2026-12-25.txt), [Stripe's list of the deliveries](evidence/webhook/stripe-deliveries-2026-12-25.jpg)). The line above is kept as it stood before.

## Added on 26 December 2026

- **Every way in is now tested with an unpaid firm.** Step 40 added the tests, and they were run again today: 43 of 43 billing tests pass on commit `e76f8b1` ([output](evidence/billing-tests-2026-12-26.txt)). One test calls every tool an AI app has, ten rounds, for a firm that hasn't paid: no month starts and nothing is drafted. Another reads the code and fails when a month could start anywhere but in the one place that holds the paid check. The website, the API, the AI apps, the chat and the schedule all go through that place.
- **Open on 26 December, repaired on 27 December (below): a wrong but well-formed Stripe key lets months start.** No bill can be made until the key is right; the daily run fails and says so in the log, and the months are billed afterwards. It can't happen today, because billing is off on staging and on production. The repair changes the product, so it waits for the next normal release, before billing is switched on.
- The grade above is not changed.

## Added on 27 December 2026

- **Repaired: a wrong Stripe key starts no month.** With billing on, the paid check now asks Stripe whether the key works before a month starts. A yes counts for ten minutes. If Stripe refuses the key, no month starts, and the message says that the fault is ours, not the firm's. If Stripe can't be reached, the month does start, because that is not a wrong key; it is billed at the next daily run that reaches Stripe. A key that was taken back can still let months start for up to those ten minutes. **Shown on staging on 27 December 2026**, with billing on for the test ([output](../venture/evidence/staging-2026-12-27/billing.txt)): the right test key started a month; another, wrong key was refused with 503 and used up no free month; the right key started one again. Not shown: a key that worked and is then taken back. The wrong key was tried about two minutes after the last start, not ten. Billing is off again on staging. On production since the same day too ([record](../venture/evidence/production/release-2026-12-27/README.md)), where billing stays off. Each new guard was broken on purpose, and the test written for it noticed ([output](../step-47-enterprise-ready/evidence/guards-27-dec.txt)).
- **Stripe's own message once more, sent twice.** On staging, with billing on for the test, Stripe sent its test message `invoice.paid` of 25 December again at 15:39:57 and 15:40:04 UTC. Both were answered with 200 and the bill was counted once: our rows for it stayed at three. A message without a signature and one with a made-up signature were refused with 400 ([record](../venture/evidence/staging-2026-12-27/last-round/README.md)). Billing is off again.
- **Repaired: the test of the dispute script now also runs against a Postgres that is already running.** It used to work only when the tests started their own.

## Assumed by Claude

- (25 December 2026) The Stripe test's times and IDs are copied from the record the Mac session wrote; Claude in this thread did not run it. The picture and the record were read for keys and account numbers before they were added, and hold none: only Stripe's test event and bill IDs and staging's public address.
- The self-grade table is the step's one Gilsdorf round. No file calls it that; step 36's notes use the same table under that name.
- My reply "Closing a for each" means the first option for all five interview questions.
- My reply "6 approved" covers "What I would do differently" as drafted.

## Reflection

*(23 December 2026. Picked by me.)*

1. **What I learned:** Charging for each person hides our real cost, which follows client files.
2. **What was hard, and how I got past it:** A price a firm can work out itself. I got past it by charging only for signed months.
3. **What I will learn next:** By 15 January 2027, I will show the price to 3 firms and ask each to work out its own bill.
