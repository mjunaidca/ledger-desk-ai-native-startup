# Step 43 notes

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

**Done when:** On this Mac, two made-up firms each run one dream and one gate, and neither firm's lesson reaches the other. *(Option a of three worded by Claude; I picked it on 24 December 2026.)*

My first draft: "When we have first part of self improvement platform live."

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Where it stands, 25 December 2026

| Question | Answer |
| --- | --- |
| Is it live? | **Yes, the code is.** On production since 25 December, 02:21 UTC, commit `cd3a365` ([record](../step-40-plugins-and-the-directories/evidence/production-deploy-2026-12-25.txt)). Step 44's release at 13:28 UTC, commit `a8e3c32`, version `926c4317`, brought this step's two later fixes to [Ledger Desk](https://ledger-desk-prod.mr-junaid-ca.workers.dev) (the release session's report) |
| Does it run there? | The first night reported "learning kept 5, started 3, failed 0", and three weekly runs completed. That was read from the production log by the release session; the log itself is not saved here. **"Completed" doesn't show that a lesson was proposed**: a run also completes when it has nothing to read. **Since step 44's release no firm there learns**, until its budget and trial numbers are set. None are set |
| Can a user see it? | **On staging, yes: I did.** On 25 December the AI proposed a lesson from three made-up months, I approved it with my own passkey, and it came back on the month screen: "the reviewer filed lines like this to 62100" ([evidence](../step-44-releases-and-typed-tools/evidence/staging-try-out/README.md)). A scripted reviewer had passed the same path that morning ([evidence](../step-44-releases-and-typed-tools/evidence/staging-third/README.md)). On production no lesson is in use |
| Does it improve the work? | **In a simulation, yes:** the right account beside 43% to 51% of made-up lines, up from none |
| Does it need the AI? | **Not shown.** The real AI was tried on 40 made-up clients for $1.23. Counting words with plain code found as many patterns or more. The checks are what cut the wrong suggestions ([the test](evidence/value-test/README.md)) |
| Is it worth anything to a firm? | **Not known.** No real reviewer has used it |

**Still not proven or not done**

- **It took three tries on staging.** The [first](../step-44-releases-and-typed-tools/evidence/staging/README.md) was refused: the AI proposed only "fuel" for Sample Fuel Stop, and the judge called it too general. [My value test could not have shown this](evidence/value-test/README.md#the-real-ai), because all its suppliers have invented names. The [second](../step-44-releases-and-typed-tools/evidence/staging-second/README.md) was approved and then stopped, because the privacy filter took our own account code for a bank account number. Each fault was fixed in step 44 before the next try. The third passed on its first learning run.
- Every firm in production's nightly run is made up too.
- These runs show that the parts work together on a server. The months, the client and the supplier are made up, the numbers let half of a firm's months try a lesson, and in the morning run five other made-up firms were set aside because their month fell outside that half. They say nothing about whether a lesson helps a real reviewer.
- **The month screen never got the suggestion at first.** Claude wired it into the words only, so the screen's own data said there was none, and the tests read only the words. Found on 25 December in the third run's saved answer. Fixed in step 44, and the suggestion was on the screen in my own try-out.
- **Fixed and on production since step 44's release:** a supplier's name that a bank shortens is now read as the same supplier. The value test found that fault.
- **Also on production since then:** [version 2](../venture/product/docs/learning-rules.md) of my rules. One wrong answer by a reviewer no longer blocks a supplier's lesson for good; it may return after three newer months agree. The gain was 3 points where the mark asked for 4, so it counts as unclear; by month 9 it was 7 points.
- Codex read the code again on 26 December and found three points in it. They were [repaired on 27 December](#self-grade-against-the-rubric), and are on staging since that day. On production since the same day too ([record](../venture/evidence/production/release-2026-12-27/README.md)), where learning stays off.
- **The live privacy page tells about learning** ([the page](https://ledger-desk-prod.mr-junaid-ca.workers.dev/privacy), opened 26 December 2026). On 25 December it did not yet.
- **An approved suggestion that never came, on staging on 27 December 2026.** The month was asked three times, and the line a lesson was about came without its suggestion. The privacy filter reads one text at a time, over a second each, and every unsorted line of the month went through it first, so the five seconds ran out. A test with a filter as slow shows the same. Repaired in the code: only a line that a lesson names is sent to the filter, and when the time still runs out the question says so. **Shown on staging the same day**, on the same made-up firm: at 15:37 UTC three asks ran out of time and said so, and at 15:38 the suggestion of account 51100 came with its line ([record](../venture/evidence/staging-2026-12-27/last-round/README.md)). On production since 17:07 UTC ([record](../venture/evidence/production/release-2026-12-27-b/README.md)), where learning stays off.
- **Known limit: the filter can take a supplier's name for a person's.** It did with the made-up "bluefinch fuel stop", so that lesson was refused. The filter was not loosened for it: a supplier hidden by mistake costs a suggestion, a person's name let through costs more.
- Decided with step 44: a firm that leaves gets a copy of its approved lessons, and a lesson that comes back needs one reviewer's yes.
- **Left after step 44:** counting is built as a tool for the AI, and I decided to leave it off, unmeasured. The reviewer's page can't correct a test case when a supplier moves account, so such a supplier's new lesson is never offered. Codex named three more points in step 44's releases that must be fixed before a real firm's numbers are set on production ([step 44's notes](../step-44-releases-and-typed-tools/NOTES.md)).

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

## What was built *(From the code)*

| Part | What it does | Where |
| --- | --- | --- |
| Experience | One row for each client month that ended (finished, rejected or expired), plus what the reviewer answered or refused. Personal details and names are hidden first | `src/learning/experience.ts` |
| Dream | Once a week for each firm. Proposes lessons, and can't write to memory | `src/learning/dream.ts`, `dream-workflow.ts` |
| Gate | Code checks on held-out cases first, then a judge that is not the author | `src/learning/gate.ts` |
| Memory | Approved lessons of one client, with their months, version and last day | `src/learning/memory.ts`, `schema.sql` |
| Suggestion | Added to the worker's question about a line, with the months behind it. Nothing is filed by it. If it takes over 5 seconds, the question goes without it, and since 27 December 2026 says that it could not be looked up | `src/learning/suggest.ts` |

**Where the build differs from the step.** The step asks for the gate as a Promptfoo run that the Workflow starts. A Cloudflare Worker can't start a command-line program, so the Workflow runs the gate's checks as our own code. Since 27 December the gate is also a Promptfoo run (`evals/gate/`): nine made-up lessons of three made-up clients, code checks first, then the judge, each three times. It decides with the very function the Workflow uses, and a test sends all nine through both and compares the answers. It is started by a command, never by the Workflow. It uses made-up cases only, because a real firm's cases must not leave the product. The first paid run gave the expected answer 20 times out of 27. Six never ran, because the run's own cap was too low. One lesson was stopped by the judge although the list had it down as good: a line behind it held a planted instruction. The expected answer was wrong and was corrected after that run; the judge was not changed ([what happened](evidence/repairs-27-dec/README.md)). **The full repeat gave 27 of 27** the same day, for $0.0244.

**What it can't do yet**

- On this step's own code, no lesson could be approved on a server. That came with step 44 (see the top of this page).
- In this step alone, no one can approve a lesson or write a held-out case. Step 44 added the page for both. A client with no held-out cases gets no lessons.
- Haiku (proposing) and Sonnet (judging) are registered, so dreams start by themselves every week. A model is asked only for a client with three finished months.
- A model is paid once for one piece of work. If its answer is lost, or it gives none, that work waits a week.
- Only moving a line out of a holding account counts as an answer. What a person types in chat does not.
- A lesson the judge refused can be proposed again with one more month or fewer words, and nobody is told it was refused before. The approval page of step 44 should show that.
- **Known fault, older than this step and left out of it:** after a reviewer rejects a move, the same person (or the worker itself) can't propose that line again, and the message wrongly says one is still waiting. Someone else can. It is in `src/prepare/reclassify.ts`, from before this step.
- A supplier named after a person gets no lesson, because names are hidden and a hidden name is not a word.
- Everything so far is proven on made-up months. No real client has a finished month to learn from.

## The dream and the gate on two made-up firms

*(From the result files in `evidence/`.)*

**The order, plainly.** The step wants `learning-rules.md` in Git before the first dream. That did not happen: a model trial and two early runs came first, while the rules were only staged. I then committed the rules (`d8f1e9f`, text unchanged) and a fresh run followed. The fresh run does not undo the first order. The true order is in `evidence/README.md`.

**This is run 5, the one that counts.** It ran once, on commit `8525681`, after the fixes that followed Codex's review. Runs 3 and 4 gave the same results on earlier code. Run 5 also checks that each firm finds its own approved lessons, and all six were found. **The code changed after it, so on 26 December its recorded answers were played again on today's code,** with no model called: the same six passed, the same one was refused, and nothing crossed ([the replay](evidence/replay-26-dec/README.md)). The judge never read the longer lessons that today's code makes.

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

## The review and the checks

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

- **Guards broken on purpose:** 65 of 65 noticed by a test. The first time it was 32 of 35. After the repairs of 27 December it is 85 of 85 ([list](evidence/repairs-27-dec/guards-broken.txt)), with 4,648 tests passing and 1 skipped.
- **Tests, in the cloud:** together with steps 40 and 42, all 2,949 pass (959 on a real test database, 1,990 in the Workers runtime), and so do the 30 architecture checks. After the two changes of 25 December: 970 and 2,000, all passing. The failures on my Mac came from its load and one missing install, not from the code.

## The step's checklist

| Item | Result |
| --- | --- |
| Work committed, no secrets, no personal or customer data | Yes; the privacy check ran before each commit |
| Experience for every finished assignment, through the privacy step, with experience and memory in the planted-details tests | Yes (`test/learning/learning.node.ts`) |
| Memory in Neon with pgvector, with its months and its client | Yes |
| Dreaming is a Workflow and writes only candidates; memory unchanged by a dream | Yes, tested and seen in run 5 |
| `learning-rules.md` committed before the first dream | **No.** A trial and two runs came first. It can't be repaired |
| Held-out cases, code checks first, a judge that isn't the author | Yes. The Workflow runs it as our own code, and `evals/gate/` runs the same function in Promptfoo |
| One client's lesson never reaches another | Yes, tested and seen in run 5 |
| Main decision is mine, made before my AI argued | **Not in that order.** I accepted Claude's suggestion |
| Practice score | Yes, 7 of 10 |
| Reflection in my own words | Picked by me from Claude's options |
| Tag | `step-43-done`, then `step-43-done-v2` |

**A way of working, drafted for the expert** *(built 27 December, on staging since that day. On production since the same day too ([record](../venture/evidence/production/release-2026-12-27/README.md)), where learning stays off.)*. After each weekly run, plain code compares the steps in a client's case files. When three finished months left the ordinary road and went on the same way, it keeps a proposal. A command writes that as a draft document into the rulebook's record. ksor's own build took a made-up one, listed it as a draft and admitted it nowhere, so it reaches neither the worker nor the search. Only the expert can approve it. No real one exists: every month so far is made up ([a made-up example](evidence/repairs-27-dec/made-up-draft-procedure.md)).

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| All model runs of the step's learning | $0.158 | this step's `NOTES.md` |
| The value test | $1.23 | this step's `NOTES.md`, grade table |
| GitHub's connector check, three runs on 25 December | $1.54 | this step's `NOTES.md`, grade table |
| **Recorded in all** | **$2.93** | The sum of the rows above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Self-grade against the rubric

*(Graded by Claude, 25 December 2026, after a lesson was seen on staging. Before that it was 7.)*

| Part | Grade | Why |
| --- | --- | --- |
| Real evidence | 1.5 of 2 | Every run is saved, the two failed showings included. On staging I approved a lesson myself and saw it come back. The firm and its months are made up, and no real firm's reviewer has used it |
| Builds what the step asks | 1.5 of 2 | The whole path works, with step 44's page to approve a lesson and the suggestion on the month screen. No draft goes to the expert |
| Tested and measured | 2 of 2 | 2,949 tests, 65 broken guards noticed, and a value test with its marks set first, whose failures are kept |
| Honest reasoning | 0.5 of 1 | The failures are stated. The rules came after the first dream, and the main decision was Claude's suggestion first |
| Safety, isolation, privacy and spend | 1.5 of 2 | No leak found in two reviews. $0.158 for this step's learning runs, $1.23 for the value test and $1.54 for three connector checks on 25 December. When this was graded, the live privacy page didn't mention learning; it does now |
| Notes in my own words | 0.5 of 1 | My lines are in, picked from options and not written from nothing |
| **Total** | **7.5 of 10** | **Just above the pass mark of 7** |

Codex gave 5 of 10 on the code before its fixes. On 26 December it graded the step again, on commit `e76f8b1`: **7 of 10, no automatic fail.** That was before the replay above.

**Repaired on 27 December, from Codex's reading of 26 December.** In the code, with tests that failed first, and on staging since that day. On production since the same day too ([record](../venture/evidence/production/release-2026-12-27/README.md)), where learning stays off.

1. **A "no" can no longer get lost.** Two checks of one lesson now save one after the other, and a no stands whichever came first. What the privacy filter found is kept beside a judge's no too.
2. **One approval pays once.** The second person to say yes waits for the first one's lesson and gets the same one. If the first try fails, the next can start at once.
3. **A changed number is no new test case.** At least one case must differ from the old lines in a word. This reverses what I left as it was on 24 December (finding 9 above). It costs something: the page doesn't yet tell a reviewer why a lesson failed for this reason.

**Two paid learning runs on staging, the same day.** The first: $0.004278 on a made-up firm. The worker proposed "fuel stop" for account 62100. The code checks passed, and the judge refused it, because those two words could fit other suppliers ([record](../venture/evidence/staging-2026-12-27/README.md)).

The second, at 14:13 UTC, on a new made-up firm with two suppliers whose names share no word: $0.001554, with the gate unchanged. **One lesson passed**, "rivetline supply" to account 51100, and the made-up reviewer approved it with a passkey; Claude pressed the buttons. The other, "bluefinch fuel stop", was refused by the privacy filter, which took the supplier's name for a person's: a false alarm. **The suggestion did not show in the open month**, asked three times. The likely cause is time: a page waits at most 5 seconds for suggestions, and the filter reads the lines one after another. In both runs the past answers were written by a script and not typed by a reviewer ([record](../venture/evidence/staging-2026-12-27/second-learning-run/README.md), [the approved lesson](../venture/evidence/staging-2026-12-27/second-learning-run/show/3-being-tried.png)). Step 44's try-out of 25 December, on the version before, is where a suggestion in an open month was last seen. *(Later the same day, after the repair, this lesson's suggestion did show: [record](../venture/evidence/staging-2026-12-27/last-round/README.md).)*

The grade above is from before these repairs and has not been changed.

## What I would do differently

*(Claude's list for me to change.)*

- Commit the rules before any model runs.
- Test the plain rule first. It costs nothing, and it says in a minute whether the AI is needed.
- Build the page where a reviewer says yes before the weekly run, so that somebody can use what the worker learned.

## Closing interview, 25 December 2026

*Confirmed by me ("yes, reviewed all").* No real firm has used this, so each answer is a belief.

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

*After I confirmed these, the fault in answer 5 was fixed in the code (on production since step 44's release), and the real AI was tried: it did not beat counting either.*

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
- The grade is Claude's, from before Codex's second one.
- The staging showing is the Mac session's report and its saved files. Claude read the files here and did not repeat the run.
- Codex's report of 26 December is kept outside Git, so its grade and three points are written here in Claude's words.
- Three finished months are enough to propose a way of working. I chose that number for lessons and was not asked about this.
