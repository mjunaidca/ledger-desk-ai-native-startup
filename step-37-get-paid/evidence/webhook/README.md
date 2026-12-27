# Stripe's own test message reaching staging: the steps

Written by Claude on 25 December 2026. **None of this has been run.** Until it has, this stays true: Stripe's own message has never reached us, and the webhook is tested only with messages we signed ourselves ([NOTES](../../NOTES.md), "Not done yet").

Everything here is Stripe's **test mode**: made-up firms, a test card, no real money. No firm has agreed to a price.

## What this proves, and what it does not

- **Proves:** a message that Stripe itself signed and sent is accepted at `/events/stripe` on staging, and a firm that pays is let back in at once, without waiting for the next daily check. That closes the "partly open" fear in the notes.
- **Does not prove:** that any firm will pay, that the sign-up and billing pages work when a person clicks through them, or anything about production. Billing stays off on production.

## Before you start

- Staging's address: `https://ledger-desk-staging.mr-junaid-ca.workers.dev` ([deploy.md](../../../venture/product/docs/deploy.md)).
- Today a message to `/events/stripe` gets 404, because billing is off ([staging-release.txt](../staging-release.txt), part 5).
- Two secrets are needed. Neither goes into a chat, a file in Git or a screenshot.

## Steps on the Mac

Each command is on its own. Run them from the repository's top folder.

**1. Test key.** In Stripe, with test mode on, copy the secret test key. Then run:

```
bash step-37-get-paid/evidence/webhook/stripe-staging-secret.sh STRIPE_SECRET_KEY
```

It refuses a live key, prints only the name and a length, and empties the clipboard.

**2. The address at Stripe.** Still in test mode, add a webhook address:

- URL: `https://ledger-desk-staging.mr-junaid-ca.workers.dev/events/stripe`
- Events: the invoice ones. Our code reads any event whose name starts with `invoice.` and ignores the rest ([webhook.ts](../../../venture/product/src/billing/webhook.ts)). `invoice.finalized`, `invoice.paid`, `invoice.payment_failed` and `invoice.voided` are enough.

Copy its signing secret. Then run:

```
bash step-37-get-paid/evidence/webhook/stripe-staging-secret.sh STRIPE_WEBHOOK_SECRET
```

**3. Check the names, not the values.**

```
cut -d= -f1 venture/product/.staging-secrets.env
```

Both names must be in the list.

**4. Switch billing on for staging only.** This is a change to staging, so Claude makes it only with your yes. *(Changed 27 December 2026: the file is not edited any more. The word in front switches billing on for that one deploy, and a production deploy refuses it.)* Claude runs the dry run, you read it, and Claude deploys:

```
LD_STAGING_ON="billing" npx cf deploy --mode staging --dry-run
```

```
LD_STAGING_ON="billing" npx cf deploy --mode staging --secrets-file .staging-secrets.env
```

(Both from `venture/product`.) With billing on, staging's made-up firms meet the paid check when they start a month. The first signed month is free, and a firm is stopped only 15 days after an unpaid bill's due date.

**5. A message we did not sign is still refused.** This sends an unsigned message. The answer must change from 404 (billing off) to 400 (billing on, signature refused):

```
curl -s -o /dev/null -w "%{http_code}\n" -X POST https://ledger-desk-staging.mr-junaid-ca.workers.dev/events/stripe -d '{}'
```

**6. Stripe's own message.** Make one real test-mode bill for a made-up staging firm and pay it on Stripe's page with Stripe's published test card, as in the [23 December run](../stripe-test-mode-run.txt). Then, on the webhook address's page at Stripe, read the deliveries.

**7. Save the evidence** in this folder, as `stripe-own-message.txt`:

- the time, the event's name and its ID (an `evt_` ID is not a secret), and the answer Stripe shows for the delivery: it must be 200;
- the answer from step 5;
- that the paid firm could start a month **before** the next scheduled billing run, with the two times (the Worker's schedules are listed in [staging-release.txt](../staging-release.txt), part 4);
- a screenshot of Stripe's delivery list, with no key or signing secret in view.

**8. Break it once.** At Stripe, send the same event again ("resend"): nothing new may be written on our side. Then put a wrong signing secret on staging, resend, and see Stripe show 400. Put the right one back and deploy again.

**9. Then update the notes:** the "partly open" fear and the first "Not done yet" line in `NOTES.md`, each with a link to `stripe-own-message.txt`. Add a dated line; the lines of 23 December stay.

## If something fails

| What you see | What it means |
| --- | --- |
| 404 in step 5 | Billing is still off on staging, or one of the two secrets did not reach it. Read the dry run's list of secrets |
| Stripe shows 400 for its own message | The signing secret on staging is not this address's. Copy it again and repeat steps 2 and 4 |
| Stripe shows 503 | We could not read the bill back from Stripe or reach the database. Stripe sends it again by itself |
| Stripe shows 200 but the firm is still stopped | The bill's customer is not that firm's, or the bill is a draft. The code answers "nothing to do" for those |

## Assumed by Claude

- Stripe's screens still let a webhook address be added in test mode, with a choice of events and a signing secret shown once asked for. The exact names of the buttons are not written here, because they change.
- Which of the Worker's schedules runs billing was not read today, so the steps do not name its hours.
- Keeping billing on for staging afterwards, or switching it back off, is the founder's choice. It is not decided here.
- The 15 days and the free first month are read from the 23 December run and `pricing.md`, not re-checked in the code today.
