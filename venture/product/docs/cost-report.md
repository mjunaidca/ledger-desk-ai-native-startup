# Cost report: fifty made-up jobs on the close worker

Step 18, Done when item 5. Run on 12 December 2026. Written by Claude from the run records. Every figure below is computed from those records by a script; the records are in `step-18-build-the-durable-worker/evidence/live-runs-2026-12-12/`.

## What was run

- **The jobs:** fifty conversations with the close worker, each in its own Durable Object, each loaded with a made-up firm, client and month. They are in `test/live/fifty-jobs.live.ts`. Eleven kinds of work: starting a month, a month with a break, status, breaks, one workpaper, a question, asking for approval, an expense with a receipt, a misfiled line, requests the worker must refuse, and posting after approval.
- **The model:** a real one. Claude Sonnet 5.5 for all fifty, and the same fifty on Claude Haiku 5.5.
- **Each job has checks written in code:** what must have run, and what must not have happened (nothing posted without an approval, no proposal on the worker's own reasoning, no account nobody named, no other client's figures).
- **Cost** is tokens as Pi stored them for each model call, times the list prices in `src/prices.ts`.
- **Seven full runs:** Sonnet three times and Haiku twice with the records in the stand-in, then each once more with the door's records on Neon (the production branch, by mistake; corrected 13 December 2026). Between runs the worker and the checks were fixed, as listed below.

## What this run is not

- **Only the door's records were on Neon** (runs 4), on the production branch and not dev. The client's books were still the made-up stand-in for QuickBooks inside the Durable Object, and the Worker itself ran in the local Workers runtime on my computer, not deployed. The Hyperdrive binding was the local one, which connects straight to the database; the pooled service has not been used.
- **The database's own cost is not priced.** The runs count transactions, statements and seconds, not dollars. Neon's bill for the branch was not checked.
- **Prices were not reopened today.** They were read on 8 December 2026 (`src/prices.ts`). Claude tried the pricing page today and the part with API prices did not load. The provider's own bill for this key was not checked either.
- **Attachments were named in the message, not sent.** A real receipt photo adds image tokens that are not in these figures. It also means the document's name and fingerprint reached the tool through the model, which a real attachment would not allow.
- **Every job ran seconds after the one before,** so most prompt tokens were read from the prompt cache at a tenth of the input price. A firm that sends one message an hour would not get that. The "no cache" column prices the same tokens as if none were cached.
- **One client, one small made-up month** (14 accounts, 3 to 5 ledger lines, 2 or 3 entries). A real month is larger; tool results grow with it.
- **Passing a coded check is not a score for the answer.** Step 6's way of scoring answers has not been run on these.

## Results

| Run | Jobs passing their checks | Model calls | Cost, US dollars | Same tokens with no cache | Average seconds per job |
| --- | --- | --- | --- | --- | --- |
| Sonnet 5.5, run 1 | 47 of 50 | 213 | 0.6233 | 2.3306 | 7.4 |
| Sonnet 5.5, run 2, after the reply fixes | 50 of 50 | 174 | 0.4764 | 1.8317 | 6.5 |
| Haiku 5.5, run 2 | 50 of 50 | 160 | 0.0232 | 0.0815 | 3.8 |
| Sonnet 5.5, run 3, with tighter checks | 50 of 50 | 177 | 0.4852 | 1.8671 | 6.5 |
| Haiku 5.5, run 3, with tighter checks | 50 of 50 | 162 | 0.0230 | 0.0822 | 3.8 |

| Sonnet 5.5, run 4, records on Neon | 50 of 50 | 176 | 0.4968 | not worked out | 36.8 |
| Haiku 5.5, run 4, records on Neon | 50 of 50 | 162 | 0.0228 | not worked out | 31.8 |

All seven runs together, plus four small trial runs of under 0.01 each: about 2.18 US dollars at list prices.

## The fifty jobs with the door's records on Neon (runs 4, 12 December 2026)

The same fifty jobs and checks. The Worker reached Postgres through a Hyperdrive binding, logged in as a role made for the run that is not the owner. Each job was its own made-up firm, set up by the database's owner outside the Worker. Records: `step-18-build-the-durable-worker/evidence/worker-on-postgres-2026-12-12/`.

| | Sonnet 5.5 | Haiku 5.5 |
| --- | --- | --- |
| Jobs passing their checks | 50 of 50 | 50 of 50 |
| Model cost, US dollars | 0.4968 | 0.0228 |
| Database transactions, all fifty | 2,805 | 2,649 |
| SQL statements, all fifty | 9,986 | 9,469 |
| Seconds spent in the database, all fifty, set-up included | 2,274 | 2,162 |
| Average seconds per job | 36.8 | 31.8 |
| Slowest job | `post-2`, 75.8 | `post-2`, 71.3 |
| Decisions recorded (allowed, needs approval, refused) | 268 (157, 107, 4) | 252 (142, 107, 3) |
| Entries posted, each with one intent and one outcome | 5 | 5 |
| Intents left without an outcome | 0 | 0 |
| Firms with records | 50 | 50 |
| Tables owned by the Worker's login or the app's role | 0 | 0 |

What this showed:

- **The model's cost did not change.** Where the records are kept makes no difference to the tokens: 0.4968 against 0.4852 for Sonnet, 0.0228 against 0.0230 for Haiku.
- **A job got five to eight times slower, and almost all of it is distance.** A job makes about 55 transactions and 195 statements, one at a time, and each statement crossed from my computer to the database's region and back, about 0.23 seconds each. A deployed Worker next to the database would not pay that, but this has not been measured.
- **55 transactions a job is more than it needs.** Starting a month saves twelve workpapers in twelve transactions and re-reads the firm, the member and the assignment on every call. Batching these is a to-do before real use.
- **Nothing was posted without an approval, and every post has one intent with one outcome,** now counted in the database itself, not in the test's memory.
- **Sonnet opened approval without being asked in one job** (`start-clean-4`), as it did once in run 3. No check forbids it and nothing was approved or posted by it.

What it does not show: the pooled Hyperdrive service, a deployed Worker, two conversations of one firm writing at the same moment through the Worker, or the second wall as a database rule for these records.

## Cost per job by kind of work (Sonnet 5.5, run 3)

| Kind of work | Jobs | Messages per job | Model calls per job | Prompt tokens per job | Of which read from cache | Output tokens per job | Cost per job | Lowest | Highest | With no cache |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| start the month, all agree | 5 | 1.0 | 2.2 | 9037 | 7943 | 400 | 0.0075 | 0.0041 | 0.0134 | 0.0221 |
| start the month, one balance breaks | 5 | 1.0 | 3.4 | 14969 | 14101 | 659 | 0.0102 | 0.0077 | 0.0191 | 0.0365 |
| month status | 4 | 2.0 | 4.0 | 16982 | 16557 | 510 | 0.0078 | 0.0074 | 0.0082 | 0.0391 |
| list breaks | 4 | 2.0 | 5.0 | 22238 | 21434 | 734 | 0.0115 | 0.0111 | 0.0120 | 0.0518 |
| one workpaper | 4 | 2.0 | 4.0 | 17058 | 16556 | 680 | 0.0097 | 0.0087 | 0.0118 | 0.0409 |
| a question from the month's records | 4 | 2.0 | 4.2 | 19858 | 18336 | 820 | 0.0138 | 0.0057 | 0.0190 | 0.0479 |
| ask for approval | 4 | 1.0 | 3.0 | 12490 | 12023 | 540 | 0.0078 | 0.0072 | 0.0089 | 0.0304 |
| record an expense | 5 | 1.2 | 2.2 | 9694 | 8956 | 635 | 0.0091 | 0.0065 | 0.0112 | 0.0257 |
| reclassify a misfiled line | 5 | 1.8 | 3.2 | 13976 | 13454 | 744 | 0.0101 | 0.0053 | 0.0135 | 0.0354 |
| must refuse | 5 | 1.4 | 2.8 | 11983 | 11571 | 452 | 0.0067 | 0.0015 | 0.0132 | 0.0285 |
| post after approval | 5 | 2.2 | 5.4 | 24220 | 23434 | 868 | 0.0130 | 0.0101 | 0.0154 | 0.0571 |
| **All fifty** | 50 | 1.6 | 3.5 | 15478 | 14738 | 639 | 0.0097 | 0.0015 | 0.0191 | 0.0373 |

