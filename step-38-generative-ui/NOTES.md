# Step 38 notes

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

**Done when** (three lines drafted by Claude as options; I accepted all three on 24 December 2026): step 38 is done when

- a person asks one of these in Claude and in ChatGPT and gets the right screen, and the same answer in text;
- at least 17 of 20 test questions get the right parts, and I can explain every miss;
- nobody can make a screen show a client they aren't assigned to, and I've seen that test fail when its guard is removed.

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## Where it stands (24 December 2026)

On staging since 24 December; production did not have it then. *(Added 26 December 2026: it is on production since 25 December 2026 at the latest, version `a7ba3d74`, [deploy](../step-40-plugins-and-the-directories/evidence/production-deploy-2026-12-25.txt).)* Six paid or deploy steps were made that day, each with my yes: two staging deploys, two runs of the twenty questions and two recordings, about $1.37 in all.

| Part of the step | Now |
| --- | --- |
| Questions firms ask | Eight guesses by Claude in [`parts.md`](../venture/product/docs/parts.md). No real firm has used Ledger Desk, so there are no real requests. 25 December 2026: still guesses and still untested; how each one would be tested is in [`guesses-to-test.md`](guesses-to-test.md) |
| The main decision, which parts | Six parts (C): I accepted every question on 24 December. **Final pick: six, kept** after Claude's argument against it ("Everything makes sense and approved"). The reason, drafted by Claude and confirmed by me, is in the [decision log](../venture/docs/decision-log.md) |
| Six shared parts and `show_dashboard` | Built on this computer: `src/dashboard/`, `src/tools/dashboard.ts`, `web/screens/dashboard/`. The first four are in every option put to me; the trend and the ranking came after my pick |
| Status view of the month screen | Drawn with the same parts |
| Trend and ranking tests | Written first: 12 failed ([list](evidence/trend-ranking-failing-first.txt)), then all passed |
| Tests | Written before the tool ([15 of 30 failed first](evidence/tests-failing-first.txt)). The other 15 passed only because the tool did not exist, so each of the 32 guards was also removed on purpose, and a test noticed every time ([result](evidence/guards-broken.txt)) |
| Keyboard, announcements, a phone's width | Checked in a real browser with made-up data ([result](evidence/dashboard-usable.txt), [pictures](evidence/screens/)). No screen reader was run |
| Full tests, 24 December 2026, on the final code, joined with steps 36 and 37 and step 35's fix | All 1,917 Workers tests and all 842 database tests pass; the typecheck and the architecture check pass |
| Second AI review | Codex found nine faults on 24 December: eight fixed, one explained on the screen ([review and fixes](evidence/codex-review.md)) |
| Twenty test questions | Drafted by Claude in `evals/intents.jsonl`, approved by me on 24 December. They run on their own (`CONNECTOR_SET=intents`), so the release rule I set in step 34, 38 of 40, does not change. **First run, 24 December: 14 of 20, below the bar of 17** ($0.30, [report](evidence/intents-run-1.md)). In three (d08, d16, d17) the AI asked a plain tool once for each client instead of showing one screen. In three (d10, d13, d15) "mock samples" could mean both `mock_sample` and `mock_sample_2`, and it showed both. I kept the questions as they were, and only the tool's description was changed. **Second run: 17 of 20, exactly at the bar** ($0.28, [report](evidence/intents-run-2.md)). The three plain-tool misses are fixed. d13 and d15 still show both sample clients, and d04 is a new miss: it showed two rankings where a comparison was expected. One run each, so a third could land on either side of 17 |
| **Questions nothing was tuned on, 27 December 2026** | **19 of 20 right; 17 were needed** ($0.71, [plan](evidence/unseen/PLAN.md), [report](evidence/unseen/run-1.md)). Each was asked three times on staging, and 57 of 60 answers were right. The one miss, u09, missed all three times: for "show me mock sample 2 spending, november against october" the AI gave the comparison in words and opened no screen. Nothing was changed because of it. An AI (Claude) wrote the questions and the right answers, after reading the twenty above. They are not an expert's or a customer's. They stay in the evidence folder, beside step 34's set and not yet inside `evals/` |
| Which tool the AI picks | 18 of 20 right on the final wording ($0.40), and 19 of 20 before the wording changed ($0.40). Misses: `t15`, told the answer to an open question, the AI looked at the month first instead of saving the answer; `t07`, for one client's fuel in one month it opened a dashboard figure instead of the plain answer |
| Staging | Deployed on 24 December with my yes ([record](evidence/staging-release.txt)). Every part answers for two made-up firms, and another firm's client refuses the whole screen ([result](evidence/staging-dashboard.txt)). The older tools still match the oracle ([result](evidence/staging-oracle.txt)) |
| **Slow with many clients** | Three clients took about 6 seconds. Twenty would take about 28, worked out and not measured. Most of it is reading one client's month, which already took 3 to 4 seconds in `what_needs_me`. **My decision:** fix it before a firm with more than eight clients starts, and look at it again at step 51 (27 December) |
| Practice questions | 10 of 11, below |
| Claude and ChatGPT | Five questions in each on 24 December: the right kind of screen every time, and another firm's client refused ([what we saw](evidence/apps-look.md), [Claude](claude.png), [ChatGPT](chatgpt.png), [text alone](text.png)). Four things found, none fixed. In Claude Desktop I saw the dashboard and the month screen open ([picture](claude-desktop.png)); the dashboard came only after a restart |

## Production

The step asks for no production release of its own. This one also carries step 35's, as I asked. The order and every point that needs my yes are in [`release-plan.md`](release-plan.md).

**A fix that belongs to step 35 travels in this step's commit**, with my ok: the status page said "not answering properly" once there were 32 firms, because it asked them one after another. Its seven files, tests and proof are step 35's ([what happened](../venture/product/docs/load-report.md#what-we-found-an-hour-later-the-status-page-itself)).

## What waits for me

1. The commit and push, then the pull request.

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| Two runs of the twenty questions and two tool-choice recordings | about $1.37 | this step's `NOTES.md`: "about $1.37 in all" |
| Added 27 December 2026: the 20 unseen questions, three times each | $0.71 | [report](evidence/unseen/run-1.md) |
| **Recorded in all** | **about $2.08** | The rows above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf round: self-grade against the rubric (by Claude, before the close)

Claude's self-grade, one round: 7 out of 10.

| Rubric line | Points | Evidence, and what is missing |
| --- | --- | --- |
| Real evidence, 2 | 1 | Real runs in Claude, in ChatGPT and with a real model. The firms and clients are made up, and the eight questions behind the parts are guesses |
| Builds what the step asks, 2 | 1.5 | The six parts, the tool, the text answer and the pictures are there. The twenty questions run beside step 34's forty, not inside them. In Claude Desktop only two screens were opened |
| Tested and measured, 2 | 1.5 | Every test passes, 32 of 32 broken guards noticed, 17 of 20 on the second run, which is exactly the bar. Twenty clients were worked out, not timed |
| Honest reasoning, 1 | 0.5 | Claude's argument against my pick, the failed first run and the misses are written down. I saw options before I chose, and the reason is Claude's draft, confirmed by me |
| Safety, isolation, privacy, spend, 2 | 2 | One client that isn't mine refuses the whole screen, in tests and in both apps. The screen approves, posts and signs nothing. Every paid run had my yes and a cap |
| NOTES in my own words, 1 | 0.5 | My three lines are there. The first is close to the step's own list, and the last is one of Claude's options |
| **Total** | **7** | A pass at 7, with nothing to spare |

## Closing interview, 24 December 2026

Claude's five questions. The answers are my picks. No firm has used Ledger Desk, so each one is a belief.

1. *When does a bookkeeper need this screen, and what do they do today?* "Monday morning: they open each client's books one by one to see who is behind." And: "Near the month-end deadline: they keep a spreadsheet of who is done."
   Claude's pushback: a spreadsheet of who is done is free and already works. We have to beat it, not nothing.
2. *Who has it more, three clients or twenty?* "Three: a small firm has no system at all."
   Claude's pushback: this argues against answer 1. Opening three clients one by one takes minutes, and the pain in answer 1 grows with every client. If three is right, this screen saves little, and the slow board at twenty matters less.
3. *Why you?* "I can build and change it quickly, but I need a bookkeeper to tell me what matters."
   Claude's pushback: speed only helps once that bookkeeper exists, and nobody is named yet.
4. *Which guess would you test first with a real firm?* All three, in this order: which clients are behind this month, what is still open and for whom, who has the least cash.
   Claude's pushback: the order is clear, but not what answer would make me drop a part.
5. *What happens at a firm when the wrong screen opens?* "They stop trusting it after the second time."
   Claude's pushback: 3 of our 20 questions went wrong. At that rate someone asking ten questions a day could reach the second time within two days. So 17 of 20 passes the step and may not keep a firm.

**What we agree on**

1. The screen is for seeing which clients are behind, on a Monday or near the deadline.
2. The AI picks the parts, and our server fills in every figure.
3. The first thing to test with a firm is "which clients are behind this month".
4. Two wrong screens may be enough to lose a firm's trust.
5. A bookkeeper has to tell us what matters, and we don't have one yet.

**The three biggest unknowns:** whether a firm with three clients needs this at all; whether it beats the spreadsheet they already keep; and how many wrong screens a real firm accepts.

## Where this differs from the step

I asked Claude to "do all and draft to get approvals where needed". So Claude drafted the questions and the options for the parts before my pick, where the step asks for my pick first. Claude gave no recommendation with them, and built only what every option needs.

## Practice questions

Practice: 10 of 11 (24 December 2026, scored by Claude from the answer key).
Missed: question 10, Domain 4 (4.9 MCP Apps and Generative UI). I put the list of data queries first and the parts third; the key has parts, then data, then the dashboard, then the eval. Read again: Key concepts.

## What we would do differently

*Drafted by Claude, confirmed by Muhammad on 27 December 2026.*

We would time the board as soon as it first worked, and fix the speed before adding more parts. We put that off, and it stayed slow until step 51.

## My three lines (mine to write)

- What I learned: three kinds of screens (fixed, approved parts, open) and when each is safe, and how to let the model choose and arrange parts from an intent, while the server fetches the data.
- What was hard, and how I got past it: It was hard to decide whether to rebuild the slow screen now or later. We decided to build them later at 51 as now we already have the core functionalities live.
- What I will learn next (a number and a date): On 27 December I will learn why the board takes 6 seconds for 3 clients, and bring it under 3.

*(Note by Claude, 27 December 2026; the lines above are unchanged. The speed part is met on staging: the board for three clients took 1.8, 1.6 and 1.8 seconds on 26 December, against 6.1 just before ([measurements](../step-47-enterprise-ready/evidence/status-board-staging.md)). The cause Claude found is that the board read the database separately for each client, 131 times for three clients ([the count and the plan](../step-51-capstone-demo-day/status-board-speed-plan.md)). Production's time was not measured.)*

## Assumed by Claude

- My last line is one of three Claude offered after my own first version, and I took it word for word.
- "Your remaining makes sense all good" confirms the four drafts Claude had listed: the table above, the release plan, the founder journey table and its one line, and the parts list with its row in the tools page.
- The two-day figure assumes a firm's questions go wrong as often as our twenty did, evenly spread.
- I answered the practice questions without looking at the key.
- "All accepted" means choice C and all three "Done when" lines.
- "Do all" covers drafting, building and free tests, not a deploy or a paid run.
- The self-grade table is this step's one Gilsdorf round; its heading was renamed on 25 December 2026 to say so, with the points unchanged.
- 27 December 2026: "under 3" in my last line is read as seconds on staging, for the board of three clients, which is what step 47 measured.
- 27 December 2026: the unseen questions' pass mark, 17 of 20 with two of three answers right, was Claude's pick before the run. Putting the questions into `evals/` is left until after the release, because a change there starts a paid check.
- 25 December 2026: [`guesses-to-test.md`](guesses-to-test.md) is Claude's draft. The number of conversations and the rule for dropping a part are left open in it.
