# Onboarding a firm to Ledger Desk

For a pilot firm's owner, and for the founder who brings them in. Written on 20 December 2026 from what production did that day (`https://ledger-desk-prod.mr-junaid-ca.workers.dev`, version `d2b0e327`), and brought up to date on 25 December 2026 (version `a7ba3d74`); the last section lists what changed. The day-to-day steps of a month are in `how-to-use-ledger-desk.md`; this page is the way in. Roles only, never names, in any copy kept in Git.

## 0. Before anything: permission and the contract

1. **The firm's permission to share its client's records.** The founder sends the request in `data-permission.md` ("The request to send to a firm"). The firm confirms in writing that it may share this client's records with Ledger Desk, and that its client agrees. A redacted copy goes in `venture/evidence/pilots/`.
2. **The contract of success** (`contract-of-success.md`): one page, filled in with the firm's sponsor, signed outside Git.
3. **What is not ready yet, said plainly:** every firm starts on the made-up sample clients. Real books open only after the founder approves the firm (section 1), and the founder does that only once items 1 and 2 are signed. Deleting a firm's data is built and was run on a made-up firm on staging and on production (step 30, `../product/docs/deletion.md`); its last stage, the proof 30 days later, has not run live yet. The import below has been used on made-up packages only.

## 1. The invitation

1. **Owner:** opens the address above, presses **New here? Create an account**, then **Create firm (you become its owner)**. Anyone can do this since 24 December 2026; a new firm can use the made-up sample clients only.
2. **Founder, once the permission and the contract are signed:** adds the firm's ID to production's `APPROVED_FIRMS` secret (set the way `FIRM_OWNERS` is, `../product/docs/deploy.md`, Open sign-up's settings). Only a firm on that list can bring in real books, documents or a phone. The owner's email no longer decides it.
3. **Owner:** adds a passkey (**Your passkeys**). Inviting, confirming a reviewer, approving and signing all need a touch of it.
4. **Owner:** for each person, **Invite someone to this firm**: their address, their role (reviewer, preparer, client contact), **Invite as … (touch your passkey)**, then sends them the invitation link themself. Ledger Desk sends no email.
5. **Each person:** opens the link, creates an account, presses **Accept invitation**. A reviewer then adds a passkey.
6. **Owner:** meets or calls each reviewer and asks "is this your account, and did you add a passkey on <the date shown>?", then **They said yes: confirm (touch your passkey)**. Until then a reviewer cannot approve or sign.
7. **A firm of one:** the owner presses **I also review and sign (touch your passkey)** instead, and everything they approve or sign says "self-confirmed reviewer" (`how-to-use-ledger-desk.md`, Working alone).

## 2. Signing in with a passkey

After the first sign-in with a password, each person adds a passkey and from then on uses **Sign in with a passkey** on the sign-in page. A passkey cannot be phished or reused, and a person who has one needs a touch of it to add or delete another.

## 3. Bringing in the client's month (through the governed door)

Built on 20 December 2026, on the founder's conditions: through the governed door with its evidence (each file's fingerprint, who and when), never an edit to the database by hand, and the same file refused a second time. On staging and production since 20 December 2026 (production version `f9fb68bf` that day).

- **What the firm sends:** one month as a package of CSV files, shaped like Copperleaf's October (`../evidence/rehearsals/copperleaf/october-2026/`): the chart of accounts, last month's closing balances, the trial balance, the ledger, receivables and payables, the outside statements (bank, card, loan and the rest), and `statements.csv`, which says which statement proves which balance. At most 40 files, 256,000 bytes and 5,000 ledger lines.
- **Who sends it:** the firm's owner, an admin or a preparer, naming the client's reviewer. It makes a new client in the firm and never changes a client the firm already has. There is no upload page yet: in the rehearsals the preparer's script sends it to `/api/v1/imports`.
- **What Ledger Desk checks, whole:** every entry balances and is dated in the month, every account is on the chart, the opening balances plus the month give the trial balance, and each statement names a balance and a file in the package. One problem refuses the whole package, names the problem and keeps nothing.
- **What it keeps:** each file as it arrived, by its fingerprint, in the evidence store, before anything is loaded. Then one database function loads the client's books on our own ledger, all or nothing, and records who brought it in and when from the sign-in, never from the package. The same package, or any file already brought in (other than a chart), is refused a second time.
- **The reviewer confirms it:** until the named reviewer confirms that exact package as the client's books, on the home page with a passkey the firm confirmed for them, every figure in it is "reported", its month cannot start, and nothing built on it can be signed.

