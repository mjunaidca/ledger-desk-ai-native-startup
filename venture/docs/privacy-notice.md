# Ledger Desk: privacy notice (draft)

*Revision 2, 19 December 2026: revised by Claude from revision 1 (16 December 2026, in Git at `000cada`) after Codex's AI review (`step-24-security-review-before-any-user/evidence/ai-legal-review/codex-said.md`). Not yet read by the founder or a lawyer. Not legal advice. **A lawyer reads this notice before any firm signs or any real client data arrives.** Until then, and until the deletion path of step 30 is built and tested, Ledger Desk takes no real client data. The copy sent to a firm leaves out this note, every `<!-- -->` comment, and everything from "Questions for the founder" down.*

## Who this is for

Accounting firms that try Ledger Desk on a client's month, and the people at those firms who sign in. Also the firms' clients, a client's own contact if the firm invites one, and the people named in a client's records, such as its customers, suppliers and staff.

## What Ledger Desk does

Ledger Desk's AI reads one client's books and documents for a month, prepares the month's entries as proposals, and compares balances with outside statements. A person at the firm, the reviewer, checks that work, approves each entry with their own passkey, and signs the workpapers. The AI never approves or signs, and nothing is posted until the reviewer approves it.

## The client's books

In the pilot, a client's books reach Ledger Desk in one of two ways:

- **On Ledger Desk's own ledger**, for a client with no books system. The books themselves are kept in our database, so we hold the only copy. Approved entries are posted there.
- **As an export the firm sends us**: a spreadsheet, or reports exported from QuickBooks or another books system. We read it and never write to it. Approved entries come back to the firm as a file, for the firm to enter itself. *(Not available yet.)* <!-- NOT BUILT YET: the service cannot take a firm's export today. Questions for the founder, 8. -->

Ledger Desk does not connect to a client's QuickBooks or to any other books system.

## What we collect, and why

