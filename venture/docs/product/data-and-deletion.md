# Data and deletion

*Drafted by Claude, 24 December 2026, from [`deletion.md`](../../product/docs/deletion.md), [`retention.md`](../../product/docs/retention.md) and the draft [privacy notice](../privacy-notice.md). A lawyer has read none of them.*

## What we keep

The client's books for the months we work on, the documents you send, conversations, the case file (who proposed, approved and signed what), your people's accounts, and an activity log of IDs without contents.

**Kept apart:** each firm's rows are walled off in the database itself, and each client's within the firm. A test tries every table from another firm on every change.

**Who else handles it:** Cloudflare, Neon, Anthropic, and your own Claude or ChatGPT if you connect it. [The full list](../security/subprocessors.md).

**Where:** not promised. We have not settled which country.

## How long

While you are a customer. Used-up things go sooner: sign-in codes after 7 days, old invitations after 30, message IDs after 30.

## When you leave

1. We give you a copy: workpapers, case files, approved entries. **By hand today; there is no export button.** Check it before the next step.
2. Within **30 days** we delete your clients' figures, documents, conversations and names.
3. The bare record of who approved and signed stays **30 more days**, with private parts erased. Then that goes too.
4. We confirm each stage in writing.

We start each stage by hand, on the dates above; no clock does it for us. So far it has been practised on made-up firms only: no real firm has left.

| Copies that outlast this | How long |
| --- | --- |
| Our own backups | 30 days, or until our next backup if later |
| Cloudflare's restore copies | Up to 30 days |
| Anthropic's copy of what the AI read | Within 30 days, with exceptions |
| WhatsApp, Telegram, your own Claude or ChatGPT | Their terms. We can't delete these |

Some professions must keep workpapers for years. **Keep yours from the copy.** Your own adviser says how long.

One client contact, or one record in a case file, can't be deleted alone: a case file goes as a whole.

## Assumed by Claude

- The deletion has been run on made-up firms only.