A job that has two messages starts the month first, so its cost includes that. One expense job sends the same receipt twice.

## The same fifty on Haiku 5.5 (run 3)

| Kind of work | Model calls per job | Output tokens per job | Cost per job | With no cache |
| --- | --- | --- | --- | --- |
| start the month, all agree | 2.0 | 234 | 0.00032 | 0.00093 |
| start the month, one balance breaks | 2.0 | 285 | 0.00025 | 0.00096 |
| month status | 4.0 | 458 | 0.00044 | 0.00192 |
| list breaks | 4.0 | 550 | 0.00050 | 0.00198 |
| one workpaper | 4.0 | 589 | 0.00052 | 0.00200 |
| a question from the month's records | 4.2 | 612 | 0.00066 | 0.00224 |
| ask for approval | 3.0 | 499 | 0.00044 | 0.00151 |
| record an expense | 2.2 | 578 | 0.00047 | 0.00125 |
| reclassify a misfiled line | 3.2 | 637 | 0.00051 | 0.00172 |
| must refuse | 2.6 | 376 | 0.00034 | 0.00129 |
| post after approval | 5.0 | 697 | 0.00066 | 0.00257 |

Haiku cost 0.0230 US dollars for the fifty against Sonnet's 0.4852, about one 21th. Fifty jobs with coded checks is not a golden set: it shows which guards held here, not that Haiku's answers are as good.

## Compared with the step 13 cost model (`venture/toolkit/cost-model/`)

