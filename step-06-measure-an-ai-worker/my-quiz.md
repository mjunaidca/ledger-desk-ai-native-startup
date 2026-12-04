# Step 6: my practice quiz

Ten practice questions on measuring an AI worker. Claude wrote the questions and the answer key, and no expert has checked them yet. Muhammad answered them without AI, one tap card at a time, before seeing any answer. They aren't graded.

**Date:** 4 December 2026
**Score:** 7 of 10

| # | Topic | My pick | Key | Result |
|---|---|---|---|---|
| 1 | Which score to quote: held-out vs tuned | C | C | right |
| 2 | What checks an exact category | B | A | missed |
| 3 | Cost of one call (1,200 in, 150 out at $3 / $15 per million) | D (first tapped A, changed to D) | D | right |
| 4 | Why not let the judge grade the category too | A | B | missed |
| 5 | Cheaper model: what weighs most | C | C | right |
| 6 | Changing an expected answer after a run | A | A | right |
| 7 | Same line, two runs, two answers | D | D | right |
| 8 | Why golden cases are made up or anonymized | B | B | right |
| 9 | Cost per weekly job with 10% retries | A | C | missed |
| 10 | Honest answer to "how often is it right?" | A | A | right |

## The key, with reasons

1. **C.** Only the held-out lines were never used to tune the prompt, so 3 of 5 is the honest estimate for new lines. 15 of 15 measures how well you fitted the test, and mixing the two sets hides that.
2. **A.** The category has one exact right answer, so code compares it exactly: it's free, instant and gives the same verdict every run. A judge model adds cost and can call a near-miss "close enough". Reading by hand doesn't scale, and a second worker agreeing proves nothing.
3. **D.** 1,200 × $3 / 1,000,000 = $0.0036 for input, plus 150 × $15 / 1,000,000 = $0.00225 for output, which makes $0.00585. Input and output tokens have different prices.
4. **B.** Same idea as question 2: use code wherever the answer can be checked exactly, and use a judge only where it can't (is the reason sound?). One grader for everything costs more and makes the score less stable.
5. **C.** Not all misses cost the same. Personal spending booked as a business cost can hurt the owner at tax time, so the direction and cost of each mistake matter more than the raw score or the price.
6. **A.** A fix can be right and still bend the test toward the model. Log why you changed it and who decided, and recheck the held-out lines, which nobody tuned.
7. **D.** The same input can give different outputs from a model. One run's score is a sample, so repeat runs before you claim a number.
8. **B.** No real person's details or customer data go in Git. The rule applies however useful the data would be.
9. **C.** 200 calls × $0.006 = $1.20, plus 20 retries × $0.006 = $0.12, which makes $1.32. A job's cost is every call the job really makes, retries included.
10. **A.** Give the number you measured, what it was measured on, and what you're still checking. Turning 29 of 30 into "97% on everything" claims more than the test showed.

## To reread

- Code checks before a judge (questions 2 and 4): [24.4 LLM-as-judge](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/llm-as-judge/)
- Cost per job, not per call (question 9): [21.12 What each call costs](https://agentfactory.panaversity.org/building-ai-workers/agent-loop-by-hand/tokens-caching-and-what-a-call-costs/)
