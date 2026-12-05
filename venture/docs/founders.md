# Founders: who owns what, how we decide, and the time each gives

Drafted by Claude from my answers and decision cards in the step 8 discussion (4 and 5 December 2026); I confirmed the first wording on 5 December 2026. Claude updated it the same day at 11:53 UTC to match what I decided afterwards (decision log, step 8, rows 7 to 11, and `review-contract.md`), and I confirmed this second wording on a card at 11:56 UTC. At 12:05 UTC I removed my interim approver role on a card, and Claude changed the two lines about it. The first wording is kept in `step-08-the-founding-pair/evidence/`. Roles only: the names of the people behind each role are kept outside Git.

## Who we are

| Role | Who (role only) | Status on 5 December 2026 |
| --- | --- | --- |
| Founder (`human:founder`) | Me. Solo founder and builder; two levels of chartered accountancy, not qualified. | In place |
| Committed expert (`human:expert`) | A CA finalist from my network, with experience keeping small-business books. Not a co-founder, and not a fully qualified accountant. | Acting since 5 December 2026: approved 15 of the 22 rules and signed review contract version 1, by typed messages that I keep outside Git (my report; Claude has not seen them). Not answered yet: whether approvals may be recorded under this role, and 2 hours a week. |
| Qualified countersigner (`human:qualified-reviewer`) | A fully qualified accountant (CA, ACCA or CPA) who checks each approved rule before any pilot client relies on it. | Not found yet: needed before step 26 |
| Monthly reviewer | A fully qualified accountant who signs each client's closed month under `review-contract.md`. A person, not an AI, and not whoever prepared the books, so never me. Ledger Desk names and pays them. | Not found yet: no client's month can be delivered without one |
| US CPA or enrolled agent | Approves the rules that turn on US tax (rules 3, 4, 6, 7, 8 and 19), which the committed expert marked as not theirs to approve. | Not found yet: those rules stay drafts. This role has no entry in `governance.yaml` yet. |
| The owner's own accountant | Outside Ledger Desk. Does the owner's tax, and answers the tax questions about that owner's books that Ledger Desk records as a question open. | Each client's own |
| Claude Code or Codex | Co-founder, developer and stand-in domain expert: teaches, challenges and drafts. Never decides, never approves a rule, never signs. | In place |

Whether the qualified countersigner and the monthly reviewer are one person or two is not decided.

## Who owns what

- **I own** the company: the customers and the relationships with them, the stack, the specs and the tests, the evidence and the decisions.
- **The committed expert owns** two things: whether each rule in `venture/ksor/knowledge/rules/` is approved, changed or rejected, and the signature on the design of the checks in `review-contract.md`. `venture/ksor/.ksor/governance.yaml` lets only the expert's role approve a rule, and `venture/ksor/system/tests/approval-gate.sh` checks it.
- **Only words the expert types themselves count** as an approval or a signature. A note from an AI assistant, theirs or mine, is a review comment and is never recorded as an approval.
- **I cannot approve a rule.** On 5 December 2026 I gave myself an interim approver role until 19 December, and I removed it the same day on a card (decision log, step 8, row 12), after an independent review showed the policy could not make such an approval expire. No rule is approved under it: all 15 approved rules are approved under the expert's role.
- **The qualified countersigner** checks each approved rule before any pilot client relies on it, recorded as `verified` on the rule.
- **The monthly reviewer** signs or rejects each closed month. I cannot be the reviewer, and a reviewer is never removed or paid less for rejecting a month.
- **Not ours:** US tax decisions (1099s for subcontractors, Florida and Arizona sales tax, owner's pay and payroll). For a client, Ledger Desk records the entry with a question open and asks the owner's own accountant. The rules that turn on US tax stay drafts until a US CPA or enrolled agent approves them, and no client's books are kept under a draft rule.
- **Where this differs from the academy's default:** the step gives the expert the customer relationships too. I keep them, because the expert is a committed expert, not a co-founder, and I am the one reaching the customers. Whether to sell to accounting firms instead, and how, is tested in steps 11 and 12.

## How we decide

- **I decide alone:** everything except what follows.
- **The expert decides alone:** whether a rule is approved, changed or rejected, and whether to sign the review contract. The expert's approval is final and I do not override it.
- **When I disagree with an approved rule:** either of us may take it down at once, so it stops reaching the worker, but I cannot change or approve it myself. The expert decides again.
- **When the expert says a rule is not approved:** I take it down the same day and it goes back to a draft, then I ask what to change (my choice on a card, 5 December 2026).
- **When the expert says a rule is not theirs to approve** (US tax): it stays a draft until a US CPA or enrolled agent approves it (my choice on a card, 5 December 2026).
- **The monthly reviewer decides alone** whether a month is signed. A rejected month goes back to be corrected; a bookkeeping rule in doubt goes back to the expert, and a tax rule to a US CPA or enrolled agent.
- **Claude Code or Codex:** argues the other side and drafts, but never decides. A draft it writes stays a draft until the expert approves it.

## Time and commitment

- **Me:** 70 hours a week now (5 December 2026). Step 00 planned 110 in the first month, then 35.
- **The committed expert:** I asked for 2 hours a week, mostly by messages; not answered yet. What happened on 5 December: six rounds of review by messages in one day, with the expert using an AI assistant throughout. The round where the expert answers ten cases in their own words did not happen.
- **If the expert gives less or goes quiet:** after two weeks with no replies I ask the next person on my private list. Rules already approved stay approved.
- **The qualified countersigner:** agreed before step 26 (first users).
- **The monthly reviewer:** found before the first real client's month is closed. Until then the review contract is tried on made-up books only.
- **Paying the expert:** a CA finalist here reviews first; if none agrees, we get a paid one. The monthly reviewer is paid by Ledger Desk; the amount is not decided.
- **Equity and any agreement** between us need a lawyer. Nothing here is a legal agreement, and no legal terms are drafted.
