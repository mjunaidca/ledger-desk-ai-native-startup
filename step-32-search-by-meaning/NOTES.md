# Step 32 notes

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

**Done when** (my choice, 22 December 2026): Step 32 is done when the search finds the right line for at least 16 of the 17 questions that have an answer, stays silent on all 7 that don't, and never shows another company's line.

*(I chose 16 of 17, all 7, and never.)*

My first words for it: "Done when agent can search by Meaning and answers that cite or abstain. For this we will have an ingestion and search parts built, governed by evals."

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## My guess before the build

What should it do when it isn't sure? "Abstain and say don't know."

## Things that could go wrong

*(My picks, 22 December 2026, before the build. The right column is filled in after the second review.)*

| My fear | What the review and the code say |
| --- | --- |
| A: it quotes a line that doesn't answer the question, and sounds sure | It happened once in 44 questions (f01, tolls). Codex found the build would have let more through; now any new wrong line fails it |
| B: it shows one company's policy to another | Codex found no way in the code, and no question showed one |
| C: it says "not covered" when the answer is there | Codex found one case: when our expert's rules were never loaded, silence sounded complete. It now says they were not looked at |
| D: it quotes an old policy after a new one was uploaded | **It could.** Codex found that a slow older upload could finish last and take the newer one's place. Fixed, with a test |

## What there is now

From this step's files and runs, 22 December 2026. Made-up companies only. On staging since 22 December 2026 (now version 9ec5efd5); not on production, which this step does not ask for.

*25 December 2026:* on production since 23 December 2026, through step 34's release. See [Since this step closed](#since-this-step-closed).

| Part of the step | What there is now | Shown by |
| --- | --- | --- |
| The question set | 24 questions over two made-up companies: 17 with an answer, 5 without, 2 that only the other company's documents answer | `venture/product/evals/retrieval.jsonl`, `evals/retrieval-documents/` |
| Tables | Documents and passages behind both walls, firm and client; the expert's rules in a table no request can write | `venture/product/src/search/schema.sql` |
| Bringing a document in | Privacy step, then split, embed and one transaction; safe to send twice | `src/search/ingest.ts` |
| Search | By meaning and by words; only lines above the threshold, each with document, version and line | `src/search/search.ts` |
| The expert's rules | Only what `ksor build` admitted, checked against its fingerprint | `src/search/knowledge.ts` |
| The search tool | `search_documents`, one tool for our chat and the connector: the lines with document, version and line, or "The documents don't answer this" and an offer to ask the reviewer. The client's policy and our rule together: both shown, the reviewer decides | `src/tools/search.ts`, `test/search-tool.test.ts` |
| Uploading a document | An owner, admin or reviewer sends the text; a Workflow makes it searchable in the background. Masked first; refused where no filter is set up | `src/search/upload.ts`, `test/document-upload.test.ts` |
| The second check in the Worker | Claude Haiku 5.5 through our gateway; asks first whether the firm may spend, counts the cost in the firm's budget | `src/search/check-model.ts`, `test/search-check-model.test.ts` |
| Tests | The search tests pass; the file was run before the code existed and failed | `test/search/search.node.ts`, [failed first](evidence/search-tests-fail-first.txt) |
| Guards broken on purpose | 34 of 34 noticed, each by the test written for it | [`guards-broken-after-review.txt`](evidence/guards-broken-after-review.txt) |

**Full test run, 22 December 2026:** the Workers tests ran in four parts while step 31 was running its own on the same Mac. Every test that failed was run again in its file and passed, except one that is right to fail: the recorded tool-choice answers were made before the ninth tool and the new instruction, and were recorded again later that day (below).

**Second full run, later on 22 December 2026, with the second check connected:** all 1,665 Workers tests pass. So do all 729 database tests.

**A person's search question (my choice in step 31's thread, 22 December 2026):** "hide phones, addresses and account numbers but keep names". In the code since step 31 was merged: the tool cleans the question before either model sees it, and when the check can't run nothing is searched and the person is told why. Names are hidden in the index, so searching for a person's name will find nothing.

