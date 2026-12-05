# Founders: who owns what, how we decide, and the time each gives

Drafted by Claude from my answers and decision cards in the step 8 discussion (4 and 5 December 2026); confirmed by me on 5 December 2026. Roles only: the names of the people behind each role are kept outside Git.

## Who we are

| Role | Who (role only) | Status on 5 December 2026 |
| --- | --- | --- |
| Founder (`human:founder`) | Me. Solo founder and builder; two levels of chartered accountancy, not qualified. | In place |
| Committed expert (`human:expert`) | A CA finalist or CA from my network, with experience keeping small-business books. Not a co-founder. | Not agreed yet: I am asking finalists this week |
| Qualified countersigner (`human:qualified-reviewer`) | A fully qualified accountant (CA, ACCA or CPA) who checks each rule before any pilot client relies on it. | Not found yet: needed before step 26 |
| The owner's own accountant | Outside Ledger Desk. Does the owner's tax, and answers the US tax questions Ledger Desk records as pending. | Each client's own |
| Claude Code or Codex | Co-founder, developer and stand-in domain expert: teaches, challenges and drafts. Never decides, never approves a rule, never signs. | In place |

## Who owns what

- **I own** the company: the customers and the relationships with them, the stack, the specs and the tests, the evidence and the decisions.
- **The committed expert owns** two things: whether each rule in `venture/ksor/knowledge/rules/` is approved, changed or rejected, and the signature on `review-contract.md`. `venture/ksor/.ksor/governance.yaml` makes the expert's role the only one that can approve a rule, and `venture/ksor/system/tests/approval-gate.sh` checks it.
- **Until 19 December 2026 I may also approve a rule, as `human:founder-interim`** (decision log, 5 December). Each such approval expires at the end of 19 December unless the expert re-approves it, and none is checked by a qualified professional.
- **The qualified countersigner** checks each approved rule before any pilot client relies on it, recorded as `verified` on the rule.
- **Not ours:** US tax decisions (1099s for subcontractors, Florida and Arizona sales tax, owner's pay and payroll). A general rule records them as pending and asks the owner's own accountant.
- **Where this differs from the academy's default:** the step gives the expert the customer relationships too. I keep them, because the expert is a committed expert, not a co-founder, and I am the one reaching the customers. Whether to sell to accounting firms instead, and how, is tested in steps 11 and 12.

## How we decide

- **I decide alone:** everything except what follows.
- **The expert decides alone:** whether a rule is approved, changed or rejected, and whether to sign the review contract. The expert's approval is final and I do not override it.
- **When I disagree with an approved rule:** either of us may take it down at once, so it stops reaching the worker, but I cannot change or approve it myself. The expert decides again.
- **When the expert says a rule is not approved:** I take it down the same day and it goes back to a draft, then I ask what to change (my choice on a card, 5 December 2026; drafted by Claude, to be confirmed by me).
- **Claude Code or Codex:** argues the other side and drafts, but never decides. A draft it writes stays a draft until the expert approves it.

## Time and commitment

- **Me:** 70 hours a week now (5 December 2026). Step 00 planned 110 in the first month, then 35.
- **The committed expert:** 2 hours a week, mostly by messages: one round to answer cases in their own words, one round to approve, change or reject the drafted rules.
- **If the expert gives less or goes quiet:** after two weeks with no replies I ask the next person on my private list. Rules already approved stay approved.
- **The qualified countersigner:** agreed before step 26 (first users).
- **Paying the expert:** a CA finalist here reviews first; if none agrees, we get a paid one.
- **Equity and any agreement** between us need a lawyer. Nothing here is a legal agreement, and no legal terms are drafted.
