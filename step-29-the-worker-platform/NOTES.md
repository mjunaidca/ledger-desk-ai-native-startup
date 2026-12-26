# Step 29 notes

**Production:** https://ledger-desk-prod.mr-junaid-ca.workers.dev · **Staging:** https://ledger-desk-staging.mr-junaid-ca.workers.dev

**Done when** (my choice): Step 29 is done when, by 24 December 2026:

1. a worker alone in a month is refused any tool outside its list, client data never reaches an AI company I didn't allow, and I can show both tests failing first and then passing;
2. a firm's own software gets its finished month with a key, the same key gets nothing from another firm, and I can show both calls;
3. a cheaper open model does one job as well as Claude on the same tests, it is refused any job it hasn't passed, and I can show the cost for each job done right.

*(Three options; I chose all three, 21 December 2026.)*

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.**

## What we did

From this step's files. On staging and on production since 21 December 2026, with made-up firms only.

| Part of the step | What there is now | Shown by |
| --- | --- | --- |
| Policy | One page: the worker's two sets of keys, three data stamps, which AI company may see which | [`platform-policy.md`](../venture/product/docs/platform-policy.md) |
| Workers in a register | One versioned worker with a chat place and a month place; each can be paused on its own | `src/platform/`, [owner's page](evidence/owner-page/) |
| Contract on every tool call | Alone in a month, a tool outside the list, another client or another month is refused | [guards broken on purpose](evidence/guards-broken.txt) |
| Models | A register with price, limit, data and jobs passed; a router; every call through AI Gateway | the same file |
| Routing report | Calls and cost by worker, model, job and data, with every hand-over between models | `scripts/weekly-report.sh --routing` |
| Third door | Company keys, nine tools, an OpenAPI page, a signed `close.ready` message | [`openapi.json`](../venture/product/docs/openapi.json) |
| Open model trial | Run: no cheaper model did the job as well as Claude Sonnet | [`model-trial.md`](../venture/docs/model-trial.md) |

## Three things that could go wrong

*(Worded as two sets; I picked set B, 21 December 2026, after the build and the Codex review. It should have come before the build.)*

| My fear | What the review and the code say |
| --- | --- |
| The AI bill runs up overnight and nobody notices | Not a finding of Codex's, except that the trial's own cap could be passed (11, fixed). Each firm has a monthly budget that stops new work. Whether anyone is warned before that is not shown |
| A month is stuck because a model is down and nobody is told | The closest to what Codex found (3 and 8). The month now stops with its reason and is prepared again when restarted. Checking this fear showed that the notice went to a list no page shows, so nobody was told. Now the home page names each stopped month to the staff assigned to that client, and gives a reviewer the page to carry it on ([screenshot with made-up answers](evidence/owner-page/home-month-stopped.png), [failed first](evidence/red-first/stopped-months-red.txt)). Nobody gets an email or a message: they must open the page |
| A leaked key lets a stranger read a firm's books | Codex found that a key gave away more than it should (1) and that its clients could be widened later (9); both fixed. A leaked key still reads its own clients until the owner cancels it |

## Second review (Codex)

Codex read the step without Claude's grades on 21 December 2026 and found 12 things ([review](evidence/codex-review/round-1.md)), three of them high. Claude checked each against the code.

| # | Finding | What we did |
| --- | --- | --- |
| 1 | A viewer's key could read the case file's own records | Fixed. The month now comes as state and balances; a viewer sees balances, not people's words or single items |
| 2 | Conversations from before this step skipped the model router | Fixed: every conversation is routed |
| 3 | A month stopped by a model that was down skipped its preparation when started again | Fixed: a failed try no longer counts as done |
| 4 | A voice note could go to a model without the gateway | Fixed: without the gateway it is not sent |
| 5, 6 | `close.ready` could miss a change saved late, or stop trying | Fixed: it looks back ten minutes, reads to the end, and is tried again on every scheduled run |
| 7 | An address is checked by name, not by where it leads | Left. It is https only, redirects are off and it must answer our challenge. No test shows what Cloudflare blocks |
| 8 | A run that ended early was told as done | Fixed: it is told as stopped, and a month stops. One old test had been passing because of this fault |
| 9 | Our own database user could add a client to a key later | Fixed in the database |
| 10 | Input a tool cannot take was answered as a success | Fixed: error 400 |
| 11 | The trial's spend cap could be passed | Fixed: the most a case can cost is held before it starts |
| 12 | Some tests check a helper and not the place that calls it | Partly: added for voice notes and old conversations. Not done for Claude's own calls; the staging run must show those |

For findings 1 to 5, 8, 9 and 10, a test failed first ([log](evidence/red-first/codex-fixes-red.txt)). For 6 and 11 there was no test that failed first: the long backlog has a test, the scheduled retry and the spend cap were only read through.

## What is not shown

- **Failing first:** the first failing runs of the worker's contract inside the real worker and of the router were not saved. For those, the evidence is each guard broken on purpose and its test failing. The first runs for the API and the database failed because the code did not exist yet.
- **Tool refused after a firm's worker ends well:** a month whose worker was refused one tool and then finished goes on; the refusal is on record.
- **Point 3 of my "Done when" as written:** no open model did the job as well as Claude ([result](../venture/docs/model-trial.md)).
- **A hand-over between models on staging:** none happened, so only the tests show it.
- **A real week:** the report covers one afternoon of made-up work.
  - *25 December 2026:* still not done. The week this step went onto staging runs from Monday 21 December to Monday 28 December 2026 (UTC), so the report for the whole week can first be run on 28 December. The commands and the place for the result are ready in [`evidence/staging/week-of-2026-12-21/README.md`](evidence/staging/week-of-2026-12-21/README.md). No week figure is written anywhere before that run.
  - *25 December 2026, later:* a report for the days so far is saved: 19 to 25 December 2026, 1,031 calls and 1.747256 USD, all our own made-up test work. The first and last days are part days, and staging has no usage rows before 19 December, so it is not a full week ([output](evidence/staging/routing-seven-days-2026-12-19-to-25.txt)). The whole week is still not done.
  - *26 December 2026:* a report on seven full days, 19 December 10:23 UTC to 26 December 10:23 UTC, takes the place of the Monday-to-Monday week, because I asked to close this step without waiting for Monday. See "Seven full days" below.
- **My own defence of the policy:** I have not said it back in my own words yet. The one below is Claude's.
- **A real firm:** 0.

## On staging, 21 December 2026

Version `bd0118eb` (before it: `89ba4244`), one AI Gateway, and two database parts that only add. No fresh backup of the staging database was made first; it holds made-up firms only.

- **Two made-up months** ran from start to signature, for $0.031 ([firm 29](evidence/staging/month-2026-12-21.txt)) and $0.038 ([firm 29B](evidence/staging/month-firm-b-2026-12-21.txt)).
- **A company key** read its own firm's finished month. It was refused for the other firm, for another client and after it was cancelled. Both firms have a client with the same ID, so only the key tells them apart ([calls and answers](evidence/staging/company-key-2026-12-21.txt)).
- **The first try failed** ([log](evidence/staging/company-key-first-try-2026-12-21.txt)): every real key got an error 500. The key lookup runs before a firm is known, and our real database connection refuses a transaction without a firm. The test had used a looser stand-in, so it passed. The test now uses the real connection; it [failed first](evidence/red-first/key-lookup-red.txt), then the fix made it pass.
- **What the gateway kept** of the first month's three calls: model, tokens, cost, time and the job number. Asked for the question and the answer of one call, Cloudflare said they are not available. The gateway's cost and our own count agree: $0.0314.
- **Found, and older than this step:** a chat opened through the API on one client's month does not tell the worker which client and month it is, so it asks. No page uses that chat yet.

## On production, 21 December 2026

Released after the tag, with my yes: version `4c2e33f3` (before it: `6493bb53`). The database was backed up and the backup proven first. 84 cross-firm checks passed, a company key and one live chat worked in a made-up rehearsal firm, and the logs show no error ([record](../venture/evidence/production/deploy-2026-12-21-step-29/README.md)). No full month has run on production with this version.

## Routing report and routing change

One afternoon of made-up work, standing in for a week ([report](evidence/staging/routing-2026-12-21.txt)):

| Work | Model | Calls | Cost |
| --- | --- | --- | --- |
| Chat | Claude Sonnet 5.5 | 17 | $0.089 |
| Preparing a month | Claude Sonnet 5.5 | 7 | $0.070 |
| Made before this version, so not labelled | Claude Sonnet 5.5 | 3 | $0.033 |
| **Total** | | **27** | **$0.191** |

Hand-overs between models: none.

**The whole week (written on 25 December 2026; replaced on 26 December by "Seven full days" below):** the table above is one afternoon. The report for the week of 21 December 2026 is run on or after 28 December 2026, 00:00 UTC, and its table goes here, under this line, with a link to its saved output. How: [`evidence/staging/week-of-2026-12-21/README.md`](evidence/staging/week-of-2026-12-21/README.md).

**The days so far (25 December 2026):** read only, on staging, at 08:08 UTC. From the first usage row on 19 December 2026 (10:23 UTC) to the last on 25 December (07:28 UTC): 1,031 calls, 1.747256 USD, no hand-overs. Every firm on staging is made up, so all of it is our own test work, later steps' work included. Calls per day: 16, 16, 27, 22, 575, 288 and 87. This is seven calendar days with two part days, not the Monday-to-Monday week ([output](evidence/staging/routing-seven-days-2026-12-19-to-25.txt)). The week so far, from Monday 21 December to 08:05 UTC on 25 December: 999 calls, 1.413884 USD ([output](evidence/staging/week-of-2026-12-21/part-week-2026-12-25.txt), [as data](evidence/staging/week-of-2026-12-21/part-week-2026-12-25.json)). The self-grade below was written before this and is not changed.

**Seven full days (26 December 2026):** run on staging, read only, at 10:24 UTC. From 19 December 2026, 10:23 UTC, to 26 December 2026, 10:23 UTC: **1,310 calls, 2.202168 USD, no hand-overs to another model** ([output](evidence/staging/seven-full-days/routing-2026-12-19-to-26.txt), [as data](evidence/staging/seven-full-days/routing-2026-12-19-to-26.json)). It is seven times 24 hours, but not the Monday-to-Monday week named above, which ends on 28 December. I asked on 26 December to close the step now instead of waiting for that. Three things to know when reading it: all of it is our own made-up test work, with no real firm; the days are uneven, from 3 calls on the second to 577 on the fifth; and 35 calls (0.366052 USD) have no worker, work or data class on record ([how it is run](evidence/staging/seven-full-days/README.md)).

**Routing change: refused for now.** I chose to keep Claude Sonnet and to test Claude Haiku on chat, our biggest cost (option B, 21 December 2026; the options and the suggestion were Claude's). Haiku picked the right tool 59 times out of 60, for about a nineteenth of the cost. But in two of three runs it left "fuel" out of a question about fuel, and our test did not notice, because it checks only the tool's name. So Haiku gets no job yet ([result](../venture/docs/model-trial.md)).

## Practice questions

Answered on 21 December 2026.

My answers: 1 B, 2 C, 3 B, 4 A, 5 D, 6 B and D, 7 D, 8 D, 9 D, 10 B, 11 A.
Practice: 6/11 (scored by Claude from the answer key's letters; question 6 needs both letters right).
Missed: 3, 5, 7 and 9 (Domain 4, 4.12 Running Workers as a Platform with AI Gateway) and 6 (Domain 4, 4.8 The Product as an MCP Connector).

## What this step cost

*(25 December 2026, only from figures already recorded in the files named. US dollars. Nothing here is an estimate made today.)*

| What | Cost | Source |
| --- | --- | --- |
| The step's model calls through the gateway | about $0.78 | this step's `NOTES.md`, grade table: "about $0.78 of the $2 I allowed" |
| **Recorded in all** | **about $0.78** | The row above |
| Building with Claude, and Codex's reviews | Not recorded | Done inside my subscriptions |
| Hosting, database and GitHub | Not recorded | Not split by step |

Assumed by Claude for this part: a figure the notes call "about" is kept as written, and a cost that no file records is left as "not recorded".

## Gilsdorf grades (graded by Claude)

One round, 21 December 2026, against the rubric, after the Codex fixes and the staging run:

| Rubric line | Grade | Evidence |
| --- | --- | --- |
| Real evidence (2) | 2 | Staging: two months signed, the key's calls and answers with the failed first try kept, the gateway's own log. The first failing runs of the contract and the router were not saved |
| Builds what the step asks (2) | 2 | Register, router, contract, routing report, API with keys and signed messages, model trial |
| Tested and measured (2) | 1 | 1,564 Workers and 670 database tests pass, 27 of 27 broken guards noticed. The routing report covers one afternoon, not the week the step asks for. GitHub's tests passed on the merged commit `7d1f9df` (corrected after the tag; the grade is unchanged) |
| Honest reasoning (1) | 1 | Point 3 of my "Done when" is written down as not met, and the cheaper model was refused although it scored well |
| Safety, isolation, privacy, spend (2) | 2 | Each firm's key refused for the other; the gateway kept no question or answer; about $0.78 of the $2 I allowed was spent |
| NOTES in my own words (1) | 0.5 | I joined the reflection from Claude's options, and approved interview answers Claude drafted |

Total: **8.5/10**.

## Close interview

1. **The problem:** a cheaper or broken model could do the books badly, and the firm would only find out when a client complains. Nobody could say which model did the work, what it cost, or stop it without stopping everything.
2. **Who has it:** the reviewer who signs the month. They would see a month that never arrives, or entries that look right and are not. The owner would see it later, as a bill.
3. **Why me:** I studied chartered accountancy and I build AI applications, so I can judge both the books and the software. A bigger company can build the same control. I have no proof yet that a firm would trust mine more.
4. **What I don't know yet:** whether any firm wants the company key. Nobody has asked for it. I built it because the step asks for it.
5. **What scares me:** our tests can pass while the real thing is broken. It happened twice in one day: the company key failed on staging, and Haiku left out "fuel" while scoring 20 of 20. Real books will be messier than our made-up ones.

Claude's pushback on 3, still open: knowing both fields says why I can build it, not why a firm would choose me over a bigger company.

**What we agree on**

1. A firm must be able to see which model did the work and what it cost, and stop month work without stopping chats.
2. Alone in a month, the worker holds fewer keys than in a chat.
3. A model gets a job only after passing that job's tests, and a good score is not enough if the test misses what matters.
4. Staging with the real connections finds faults that our tests do not.
5. None of this has been shown to a real firm.

**Three biggest unknowns**

1. Whether any firm wants a company key.
2. Why a firm would choose us over a bigger company.
3. What a real client's books break that our made-up ones never did.

## The policy, attacked and defended

*(Both sides written by Claude: the attack as a careful firm, the defence as my co-founder, at my request, 21 December 2026. It is not my own defence.)*

**The attack:** you send my client's bank lines and people's names to Anthropic, which can keep them for up to 30 days, sometimes longer. Cloudflare says it keeps nothing after a normal request. Why does Anthropic see personal data at all?

**The defence: keep the policy.**

1. **The work needs it.** A receipt or a bank line often carries a name, and the name is how it is matched. We have not tested removing names, so we can't say what it would break.
2. **The model that keeps less did the work worse.** On our 90 test jobs the two open models on Cloudflare got 66 and 60 right, and Claude Sonnet got 90. A wrong entry in the books is a harm too.
3. **The data goes to few places.** Only two companies are allowed. By their terms, neither trains on it by default. Our own gateway keeps no question or answer. Any other company is refused in code.
4. **The firm decides before any real data.** It gets the names of these companies and their terms in writing, and gives permission first.

**Where the attack is right:** 30 days at Anthropic is longer than nothing at Cloudflare, and we can't shorten it by our own code. Our privacy notice and our permission request also don't describe today's set-up yet. Both must be corrected before a real client's data arrives.

*22 December 2026, added 25 December:* both were corrected in commits `e9e1c83` and `30f81c2`. The [privacy notice](../venture/docs/privacy-notice.md) ("Who else sees it", Anthropic) and the [permission request](../venture/docs/data-permission.md) ("Who else sees it") now say that requests pass through Cloudflare's AI Gateway, set to keep no copy. No real firm has read either yet (0 real firms).

**What we can promise a firm:** which companies' models may see its data; that alone in a month the worker can't approve, post or sign; and that when it can't finish, the home page tells the staff assigned to that client. Nobody gets an email or a message.

**What would change it:** a firm that refuses Anthropic, either company changing its terms, or a cheaper or stricter model passing the same tests.

## What I would do differently

I will name my three fears before the build, not after it, and test on staging earlier.

## Assumed by Claude

- Point 3 says the open model does the job "as well as Claude". If the trial shows it doesn't, point 3 is not met as written, and these notes will say so.
- The tests' made-up models stand in for real ones that are down.
- 25 December 2026: the Gilsdorf total was reworded from "8.5 of 10" to "8.5/10" so the academy's checker finds it; the grade is unchanged. The week report will count every model call on staging from 21 to 28 December 2026, including made-up work done for later steps, because the report's query leaves nothing out.

## Reflection

- What I learned: I learned a test can pass while the real thing is broken, so I must try the real connection, and a good score means little if the test doesn't check what matters.
- What was hard and how I got past it: The new ideas were confusing, so I asked for a whiteboard and an explanation before deciding. I wanted the same keys everywhere, and changed to fewer keys when the worker is alone after hearing the other side.
- What I will learn next on my own: I will re-read the sections behind my 5 missed practice questions and answer all 5 right, by 28 December 2026.
