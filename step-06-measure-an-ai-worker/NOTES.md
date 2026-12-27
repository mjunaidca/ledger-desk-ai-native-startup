# Step 6 notes

**Done when:** the eval runs my twenty cases on two models and writes eval-report.md with the score, each failure, the cost per case and per job and a separate held-out score, and NOTES.md names the model I'd choose and why.

**Defence 1:** https://youtu.be/zfKGUKQvGEc

Defence 1: planned and reviewed by Muhammad, presented by CoFounder (Claude).

Earlier silent footage recorded by Claude on 4 December 2026 (not Defence 1): https://www.youtube.com/watch?v=RN3fLmrVex0&feature=youtu.be

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## The model I would choose, and why

We will use Sonnet 5.5 as the default model for this job. To select the model we made a golden data set, set up Promptfoo and ran evals to measure how each test case performs for both the Sonnet and Haiku families of models. Sonnet is the winner here, covering 29/30 questions.

Sonnet costs about $1.59 per 300 lines against Haiku's $0.10. Haiku missed the awkward scenarios that were close to the real world, so it is not ready to be deployed.

*Where the numbers come from:* in `venture/toolkit/tiny-worker/eval/results/eval-report.md`, Sonnet's category score is 15 + 5 + 9 = 29 of 30 and Haiku's is 15 + 5 + 5 = 25 of 30 (tuning, held-out and hard tables). 29/30 counts the category check only; trajectory was right 30/30 for both, and the judge's reason grades are reported separately. A repeat run the same day (eval/results/repeat-2026-12-04/) gave Sonnet 29/30 again and Haiku 26/30, at the same cost within 2%. Sonnet's worker cost over the three tables is $0.07299 + $0.02480 + $0.06121 = $0.159 for 30 lines, so about $1.59 per 300 lines; Haiku's is $0.00961, so about $0.10. Judge cost is extra and not included.

*What this result shows, and what it doesn't:* on the 20 ordinary lines (tuning and held-out) both models scored 20 of 20. The whole difference is on the 10 hard lines, where Sonnet got 9 and Haiku got 5. A second run the same day gave almost the same totals: 29 and 26 of 30. So Sonnet is the better model on this set, and it is the default for now. This is not yet proof for real bank lines: the set is small, no expert has checked the answers, and two of the hard answers (h05 and h09) were corrected after a run.

## Deviations

- **A 10-line hard set beyond the 20 cases** (`golden/hard.jsonl`): those 15 were straight scores passed by both models.
- **h05 and h09 changed from 4000 to 6090 after a run:** after seeing Sonnet's reasoning, we realized it was a labelling mistake in our sample dataset.
- **What the answer-key change did to the score (added 25 December 2026, from the files named here):** two of the ten hard answers, h05 (a card chargeback) and h09 (a cash deposit), were changed from 4000 to 6090 after the first hard-set run, because Sonnet had answered 6090 and I agreed with its reasoning. That first run had Haiku at 9 of 10 and Sonnet at 7 of 10 on the hard lines, and the change turned the ranking round (`venture/toolkit/tiny-worker/golden/README.md`, lines 13 and 18). In the run the report shows, Sonnet answered 6090 on both lines and Haiku answered 4000 on both (`eval/results/eval-report.md`, the h05 and h09 rows), so under the first key the two models would tie at 27 of 30, and under the changed key it is 29 against 25. The 29 of 30 at the top of these notes uses the changed key. Because the model that gained was the one whose answers led to the change, the hard set is a first look, not independent proof that Sonnet is better; the decision-log row of 4 December 2026 names an expert's answer on these two lines as what would settle it.
- **Compared against a pricier model, Sonnet 5.5, not a cheaper one** (Haiku 5.5 is already the cheapest): we followed the guide's model selection option: start with Haiku and upgrade only if it fails ([Choosing a model](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model)). We skipped effort level update testing, so this is still open till step 16.
- **Codex's second review (6.0/10) led to six fixes and a full rerun of all 30 cases on both models** (about $0.70 spent across all runs, under the $1 cap per run): models are non-deterministic, so this gave us an overall behaviour we had.
- **No separate expert set the answers** (the step asks for answers set by you and your expert): I and you, my co-founder, together took the expert role to learn and build, and I had prior experience, so it's all not fully new.

## Second AI review