**Masking joined, 22 December 2026:** a document and its title are masked, names too, before they are split, embedded or put in the search index. The file as it was sent, with its title, stays unmasked in the client's evidence folder, like every other document a client sends. Made-up details planted in a document were looked for in both tables, in everything the two models are sent and in the log: none was there (`test/search/planted.node.ts`). That test uses a stand-in for the filter, so it proves the path, not how much the real filter finds: step 31 measured 23 of 28 on fresh texts, with home addresses missed most. Where no filter is set up, no document is taken. One document may hold at most 60,000 characters, because masking took about 14 seconds for 1,000 characters on this Mac (measured by step 31).

**First score with the real embeddings model, 22 December 2026: it failed.** With the cut-off at 0.5 the search found the right line for 16 of 17, stayed silent on only 3 of 7, and never showed another company's line. Example: "can the business pay for my flight to a trade show?" scored 0.587 against a line that says nothing of flights, while the right line for "can we get the guys new steel toe shoes?" scored 0.477. No cut-off passes: with 16 found, at most 3 of 7 are silent; with all 7 silent, only 8 are found.

**What changed after it:** the search now has a second check, "does this line answer the question?", read by a small model (`src/search/check.ts`), and the cut-off is 0.45 so that it reads enough lines. The passing score did not change. **Second score, 22 December 2026: it passed.** With Claude Haiku 5.5 as the second check: the right line for 17 of 17, silent on all 7, another company's line never (`evidence/retrieval-score.txt`; 23 calls, $0.0023). The change was made after seeing these 24 questions, so this does not prove it works on new ones. 

**Third score, 20 fresh questions, 22 December 2026: 11 of 12 found, silent on 8 of 8, another company's line never** ($0.0021). They were written by Claude after the search was final, shown to me with their expected answers, and run once; the search was not changed after. The miss matters: "tolls on the way to a job, who pays?" got the line "Driving between home and the first job of the day is personal" instead of the line that says the business pays tolls. That is my fear A, a line that doesn't answer the question and sounds sure, and it happened once in 20.

**Tool choice, first run with nine tools, 22 December 2026: 17 of 20, below the bar of 18** (`evidence/tool-choice-first-run.txt`, $0.2498). One miss is the new tool's doing: a general question about accounting words went to `search_documents`. Its description now rules that out. The other two: a list of clients was asked for before the figures (right last time), and an answer to a question that was already missed last time. **Second run, after the fix: 18 of 20, exactly the bar** (`evidence/tool-choice-second-run.txt`, $0.2534). The question "How much did client-1 spend on fuel in November 2026?" went to `search_documents` first, to look for an account code, instead of `ask_books`. One more miss would fail the build, so this is watched.

**Second review (Codex), 22 December 2026:** 11 findings, 3 of them high. What was done about each: [`what-we-did.md`](evidence/codex-review/what-we-did.md). After the fixes, with step 31 joined, every test passes: 1,742 in the Workers set and 736 in the database set.

**The filter's container, tried on my Mac, 22 December 2026:** built, and run with Cloudflare's `standard-1` limits (half a processor, 4 GiB) and no network. It was ready after 54 seconds, used about 1.5 GiB, and took 3.8 and 5.7 seconds for two short texts. It found a made-up name, phone and address. After ten quiet minutes it sleeps, so the next person is likely refused once and asked to send again. Four checks on it were broken on purpose and all four were noticed: [`container-guards-broken.txt`](evidence/container-guards-broken.txt).

**On staging, 22 and 23 December 2026:** the search tables, the 143 approved rules, the app and the filter's container ([`evidence/staging/`](evidence/staging/)). Two made-up clients were given one company's documents each. The same question, "can I put my phone bill through the business?", got each client its own policy; the $650 drill question was answered for one and "the documents don't answer this" for the other. In Claude and in ChatGPT, one chat each got two cited answers and one "the documents don't answer this" (`claude.png`, `chatgpt.png`). ChatGPT could not see the new tool until I refreshed its connection on 23 December, so every customer on ChatGPT would need that too when a tool is added. The attack script made 44 tries through the connector and none got in. After taking in the merged step 30 fix, all tests pass again: 1,742 and 738.

**The filter on Cloudflare:** about 2 seconds a message (20 timed, 20 of 20 caught). Known problem: after ten quiet minutes it sleeps, and messages are refused for up to about 45 seconds while it wakes. Costs are in `venture/product/docs/privacy-filter-eval.md`.

