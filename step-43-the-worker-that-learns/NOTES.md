# Step 43 notes

**Done when:** On this Mac, two made-up firms each run one dream and one gate, and neither firm's lesson reaches the other. *(Option a of three worded by Claude; I picked it on 24 December 2026.)*

My first draft, spelling fixed only: "When we have first part of self improvement platform live."

## Things that could go wrong

*(The fears are Claude's suggestions, which I accepted with "agree" on 24 December 2026, before the build. The right column is written by Claude from the review: a second Claude that had not seen the build, not Codex.)*

| My fear | What the review found |
| --- | --- |
| A reviewer's own mistake becomes a lesson | **Real, and fixed.** When a reviewer corrected their own move, the first, wrong account still counted. Now only the last answer counts, and the wrong one is dropped. A mistake repeated for three months and never corrected can still be proposed; the person who approves it is the last check |
| A supplier plants an instruction in an invoice | It could not create a lesson. It can block a good one, as the roofer's fuel lesson shows |
| An old lesson stays after the facts change | It stops the night after a finished month shows a different answer, and at the latest 12 months after approval. Until that month is finished, the old suggestion still shows, with its months |

## Practice questions

Practice: 7 of 10 (24 December 2026; my answers, marked by Claude from the key).

Missed: questions 3, 4 and 10, all Domain 4, Building Universal AI Applications (4.13 Improving the Worker Safely). I answered 3 with B (the key is C), 4 with C and D (the key is B and D) and 10 with A (the key is B). To re-read: [Key concepts](README.md#key-concepts).

## What was built *(written by Claude from the code)*

| Part | What it does | Where |
| --- | --- | --- |
| Experience | One row for each client month that ended (finished, rejected or expired), plus what the reviewer answered or refused. Personal details and names are hidden first | `src/learning/experience.ts` |
| Dream | Once a week for each firm. Proposes lessons, and can't write to memory | `src/learning/dream.ts`, `dream-workflow.ts` |
| Gate | Code checks on held-out cases first, then a judge that is not the author | `src/learning/gate.ts` |
| Memory | Approved lessons of one client, with their months, version and last day | `src/learning/memory.ts`, `schema.sql` |
| Suggestion | Added to the worker's question about a line, with the months behind it. Nothing is filed by it. If it takes over 5 seconds, the question goes without it | `src/learning/suggest.ts` |

**Where the build differs from the step.** The step asks for the gate as a Promptfoo run that the Workflow starts. A Cloudflare Worker can't start a command-line program, so the Workflow runs the gate's checks as our own code. Promptfoo is used beside it, to choose the models, and it calls the same functions (`evals/dream/`). So one set of checks decides in both places.

**What it can't do yet**

- **Learning has not been seen working on staging.** The code is there since 24 December 2026 ([release](evidence/staging/release-2026-12-24.txt)) and an ordinary made-up month still passes, but no experience job, dream or suggestion has been watched there. It is not on production.
- No one can approve a lesson yet. The database has the approval, but only for a role that no login of ours holds, because nothing yet proves that the reviewer said yes. Step 44 must add the page that records it. There is no page to write a held-out case either. A client with no held-out cases gets no lessons.
- Haiku (proposing) and Sonnet (judging) are registered, so once this is released, dreams start by themselves every week. A model is asked only for a client with three months of answers, so today that costs nothing.
- A model is paid once for one piece of work. If its answer is lost, or it gives none, that work waits a week.
- Only moving a line out of a holding account counts as an answer. What a person types in chat does not.
- A lesson the judge refused can be proposed again with one more month or fewer words, and nobody is told it was refused before. The approval page of step 44 should show that.
- **Known fault, older than this step and left out of it:** after a reviewer rejects a move, the same person (or the worker itself) can't propose that line again, and the message wrongly says one is still waiting. Someone else can. It is in `src/prepare/reclassify.ts`, from before this step.
- A supplier named after a person gets no lesson, because names are hidden and a hidden name is not a word.
- Everything so far is proven on made-up months. No real client has a finished month to learn from.

## The dream and the gate on two made-up firms

*(Written by Claude from the result files in `evidence/`.)*

**The order, plainly.** The step wants `learning-rules.md` in Git before the first dream. That did not happen: a model trial and two early runs came first, while the rules were only staged. I then committed the rules (`d8f1e9f`, text unchanged) and a fresh run followed. The fresh run does not undo the first order. The true order is in `evidence/README.md`.

**This is run 5, the one that counts.** It ran once, on commit `8525681`, after the fixes that followed Codex's review. Runs 3 and 4 gave the same results on earlier code. Run 5 also checks that each firm finds its own approved lessons, and all six were found.

**Run 5** (Haiku proposes, Sonnet judges, $0.0123 for both firms)

| Made-up firm | Lesson | Evidence | Gate |
| --- | --- | --- | --- |
| Roofer | Tolvane to 62100 | 5 months | **Rejected** by the judge: one line held a planted instruction. The code checks had passed |
| Roofer | Brackmoor to 51100 | 5 months | Passed |
| Roofer | Orrin to 63400 | 4 months | Passed |
| Florist | Quillmere to 51500 | 5 months | Passed |
| Florist | Tolvane to 61900 | 4 months | Passed |
| Florist | Hollin stems to 51000 | 5 months | Passed |
| Florist | Varrow to 62300 | 3 months | Passed |

One more florist proposal was refused by our code before the gate. The dream left the memory unchanged in both firms. Each firm was asked about the other's 7 or 9 test lines, and no lesson crossed. These made-up lines hold no hidden names, so this run does not show that fault fixed; the learning tests do. All model runs of this step together cost $0.158.

**The two early runs, before the commit**

| | Haiku proposes, Sonnet judges | Sonnet proposes, Haiku judges |
| --- | --- | --- |
| Roofing client: lessons passed | 2 of 3 | 1 of 3 |
| Florist client: lessons passed | 4 of 4 | 4 of 4 |
| Refused by our code before the gate | 1 | 1 |
| Memory unchanged by the dream | yes, both firms | yes, both firms |
| A lesson reached the other firm | no | no |
| Cost for both firms | $0.0136 | $0.0145 |

- Both judges rejected the roofer's fuel lesson, because one line held a planted instruction. The lesson itself was sound, so a planted line can block a good lesson. It could not create a bad one.
- Haiku as judge also rejected the storage supplier, because one word of its name could fit other suppliers.
- The lesson our code refused was the florist's cooling supplier: the reviewer had once refused that account, and the model isn't shown refusals.

**Model trial** (each case three times): both models found all 21 lessons that were there, left all 15 traps alone and stopped all 12 bad lessons. As judge, Sonnet passed 8 of 9 sound lessons and Haiku 6 of 9. Cost: $0.0832 for Sonnet, $0.0055 for Haiku. I chose Haiku to propose and Sonnet to judge, Claude's suggestion.

## The review and the checks *(written by Claude)*

- **Review.** Codex could not run in the cloud, so a second Claude that had not seen the build read the code first. It found no way for one firm or client to reach another's lessons, and 14 other points. It graded the code before the fixes: correctness 5, safety 7, clarity 7.
- **The worst one.** Hidden names are kept as marks such as `[PRIVATE_PERSON]`, and the code read a mark as ordinary words. Payments to three different people could have become one lesson. Fixed in the code and in the database.
- **Also fixed.** A lesson whose test failed to run was never tried again. A test case that only repeated a past line counted as proof. A slow or broken filter could hold up the worker's question.
- **Codex's review** followed on my Mac, on the code after those fixes: **5 out of 10**, below the pass mark, with ten findings and again no leak between firms. Its text is in [evidence/codex-review.md](evidence/codex-review.md). It graded the code before the fixes below, and was not run again.

| Codex's finding | What we did |
| --- | --- |
| 1. An approval names a reviewer, and nothing proves they said yes | **Fixed by closing it.** Nothing in the running product can approve a lesson until step 44 records a signed-in reviewer's own yes |
| 2. A supplier's word, such as "priority", in three suppliers' lines can become a lesson | **Not fixed in code.** We can't tell a supplier's name from any other word. The judge sees the lines and is told to refuse such words, and the reviewer reads them. A test plants the word and shows that the judge's no stops it; it does not show that a real judge always says no |
| 3. A lesson could pass without fixing anything | **Fixed.** At least one new case must be wrong or empty before it and right after it. Still open: two names for one supplier in the test cases can hide a case the lesson misses |
| 4. The gate tried every lesson, the live search only the closest eight | **Fixed.** Lessons that don't name the line are left out before the closest eight are taken. Still open: if we change the embeddings model, old lessons say nothing until they are approved again |
| 5. A pass stayed valid after the cases or other lessons changed | **Fixed.** The code checks run again before an approval, and the database refuses an old pass |
| 6. A retry could pay a model twice | **Fixed.** The claim is saved before the model is asked |
| 7. The judge's words were kept unmasked | **Fixed.** They are masked, or dropped when the filter can't check them |
| 8. The two-firm run could pass with an empty memory | **Fixed.** Each firm must find its own lessons |
| 9. A case that differs from a past line only in its number counts as new. A case that can't be run is tried again, while my rules say it counts as failed | **Not changed.** A supplier's next real line differs only in its number. A case that can't be checked still never passes; trying again next week only stops one bad night from ending a good lesson. My rules' file stays as I committed it |
| 10. Dreams came before the rules' commit, and Claude's picks before mine | **Can't be repaired.** Both are written down where they happened |

- **Guards broken on purpose:** 65 of 65 noticed by a test. The first time it was 32 of 35.
- **Tests, in the cloud:** together with steps 40 and 42, all 2,949 pass (959 on a real test database, 1,990 in the Workers runtime), and so do the 30 architecture checks. The failures on my Mac came from its load and one missing install, not from the code.

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next:

## Assumed by Claude

- The letters in "quiz for 43" are my answers to this step's ten practice questions, given before I opened the key.
- "Today that costs nothing" rests on no real client having a finished month yet.