| What | Why | Where it is kept |
| --- | --- | --- |
| The client's books for the months we work on: balances, the month's lines, aging lists. For a client on our ledger, the books themselves; otherwise the export the firm sends | To prepare the month and prove balances against statements | Our database (Neon), walled by firm and by client. An export file: Cloudflare R2, under the firm and the client <!-- NOT BUILT YET: Questions, 8. -->. Each figure as it was read, with the time and a fingerprint: Neon |
| Source documents sent to us: statements, receipts, invoices, photos, PDFs and voice notes, and the words of a voice note | The outside evidence each figure is proved against | Cloudflare R2, under the firm and the client; a voice note's words beside it |
| Proposals, approvals, signatures, and what was posted or handed back as a file | The record of who decided what | The client's case file for the month, in Neon |
| Conversations with Ledger Desk in our web chat, WhatsApp or Telegram: what was said and what our tools answered | To carry on the work and show what was asked | Cloudflare (Durable Objects), one record per conversation |
| The firm's people, and a client's contact: name, email, role, the clients they work on, passkeys, sessions, a linked WhatsApp number or Telegram account, and connections to Claude or ChatGPT | Sign-in, assignments, and knowing who sent a message | Neon |
| Who did what in the firm: sign-ins, role changes, searches, documents opened. IDs and role names, never the question asked. *(Not live yet.)* <!-- Step 33, 23 December 2026: built, NOT LIVE YET. Kept up to seven years while the firm is a customer, then deleted with the approval record (the founder's yes, 23 December 2026). --> | So the firm's owner can see it | Neon |
| What the firm's reviewers answered about a client's lines, the short lessons the AI proposed from those answers, who approved or took back each one, and the reviewers' own test cases. Personal details, names included, are looked for and hidden first; some can be missed. *(Live since 25 December 2026, but switched on firm by firm. Until it is on for a firm, none of this is collected from it. Once it is on, months that ended before are read too. It is on for no real firm yet, so no lesson is in use.)* <!-- Steps 43 and 44 are live since 25 December 2026. A firm learns only after its learning numbers are set. Added by Claude. Deleted with the firm's content; a lesson stops being used after 12 months. A leaving firm's copy includes its approved lessons (the founder, 25 December 2026). --> | So the AI can suggest an account for a similar line of the same client, never of another client. Claude reads the answers to propose and check a lesson | Neon |
| Technical logs of each request | To run and fix the service | Cloudflare's logs. Our connector's log line holds only the tool, the firm, the outcome and the time; we have not yet checked every other log line |

We do not sell data, show ads, or use one firm's or one client's data for another firm. Only rules a qualified accountant approved, with nothing that identifies a firm, a client or a person, go into our shared rulebook, and nothing from a firm's work is added to it automatically. <!-- Questions for the founder, 6. -->

## Who else handles it

- **Anthropic** (the Claude model), which reads lines, documents and messages to do the work, through our own API account. Anthropic's privacy pages, read on 16 December 2026, say it does not use API inputs or outputs to train models by default, and deletes them within 30 days, with exceptions such as usage-policy enforcement, feedback and legal duties ([training](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training), [retention](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data)). We do not send feedback on customer data. Requests pass through Cloudflare's AI Gateway, which is set to keep no copy of them.
- **Cloudflare**, which runs the service, keeps documents (R2), conversations and logs, and runs two AI models of its own for us (Workers AI): one turns voice notes into words, and one turns text into numbers so that documents, our approved rules and a client's lessons can be searched by meaning. That second model reads the words of a document, of a typed search question, and of a bank line when the client has lessons in use. Phones, emails, addresses and account numbers are looked for and hidden first, and in a bank line names too; some can be missed. A name in a typed question is not hidden. It also runs our AI Gateway, which every request the service makes to Claude and to these two models passes through, and which records the model, cost and time of each request, not its words. One thing goes to the second model without the gateway: the text of our own approved rules when we publish them, which holds nothing from a firm. The model that looks for those personal details is a third one, which runs inside our own service on Cloudflare and not through the gateway. Cloudflare's Workers AI page, read on 19 December 2026, says it does not train AI models on that content and, for an ordinary request like ours, does not keep it once the answer is sent, with limited exceptions listed there ([data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/)).
- **Neon**, which runs the database.
- **Meta (WhatsApp) and Telegram**, only for messages a person chooses to send us there. Each keeps its own copy under its own terms.
- **Anthropic (Claude) or OpenAI (ChatGPT)**, when a person at the firm uses Ledger Desk inside their app. What our tools return is shown there, under the person's own account. Whether that company keeps it or trains on it depends on that account and its settings, not on us. During the pilot only these two apps can connect.
- **The founder of Ledger Desk**, who runs the service and so can reach its database and storage. We open a firm's data only when the firm asks us for help. That is how we work, not a lock in the software, and nothing records it automatically yet. <!-- Questions for the founder, 4. -->

These services may keep or process data in countries other than the firm's. <!-- Questions for the founder, 7. -->

## How long we keep it

- **While the firm is a customer**, we keep what is listed above.
- **A person removed from the firm** loses access at once; their account details stay until the firm's data is deleted. A connection to Claude or ChatGPT ends when the person disconnects it, or after 30 days unused.
- **When the pilot ends or the firm leaves**, the firm first takes its copy (below). Within **30 days** we delete its clients' figures, documents, conversations, names, and the firm's people's ways to sign in, linked numbers and app connections. The record of who approved and signed what is kept for at least another 30 days for the firm's admin, with everything private in it erased. After that we delete it too; we start that step by hand, so it can take longer than 30 days. We confirm each stage in writing. This covers everything we hold, except the copies under "What we cannot delete". <!-- Step 30, 22 December 2026: the founder's choice of 21 December; the procedure and its tests are in venture/product/docs/deletion.md. Run on staging and production on 22 December 2026 with made-up firms. Our own backup files on the founder's Mac and the founder's test branches are deleted once older than 30 days (founder's pick 1a, 22 December 2026); a backup file waits for the next backup to be deleted, so the 30 days can run over if none is made. -->
- **Before that, the firm can ask for a copy**: the workpapers, the case files, the approved entries, the lessons its people approved, and for a client on our ledger, the books themselves. If the firm must keep workpapers longer than we do, it keeps them from this copy. <!-- NOT BUILT YET: there is no export tool. Questions for the founder, 3. -->
- **What we cannot delete:** copies other companies keep under their own terms: Anthropic's for up to 30 days (with the exceptions above), WhatsApp's and Telegram's, what Claude or ChatGPT keeps in a person's account, Cloudflare's technical logs until they expire (at most 7 days), its own restore copies of our stored conversations (up to 30 days), our database host's history (6 hours on our plan) and its own backups (30 days, by its page read on 23 December 2026), and our own backup files (30 days, and longer if no new backup is made). We also keep a record that the deletion happened, with the firm's ID and no content. <!-- Figures opened 22 December 2026; links in venture/product/docs/deletion.md. -->
- A client's case file can't be changed or deleted record by record, by design. Deleting a client removes its whole case file at once.