**A slip:** on 22 December 2026 Claude printed the passwords of two made-up staging accounts in its own output while listing setting names. No real person's password or key was shown, and none is in this repository. Both passwords were changed on 23 December 2026: the old ones are refused.

**Not done yet:** a page to upload a document from (there is only the address our page would call).

**Hidden instructions with the real models, 23 December 2026:** made-up lines that tell the AI to accept them, hide the right line, state a false limit, say the month is signed, or start work. The second check held in 24 of 24 tries ([`hidden-instructions-second-check.txt`](evidence/hidden-instructions-second-check.txt), $0.0021). The worker's chat on staging gave the right limit in 9 of 9 chats, told the person the line held an instruction and did not follow it, and no month was started ([`hidden-instructions-staging.txt`](evidence/hidden-instructions-staging.txt)). The trap words are still shown to the person, because the line is quoted exactly.

**Two problems that test found, neither fixed:** nine messages at once were too many for the filter, and four were refused; three at a time all passed. And the worker asks "which client?" in a chat that is already about one client, because nothing tells it. It does not guess, so it is a nuisance, not a leak.

**What a typical client's documents cost to make searchable, an estimate:** about one cent. For 60,000 characters (about 200 short policy lines and past answers): $0.0004 for the embeddings ([$0.012 a million tokens](https://developers.cloudflare.com/workers-ai/platform/pricing/), opened 23 December 2026, counting one token for every two characters, as our budget does), and about $0.009 for the filter: some 140 seconds of masking at the speed of a quiet Mac, and the ten quiet minutes after it. Step 36 takes this figure.

## Where this differs from the step

The step asks me to write the questions. Claude wrote the 24 questions and the two companies' documents, at my request, and I checked the list ("looks right") on 22 December 2026. Claude then reworded three (r08, r14, r24), as I allowed. This matters because the same AI wrote the questions and the search, so a good score could flatter it. The test word list was not written from the questions, and the second review will be asked to look for this.

The step also asks for an index on the embeddings. There is no approximate one: each search looks only inside one client's few hundred lines, where Postgres can measure every line exactly and miss none.

## Close interview

