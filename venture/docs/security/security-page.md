# How Ledger Desk protects a firm's data

*Drafted by Claude, confirmed by the founder on 23 December 2026; the lines about what is live were updated by Claude after step 34's release and confirmed by the founder the same day. Not published. Ledger Desk has no certification and no outside security test. No firm is a customer yet; every test used made-up companies. "Built, not live" means it passes its tests and runs on our own test service, with made-up firms, and is not in the service customers use yet.*

## A wall between firms

- The database refuses to return a row that belongs to another firm, whatever the program asks. The firm comes from the person's sign-in, never from anything typed.
- Inside a firm, people see only the clients they are assigned to.
- Two sets of tests try to cross between firms. One goes through every database table and runs on every change, on a test database. The other asks the live service as made-up firms: 84 requests on 21 December 2026, and none got through; asked again on 23 December 2026, none reached the other firm. Neither proves that a leak is impossible.

## Nothing is posted without a person's approval

- The AI prepares; a reviewer who prepared none of that month's entries approves and signs, with a touch of their own passkey.
- The approval must match the exact entry. The decision is written down before anything happens, refusals too.

## The owner can see who did what

- The firm's owner, and nobody else in the firm, can see who started working in the firm, role changes, approvals, company keys, deleted conversations, document openings and searches, including those made through Claude, ChatGPT or our chat.
- Each month a new list of who can reach which client waits on the owner's home page, to confirm or correct. We send no message about it. *(The first list is due on 24 December 2026.)*
- Nobody can edit or remove a row in it. Rows go only after seven years, or when the firm leaves.
- **What it does not show:** failed sign-ins, a sign-in where no firm was chosen, which apps asked to be told of a month's changes (that lasts a day at most), the internet address or device used, and Ledger Desk's founder reading the database directly.

## Data is not kept for longer than needed *(clean-up by age: first run due on 24 December 2026)*

- The activity log is kept for up to seven years while a firm is a customer, and deleted when it leaves, with the approval record.
- Expired codes, sessions and invitations are deleted every day.
- When a firm leaves, we delete its content within 30 days of being asked, by hand. The record of who approved what goes at least 30 days after that. We ran the first part on the live service on 22 December 2026 with a made-up firm; the second part has not run there yet.
- Some copies last longer: our own backup files (30 days, sometimes more), our database supplier's backups (30 days, by its own page), and what the suppliers below keep. Our [privacy notice](../privacy-notice.md) lists them. We also keep a record that the deletion happened, with the firm's ID and no content.

## Encryption

- Our suppliers say they encrypt what they store for us: the database, the documents and the conversations ([their pages](subprocessors.md)). We add none of our own.
- We have not checked this for our own backup files on the founder's computer.
- We expect data to be encrypted while it travels, and have not tested and recorded it yet.

## Personal details

- Before the AI reads a typed or spoken message or a text receipt, a filter looks for phone numbers, emails, addresses, account numbers and passwords and hides them.
- **It misses some.** On 30 new made-up texts, with the settings used for typed text, it found 15 of the 19 such details (79%), below our own target of 90%. It found every phone number, email and account number, and missed 3 of 5 addresses. (On the texts it was tuned on: 40 of 43, 93%.) It is not anonymization and not a guarantee. [How we measured it](../../product/docs/privacy-filter-eval.md)
- It does not hide names, and it does not look inside photos, PDFs or the books.

## Who else handles the data

See [the companies we use](subprocessors.md).

## Is it working right now?

Our status page says whether Ledger Desk is working, and carries our notices: <https://ledger-desk-staging-status.mr-junaid-ca.workers.dev>. **This one watches staging.** Production's own page and address come with step 35's production release, and replace this link.

## What we don't have yet

- A SOC 2 report ([where we stand](framework-review.md)), or a security test by an outside company
- A second step at sign-in: a password alone signs a person in. A passkey is needed to approve, sign, or change who has access
- A written plan for a security incident, with how fast we tell customers
- An address to report a security problem to
- A log of the founder's own access to the database
- A button to export a firm's data
- A promise about which country data is kept in

## Assumed by Claude

- The wording, and the choice to publish the gaps on the same page as the controls.
