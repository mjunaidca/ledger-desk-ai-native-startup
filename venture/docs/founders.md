# Founders: who owns what, how we decide, and the time each gives

Drafted by Claude from my answers and decision cards in the step 8 discussion (4 and 5 December 2026); I confirmed the first wording on 5 December 2026. Claude updated it the same day at 11:53 UTC to match what I decided afterwards (decision log, step 8, rows 7 to 11, and `review-contract.md`), and I confirmed this second wording on a card at 11:56 UTC. At 12:05 UTC I removed my interim approver role on a card, and Claude changed the two lines about it. On 10 December 2026 at about 03:56 UTC Claude updated the expert rows and the expert's time for the new committed expert and Rulebook v1, and at about 08:45 UTC, after the Codex review of version 2, Claude marked four lines in "Who owns what" and "How we decide" as how it was on 5 December and added the current state to each. The first wording is kept in `step-08-the-founding-pair/evidence/`. Roles only: the names of the people behind each role are kept outside Git.

## Who we are

| Role | Who (role only) | Status (updated 10 December 2026) |
| --- | --- | --- |
| Founder (`human:founder`) | Me. Solo founder and builder; two levels of chartered accountancy, not qualified. | In place |
| Committed expert (`human:expert`) | A fully qualified chartered accountant from my network. Not a co-founder, and unpaid. | Since 7 December 2026, about 2 hours a week for two to three weeks. On 9 December 2026 the expert delivered Ledger Desk Rulebook v1 (`venture/docs/rulebook/`) and approved it, as reported by me; the expert's messages are kept outside Git. From 5 to 7 December a CA finalist held this role; the 15 rules the finalist approved stay in Git history under the `step-08-done` tag (commit b4f4b70). |
| Qualified countersigner (`human:qualified-reviewer`) | A fully qualified accountant (CA, ACCA or CPA) who checks each approved rule before any pilot client relies on it. | Met for Rulebook v1, because its approver, the committed expert, is fully qualified. Needed again only if a rule is approved by someone who is not. |
| Monthly reviewer | A fully qualified accountant who signs each client's closed month under `review-contract.md`. A person, not an AI, and not whoever prepared the books, so never me. Ledger Desk names and pays them. **For a pilot, from 26 December 2026: the firm's own reviewer signs (my decision).** | For a pilot: the firm brings its own. A reviewer of ours: not found yet. The expert has not yet agreed to the change in `review-contract.md` |
| US CPA or enrolled agent | Answers US tax questions. | Not needed for Rulebook v1: its section 0.4 says no rule makes a US tax decision; the books record the event in its normal account and open a question for the owner's own accountant. Needed only if Ledger Desk starts deciding tax. |
| The owner's own accountant | Outside Ledger Desk. Does the owner's tax, and answers the tax questions about that owner's books that Ledger Desk records as a question open. | Each client's own |
| Claude Code or Codex | Co-founder, developer and stand-in domain expert: teaches, challenges and drafts. Never decides, never approves a rule, never signs. | In place |

Whether the qualified countersigner and the monthly reviewer are one person or two is not decided.

## Who owns what

