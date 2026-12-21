# Step 29 notes

**Done when** (my choice): Step 29 is done when, by 24 December 2026:

1. a worker alone in a month is refused any tool outside its list, client data never reaches an AI company I didn't allow, and I can show both tests failing first and then passing;
2. a firm's own software gets its finished month with a key, the same key gets nothing from another firm, and I can show both calls;
3. a cheaper open model does one job as well as Claude on the same tests, it is refused any job it hasn't passed, and I can show the cost for each job done right.

*(Three options worded by Claude; I chose all three, 21 December 2026.)*

## What we did

Written by Claude from this step's files. Nothing is deployed yet, and no paid model call was made.

| Part of the step | What there is now | Shown by |
| --- | --- | --- |
| Policy | One page: the worker's two sets of keys, three data stamps, which AI company may see which | [`platform-policy.md`](../venture/product/docs/platform-policy.md) |
| Workers in a register | One versioned worker with a chat place and a month place; each can be paused on its own | `src/platform/`, [owner's page](evidence/owner-page/) |
| Contract on every tool call | Alone in a month, a tool outside the list, another client or another month is refused | [guards broken on purpose](evidence/guards-broken.txt) |
| Models | A register with price, limit, data and jobs passed; a router; every call through AI Gateway | the same file |
| Routing report | Calls and cost by worker, model, job and data, with every hand-over between models | `scripts/weekly-report.sh --routing` |
| Third door | Company keys, nine tools, an OpenAPI page, a signed `close.ready` message | [`openapi.json`](../venture/product/docs/openapi.json) |
| Open model trial | Prepared and tried without a model | [`model-trial.md`](../venture/docs/model-trial.md) |

## Three things that could go wrong

*(Worded by Claude as two sets; I picked set B, 21 December 2026, after the build and the Codex review. It should have come before the build.)*

| My fear | What the review and the code say |
| --- | --- |
| The AI bill runs up overnight and nobody notices | Not a finding of Codex's, except that the trial's own cap could be passed (11, fixed). Each firm has a monthly budget that stops new work. Whether anyone is warned before that is not shown |
| A month is stuck because a model is down and nobody is told | The closest to what Codex found (3 and 8). The month now stops with its reason and is prepared again when restarted. It is written to the firm's notice list, which no page shows yet, so nobody is told unless they look at that month |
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
- **The gateway keeps no copies:** read in Cloudflare's documentation, not yet seen on a real call.
- **Tool refused after a firm's worker ends well:** a month whose worker was refused one tool and then finished goes on; the refusal is on record.
- **A real firm:** 0.

## Routing report and routing change

Not done yet: it needs a week of made-up work on staging.

## Practice questions

Answered on 21 December 2026.

My answers: 1 B, 2 C, 3 B, 4 A, 5 D, 6 B and D, 7 D, 8 D, 9 D, 10 B, 11 A.
Practice: 6/11 (scored by Claude from the answer key's letters; question 6 needs both letters right).
Missed: 3, 5, 7 and 9 (Domain 4, 4.12 Running Workers as a Platform with AI Gateway) and 6 (Domain 4, 4.8 The Product as an MCP Connector).

## Gilsdorf grades

Not done yet.

## What I would do differently

*(mine to write)*

## Assumed by Claude

- Point 3 says the open model does the job "as well as Claude". If the trial shows it doesn't, point 3 is not met as written, and these notes will say so.
- The tests' made-up models stand in for real ones that are down.

## Reflection (my words)

*(mine to write)*

- What I learned:
- What was hard and how I got past it:
- What I will learn next on my own:
