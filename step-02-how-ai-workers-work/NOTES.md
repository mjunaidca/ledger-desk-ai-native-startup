# Step 2: How AI Workers Work

**Done when** venture/toolkit/tiny-worker/ ran once for real on the query "Suggest a category for the bank line 'METRO FLOUR SUPPLY 4,250.00 DR' and say why", trace.json shows each step in the agent loop, including model calls (what it got in input and output) and tool calls, and the tokens and cost of each call, trace.json is committed with no key in it, npm test passes with no key including a test that stops at the turn cap (five turns), the Console workspace has a $5 spending limit, and NOTES explains the six words in my own words, written in my own words in this NOTES.

**Status (9 December 2026):** tagged `step-02-done` (commit f97a4d6, 3 December 2026). One real run, 2 model calls, $0.000249; 5 of 5 tests pass with no key, and the turn-cap test fails when the cap is broken. All three review rounds are closed, including the "What I learned" line (round 3). Practice questions: 9 of 10, answered after the tag. No defence is due in this step. Open: nothing.

**Tags (checked on the fork, 25 December 2026):** `step-02-done` is on commit f97a4d6 (3 December 2026). A later tag, `step-02-done-v2`, is on commit 20dd286 (10 December 2026), which holds the practice record below.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Console spending limits

- Workspace `learn-ai-native-startup`, made for this academy only. Its monthly spend limit is $5. The key for this step is created inside it.
- The organization's monthly spend limit is also $5, so even a key in another workspace can't spend more than $5 a month.
- Two limits: the workspace limit caps this academy's key; the organization limit caps everything. Both reset on 1 January 2027 (UTC).
- Evidence: [workspace and organization limits, both $5](screenshots/console-workspace-limit-5.png), [organization limit $5](screenshots/console-org-limit-5.png), [workspace created](screenshots/console-workspace-created.png). $0.00 spent before the first run.

## The real run and the tests

- Real run, 3 December 2026, Claude Haiku 5.5, task "Suggest a category for the bank line 'METRO FLOUR SUPPLY 4,250.00 DR' and say why": stopped `answered` after 2 calls, total $0.000249. Answer: 5010 Flour and Dry Ingredients (cost of goods sold). Full record in [trace.json](../venture/toolkit/tiny-worker/trace.json); no key in it.
- Call 1: 593 tokens in, 57 out, asked for `lookupCategories`, 3.4 s. Call 2: 1,004 in, 121 out, answered, 1.8 s. Call 2 reads more because every call re-sends the whole conversation, including the tool's result.
- `npm test`: 5 of 5 pass with no key: the tool called once for sunrise-bakery, its result sent back, a stop on `answered`, a stop at the turn cap (5 calls), and a stop at the cost cap.
- The turn-cap test fails when the cap is broken: with the loop changed to allow 6 turns, `npm test` reported "expected 6 to be 5" (1 failed, 4 passed); with the cap restored, 5 of 5 passed again (3 December 2026).
- Known limit: the cost cap is checked after each call, so one call can overshoot it (about $0.001 at most with Haiku and max_tokens 2,000). I chose not to add a worst-case check before each call yet; see venture/docs/decision-log.md.

## Co-founder check

Five multiple-choice questions on 3 December 2026, all five answered correctly: who runs a tool (our code, not the model), why call 2 read more tokens (every call re-sends the whole conversation), what an MCP server changes (any AI app can use the same tool), what the tiny worker lacks to be an AI Worker (memory, surviving a crash, a reviewer, a defined job with a cost per result), and what I can honestly promise an owner today (a suggestion with a reason, from their own chart, that they approve). Limit: each card showed Claude's pick, so this checks recognition, not recall; the six words below, in my own words, are the stronger evidence.

## The six words

My own words, rewritten after this step's run (3 December 2026). Claude joined my short answers into sentences. In 5 and 6, at my request, Claude added the points from my co-founder quiz answers (what MCP changes; memory, surviving a crash, a reviewer, a cost per result). From step 0, two corrections: a tool is run by our code (3), and MCP is adopted by most major labs, not all (5).