- **I own** the company: the customers and the relationships with them, the stack, the specs and the tests, the evidence and the decisions.
- **The committed expert owns** two things: whether each rule in `venture/ksor/knowledge/rules/` is approved, changed or rejected, and the signature on the design of the checks in `review-contract.md`. `venture/ksor/.ksor/governance.yaml` lets only the expert's role approve a rule, and `venture/ksor/system/tests/approval-gate.sh` checks it.
- **Only words the expert types themselves count** as an approval or a signature. A note from an AI assistant, theirs or mine, is a review comment and is never recorded as an approval. **Changed on 27 December 2026 for the month-close guide that firms' AI apps get** (step 39): the expert's approval also counts when I report it, and the record then says that it is my report. Reason: I reported that the expert read version 1 that day and approved it as it is, the expert's typed words are not on file, and Rulebook v1's approval already rests on my report in the same way. The cost: a reader can't check such an approval here. My own opinion still never counts as the expert's, and an AI's note still counts as nothing.
- **I cannot approve a rule.** On 5 December 2026 I gave myself an interim approver role until 19 December, and I removed it the same day on a card (decision log, step 8, row 12), after an independent review showed the policy could not make such an approval expire. No rule was approved under it: on 5 December all 15 approved rules were approved under the expert's role (how it was on 5 December; those rules were retired on 10 December and stay in Git history under the `step-08-done` tag). Now: the 143 rule documents of Ledger Desk Rulebook v1 carry the expert's approval, recorded by me on 10 December on the expert's approval as I reported it.
- **The qualified countersigner** checks each approved rule before any pilot client relies on it. On 5 December the plan was to record that check as `verified` on the rule (how it was on 5 December). Now: the committed expert is fully qualified, so for Rulebook v1 there is no separate countersign recorded; the expert's approval is the qualified check, and no rule carries a `verified` entry.
- **The monthly reviewer** signs or rejects each closed month. I cannot be the reviewer, and a reviewer is never removed or paid less for rejecting a month.
- **Not ours:** US tax decisions (1099s for subcontractors, Florida and Arizona sales tax, owner's pay and payroll). For a client, Ledger Desk records the entry with a question open and asks the owner's own accountant. On 5 December the rules that turned on US tax were to stay drafts until a US CPA or enrolled agent approved them, and no client's books are kept under a draft rule (how it was on 5 December). Now: under Rulebook v1 section 0.4 no rule makes a tax decision; a tax question goes to the owner's own accountant as a question open, and the event is recorded in its normal account.
- **Where this differs from the academy's default:** the step gives the expert the customer relationships too. I keep them, because the expert is a committed expert, not a co-founder, and I am the one reaching the customers. Whether to sell to accounting firms instead, and how, is tested in steps 11 and 12.

## How we decide

- **I decide alone:** everything except what follows.
- **The expert decides alone:** whether a rule is approved, changed or rejected, and whether to sign the review contract. The expert's approval is final and I do not override it.
- **When I disagree with an approved rule:** either of us may take it down at once, so it stops reaching the worker, but I cannot change or approve it myself. The expert decides again.
- **When the expert says a rule is not approved:** I take it down the same day and it goes back to a draft, then I ask what to change (my choice on a card, 5 December 2026).
- **When the expert says a rule is not theirs to approve** (US tax): it stays a draft until a US CPA or enrolled agent approves it (my choice on a card, 5 December 2026; how it was on 5 December). Now: Rulebook v1 section 0.4 keeps tax out of the rules altogether, so tax questions go to the owner's own accountant and no tax rule waits for approval.
- **The monthly reviewer decides alone** whether a month is signed. A rejected month goes back to be corrected; a bookkeeping rule in doubt goes back to the expert, and a tax rule to a US CPA or enrolled agent.
- **Claude Code or Codex:** argues the other side and drafts, but never decides. A draft it writes stays a draft until the expert approves it.

## Time and commitment

- **Me:** 70 hours a week now (5 December 2026). Step 00 planned 110 in the first month, then 35.
- **The committed expert:** about 2 hours a week for two to three weeks, agreed on 7 December 2026 (as reported by me). Earlier, with the CA finalist: I asked for 2 hours a week, mostly by messages; not answered. What happened on 5 December: six rounds of review by messages in one day, with the expert using an AI assistant throughout. The round where the expert answers ten cases in their own words did not happen.
- **If the expert gives less or goes quiet:** after two weeks with no replies I ask the next person on my private list. Rules already approved stay approved.
- **The qualified countersigner:** met by the committed expert for Rulebook v1 (10 December 2026).
- **The monthly reviewer:** found before the first real client's month is closed. Until then the review contract is tried on made-up books only.
- **Paying the expert:** the committed expert is unpaid. The monthly reviewer is paid by Ledger Desk; the amount is not decided. For a pilot this no longer holds: the firm's own reviewer signs, and Ledger Desk doesn't pay that person (my decision, 26 December 2026; the expert has not agreed yet).
- **Equity and any agreement** between us need a lawyer. Nothing here is a legal agreement, and no legal terms are drafted.

Assumed by Claude (10 December 2026 update, and the about 08:45 UTC update after the Codex review of version 2, which marked four lines as how it was on 5 December):
- The committed expert being fully qualified meets the countersigner role from the 4 December decision, so no separate countersigner is needed for Rulebook v1.
- The 2 hours a week for two to three weeks is what the expert agreed on 7 December, as you reported then.
- "Now" in the four marked lines describes the record on 10 December 2026: Rulebook v1's 143 documents carry `approval` by `human:expert` and no `verified` entry (checked by grep that day), and section 0.4 of the rulebook is the tax boundary.
- You have not yet confirmed this about 08:45 UTC wording.
- (27 December 2026) The changed rule covers the guide only, and its reason is drafted by Claude from your report in the project chat, 08:11 and 08:12 UTC. You read and approved the changed rule at 15:32 UTC the same day, with the wording "as reported by the founder".