Until a firm has a package, **Add the sample client** in Claude or ChatGPT still works.

## 4. The first close, up to the reviewer's signature

1. **Preparer:** presses **Start <month>** on the home page (or asks in the chat). The worker reads the books, proves the balances against the statements and asks its questions.
2. **Preparer:** answers the worker's questions in Claude or ChatGPT.
3. **Reviewer:** opens the approval page from the home page, reads each drafted entry and its evidence, presses **Approve** (passkey touch). Nothing is posted before that.
4. **Reviewer:** signs the balances that agree (passkey touch). Balances that do not agree are handed over as breaks with their amounts; the month ends "signed with N open items", and no entry hides a break.

Approving and signing happen only on Ledger Desk's own page, never by typing in a chat. The full walk-through, with times from a real run on made-up data, is in `how-to-use-ledger-desk.md`.

## 5. Connecting in Claude or ChatGPT

Add a custom connector (an MCP server) with the address `https://ledger-desk-prod.mr-junaid-ca.workers.dev/mcp`. The AI app sends you to Ledger Desk to sign in; the consent page shows the firm you are working in, and you allow it there. Every answer then starts "Signed in as <roles> at <firm>." To end a connection, remove the connector, or press **Disconnect all my AI apps** on Ledger Desk's home page. Only the AI apps Ledger Desk knows can connect.

## 6. Feedback

In Claude or ChatGPT, say what went wrong or what you wish for, for example "send Ledger Desk feedback: confusion, I could not find where to sign". The `send_feedback` tool keeps it with your firm, its kind (bug, request, praise or confusion), an optional job ID, and the time, and never your name or contact details: describe the problem only. Owners, admins, reviewers, preparers and viewers can send it; a client contact and the AI cannot. There is no form on the home page yet; the public support page (`/support`) has a contact form since 24 December 2026, for people who are not signed in. The founder reads every item each week before the AI does, and a firm quiet for 14 days is asked "Busy, or not useful?" (`metrics.md`).

## Known limits (20 December 2026, checked again on 25 December 2026)

- **Production ran on Cloudflare's Workers Free plan until the founder upgraded it** (said on 25 December 2026; the day of the upgrade is not recorded here). The Workers Paid plan allows [30 seconds of CPU a request by default](https://developers.cloudflare.com/workers/platform/limits/) (opened 25 December 2026) where Free allowed 10 ms, so the 108 ms password check is inside the limit. No sign-in was tried on production after the upgrade for this note. If a page says "That did not work. Check the email and password" when the password was right, try again or use **Sign in with a passkey** (`venture/evidence/production/deploy-2026-12-19-cpu/README.md` is the record from the Free plan).
- Ledger Desk sends no email: every invitation link is sent by the owner.
- A client contact cannot yet be given a client from any page.
- A package brings in one month for a new client. A client's next month, and an upload page, come when a real firm needs them (`scope.md`, the evidence rule).

## What changed on 25 December 2026

Changed by Claude from the files named; no step here was walked through again with a person.

| Was | Now | From |
| --- | --- | --- |
| The founder had to add an owner's address before a firm could be made | Anyone can make a firm; the founder approves a firm by its ID before real books | `../product/docs/deploy.md`, `../../step-40-plugins-and-the-directories/NOTES.md` |
| Deleting a firm's data was not built | Built, and run on a made-up firm on staging and production | `../../step-30-tenant-walls-and-deletion/NOTES.md` |
| The import was not deployed | Deployed on 20 December 2026 | `../../step-26-first-users/NOTES.md` |
| No form anywhere | A contact form on the support page | `../../step-40-plugins-and-the-directories/NOTES.md` |

Still true, read again in `how-to-use-ledger-desk.md` on 25 December 2026: Ledger Desk sends no email, and a client contact cannot yet be given a client. For the AI app's own set-up steps (an administrator, the plugin, updates), see `customer-setup.md`.

## Assumed by Claude

- (25 December 2026) The founder said that production's Cloudflare account is on the $5 Workers Paid plan; Claude did not open the account. The limit above was rewritten for that plan from Cloudflare's page; the sentence telling a person what to do when sign-in fails was kept in short.
- (25 December 2026) "Add the sample client" is taken from `how-to-use-ledger-desk.md` and step 40's notes; it was not tried on production today.

- The connector steps are written generically, because Claude's and ChatGPT's settings screens change; the address and the sign-in are Ledger Desk's own.
- Signing in with a passkey avoids the password check, so it should use far less CPU; that was not measured.