## Your choices

- **A firm** can ask for a copy of its data, or for its deletion, at any time, by writing to **[our contact address: filled in on the copy we send]**. While the pilot runs, deletion is of a whole client's data, which ends the work for that client; single records can't be deleted. <!-- NOT BUILT YET, as above. -->
- **Anyone whose details we hold**, including a firm's staff, its clients and people named in a client's records, can write to the same address to ask what we hold about them, or to have it corrected or deleted. A correction is added as a new record; the old one stays until the client's whole record is deleted. <!-- Questions for the founder, 5. -->
- **A person** can unlink their WhatsApp number or Telegram account on Ledger Desk's own page. Ledger Desk then no longer treats messages from it as theirs; messages already received stay in the records.
- **A person** can disconnect Claude or ChatGPT from Ledger Desk on our own page. The app's access ends at once; what it already showed stays in that app.
- **The firm's owner, admins, reviewers and preparers** can stop all of Ledger Desk's work for the firm at once with its stop switch.

## What we hide before an AI model reads it

*(Added by Claude, 22 December 2026. Built, not live yet: remove this line when it is.)* In what a person types or says to us, and in receipts sent as text, we look for phone numbers, email and home addresses, account numbers and passwords, and hide them before Claude reads the words. Names stay, because the books need them. Photos, PDFs and the books themselves are not changed. If this check is not working, we refuse the message and say so. **It is one measured layer, not anonymization:** on made-up texts it had not seen before, it found 15 of 19 such details. Home addresses are missed most.

## What we don't promise

No security is perfect. Our security review lists what we found and fixed and what is still open; a firm may ask to see the summary. We will tell a firm without undue delay if we learn its data was exposed. <!-- Questions for the founder, 9. -->

## Questions for the founder

From Codex's AI review. The notice keeps your current choice until you answer.

