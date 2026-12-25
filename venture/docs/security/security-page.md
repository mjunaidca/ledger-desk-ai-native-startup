# How Ledger Desk protects a firm's data

*Drafted by Claude, confirmed by the founder on 23 December 2026; the lines about what is live were updated by Claude after step 34's release and confirmed by the founder the same day. What it says about learning (step 43) was added by Claude on 24 December 2026; the lines about the first daily run were corrected by Claude on 25 December 2026. Not published. Ledger Desk has no certification and no outside security test. No firm is a customer yet; every test used made-up companies. "Built, not live" means it passes its tests and runs on our own test service, with made-up firms, and is not in the service customers use yet.*

## A wall between firms

- The database refuses to return a row that belongs to another firm, whatever the program asks. The firm comes from the person's sign-in, never from anything typed.
- Inside a firm, people see only the clients they are assigned to.
- Two sets of tests try to cross between firms. One goes through every database table and runs on every change, on a test database. The other asks the live service as made-up firms: 84 requests on 21 December 2026, and none got through; asked again on 23 December 2026, none reached the other firm. Neither proves that a leak is impossible.

## Nothing is posted without a person's approval

- The AI prepares; a reviewer who prepared none of that month's entries approves and signs, with a touch of their own passkey.
- The approval must match the exact entry. The decision is written down before anything happens, refusals too.

## What the worker learns from a client's months *(built in step 43, in the live service since 25 December 2026; no lesson is in use)*

- When a client's month ends, we keep which account the reviewer put a bank line in, or refused, with the line's words. Phone numbers, emails, addresses, account numbers and people's names are looked for in those words and hidden first. The filter misses some (see "Personal details"). If it can't run, nothing is kept that night.
- Once a week, for a client with three finished months, one Claude model reads those lines, with the details hidden, and proposes lessons, such as "lines that name this supplier went to this account". Our code checks each one on that client's own test cases, and a second Claude model must agree.
- **A lesson belongs to one client.** It is never used for another client, in the same firm or outside it.
- **A lesson only suggests.** Nothing is filed until a reviewer approves the entry, as above. A lesson itself needs a reviewer's yes before it is used, given on our own page with a passkey touch. That page is built (step 44) and **not in the live service yet, so today no lesson is in use**.
- A lesson stops being used 12 months after its approval, or sooner if a reviewer takes it back or answers the opposite in a later month. Its row stays until the firm leaves. All of this is then deleted with the firm's other content, who approved a lesson included.
- The person who writes a client's test cases types their words, and those are kept as typed. Personal details are looked for and hidden before the words are used.
- **No page shows a firm what has been kept or learned.** People who may see a client's month see only the suggestion beside a question, on our page or in the app they use.

## The owner can see who did what

- The firm's owner, and nobody else in the firm, can see who started working in the firm, role changes, approvals, company keys, deleted conversations, document openings and searches, including those made through Claude, ChatGPT or our chat.
- Each month a new list of who can reach which client waits on the owner's home page, to confirm or correct. We send no message about it. *(The first lists were made on 24 December 2026, for made-up firms.)*
- Nobody can edit or remove a row in it. Rows go only after seven years, or when the firm leaves.
- **Lessons (step 44, not in the live service yet):** each lesson approved, taken back, put in a release or taken out of use is in the list, never the lesson's words.
- **What it does not show:** failed sign-ins, a sign-in where no firm was chosen, which apps asked to be told of a month's changes (that lasts a day at most), the internet address or device used, and Ledger Desk's founder reading the database directly.

## Data is not kept for longer than needed *(clean-up by age: ran by itself on 24 and 25 December 2026 and found nothing old enough to delete)*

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
- A button to export a firm's data. What the worker learned is not in the copy we promise a leaving firm either
- A promise about which country data is kept in

## Assumed by Claude

- The wording, and the choice to publish the gaps on the same page as the controls.
- "In the live service" for learning rests on the production release record of 25 December 2026.
- The lines about the daily run rest on [rows read from the live database on 25 December 2026](../../../step-33-security-and-compliance-as-product/evidence/production/0300-runs-2026-12-24-and-25.txt); Claude did not open the database.
