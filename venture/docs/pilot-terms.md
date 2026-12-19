# Ledger Desk: pilot terms (draft)

*Revision 2, 19 December 2026: revised by Claude from revision 1 (16 December 2026, in Git at `000cada`) after Codex's AI review (`step-24-security-review-before-any-user/evidence/ai-legal-review/codex-said.md`). Not yet read by the founder or a lawyer. Not legal advice. **A lawyer reads these terms before any firm signs or any real client data arrives.** No firm has agreed to a pilot. The copy sent to a firm leaves out this note, every `<!-- -->` comment, and everything from "Questions for the founder" down.*

## What the pilot is

For **one client and one month**, Ledger Desk prepares the month's entries as proposals and tries to prove twelve balances against the statements and other documents the firm gives us. It then hands the firm's reviewer a workpaper for each balance: what it was compared with, whether it agrees, any difference, and any evidence that is missing.

The client's books are either:

- **on Ledger Desk's own ledger**, for a client with no books system, where approved entries are posted; or
- **an export the firm sends us**: a spreadsheet, or reports exported from QuickBooks or another books system. We never write to it; approved entries come back to the firm as a file to enter itself. <!-- NOT BUILT YET: the privacy notice's Questions for the founder, 8. -->

Ledger Desk does not connect to the client's QuickBooks or to any other books system in this pilot.

In a firm of one, the same person may report a fact (an expense, a receipt, an answer), approve the entry Ledger Desk prepared from it, and sign. Each entry records who reported the fact, and everything approved or signed by a reviewer who confirmed themselves says so. <!-- Questions for the founder, 4. -->

## What we promise

1. **Nothing is posted to a client's books, or handed back as an approved entry, unless the firm's reviewer approves it**, on our approval page, signed in, with their own passkey. Nothing is approved or signed by chat message or by an AI app on the reviewer's behalf.
2. Inside Ledger Desk, one firm never sees another firm's data. A client's data is shown only to the firm's people assigned to that client, and to the client's own contact if the firm invites one, who sees only where the month stands. The companies named in the privacy notice also handle it to do the work.
3. We use the client's data only to do this work and to keep the service running. We do not sell it, and we do not train AI models on it. The AI providers we use, and the AI apps the firm's people choose, have their own terms: see the privacy notice. <!-- Questions for the founder, 2. -->
4. Each workpaper shows what its balance was compared with, and says plainly when we could not prove it or a document is missing.
5. We delete the firm's data within **30 days** of the pilot ending if the firm doesn't continue, and confirm in writing. The privacy notice says what is deleted and what we cannot delete. <!-- NOT YET PROVEN: the privacy notice's Questions for the founder, 1 to 3. -->

## What we don't promise

1. **The firm's reviewer decides.** Ledger Desk prepares and proposes; the reviewer checks the work, approves each entry and signs the workpapers. We are not the firm's accountant, auditor or tax adviser, and the work is not tax advice.
2. **The AI can be wrong.** That is why every entry waits for the reviewer. An entry in the wrong account can still pass when the totals agree, so the approval page puts a sample of each batch in front of the reviewer to check.
3. The service may be slow, stop, or change during the pilot. <!-- Questions for the founder, 3. -->
4. Our security review lists what we found and fixed and what is still open; the firm may ask to see the summary.

## What we ask of the firm

1. Written agreement from the firm, and its written confirmation that the client agrees too.
2. A reviewer who is qualified to approve the month under the firm's own rules.
3. Feedback at the end: what saved time, what didn't, and whether the firm would pay. We record it without names.

## Price

The pilot is **free**. Any price after it is agreed in writing first; nothing is charged without that.

## Ending the pilot

Either side can end the pilot at any time by writing to the other; our address is **[our contact address: filled in on the copy we send]**. The firm can ask for a copy of its data first (see the privacy notice). The firm's owner, admins, reviewers and preparers can also stop all of Ledger Desk's work for the firm at once with its stop switch; a post whose outcome was not yet known is still settled by reading the books. <!-- Questions for the founder, 5. -->

## Questions for the founder

From Codex's AI review. The terms keep your current choice until you answer. The privacy notice's list covers the 30 days, backups, the copy before deletion, the founder's access, breach notice and the export route; these are the terms' own.

1. **Liability, governing law, confidentiality on both sides, and who is responsible for an approved entry that turns out wrong** (left out, as now): (a) keep them out until a lawyer writes them, or (b) add one plain line telling the firm these parts are still to come from a lawyer.
2. **Training:** the same choice as the privacy notice's question 10 (kept: "we do not train AI models on it", stated as our own promise).
3. **Changes during the pilot** (kept: "may change"): (a) as now, or (b) add "we change nothing about how we handle the firm's data without its written agreement".
4. **A firm of one** reporting a fact, approving the entry made from it and signing (as built on 18 December 2026; the expert is asked whether reporting counts as preparing): (a) keep telling the firm plainly, as now, or (b) offer the pilot only to firms with a second person who reviews. Whether a firm's own professional rules allow it is a question for its lawyer, not for us.
5. **Ending:** when it takes effect: (a) the date the notice gives, or (b) the day it arrives; approvals still open at the end: (a) they lapse, or (b) the reviewer may finish the month in progress.

## Assumed by Claude

- This is revision 2 of 19 December 2026, after Codex's AI review. Neither the founder nor a lawyer has read it yet.
- "One client, one month" comes from the slice in `venture/AGENTS.md`. Claude suggested it and the founder answered "do all" (16 December 2026), read as yes.
- "In the client's books" became the two ways the pilot handles books, from `venture/product/spec.md` (the job, in one line) and the adapters table in `venture/product/docs/architecture.md`. The QuickBooks adapter waits for step 45. The export route is not built in the deployed Worker (see the privacy notice's "Assumed by Claude").
- "Proves the balances" became "tries to prove twelve balances" and the workpaper's contents, because a balance with a missing statement is reported, not proved (`spec.md`, failure case 9).
- "The firm owns the result" became a plain statement of who does what. It no longer reads as an answer to who is responsible for a wrong approved entry; the lawyer writes that (question 1).
- "Seen only by the people the firm assigns" was narrowed to what Ledger Desk shows inside itself, with the client's contact (`client` role, `src/auth/roles.ts`) and the outside companies named.
- The batch sample is built: `venture/product/src/approval/sample.ts` shows the reviewer every entry whose supplier was under another account last time, and a sample of the rest.
- The firm-of-one sentence follows the founder's decision of 18 December 2026 (`decision-log.md`) and `src/approval/page.ts`, where everything a self-confirmed reviewer approves or signs says so.
- The stop switch holds back new work and lets settling finish (`src/month/work.ts`); only people of the firm can use it, so Ledger Desk cannot turn it on for a firm.
- Liability, governing law and payment terms are left out on purpose: a lawyer writes them.
- "Free" is the founder's decision (16 December 2026). The sentence about a later price is Claude's wording.
- The 30 days are the founder's (16 December 2026); the deletion path (step 30) is not built.