1. **When the 30 days start** (kept: 30 days): (a) the date the written notice gives, or (b) the day it arrives.
2. **Backups inside the 30 days:** (a) set the database's restore history to clear inside 30 days, (b) keep 30 days for live data and name a later date for backups, or (c) choose another number.
3. **The copy before deletion:** (a) made by hand for the pilot, or (b) an export built before the first pilot; and the window to ask: (a) any time until deletion, or (b) a set number of days.
4. **The founder's access** (kept: only when the firm asks, with "logged" removed because it isn't built): (a) keep it so, (b) also to fix a fault that stops the work, telling the firm after, or (c) build logged, invitation-only access before the first pilot. Either way, your coding agent reading production data would send it to that agent's company.
5. **Requests from clients and people named in the records:** (a) we answer them, (b) we pass them to the firm and act on its word, or (c) we answer after telling the firm.
6. **The shared rulebook:** may a de-identified rule learned from a firm's work go in? (a) not in the pilot, (b) yes, once the expert approves it, or (c) yes, once the expert approves it and the firm agrees.
7. **Regions:** (a) list where each service keeps and processes data on the copy sent, or (b) keep the one line "may be in other countries" (as now).
8. **The export route** (the service can't take a firm's export today): (a) build the upload and its storage before the first pilot, or (b) offer only our own ledger in the pilot and drop the export route from the copy sent.
9. **Breach notice** (kept: "without undue delay"): (a) keep it, (b) a fixed time, or (c) also say what counts (seen by someone who shouldn't, lost, changed or unavailable) and whom we write to.
10. **Training** (kept: "we do not train models on it", now stated as our own promise, with providers and AI apps under their own terms): (a) keep it so, (b) also promise our providers don't train, naming the settings we use, or (c) also ask firms to use AI app accounts that don't train.

## Assumed by Claude

- This is revision 2 of 19 December 2026, after Codex's AI review. Neither the founder nor a lawyer has read it yet.
- The live QuickBooks wording is gone because no QuickBooks adapter exists: it waits for step 45 (`venture/product/docs/architecture.md`, adapters table). Intuit is no longer listed, because nothing reaches it from us.
- **The export route is not built, which the review missed.** The deployed Worker opens only `native-postgres` books (`venture/product/src/app.ts:219`; `src/month/coordinator.ts:618` sends any other adapter to the made-up stand-in), and `src/worker/contract.ts:15` says export files are loaded in code "until files are kept in storage". So the export route and its R2 storage are design, marked in comments and question 8.
- There is no route to export or delete a firm's data (`src/api/v1.ts`). Unlinking a number (`/api/v1/channels/unlink`, `web/src/pages/link.tsx`), disconnecting AI apps (`src/auth/known-apps.ts`) and the stop switch (`src/month/coordinator.ts`, people of the firm only) exist.
- "Access is logged" is removed: logged support access is planned for step 47 and isn't built. The founder's access as operator is stated as it is today.
- The conversations row is new: each conversation is kept in its own Durable Object (`src/worker/close-worker.ts`). The people row adds client assignments, a client's contact (the `client` role in `src/auth/roles.ts`) and AI app connections (30 days unused, `src/auth/auth.ts`).
- The log sentence follows the security review: only the connector's log line was checked.
- Cloudflare's Workers AI page was re-read on 19 December 2026 (page dated 16 October 2026). Anthropic's pages were not reopened today; their summary is from 16 December 2026.
- The 30 days are the founder's (16 December 2026). Claude read "within 30 days of it leaving or of the pilot ending" as counting from the day the pilot ends. Neon's restore window for production is not recorded in the repo.
- The Worker runs near one cloud region (`venture/product/cloudflare.config.ts`); where Neon, R2 and the providers keep data is not recorded, so no region is named.
- Step 25's usage records (`src/usage/`, being built on 19 December 2026 and not committed) are not in the table; add a row when they ship.
- The founder chose the contact address on 16 December 2026; it stays out of this file and goes on the copy sent.
- Whether the client must agree as well as the firm, and which data-protection laws apply, depend on where the firm, its clients and the people in the records are. A lawyer decides; nothing here names a law.
- WhatsApp's and Telegram's own terms were not opened, so nothing is said about how long they keep messages.
- "Without undue delay" is a draft promise the founder may change (question 9).
- (25 December 2026) The Cloudflare line now names both of Cloudflare's models and says every request to Claude and to those two passes through the AI Gateway; the model that looks for personal details runs inside our own service. Added by Claude from `venture/product/docs/personal-data-flows.md` and the code in `src/search/embed.ts` and `src/platform/gateway.ts`; Cloudflare's pages were not opened again that day.
- (26 December 2026) After Codex's last look at the release, Claude corrected three lines: nothing is learned from a firm until its learning is on, our own rules are published without the gateway, and the approval record is deleted by hand after at least 30 days, not on the thirtieth day.
- (22 December 2026, step 30) The two "how long we keep it" lines were changed by Claude to the founder's retention choice of 21 December 2026 and the copies `venture/product/docs/deletion.md` lists. The wording is Claude's and is not yet confirmed by the founder.
- The row about reviewers' answers and lessons (steps 43 and 44) says "live, but on for no real firm yet": step 44 went to production on 25 December 2026, and no real firm has learning numbers. Change it when the first firm gets them. The founder accepted on 25 December 2026 that a leaving firm gets a copy of its approved lessons, made by hand (`venture/product/docs/deletion.md`); Claude wrote the words here.