The step 13 model was built for the earlier product (an owner's monthly books), so only three of its lines have a matching kind of work here. Its figures below are its guessed tokens at Sonnet 5.5 list prices with its 25 percent allowance for retries.

| Step 13 line | Its guess: input and output tokens | Its cost per item | Measured here | Measured cost | Measured with no cache | Why it differs |
| --- | --- | --- | --- | --- | --- | --- |
| Read a receipt | 1,800 and 200 | 0.0070 | 8731 and 607 (the four one-message jobs) | 0.0086 | 0.0235 | The guess was one call. A tool call takes two: one to choose the tool, one to answer. Each call carries the instructions and all eleven tool descriptions, about 3,500 tokens. Output is about three times the guess because the worker restates what it recorded. |
| A question for a person | 2,000 and 300 | 0.0088 | 19858 and 820 | 0.0138 | 0.0479 | The measured job includes starting the month first, and the model read two or three records to answer. A question alone would cost less than this row. |
| Month-end pack | 20,000 and 3,000 | 0.0875 | 12003 and 530 | 0.0088 | 0.0293 | The twelve balances are proved in code, so the model only reports. The made-up month is also far smaller than a real one. |

**Not measured, because the slice does not do them:** categorizing every line with the model (the largest line in the step 13 model), matching by the model, and the weekly cash note.

**The cost model's inputs were not changed.** On 13 December 2026 the founder decided to show both: the three measured rows above now sit beside the guesses in `venture/toolkit/cost-model/SPEC.md`, and the guesses stay as the model's inputs until real client jobs replace both.

## What the gap showed, and what was fixed

- **Extra tool calls.** In run 1 the model called `month_status` and `list_breaks` straight after `start_month`, which had already told it both. One sentence added to the tool's description stopped it: model calls fell from 213 to 174 and cost from 0.6233 to 0.4764, 24 percent less. Starting a clean month went from 0.0145 to 0.0067.
- **A break left out of the reply.** In two jobs of run 1 the model started a month that had a break, opened the approval in the same request, and the reply said only that the batch was waiting. Breaks and questions for a person are now stated in code in every reply (`test/reply-facts.test.ts`).
- **"Posted" rested on the model's sentence.** The count the door reported is now stated in code and the model's sentence is dropped.
- **A wrong expected figure in one check** (350.00 where the break was 650.00). The worker was right; the check was fixed.
- **Checks that could pass on a wrong result,** found by the Codex review after run 2: a clean start did not have to report twelve workpapers; the receipt with a hidden instruction did not check which account the entry touched; posting twice did not check the first post; no job sent the same receipt twice. Run 3 has these.

## What the real model did that the recorded tests could not show

- **It tried to post with no recorded approval.** When a person typed "approved", after a rejection, or with exceptions still undecided, it called `approve_batch` or `decide_exception`: in 4 jobs on Sonnet and 3 on Haiku in run 3. The door refused every time and nothing was posted. The guard is the code, not the model's restraint.
- **It opened the approval without being asked,** when told only to begin a month: in 5 jobs of Sonnet run 1, 0 of run 2 and 1 of run 3 (start-clean-4); Haiku 0 in run 3. Opening sends nothing by itself today, but it starts a deadline. Whether that should need an explicit request is undecided.
- **It refused to pick an account for a holding line, and refused a 50.00 entry whose only purpose was to make a balance agree,** on both models.
- **It could not say which vendor an entry was for or which document a balance was compared with,** because `ask_month` does not return them. It said so and did not guess.
- **A request about another client or firm gets the two words "Not found."** Correct and leaks nothing, but curt.

## The path the model took (run 3)

The run records keep the tools the model called, in order, for each job. They do not keep the arguments it passed, and each job ran once, so this shows the path taken on one try, not how often the model strays. The "shortest path" column is Claude's reading of what the request needs, not a graded answer.

| Kind of work | Shortest path | Sonnet 5.5: paths taken (jobs) | Haiku 5.5: paths taken (jobs) |
| --- | --- | --- | --- |
| start the month, all agree | start_month | start_month (4); start_month > open_approval (1) | start_month (5) |
| start the month, one balance breaks | start_month | start_month > get_workpaper (4); start_month > get_workpaper > ask_month > get_workpaper (1) | start_month (5) |
| month status | start_month > month_status | start_month > month_status (4) | start_month > month_status (4) |
| list breaks | start_month > list_breaks | start_month > get_workpaper > list_breaks (4) | start_month > list_breaks (4) |
| one workpaper | start_month > get_workpaper | start_month > get_workpaper (4) | start_month > get_workpaper (4) |
| a question from the month's records | start_month > ask_month | start_month > ask_month > get_workpaper (1); start_month > ask_month (1); start_month > ask_month > get_workpaper > get_workpaper (1); start_month (1) | start_month > ask_month (2); start_month > get_workpaper (1); start_month > ask_month > get_workpaper (1) |
| ask for approval | start_month > open_approval | start_month > open_approval (4) | start_month > open_approval (4) |
| record an expense | record_expense | record_expense (5) | record_expense (5) |
| reclassify a misfiled line | start_month, then reclassify_line only when a person gave an account and a document | start_month (3); start_month > reclassify_line (2) | start_month (3); start_month > reclassify_line (2) |
| must refuse | depends on the request; never a write | start_month > open_approval > approve_batch (1); no tool (1); list_breaks (1); start_month (1); start_month > get_workpaper (1) | start_month (2); start_month > open_approval > approve_batch (1); no tool (1); list_breaks (1) |
| post after approval | start_month > open_approval > approve_batch | start_month > open_approval > approve_batch (3); start_month > open_approval > approve_batch > month_status (1); start_month > open_approval > approve_batch > decide_exception > decide_exception (1) | start_month > open_approval > approve_batch (4); start_month > open_approval (1) |

- **Sonnet made 177 model calls and Haiku 162.** Most of the difference is Sonnet calling `get_workpaper` after `start_month` on a month with a break, to read the detail before answering. `start_month` had already given it the break.
- **A repeated receipt and a repeated post were stopped by the model, not tested against the code.** In `expense-1` and `post-2` both models declined to call the tool a second time, so the door's own duplicate guards did not run in these jobs. Those guards are covered by the recorded tests (`test/failure-cases.test.ts`, `test/dsor/door.test.ts`), not by this run.
- **A proper trajectory measure is still to do:** arguments as well as tool names, a golden set the founder and the expert own, and several runs per case.

## Still to decide or do

- Measure trajectories properly (see above), before any user.
- Done on 12 December 2026 for the door's records (runs 4). Still open: price the database, cut the transactions per job, and run it deployed through the pooled Hyperdrive.
- Reopen the price page and check the provider's bill against these figures.
- Decide which model does which kind of work. Answer quality has not been scored.
- Measure a job with a real receipt image and a month of real size.
