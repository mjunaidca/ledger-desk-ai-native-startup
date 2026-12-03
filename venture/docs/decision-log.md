# Decision log

One line per decision: date, decision, why, evidence.

| Date | Decision | Why | Evidence |
| --- | --- | --- | --- |
| 2026-12-03 | Build Ledger Desk (working name): bookkeeping and the monthly close for small US shops and retailers, as a managed service inside ChatGPT and Claude. | I am builder and domain expert (two levels of chartered accountancy, studied how shops work); it is the academy's default venture, so I learn the whole company on it first. Step 7 tests the choice. | Step 00 NOTES.md, founder check C |
| 2026-12-03 | Claude may commit, tag and push, but only after I review and approve that exact diff; `.claude/settings.json` makes it ask every time. | I review the decisions and architecture; the mechanical Git work can go to Claude. Accepted cost: the step 1 checklist item "Claude has no permission to commit or push" does not pass, and Git history no longer shows that a human clicked Commit. | Step 1 discussion, this thread |
| 2026-12-03 | Replaces the line above: for now Claude never commits, tags or pushes; I commit, tag and push in GitHub Desktop after reading the diff. | Keeps the step 1 check "Claude has no permission to commit or push" passing, and Git history shows a human committed each change. I may revisit letting Claude do the mechanical Git work later. | Step 1 discussion, this thread |
| 2026-12-03 | venture/AGENTS.md holds the company's overview, rules and how we work; venture/CLAUDE.md only imports it (`@AGENTS.md`). | One source read by both Claude Code and Codex, so the two can't drift; we are building a firm, not ticking a checklist. Accepted risk: a strict reader of the checklist sees one line in CLAUDE.md. | Step 1 discussion, this thread |
| 2026-12-03 | Lead promise for now: owners know what they made this week without logging in to any software. Ledger Desk is not a tax tool and does not replace the owner's accountant or tax preparer: it reads, keeps good books and makes their job easier; the preparer files. | Co-founder interview (10 questions): owners want real cash flow with almost no effort, not "a monthly close"; my biggest fear is a wrong number hurting a customer's taxes. Drafted by Claude from my answers; confirmed by me. | Step 1 interview, this thread (no customer evidence yet) |
| 2026-12-03 | The founder bio names me and links my public credentials (Credly, Stanford Code in Place); no email or phone in the repo. AGENTS.md's personal-details rule now names this one exception. | A founder bio is about a real person, and checkable credentials build trust; contact details stay out because the fork is public. | venture/founder-bio.md |

## Open questions for step 7

Drafted by Claude from the founder's words in the step 1 discussion; not yet decided.

| Raised | Question | Where it came from |
| --- | --- | --- |
| 2026-12-03 | Is the first customer group small US shops and retailers, or field workers such as HVAC technicians? They differ in how they earn, spend and keep receipts. | Step 1 bio brief named HVAC workers; step 00 named small US shops |
| 2026-12-03 | Should a customer's books stay in their own spreadsheet or database that they own, with Ledger Desk working on top of it through Claude or ChatGPT? | Step 1 bio brief |

## Step 1 interview summary (confirmed 2026-12-03)

Drafted by Claude from the founder's answers; confirmed by the founder.

What we agree on:
1. Owners don't value "a monthly close". They want to know what they made this week, with almost no effort, from someone they trust.
2. Ledger Desk is not a tax tool and doesn't replace the owner's accountant: it stays read-only, keeps good books, and the owner's own tax preparer files.
3. Trust before results: read-only access, every number linked to its source, and data that stays the owner's.
4. We test owners and tax preparers as buyers, across grocery, clothing and gift shops; outreach starts with a demo labelled as a concept.
5. We decide to continue, pivot or park at the Idea gate (step 15), on evidence.

Three biggest unknowns:
1. What owners actually do and pay today, and whether their POS already covers most of it.
2. Whether a US owner will trust a founder abroad with read-only access, and the reply rate (assumed 2%).
3. Who buys first, owners or preparers; one shop type is not chosen yet (step 7).

Biggest fear: a wrong number hurting a customer's taxes.

## 3 December 2026: step 2, the tiny worker's caps and model

Drafted by Claude from the founder's choices; to be confirmed by the founder.

- Model: Claude Haiku 5.5, the cheapest current model ($0.10 in, $0.50 out per million tokens), for a one-tool categorizing task.
- Caps in code, not left to the model: five turns and five cents per run. The Console adds $5 a month on both the academy workspace and the organization.
- The cost cap is checked after each call, not before. Chosen to skip a worst-case check before each call: at Haiku prices one call can overshoot by about $0.001, and the turn cap stops the loop first. Revisit when a costlier model or a large max_tokens is used.
- When no category fits, the worker says "No category fits" and suggests 6090 Uncategorized - Ask the Owner; it never invents a category.

## 3 December 2026: step 3, the bank-line matcher's rules

Drafted by Claude from the founder's short answers and decision cards; confirmed by the founder on the cards.

- Amounts are whole cents, signed; no floating-point money anywhere.
- Match only on the exact amount, within 3 days either side, in the business's own currency, direction included; already-matched transactions are skipped.
- Never guess: a different reference is no match (`reference_differs`), two equally close candidates are no match (`ambiguous`). Chosen after Claude's pushback that a different reference is the strongest sign of a different payment.
- A split payment matches only when every part is within 3 days.
- The one extra test from the co-founder talk: an impossible bank date (30 February) is no match with note `invalid_date`, because before the fix it matched a 2 March transaction silently. Chosen over the reference-case gap (which fails safe) and the slow split search (a hang, not a wrong number).
- Left open for later steps, recorded in REVIEW.md: the split search slows sharply past about 25 candidates, references and currency compare case-sensitively, a duplicate id can be counted twice, bad amounts give a plain no match, several splits are answered `ambiguous` (not in the spec), and a split can't mix a purchase with a credit note.
- After the second review (same day), I chose to fix the one place the code broke my rule 7 (test 14: a single transaction with a different reference no longer blocks a valid split) and to test three edges (15 to 17). This changes my Done when's "only one extra test"; NOTES explains.
