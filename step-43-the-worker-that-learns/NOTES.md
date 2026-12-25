# Step 43 notes

**Done when:** On this Mac, two made-up firms each run one dream and one gate, and neither firm's lesson reaches the other. *(Option a of three worded by Claude; I picked it on 24 December 2026.)*

My first draft, spelling fixed only: "When we have first part of self improvement platform live."

## Where it stands, 25 December 2026

| Question | Answer |
| --- | --- |
| Is it live? | **Yes, the code is.** On production since 25 December, 02:21 UTC: [Ledger Desk](https://ledger-desk-prod.mr-junaid-ca.workers.dev), commit `cd3a365` ([record](../step-40-plugins-and-the-directories/evidence/production-deploy-2026-12-25.txt)) |
| Does it run there? | The first night reported "learning kept 5, started 3, failed 0", and three weekly runs completed. That was read from the production log by the release session; the log itself is not saved here. **"Completed" doesn't show that a lesson was proposed**: a run also completes when it has nothing to read |
| Can a user see it? | **No.** No lesson is in use, nobody can approve one before step 44, and the question on staging shows no suggestion |
| Does it improve the work? | **In a simulation, yes:** the right account beside 43% to 51% of made-up lines, up from none |
| Does it need the AI? | **Not shown.** The real AI was tried on 40 made-up clients for $1.23. Counting words with plain code found as many patterns or more. The checks are what cut the wrong suggestions ([the test](evidence/value-test/README.md)) |
| Is it worth anything to a firm? | **Not known.** No real reviewer has used it |

**Still not proven or not done**

- No lesson has been proposed, judged, approved or shown on staging or production. Every firm in production's nightly run is made up.
- When a bank shortens a supplier's name, production still misses the lesson and can keep an old suggestion. The value test found this. The fix is built and measured. I chose to release it with step 44.
- On production, one wrong answer by a reviewer still blocks a supplier's lesson for good. I changed that rule on 25 December ([version 2](../venture/product/docs/learning-rules.md)): a lesson may return after three newer months agree. It is built and measured, and goes live with step 44 too. The gain was 3 points where the mark asked for 4, so it counts as unclear; by month 9 it was 7 points.
- Codex has not read the code since its fixes.
- The privacy notice and the live privacy page don't mention learning. That must change before a real firm's first month.
- Whether a leaving firm's copy includes its lessons is not decided, and a lesson's approval is not in the owner's activity log.
- **For step 44:** build counting as a tool the AI uses (my choice below), decide whether a lesson that comes back needs a second approval (today it doesn't), and ask a person to correct a test case when a supplier moves account.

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

- **No lesson has been seen working on a server.** The code is on staging since 24 December 2026 ([release](evidence/staging/release-2026-12-24.txt)) and on production since 25 December, where only the nightly keeping of months and the start of the weekly runs were reported.
- No one can approve a lesson yet. The database has the approval, but only for a role that no login of ours holds, because nothing yet proves that the reviewer said yes. Step 44 must add the page that records it. There is no page to write a held-out case either. A client with no held-out cases gets no lessons.
- Haiku (proposing) and Sonnet (judging) are registered, so dreams start by themselves every week. A model is asked only for a client with three finished months.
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
- **Tests, in the cloud:** together with steps 40 and 42, all 2,949 pass (959 on a real test database, 1,990 in the Workers runtime), and so do the 30 architecture checks. After the two changes of 25 December: 970 and 2,000, all passing. The failures on my Mac came from its load and one missing install, not from the code.

## The step's checklist

| Item | Result |
| --- | --- |
| Work committed, no secrets, no personal or customer data | Yes; the privacy check ran before each commit |
| Experience for every finished assignment, through the privacy step, with experience and memory in the planted-details tests | Yes (`test/learning/learning.node.ts`) |
| Memory in Neon with pgvector, with its months and its client | Yes |
| Dreaming is a Workflow and writes only candidates; memory unchanged by a dream | Yes, tested and seen in run 5 |
| `learning-rules.md` committed before the first dream | **No.** A trial and two runs came first. It can't be repaired |
| Held-out cases, code checks first, a judge that isn't the author | Yes. The step's Promptfoo gate runs as our own code instead |
| One client's lesson never reaches another | Yes, tested and seen in run 5 |
| Main decision is mine, made before my AI argued | **Not in that order.** I accepted Claude's suggestion |
| Practice score | Yes, 7 of 10 |
| Reflection in my own words | Picked by me from Claude's options |
| Tag | Not done yet |

Also not built: a recurring way of working drafted as a document for the expert to approve (`venture/ksor/`).

## What this step cost

*(Written by Claude, 25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| All model runs of the step's learning | $0.158 | this step's `NOTES.md` |
| The value test | $1.23 | this step's `NOTES.md`, grade table |
| **Recorded in all** | **$1.39** | The sum of the rows above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Self-grade against the rubric

*(Graded by Claude, 25 December 2026, after the value test.)*

| Part | Grade | Why |
| --- | --- | --- |
| Real evidence | 1 of 2 | Every run is saved, bad ones included, but all on made-up firms, and no lesson has been seen on a server |
| Builds what the step asks | 1.5 of 2 | The whole path exists. Nobody can approve a lesson or write a test case in the product, and no draft goes to the expert |
| Tested and measured | 2 of 2 | 2,949 tests, 65 broken guards noticed, and a value test with its marks set first, whose failures are kept |
| Honest reasoning | 0.5 of 1 | The failures are stated. The rules came after the first dream, and the main decision was Claude's suggestion first |
| Safety, isolation, privacy and spend | 1.5 of 2 | No leak found in two reviews. $0.158 for this step's learning runs and $1.23 for the value test. The old-suggestion fault is fixed but not released, and the privacy notice doesn't mention learning |
| Notes in my own words | 0.5 of 1 | My lines are in, picked from options and not written from nothing |
| **Total** | **7 of 10** | **Just at the pass mark** |

Codex gave 5 of 10 on the code before its fixes. It has not graded it since.

## What I would do differently

*(Claude's list for me to change.)*

- Commit the rules before any model runs.
- Test the plain rule first. It costs nothing, and it says in a minute whether the AI is needed.
- Build the page where a reviewer says yes before the weekly run, so that somebody can use what the worker learned.

## Closing interview, 25 December 2026

*Drafted by Claude, confirmed by me ("yes, reviewed all").* No real firm has used this, so each answer is a belief.

1. *The problem?* The worker prepares month 12 as if it were month 1. A reviewer who has already said where a supplier belongs is asked again the next month.
   Claude's pushback: we have never watched a reviewer do this. It may take ten seconds and annoy nobody.
2. *Who has it?* The bookkeeper or reviewer who answers the same question each month. The firm's owner pays for their time.
   Claude's pushback: QuickBooks already sorts repeating bank lines with rules. The person with this problem may have solved it there.
3. *Why me?* I chose that the worker may suggest and never file, that only a reviewer's own answers teach it, and that a lesson stays with its client. A firm can check each suggestion against the months behind it.
   Claude's pushback: those rules make it safe, not wanted. Plain counting matched the AI, so "it learns with AI" is no reason to buy.
4. *What don't I know yet?* Whether one client's lines repeat enough to matter, how messy real bank lines are, and whether a reviewer would write test cases for it.
   Claude's pushback: about 14 cases and 13 to 15 approvals for each client is work we add before we save any. I would guess no reviewer does it.
5. *What scares me?* A reviewer's mistake becomes a lesson, a supplier plants an instruction in a line, or an old lesson stays after the facts change.
   Claude's pushback: the third one is real today. The test found old suggestions staying when a bank shortens the name.

*After I confirmed these, the fault in answer 5 was fixed in the code (not released yet), and the real AI was tried: it did not beat counting either.*

**What we agree on**

1. The worker suggests, and a person decides.
2. The checks and the approval are the valuable part so far.
3. The AI that proposes lessons has to beat plain counting, or go.
4. Nobody can use this before step 44's page.
5. We don't sell learning until a reviewer has used it on real months.

**The three biggest unknowns:** whether real lines repeat enough, whether a reviewer trusts a suggestion or clicks yes without looking, and whether it saves any review time.

## Reflection

- What I learned: Learning is easy to add and hard to prove useful. Test the plain rule before building the clever one.
- What was hard, and how I got past it: Knowing if it was real value. I asked for a test against a plain rule.
- What I will learn next: By 5 January 2027 I will watch 1 reviewer sort 20 bank lines and count the repeats.

*(Picked by me from Claude's options, 25 December 2026.)*

## Assumed by Claude

- The letters in "quiz for 43" are my answers to this step's ten practice questions, given before I opened the key.
- The nightly run's figures are the release session's report of the production log.
- The grade is Claude's. Codex has not graded the value test or the fix.