1. **A model call:** Each call sends instructions, tools and the whole conversation so far, and gets back text, or a request for a tool, and a stop reason.
2. **A token:** This is the currency of LLMs, as they convert text/images to tokens and then predict the next token. Because every call re-sends everything, a run's cost increases with each turn.
3. **A tool:** This is an action an agent can ask our code to run, from the list of available tools we give the agent
4. **An agent loop:** Our code calls the model, runs any tool it asks for, sends the result back, and repeats until the goal is met, the turn cap hits, or the cost cap hits.
5. **An MCP server:** An MCP server ships a set of tools and can include prompts/resources as well. It is an open standard adopted by most major AI labs and shipped in agent SDKs. Now the agent loop calls the MCP server with the tool name and its input, similar to a local tool call. What it changes: the same tool can be used by Claude, ChatGPT and our own worker.
6. **An AI Worker:** An agent loop plus governance, controls, the ability to run 24/7, well-defined scopes, memory, surviving a crash, a human reviewer, and a defined job with a cost per result. My tiny worker has controls (the 5-turn cap and the $0.05 cap) but lacks memory, surviving a crash, a reviewer, and a defined job with a cost per result.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| One real run of the tiny worker, 2 model calls | $0.000249 | this step's `NOTES.md` and `venture/toolkit/tiny-worker/trace.json` |
| **Recorded in all** | **$0.000249** | The row above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf grades

End-of-step review, 3 December 2026. Grades out of 10: correctness / safety, isolation and privacy / clarity.

| Round | Grades | Evidence and what changed |
| --- | --- | --- |
| 1 | 9 / 9.5 / 8.5 | Real run answered 5010 in 2 calls for $0.000249; 5 of 5 tests pass with no key; the turn-cap test fails when the cap is broken. No key in any tracked file; `.env` ignored; key scoped to the academy workspace, expiring 2 January 2027. Gaps: the six words kept two errors from step 0, the Done when said "written fresh", and the worker had no README for a reader. |
| 2 | 9.5 / 9.5 / 9 | The two errors corrected, the Done when matched, and `venture/toolkit/tiny-worker/README.md` added (how to run, files, stop reasons, known limit). Still open: my "What I learned" line is a list of topics, not one insight. (Closed in round 3, next row.) |
| 3 | 9.5 / 9.5 / 9.5 | A second review found gaps round 2 missed, so round 2's 9.5 for correctness was too generous. Fixed: model call, token, agent loop, MCP server and AI Worker rewritten in my words from this run (cost grows each turn; three stops; any AI app can use the same tool; memory, surviving a crash, a reviewer, a cost per result). "What I would do differently" made concrete. "What I learned" now says why it covers workspaces, not the agent loop (I knew the loop before). |

## What I would do differently

I will set up the workspace and make all choices before the build brief.

## Practice questions (answered 4 Dec 2026, after the tag)

Answered on my own, no AI, before opening the answers. Claude placed my letters and scored them against the answer key (letters and domain lines only).

My answers: 1 D, 2 C, 3 A, 4 B, 5 C+D, 6 A (guess), 7 A, 8 C, 9 D, 10 A
Practice: 9 of 10 (1 D, 2 C, 3 A, 4 B, 5 C+D, 6 A, 7 A, 8 C, 9 D, 10 A)
Score: 9/10 (right but guessed: 0)
Missed: Q6 (my guess). Domain 1 (1.3)

## Assumed by Claude

- 25 December 2026, layout only: "Done when" moved to the top unchanged, and the "Practice:" line added from the answers and score already recorded above it.
- The two tag lines come from reading the fork's tags on 25 December 2026; the tagged commits' own contents were not re-read.
- The test counts in "The real run and the tests" are as of 3 December 2026; later steps added files to `venture/toolkit/tiny-worker/`, and the tests were not re-run for this layout change.

## Reflection

- What I learned: I didn't know about workspaces this morning, and now I know them well. I knew the agent loop well before this step, so it was revision for me.
- What was hard, and how I got past it: Setting the Console limits was hard: I saved $200 by mistake; I got past it by checking each screenshot until both limits showed $5.
- What I will learn next on my own: I will write 3 more briefs, each graded 8/10 or higher, by 5 December 2026, in step 3.
