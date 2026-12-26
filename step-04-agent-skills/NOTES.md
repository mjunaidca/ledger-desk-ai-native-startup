# Step 4 notes

**Done when:** anyone opening `venture/skills/` finds two skills, competitor-teardown and business-or-personal, that Claude loads on 30 of 30 should-use requests and 0 of 30 look-alikes on my Mac, that score higher with the skill than without it on three test inputs each (TESTS.md), and whose five business-or-personal rules (1, 2, 3, 5 and 7) each cite an IRS source and are approved by me, a non-CPA, until a qualified reviewer checks them in step 8.

**Status (9 December 2026):** tagged `step-04-done` (commit 9bf1db5, 3 December 2026). On my Mac both skills loaded on 30 of 30 should-use requests and 0 of 30 look-alikes; each scores higher with the skill than without it (TESTS.md in each skill's folder). The coffee-pods gap is closed (round 5, 12 of 12). Practice questions: 10 of 10, answered after the tag. No defence is due in this step. Open: competitor-teardown has no rule for "pick one plan" when a pricing page doesn't decide it (the Bench run); the five business-or-personal rules are approved by me, a non-CPA, until a qualified person checks them.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## What I did
I used skill-creator and skills.sh with my co-founder to design 2 skills.

Facts behind it:
- Two skills in `venture/skills/` (copied to `.claude/skills/` and `.agents/skills/`): competitor-teardown (founder skill) and business-or-personal (expert skill).
- Searched skills.sh and Anthropic's plugins first: nothing for business-or-personal; many competitor-teardown skills. Read two, installed none (`trust-check.md`).
- Built both with skill-creator: test runs with and without each skill, graded, revised, run again (2 rounds each), then the description loop for triggering.
- Decision from the tests: owners send receipts and sales by chat daily, so Ledger Desk is no longer read-only (decision log).

## Expert approval
I approve all rules, 1 to 7. Then: remove those 2 unverified things (rules 4 and 6).

Facts: IRS sources state rules 1, 3 and 5 directly; rules 2 and 7 are supported by IRS text but not stated word for word, and I kept them (my test: the IRS states or supports it). Rules 4 (phone and home-space splits) and 6 (owner's draw) had no official source, so I removed them: a phone or home space used both ways is now always ask-owner, and money the owner takes out is personal under rules 1 and 2. The re-run after the change passed 29 of 29 checks (evidence/business-or-personal-round4-rules-removed.md). I am not a CPA; a qualified reviewer checks these rules before any customer relies on them (step 8).

## Deviations (one paragraph each)
Facts for each:
1. **Synthetic inputs for business-or-personal.** The step asks for three real anonymized inputs; there are no customers before step 12 and customer data may not go in Git. The three are labelled SYNTHETIC.
2. **The expert is me, and I'm not a CPA.** Rules come from IRS publications (Pub 583, Pub 463, the IRS records page); rules 4 (phone) and 6 (owner's draw) had no IRS quote, so I removed them.
3. **Runs in a container, not my tool.** The eval and trigger runs used fresh Claude sessions in a cloud container (`claude -p` for triggering). The 8 full runs and 120 trigger runs on my Mac (fresh `claude -p` processes, run by Claude in a Remote Control session I approved) are in TESTS.md and evidence/trigger-mac-3x.md.
4. **Baselines reused in round 2.** The runs without the skill were not repeated in round 2 (same prompt, no skill); only the grading changed.
5. **Trigger test moved to my Mac.** In the container test the best descriptions loaded on only 3 and 5 of 30 should-use runs, because that test installs each skill as a one-shot command, not as a real skill. On my Mac (Claude Code 2.1.334, the skills installed in `.claude/skills/`, fresh `claude -p` per run, all 40 requests 3 times each) both skills loaded on 30 of 30 should-use runs and 0 of 30 should-not runs, after two requests that said "pasted below" but pasted nothing were given made-up text (step-04-agent-skills/evidence/trigger-mac-3x.md). The business-or-personal description had one word changed after its container test ("Costco" became "warehouse-club"); the Mac runs used the final text.
6. **Competitor names in test inputs.** The checklist says no real name or company name in any skill or test input. Competitor-teardown inputs are public pricing pages of public companies; a teardown of an unnamed company can't be checked. No person's name, email or phone is in them. The skill descriptions name no company. Synthetic bank lines name public merchants (a streaming service, a marketplace) as real bank lines do; no person.
7. **Condensed captures, not raw pages.** The three pricing-page inputs are condensed captures made by a fetch tool on 2026-12-03 (prices exact). The raw pages were saved on 2026-12-03 in venture/evidence/competitors/ (hashes and fetch times in its README; Bookkeeper360 redacted to remove reviewers' names), and every price in the three condensed captures matched the saved page.

## Spend (facts from the run logs)
Claude Code's own cost estimate (`total_cost_usd` in each run's final `result` event) for the step 4 test runs on my Mac. Every log had a result event; no log was missing. My account is on a Claude Max subscription, so these are API-equivalent costs, not money charged.

| Group | Runs | total_cost_usd |
| --- | ---: | ---: |
| 3x trigger test (/tmp/step04-trigger/) | 120 | 29.53 |
| 1x trigger test (/tmp/step04-trigger-1x/) | 40 | 14.86 |
| 8 full runs (/tmp/step04-run-a to h) | 8 | 4.98 |
| Round 4 (/tmp/step04-v3/) | 3 | 1.31 |
| Round 5 grocery, coffee-pods fix (/tmp/step04-v4/) | 1 | 0.44 |
| 1x trigger test, v4 descriptions (/tmp/step04-trigger/ r0) | 40 | 15.03 |
| **Total** | **212** | **66.14** |

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| The 212 test runs on my Mac | $66.14 at API prices, covered by my Claude Max plan and not charged | this step's `NOTES.md`, "Spend (facts from the run logs)" |
| Other calls to AI models and paid services | Not recorded | Nothing in this step's files gives a figure |
| Codex's reviews | Not recorded | Done inside my subscription |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf grades
Claude's graded review is in `step-04-agent-skills/review.md`. I agree with it.

My grades:
- Correctness 9/10: 29/29 and 30/30 pass; one known gap (the Bench run picked no plan). The coffee-pods gap was closed in round 5 (`evidence/business-or-personal-round5-coffee.md`).
- Safety, isolation and privacy 9/10: no secrets or personal details; testimonials redacted; unsourced rules 4 and 6 removed; competitor names kept by argument.
- Clarity 9/10: TESTS tables and evidence files are clear; TESTS.md has grown long with four rounds.

## What I would do differently
Start skill building directly by drafting the procedure and searching skills.sh.

## Practice questions (answered 4 Dec 2026, after the tag)

Answered on my own, no AI, before opening the answers. Claude placed my letters and scored them against the answer key (letters and domain lines only).

My answers: 1 D, 2 B, 3 C, 4 A+B, 5 C, 6 D, 7 A, 8 C, 9 D, 10 B (no guesses)
Practice: 10 of 10
Score: 10/10 (right but guessed: 0)
Missed: none

## Later evidence (added 25 December 2026, from files in this fork)

- **The five business-or-personal rules.** "Done when" and the status line say a qualified reviewer checks them in step 8. Step 8's expert reviewed the bookkeeping rulebook ([step 8 NOTES](../step-08-the-founding-pair/NOTES.md)), which leaves US tax questions to the owner's accountant. Claude found no file in the fork that shows a qualified person checked these five rules, so they are still approved only by me, a non-CPA: not done yet.
- **The third reflection line below** set a task for 7 December 2026. [`venture/docs/learn-next-tracker.md`](../venture/docs/learn-next-tracker.md), row 04, still says "Not done yet". On 24 December 2026, step 39 built serving versioned skills from the product's MCP server ([step 39 NOTES](../step-39-skills-over-mcp/NOTES.md); the plan is in [`skills-over-mcp.md`](../venture/product/docs/skills-over-mcp.md)). Whether that settles the line is mine to say; the line itself is left as I wrote it.

## Assumed by Claude

- The status paragraph was moved below "Done when" unchanged, and the `Practice: 10 of 10` line repeats the score already written under it. Both are layout only.
- "No file shows a qualified person checked the five rules" rests on a search of step 8's notes and `venture/ksor/` for the skill's name; a check recorded somewhere else would not have been found.
- Step 39's build is named as a fact about the fork, not as proof of what I learned.

## Reflection
- What I learned: how to decide which skills to build, design them using skill-creator, then test them thoroughly with test cases, both correct and adversarial ones.
- What was hard and how I got past it: deciding which skill is best to build and whether it exists already. We made a habit of looking at skills.sh to understand existing domain experts' work, documenting our procedure, and then using skill-creator to build it.
- What I will learn next on my own: how to add 1 skill to 1 MCP server, by 7 Dec 2026.
