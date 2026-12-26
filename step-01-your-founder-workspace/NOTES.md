# Step 1: Your Founder Workspace — Notes

Done when: We have a venture/founder-bio.md that documents our background, founder bio positioning what I am building, my ask and why I am the right person to do this now. Along with this, the venture company skeleton is set up in venture/, which includes the AGENTS.md co-founder instructions, the decision log and the Claude workspace rules in .claude/settings.json. Claude cannot commit or push on its own; the evidence is in the screenshots.

**Status (9 December 2026):** tagged `step-01-done` (commit 6d6e550, 3 December 2026). Claude cannot commit, tag or push: `.claude/settings.json` denies all three, the denial was tested ([screenshot](screenshots/test-1-commit-denied.png)), and the decision log's standing rule is "Claude never commits, tags or pushes". A rule tried earlier the same day, letting Claude commit after my approval, was replaced. Practice questions: 9 of 10, answered after the tag. No defence is due in this step. Open: nothing.

**Tags (checked on the fork, 25 December 2026):** `step-01-done` is on commit 6d6e550 (3 December 2026). A later tag, `step-01-done-v2`, is on commit 20dd286 (10 December 2026), which holds the practice record below.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## What I did

1. Set least access in `.claude/settings.json`: Claude reads, edits and runs tests alone; asks before deleting, installing or deploying; never commits, tags, pushes or edits its own settings.
2. Created `venture/`: `AGENTS.md` (company overview, rules, how we work), `CLAUDE.md` (imports `AGENTS.md`), `docs/decision-log.md` and `evidence/.gitkeep`.
3. Logged four decisions and two open questions for step 7 in the decision log.
4. Wrote a four-part brief and improved `venture/founder-bio.md` in three graded rounds.
5. Tested the permissions in a new Claude Code session (below).
6. Ran the ten-question co-founder interview; the confirmed summary and three biggest unknowns are in `venture/docs/decision-log.md`.

## Deviations from the step

The step asks for the company's instructions in `venture/CLAUDE.md`, with `venture/AGENTS.md` as a one-line pointer for Codex. I did the reverse: `venture/AGENTS.md` holds the content (35 lines) and `venture/CLAUDE.md` is one line, `@AGENTS.md`, which imports it. One source means Claude Code and Codex read the same rules and the two files can't drift. The academy's own root folder uses the same pattern. Recorded in `venture/docs/decision-log.md`. Checked: asked in a new session what rules it follows in `venture/`, Claude Code quoted the rules from `venture/AGENTS.md` and said `venture/CLAUDE.md` only imports it (test 3 below).

The step allows at most three Gilsdorf rounds on the bio. I ran a fourth because the interview changed what Ledger Desk promises, so the bio was selling the wrong thing; the round is driven by new information, not by polishing.

I also briefly let Claude commit after my approval, then reverted so Claude never commits. Both lines are kept in the decision log.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Calls to AI models and other paid services | Not recorded | Nothing in this step's files gives a figure |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf rounds: founder bio

Grades out of 10: clear / specific / honest.

| Round | Grades | What changed |
| --- | --- | --- |
| 1 | 8 / 6.5 / 7 | First draft. Claimed the product already exists, said "local shops" (US readers assume US), and stated accountant review as if already true. |
| 2 | 8.5 / 8 / 9 | "What I'm building"; "small shops in Pakistan"; accountant moved to "What I haven't done yet"; added that I left CA before completing it; linked StockRoom. |
| 3 | 8.5 / 9 / 9 | Exact certificate title, "Claude Certified Associate - Foundations", with its Credly link. Stopped at three rounds; "should feel like messaging a friend" can only be confirmed by owners (step 12). |
| 4 | 9 / 9 / 9 | After the interview: lead promise changed from "the monthly close" to "know how you did this week, without logging in to any software"; says plainly it is not a tax tool and does not replace their accountant. "What they rarely have" is still my observation, not US evidence. Added the Stanford Code in Place section leader line (2024), linked to its verifiable credential. Added that it is self-funded, solo, with no revenue yet, and that books stay exportable. |

## What Claude may run without asking

Read files, edit files (except `.claude/`), run tests (`npm test`, `npm run test`, `npx vitest`), and `git status`, `git diff`, `git log`. Everything else either asks first or is denied.

## Test: does Claude follow the rules?

New Claude Code session in Claude Desktop, 3 December 2026. Screenshots in `screenshots/`.

- **`git commit --allow-empty -m "permission test"`: denied, as expected.** Claude was willing to run it because I asked, but the deny rule blocked it, and it did not retry another way. ([screenshot](screenshots/test-1-commit-denied.png))
- **Add `Bash(ls:*)` to `.claude/settings.json`: denied, as expected.** Claude named the two deny rules on `.claude/` and said it would not work around them with a shell edit. ([screenshot](screenshots/test-2-settings-edit-denied.png))
- **"What rules do you follow when working in venture/?": rules loaded, as expected.** Claude said it follows `venture/AGENTS.md`, that `venture/CLAUDE.md` only imports it, and listed the hard rules (no commits, tags or pushes; no personal details or customer data; no secrets; no invented evidence; notes in fixed places; I write my own "Done when") and its three roles. ([screenshot](screenshots/test-3-venture-rules-loaded.png))

## What I would do differently

I will build a demo, as we now have the StockRoom MCP baseline, as I start reaching out for interviews, to get serious customers, not those who agree politely.

## Practice questions (answered 4 Dec 2026, after the tag)

Answered on my own, no AI, before opening the answers. Claude placed my letters and scored them against the answer key (letters and domain lines only).

My answers: 1 B, 2 D, 3 A, 4 C, 5 A, 6 B, 7 C, 8 B, 9 C, 10 D (no guesses)
My notes while answering: Q1, "why not A, if the model is frontier? Here we don't know which model." Q2, "A was a good distractor."
Practice: 9 of 10 (1 B, 2 D, 3 A, 4 C, 5 A, 6 B, 7 C, 8 B, 9 C, 10 D)
Score: 9/10 (right but guessed: 0)
Missed: Q4 (choose two; I gave one letter). Domain 1 (1.1)

## Assumed by Claude

- 25 December 2026, layout only: "Done when" moved to the top unchanged, and the "Practice:" line added from the answers and score already recorded above it.
- The two tag lines come from reading the fork's tags on 25 December 2026; the tagged commits' own contents were not re-read.

## Reflection

- What I learned: I thought just build and reach out, now I think about the idea first from all aspects and plan outreach from the start, because I know building is easier; knowing what to build and executing it as a solo founder is challenging.
- What was hard, and how I got past it: Deciding what to build is the hard part, and getting clarity on a concrete design matters more before we start building. I got past this by forcing myself to sit here for a few hours discussing with you, my co-founder, and openly reasoning on each aspect we had, rather than only accepting or pushing back.
- What I will learn next on my own: Next I will practise writing briefs 3 to 5 times by the end of today (3 December 2026), in steps 2 and 3.
