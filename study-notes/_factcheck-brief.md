# Brief: fact-check one step's study notes against its README

Repo: /Users/mjs/Documents/code/mjunaidca/learn-ai-native-startup. Study notes for steps 4–24 were written quickly by parallel agents into `study-notes/step-NN-*.md`, from each step's README plus its "Learn first" sources. A learner will study from them instead of the README, so an error in the notes becomes an error in their head. Your job: make one note accurate. Accuracy beats coverage; change only what is wrong, misleading or missing. Other agents are checking the other steps in parallel; touch only your own notes file.

## Do this
1. Read `<step folder>/README.md` fully, once. It is the authority for what the step asks.
2. Read your notes file fully, once.
3. Check every factual claim in the notes against the README: file paths, folder, tool, table and tag names, step numbers, what the learner builds, the order and content of the instructions, testing targets, submission checklist items, defence or gate parts and verdicts, the time estimate, the Ledger Desk example, and the step numbers in "How it connects" (check those with `grep -n '<term>' <repo>/step-*/README.md` when unsure).
4. "What the supporting links teach" summarizes book lessons and docs. Don't re-fetch them all. Check that each link is exactly as the README gives it, and that nothing there contradicts the README. If your prompt names a specific claim to verify, verify it against its primary source (the official docs or the book page), and fix the notes to match what you find.
5. Also check:
   - the self-check answers are correct according to the README;
   - no analogy teaches the wrong thing (a misleading analogy counts as an error: replace it);
   - nothing is invented: no deliverable, command, file, rule or number the README and sources don't state;
   - nothing tells the learner to have the AI commit or push (learners commit in GitHub Desktop);
   - no real person's name or contact details;
   - a "Done when" line the README doesn't give is labelled as a suggestion.
6. Fix each error in place with minimal edits (Edit tool), in the notes file only. Keep the section structure and headings exactly as they are. Don't rewrite for style. If something important in the README is missing from the notes (a deliverable, a testing target, a checklist item, a key rule), add it in one line in the right section.
7. Never edit a README or any file other than your notes file. No git commands.

## Report
Reply in exactly this shape and nothing else:

```
STEP NN: <n> fixes
- <section>: <what was wrong> → <what it says now>
(one line per fix, or "- none: the note matched the README")
VERIFIED: <only if your prompt named a claim: what the primary source says, with its URL>
FLAG: <only if the README itself looks wrong or contradicts itself: one line>
```
