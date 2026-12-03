# Step 4 review: Claude's grades, with evidence

Drafted by Claude on 2026-12-03 (fourth version, after the founder's answers, the Mac trigger test, the removal of rules 4 and 6, a second, independent review by a fresh agent, and round 5: the coffee-pods fix, brand names removed and contact details stripped). The founder writes his own grades in NOTES.md. This is Claude grading work Claude helped build, so read it as a self-review, not an outside grade.

## Score against the project rubric (out of 10, pass 7)

| Line | Now | Evidence | What still costs points |
| --- | --- | --- | --- |
| Real evidence (2) | 2 | Public pricing pages (condensed captures dated 2026-12-03); synthetic expert inputs, labelled; eval cases in `venture/skills/*/evals/`, the trigger script and its 40 requests in `evidence/` | Raw pages now saved in venture/evidence/competitors/ (Bookkeeper360 testimonials redacted, company contact details stripped); full eval outputs still live outside Git (only summaries and the round 4 and 5 per-check quotes are in it). No real expert yet: the rules are Claude's drafts from IRS texts, approved by the founder (not a CPA); the bookkeeper review in `evidence/ai-bookkeeper-roleplay-review.md` is AI role-play, not evidence |
| Builds what the step asks (2) | 2 | Two skills with SKILL.md, TESTS.md, evals; identical copies in `.claude/skills/` and `.agents/skills/` (diff -r clean) | |
| Tested and measured (2) | 2 | With vs without: 100% vs 52% and 96% vs 78%. Mac trigger test: 30/30 should-load, 0/30 false loads for both. Round 4 after removing rules 4 and 6: 29/29. Round 5 grocery: 12/12 with a new coffee-pods grader. v4 descriptions on my Mac: 10/10 should-load, 0/10 false loads for each skill | Known gap recorded: Bench plan not picked (Mac run 3, partial). The coffee-pods gap is closed (round 5) |
| Honest reasoning (1) | 1 | Rules marked "IRS states it" vs "practice"; rules 4 and 6 removed for having no source | Both fixed on 3 Dec: who decided confirmed; test reworded to "the IRS states or supports it", keeping rules 2 and 7 |
| Safety, privacy, spend (2) | 1.5 | No secrets; no person's details; competitor names argued in NOTES deviation 6 | The checklist says "no company name" in test inputs, met only by argument for the competitor pages (brand names are gone from both descriptions and the grocery input). Spend is recorded in NOTES ($66.14 API-equivalent over 212 runs), which is heavy for a 4-hour step |
| NOTES in own words (1) | 0.5 to 1 | Reflection lines are his, with a number and date in the third | Gilsdorf grades picked on cards, not typed; Done when is Claude's list (its header says ten, it lists eleven), not one sentence of his own; the correctness grade's reason still names the coffee-pods gap, now closed |
| **Total** | **9** | | |

The independent review graded 6.5, mostly because it could not see the untracked eval folders and trigger script (they go into this commit) and because this file was out of date. Both are fixed; the founder's items above are what's left.

## Done on 3 Dec, after the independent review

1. Who decided confirmed in the decision log.
2. Rules 2 and 7 kept; the founder's test is "the IRS states or supports it".
3. Gilsdorf grades picked by the founder on cards (9, 9, 9) and in NOTES.
4. Raw pricing pages saved in venture/evidence/competitors/; every price in the tests matched.

The "to be confirmed by me" labels were confirmed by the founder on 3 Dec; he added Done-when item 11 (no unsourced rule).

## Done on 3 Dec, round 5

1. Coffee pods: a rule in SKILL.md method step 4 (food and drink with no note is `ask-owner`), a note under worked example 1, grader 12; grocery case 12/12.
2. "Netflix" and "Trustpilot" removed from the descriptions and the grocery input; trigger test re-run (10/10, 0/10 for each skill).
3. Company emails and phone numbers stripped from the saved pricing pages.

## Still open (the founder's)

1. Done when, in his own words, as one sentence.
2. A real expert check of the business-or-personal rules, or the rules rewritten as his own method.
3. A decision on materiality: the AI role-play suggested accepting small routine items on the owner's word, while round 5 asks about every unnoted food item. Record the choice in the decision log.
4. Commit, tag `step-04-done` and push.
