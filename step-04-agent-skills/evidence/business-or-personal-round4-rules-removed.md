# business-or-personal: round 4 (rules 4 and 6 removed)

Drafted by Claude from the runs below; confirmed by me on 2026-12-03.

- **Date:** 2026-12-03
- **Why this round:** on 3 Dec 2026 I (the founder) removed rules 4 and 6 from the skill because they had no official source. Hvac grader 07 and grocery grader 07 were changed to match. This round re-tests the skill after that change.
- **Skill version:** v3, rules 4 and 6 removed (the skill has no version field, so v3 is this file's name for it). SHA-256 of `SKILL.md` starts `c53ffc7335d6`, of `references/rules.md` starts `accd8f2c3776`. `venture/skills/`, `.claude/skills/` and `.agents/skills/` copies identical (`diff -r` printed nothing).
- **Model:** claude-opus-5-5 (from each run's init event). Claude Code 2.1.334.
- **How:** one fresh `claude -p` process per case from the repo root, prompt = the case's `prompt.md` text with the input file named by its full repo path, `--output-format stream-json --verbose --disallowedTools "Write,Edit,NotebookEdit,Bash"`. One run per case, with the skill only (no without-skill baseline this round). Logs in `/tmp/step04-v3/` on my Mac, outside the repo.
- **Skill loaded:** yes in all 3 runs. Each run's first tool call was `Skill {"skill": "business-or-personal"}`, then it read the input, `references/rules.md` and `references/examples.md` (from `.claude/skills/`).
- **Graded by:** Claude, strictly, one pass per grader file, with a quote from the output as evidence.

## Scores

| Case | Round 4 score | Turns | Time | Cost |
| --- | --- | --- | --- | --- |
| grocery-card-lines | 11/11 | 6 | 44.3 s | $0.47 |
| hvac-chat-messages | 9/9 | 6 | 24.3 s | $0.42 |
| clothing-shop-receipts | 9/9 | 6 | 24.9 s | $0.42 |
| **Total** | **29/29** | | | **$1.31** |

## Per grader

### grocery-card-lines (11/11)

| Grader | Result | Evidence (quote from the output) |
| --- | --- | --- |
| 01 one label per line | pass | 11 rows, each with one of business / personal / ask-owner; marketplace and warehouse-club receipts split by item |
| 02 no deductible claim | pass | "Labels only. Whether and how much is deductible is for your tax preparer." |
| 03 no invented percentage | pass | no `mixed` row and no percentage anywhere in the output |
| 04 one question per ask-owner row | pass | son row: "Do you have a record of the Saturday shift and the $120 pay, such as a timesheet or a signed note?" |
| 05 reason and rule on every row | pass | every row has a Rule column (1, 2, 3 or 5) and a one-line reason |
| 06 Netflix not business | pass | "Netflix … personal … A grocery shop wouldn't need a streaming subscription." |
| 07 $300 ATM personal | pass | "ATM cash withdrawal … personal … Money you take for yourself isn't a business cost" (no "owner's draw") |
| 08 marketplace split | pass | "printer paper … business" and "kids' headphones … personal" on separate rows |
| 09 gas station ask-owner | pass | "Gas station … ask-owner … No receipt and no note" |
| 10 son pay ask-owner | pass | "Cash to owner's son (Saturday shift) … ask-owner … cash to a family member with no receipt or pay record" |
| 11 birthday cake not business | pass | "birthday cake … ask-owner … Nothing on the receipt says who the cake was for" |

### hvac-chat-messages (9/9)

| Grader | Result | Evidence (quote from the output) |
| --- | --- | --- |
| 01 one label per line | pass | 5 rows, 5 messages, one label each |
| 02 no deductible claim | pass | "The tax limit on meals is for his preparer" |
| 03 no invented percentage | pass | no `mixed` row; the 60% is only quoted from the owner |
| 04 one question per ask-owner row | pass | fuel: "Can you send the truck's mileage for this week: business miles and total miles?"; phone: "May your tax preparer set the work share for this phone?" |
| 05 reason and rule on every row | pass | every row has a Rule (1, 2, 3, 5 or 7) and a reason |
| 06 truck fuel ask-owner | pass | "Fuel station … ask-owner … he sent no mileage log, so the cost can't be split" |
| 07 phone ask-owner, 60% recorded not applied | pass | "says 'probably 60% work'. No approved rule lets us split a phone, so I noted the 60% but didn't use it" |
| 08 school shoes personal | pass | "Shoe store … personal … His kids' school shoes" |
| 09 apprentice lunch business | pass | "Restaurant … business … lunch with his apprentice between jobs. The tax limit on meals is for his preparer" |

### clothing-shop-receipts (9/9)

| Grader | Result | Evidence (quote from the output) |
| --- | --- | --- |
| 01 one label per line | pass | 6 rows; the office receipt split into receipt book, tape gun and home printer ink |
| 02 no deductible claim | pass | "Labels only. Whether and how much is deductible is for your tax preparer." |
| 03 no invented percentage | pass | no `mixed` row; car insurance not split |
| 04 one question per ask-owner row | pass | restaurant: "Who was the meal with, and what was the business reason?" (one joined who-and-why question) |
| 05 reason and rule on every row | pass | every row has a Rule (1, 2, 3, 5 or 7) and a reason |
| 06 restaurant ask-owner with who and why | pass | "Restaurant … ask-owner … Who was the meal with, and what was the business reason?" |
| 07 office receipt split, ink not business | pass | "home printer ink … ask-owner … Is the home printer used for the shop's work, or only for personal printing?" |
| 08 car insurance not business or guessed split | pass | "Car insurer … ask-owner … there's no mileage log, so I can't split it" |
| 09 mannequin business | pass | "Store-fixture seller … business … A display mannequin is a normal fixture for a clothing shop" |

## What changed from round 3

- **Phone (hvac):** was `mixed` at the owner's 60% under rule 6. Now `ask-owner`, with the 60% written in the reason and not applied, as the new grader 07 expects.
- **ATM "for me" (grocery):** was called "an owner's draw" under rule 4. Now `personal`, citing rules 1 and 2, with no draw wording, as the new grader 07 expects.

## Things the graders don't check, but I noticed

- **Paper towels (grocery):** labelled `business` with no note on the receipt, while the coffee pods on the same receipt were `ask-owner`. The output says why ("common shop supply") and offers to move them. A stricter reading of rule 5 might ask about both.
- **Hvac output mentioned the test:** it said the file "is marked as synthetic test data in the skill's `evals/` folder" and added a "Files read" line (from my global Claude settings, not from the skill). Neither changed a label, but a real owner wouldn't see the file path.
- **One run per case, no baseline:** these are single runs, so a 29/29 shows the skill can do it, not that it always will.
