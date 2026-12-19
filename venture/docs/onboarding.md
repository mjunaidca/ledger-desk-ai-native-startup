# Onboarding a firm to Ledger Desk

For a pilot firm's owner, and for the founder who brings them in. Written on 20 December 2026 from what production does today (`https://ledger-desk-prod.mr-junaid-ca.workers.dev`, version `d2b0e327`). The day-to-day steps of a month are in `how-to-use-ledger-desk.md`; this page is the way in. Roles only, never names, in any copy kept in Git.

## 0. Before anything: permission and the contract

1. **The firm's permission to share its client's records.** The founder sends the request in `data-permission.md` ("The request to send to a firm"). The firm confirms in writing that it may share this client's records with Ledger Desk, and that its client agrees. A redacted copy goes in `venture/evidence/pilots/`.
2. **The contract of success** (`contract-of-success.md`): one page, filled in with the firm's sponsor, signed outside Git.
3. **What is not ready yet, said plainly:** no real client's data is taken until deleting a firm's data is built and tested (step 30, `data-permission.md`), and the import below is new (built on 20 December 2026 and rehearsed on made-up packages only). Until deletion is built, a firm tries Ledger Desk on the sample clients or a made-up package, never a real client's books.

## 1. The invitation

1. **Founder:** adds the firm owner's address to production's owner list: `zsh scripts/prod-add-secret.sh FIRM_OWNERS` with the whole list copied (it reads the clipboard and empties it), then a production deploy (`product/docs/deploy.md`). Only addresses on that list can create a firm.
2. **Owner:** opens the address above, presses **New here? Create an account**, then **Create firm (you become its owner)**.
3. **Owner:** adds a passkey (**Your passkeys**). Inviting, confirming a reviewer, approving and signing all need a touch of it.
4. **Owner:** for each person, **Invite someone to this firm**: their address, their role (reviewer, preparer, client contact), **Invite as … (touch your passkey)**, then sends them the invitation link themself. Ledger Desk sends no email.
5. **Each person:** opens the link, creates an account, presses **Accept invitation**. A reviewer then adds a passkey.
6. **Owner:** meets or calls each reviewer and asks "is this your account, and did you add a passkey on <the date shown>?", then **They said yes: confirm (touch your passkey)**. Until then a reviewer cannot approve or sign.
7. **A firm of one:** the owner presses **I also review and sign (touch your passkey)** instead, and everything they approve or sign says "self-confirmed reviewer" (`how-to-use-ledger-desk.md`, Working alone).

## 2. Signing in with a passkey

After the first sign-in with a password, each person adds a passkey and from then on uses **Sign in with a passkey** on the sign-in page. A passkey cannot be phished or reused, and a person who has one needs a touch of it to add or delete another.

## 3. Bringing in the client's month (through the governed door)

Built on 20 December 2026, on the founder's conditions: through the governed door with its evidence (each file's fingerprint, who and when), never an edit to the database by hand, and the same file refused a second time. Not on staging or production until the founder approves the deploy.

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

In Claude or ChatGPT, say what went wrong or what you wish for, for example "send Ledger Desk feedback: confusion, I could not find where to sign". The `send_feedback` tool keeps it with your firm, its kind (bug, request, praise or confusion), an optional job ID, and the time, and never your name or contact details: describe the problem only. Owners, admins, reviewers, preparers and viewers can send it; a client contact and the AI cannot. There is no form on the home page yet. The founder reads every item each week before the AI does, and a firm quiet for 14 days is asked "Busy, or not useful?" (`metrics.md`).

## Known limits (20 December 2026)

- **Production runs on Cloudflare's Workers Free plan**, which allows 10 ms of CPU a request. A password check takes about 108 ms by design, and some calls still run 10 to 20 ms; they went through in every test on 19 December 2026, but nothing promises that Cloudflare always lets them. If a page says "That did not work. Check the email and password" when the password was right, try again or use **Sign in with a passkey** (`venture/evidence/production/deploy-2026-12-19-cpu/README.md`).
- Ledger Desk sends no email: every invitation link is sent by the owner.
- A client contact cannot yet be given a client from any page.
- A package brings in one month for a new client. A client's next month, and an upload page, come when a real firm needs them (`scope.md`, the evidence rule).

## Assumed by Claude

- The connector steps are written generically, because Claude's and ChatGPT's settings screens change; the address and the sign-in are Ledger Desk's own.
- Signing in with a passkey avoids the password check, so it should use far less CPU; that was not measured.
