# How Ledger Desk protects a firm's data

*Drafted by Claude, confirmed by the founder on 23 December 2026; the lines about what is live were updated by Claude after step 34's release and confirmed by the founder the same day. What it says about learning (step 43) was added 24 December 2026; the lines about the first daily run were corrected by Claude on 25 December 2026. Not published. Ledger Desk has no certification and no outside security test. No firm is a customer yet; every test used made-up companies. "Built, not live" means it passes its tests and runs on our own test service, with made-up firms, and is not in the service customers use yet.*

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
- **A lesson only suggests.** Nothing is filed until a reviewer approves the entry, as above. A lesson itself needs a reviewer's yes before it is used, given on our own page with a passkey touch. That page is in the live service since 25 December 2026 (step 44). **No firm has been given its learning numbers there, so no lesson is in use.**
- A lesson stops being used 12 months after its approval, or sooner if a reviewer takes it back or answers the opposite in a later month. Its row stays until the firm leaves. All of this is then deleted with the firm's other content, who approved a lesson included.
- The person who writes a client's test cases types their words, and those are kept as typed. Personal details are looked for and hidden before the words are used.
- **No page shows a firm what has been kept or learned.** People who may see a client's month see only the suggestion beside a question, on our page or in the app they use.

## The owner can see who did what

- The firm's owner, and nobody else in the firm, can see who started working in the firm, role changes, approvals, company keys, deleted conversations, document openings and searches, including those made through Claude, ChatGPT or our chat.
- Each month a new list of who can reach which client waits on the owner's home page, to confirm or correct. We send no message about it. *(The first lists were made on 24 December 2026, for made-up firms.)*
- Nobody can edit or remove a row in it. Rows go only after seven years, or when the firm leaves.
- **Lessons (step 44, in the live service since 25 December 2026):** each lesson approved, taken back, put in a release or taken out of use is in the list, never the lesson's words.
- **What it does not show:** failed sign-ins, a sign-in where no firm was chosen, which apps asked to be told of a month's changes (that lasts a day at most), the internet address or device used, and Ledger Desk's founder reading the database directly.

## Data is not kept for longer than needed *(clean-up by age: ran by itself on 24 and 25 December 2026 and found nothing old enough to delete)*

- The activity log is kept for up to seven years while a firm is a customer, and deleted when it leaves, with the approval record.
- Expired codes, sessions and invitations are deleted every day.
- When a firm leaves, we delete its content within 30 days of being asked, by hand. The record of who approved what goes at least 30 days after that. We ran the first part on the live service on 22 December 2026 with a made-up firm; the second part has not run there yet.
- Some copies last longer: our own backup files (30 days, sometimes more), our database supplier's backups (30 days, by its own page), and what the suppliers below keep. Our [privacy notice](../privacy-notice.md) lists them. We also keep a record that the deletion happened, with the firm's ID and no content.

## Encryption

- Our suppliers say they encrypt what they store for us: the database, the documents and the conversations ([their pages](subprocessors.md)). We add none of our own, except that we seal the secrets of sign-ins to other systems, a firm's own sign-in among them (from the release that follows 27 December 2026).
- We have not checked this for our own backup files on the founder's computer.
- Between a person and our service, data is encrypted while it travels: since 27 December 2026 a page asked for without encryption is sent on to the encrypted address, and anything sent without it is refused ([what was tried](../../evidence/production/release-2026-12-27-b/http-https.txt)). Our public script and style files still answer without it; they hold no customer data. The link between our service and the database is not tested and recorded.

## Personal details

- Before the AI reads a typed or spoken message or a text receipt, a filter looks for phone numbers, emails, addresses, account numbers and passwords and hides them.
- **It misses some.** On 295 made-up texts, some of which we have since read to correct its rules, with the settings used for typed text, it found 103 of the 109 such details (94%); our own target is 90%. The six it missed were driver's licence numbers and gate codes. We wrote those texts ourselves, so a stranger's would score lower. (The version before 26 December 2026 found 90 of the same 109.) It is not anonymization and not a guarantee. [How we measured it](../../product/docs/privacy-filter-eval.md)
- It does not hide names, and it does not look inside photos, PDFs or the books.

## Who else handles the data

See [the companies we use](subprocessors.md).

## Is it working right now?

Our status page says whether the live service is working, and carries our notices: <https://ledger-desk-status.mr-junaid-ca.workers.dev>. It shares Cloudflare with the product, so a fault of all of Cloudflare would take both.

## What we don't have yet

- A SOC 2 report ([where we stand](framework-review.md)), or a security test by an outside company
- A second step at sign-in: a password alone signs a person in. A passkey is needed to approve, sign, or change who has access
- A promise in a contract about a security incident. We have a written plan, tried by an AI and not yet by a person, and our own rule is to tell a firm within one hour after we have seen a wrong entry or a leak. We don't promise how fast we see it
- An address to report a security problem to
- A log of the founder's own access to the database
- A button to export a firm's data. What the worker learned is not in the copy we promise a leaving firm either
- A promise about which country data is kept in

## Assumed by Claude

- The wording, and the choice to publish the gaps on the same page as the controls.
- "In the live service" for learning rests on the production release record of 25 December 2026, and for the stronger filter on version `def18ec2-428a-42fa-b50e-284081103e58`, released 26 December 2026. The score was measured on the founder's Mac and in Claude's container, not on the live service.
- (27 December 2026) That the status page is up rests on one look that day, at 22:50 UTC. The incident lines follow [the service levels](../enterprise/service-levels.md) and the runbook.
- The lines about the daily run rest on [rows read from the live database on 25 December 2026](../../../step-33-security-and-compliance-as-product/evidence/production/0300-runs-2026-12-24-and-25.txt); Claude did not open the database.