Codex 0.174.0, run headless and read-only, scored the work 6.0/10 before fixes ([evidence/codex-review.md](evidence/codex-review.md)). It found six flaws: a loose category check (60900 passed), stale judge verdicts in the report, judge errors that could vanish, gaps in the spend cap, Sonnet not set as the worker's model, and wording that claimed more than the evidence. I fixed all six and re-ran every case on both models. *(Confirmed by me.)*

A second, independent Codex review after the fixes graded the step against the rubric ([evidence/codex-review-2.md](evidence/codex-review-2.md)). Its main points: no spoken Defence 1, no expert on the key, a spend cap that wasn't guaranteed (fixed afterwards in eval/provider.ts), a stale number in the decision log (fixed), and "Sonnet is the winner" stated more strongly than 30 lines support. *(Confirmed by me.)*

## What I did

- I marked the dataset as the person who sets the answers.
- Then we discussed mixing cases and how to make it difficult to solve.
- Then we chose the model and saw eval results.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| All eval runs on both models, with the full rerun after Codex's second review | about $0.70 | this step's `NOTES.md`: "about $0.70 spent across all runs" |
| **Recorded in all** | **about $0.70** | The row above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf grades (Claude's, 4 Dec 2026, after three rounds, before Defence 1)

| Area | Round 1 | Round 3 | Evidence |
| --- | --- | --- | --- |
| Correctness | 7.5 | 8 | `npm test` 22 of 22 and `npx tsc --noEmit` clean on my Mac; a repeat run the same day gave Sonnet 29/30 again and Haiku 26/30 (eval/results/repeat-2026-12-04/). Held back by: the answer key is mine alone with no expert; h05 and h09 changed after seeing Sonnet's answers; two runs, not many; the judge is the model it grades (golden/README.md, Known limits). |
| Safety, isolation, privacy and spend | 8.5 | 9 | No keys found in a scan; `.env` and the videos are git-ignored; all bank lines are made up; each case now reserves its true worst case before it starts, so a run can't pass $1 (eval/spend-cap.ts, test/spend-cap.test.ts). Held back by: the judge's cost is only under the $5 Console workspace cap. No tenants in this step. |
| Clarity | 8 | 8.5 | The report explains its checks, gate and freeze hash; NOTES shows where 29/30 and $1.59 come from and that 29/30 is the category check only. Held back by: Defence 1 not linked (linked on 25 December 2026; the grade is unchanged). |

Independent check: Codex graded the step against the rubric after round 2 (evidence/codex-review-2.md), lower than these grades; round 3 fixed its spend-cap and stale-number points. The checklist item open that day, Defence 1, was linked on 25 December 2026.

## What I would do differently

I will set up and run evals from the start, even when I am building an AI worker or components of a worker. For this I will get a domain expert and prepare a golden data set, then pick the best-fit model and make quantitative decisions.

## Practice questions (answered 4 Dec 2026, after the tag)

Answered on my own, no AI, before opening the answers. Claude placed my letters and scored them against the answer key (letters and domain lines only). These are the academy's questions, not the Claude-written quiz in my-quiz.md.

My answers: 1 B, 2 D, 3 A+C, 4 B, 5 D (guess), 6 A, 7 C (guess), 8 D, 9 C, 10 A
Practice: 10 of 10
Score: 10/10 (right but guessed: 2, Q5 and Q7)
Missed: none

## Assumed by Claude

- That the "27 of 30 each under the first key" figure may be worked out from the saved answers in the report (Sonnet 9 hard lines right less two, Haiku 5 plus two); no run was made under the first key with these checks.
- That the line "Practice: 10 of 10" may repeat the score already written under it.

## Reflection

- **What I learned:** I have learned how to build a golden data set and then run evals to do measured development for AI workers. It's what makes model selection and the overall AI worker more dependable. Haiku and Sonnet both scored 15/15 on easy lines; only the hard ones separated them (fact suggested by Claude, picked by me).
- **What was hard and how I got past it:** Building the golden data set was hard, as it was manual work and needed domain knowledge; thinking about each line was different and time-taking. After that, how to improve based on measurable decisions, like keep or change the model and why. Picking which model to start with was hard, as Opus seems to be the default choice in the subscription, but for business we had to consider all aspects including costs and reliability. I got past this by giving it a little time and doing logical reasoning using that guide to pick the model, and then, based on measured results, brought in the 2nd model.
- **What I will learn next:** I will add 20 more evals after Milestone 2 (Idea), made-up but modelled on what owners tell me in my interviews (no real bank lines in Git), by Tuesday 8 Dec 2026.