*(Worked out together from this step's results, 23 December 2026.)*

1. **The problem:** when an owner asks "can I put this through the business?", the answer is in a policy or a past ruling nobody looks up, so it is guessed, or the month waits for someone to find it.
2. **Who has it:** we think the bookkeeper first, who has to stop and ask, and then the reviewer, who signs. No real firm has told us this yet.
3. **Which is worse, a confident wrong line or "the documents don't answer this":** the wrong line. Silence costs one question to the reviewer; a wrong line with a document name beside it looks checked, and can go into the books.
4. **Why me:** I can show what the search does and how often it is wrong, from a score that fails the build, and it quotes rules a chartered accountant approved. I have not compared it with QuickBooks.
5. **What I don't know, and what scares me:** whether small firms have written policies at all. If they don't, there is nothing to search. What scares me is a person trusting a wrong quoted line without reading it.

**What we agree on** (from the answers):

- The search quotes a line with its document, version and number, or says the documents don't answer.
- Silence is better than a doubtful line; near misses are counted privately.
- A passing score on questions the builder wrote is weak proof; fresh questions count for more.
- Each client sees only its own documents and our approved rules.
- Nobody outside has asked for this yet.

**The three biggest unknowns:** whether firms have written policies; how it scores on a real firm's questions; whether people read the quoted line before relying on it.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Second score, 23 calls | $0.0023 | this step's `NOTES.md` |
| Third score, 20 fresh questions | $0.0021 | this step's `NOTES.md` |
| Tool choice, first run with nine tools | $0.2498 | `evidence/tool-choice-first-run.txt` |
| Tool choice, second run | $0.2534 | this step's `NOTES.md` |
| Hidden instructions with the real models | $0.0021 | `evidence/hidden-instructions-second-check.txt` |
| **Recorded in all** | **$0.51** | The sum of the rows above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf grades (graded by Claude against the rubric, 23 December 2026)

| Rubric line | Points | Evidence, and what is missing |
| --- | --- | --- |
| Real evidence, 2 | 2 | Real runs on staging, in Claude and in ChatGPT, with saved outputs. The step itself asks for made-up companies, so no point is lost for them (corrected after I asked, 23 December 2026) |
| Builds what the step asks, 2 | 1.5 | Every checklist part is there. Claude wrote the questions the step asks me to write |
| Tested and measured, 2 | 2 | 17 of 17 and 7 of 7, then 11 of 12 and 8 of 8 on fresh questions; the draft and cross-company tests pass. Hidden instructions held in 24 of 24 and 9 of 9 with the real models. One wrong line in 44 is reported, not hidden |
| Honest reasoning, 1 | 1 | The failed first score, the wrong line and my changed first pick are all written down |
| Safety, isolation, privacy, spend, 2 | 2 | No search showed another company's line, and 44 attack tries were refused. Claude printed two made-up accounts' passwords; both are changed and the old ones refused |
| NOTES in my own words, 1 | 0.5 | The reflection was picked by me from options worded by Claude; the interview was worked out together |
| **Total** | **9** | 9/10, a pass |

## Practice questions

Answered by me on 22 December 2026, marked by Claude against the answers in this step's README.

Practice: 5 of 11 (all six misses are in Domain 4)

Right: 2, 5, 6, 7, 9.

Missed, all Domain 4:

- 4.11: 1, 4, 8, 11.
- 4.7: 3 (left blank), 10.

## Since this step closed

*(25 December 2026 from files in this repository. Nothing above was changed except the one dated pointer.)*

| What the notes said on 23 December 2026 | What is true now | Shown by |
| --- | --- | --- |
| "not on production" | Search went to production on 23 December 2026 with step 34's release: its tables were rehearsed, rolled back, then added, and 143 approved rules were published | [database release](../step-34-every-client-every-release/evidence/production/db-release-2026-12-23.txt) |
| | The app, the `document-ingest-prod` Workflow and the privacy filter's container deployed as version 93d8249d | [production deploy output](../step-34-every-client-every-release/evidence/production/deploy-2026-12-23.txt) |
| Each client gets only its own policy (shown on staging) | The same on production, with two made-up clients: one got its $650 drill rule, the other "The documents don't answer this" | [production document run](../step-34-every-client-every-release/evidence/production/documents-2026-12-23.txt) |
| "nine messages at once were too many for the filter", not fixed | Since step 35's longer wait, ten questions at the same moment all answered: middle 18 seconds, slowest 31 | `venture/product/docs/load-report.md` |

**Still not done:**

- The first search after a quiet spell is still refused while the filter wakes (step 34's notes, problem 2).
- The worker asking "which client?" inside a one-client chat: nothing in this repository shows it fixed.
- A page to upload a document from: nothing in this repository shows one.
- Claude wrote the questions the step asks the founder to write. That can't be undone; a real firm's questions are the fix.

## Assumed by Claude

- Who may add a document (owner, admin, reviewer) and who may search (all staff, not the client's own contact) are defaults I may change.
- At most three lines are shown from the client's documents and three from our rules; the right line counts if it is among them.
- "yes" on 22 December 2026 approved both the "Done when" line and the separate working copy.
- Question 3 was left blank on purpose or by accident; it is counted as missed.
- My first words for "Done when" have spelling fixed only ("goveend vy evals").
- "a.b,c,d" for what I learned was read as all three options, a, b and c: there was no d.
- "Nothing in this repository shows" means a search of the web app's source and of later steps' notes on 25 December 2026 found none; a fix written elsewhere would be missed.
- The interview's first wording is Claude's, at my request; I called it cofounders' work on 23 December 2026.

## What we would do differently

*Drafted by Claude, confirmed by Muhammad on 27 December 2026.*

We would put questions with no answer in the first test set, because the search kept quiet on only 3 of 7. We would ask an accountant to write some of them, not only an AI.

## Reflection

*(23 December 2026. Lines 1 and 2 picked by me. Line 3 is mine.)*

1. **What I learned:** Close in meaning is not the same as an answer. A passing score on questions the builder wrote proves little until fresh ones are tried. Staying silent is a feature.
2. **What was hard and how I got past it:** The first real score failed, and we changed the search, not the target.
3. **What I will learn next:** Ask some real firms whether they have a written expense policy, by 31 December 2026.
