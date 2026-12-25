# Learning report

Written by Claude on 24 December 2026 from the files named here, and brought up to date on 25 December. **It can't yet say whether learning pays.** No real client has a finished month, no release has run for a customer, and the one typed tool that is built is switched off. On made-up books, a lesson puts the right account beside a question far more often, and it changes nothing the AI worker does by itself.

## Before and after

| | Before | After the release | After the typed tool |
| --- | --- | --- | --- |
| Verified autonomy rate, real assignments | Not measured yet (0 assignments) | Not measured yet (0) | Not measured yet (0) |
| Cost per assignment, real assignments | Not measured yet (0) | Not measured yet (0) | Not measured yet (0) |
| Model cost of one rehearsal month, production | $0.0328 to $0.0459 (5 months signed in December) | Not measured yet | Not measured yet |
| Model cost of one made-up month, staging | $0.0288 and $0.0359 (2 months) | $0.0367, and $0.0017 for the week's learning (1 month) | Not measured yet |
| Made-up lines of a later month with the right account beside the question | 0 of 84: with no lesson there is no suggestion | 81 of 84, from 12 made-up clients | Not measured yet |
| Made-up lines of a stranger with a wrong account beside the question | 0 of 72 | 2 of 72 | Not measured yet |

The rehearsal figure is from `step-36-know-your-numbers/evidence/december-rehearsal.md`: 54 model calls, $0.2305 in all, on made-up books. It leaves out our support time and the firm's checking time.

The staging months are the same made-up client each time: two checked months (`step-44-releases-and-typed-tools/evidence/staging-third/README.md` and `staging-try-out/README.md`), and the founder's own try-out month with a lesson in trial, which was prepared but not signed (`approval-records.md`, same folder). Looking up the lessons for it cost $0.000008. Three months can't say whether a month became dearer. The made-up lines are from `evals/learning-value/rule-report.json`, today's code: 69 of 72 suppliers with ordinary names and 12 of 12 with invented ones.

**What counts.** An assignment is one client's month. The verified autonomy rate is the months a reviewer accepted without changing anything the worker chose, divided by all months started, given-up ones included. The approvals our product always asks for don't count against it. A reviewer who approves without looking makes this rate look better than it is, so the weekly report also counts reviews under two minutes. That report shows months nobody has decided yet on their own line and leaves them out of its rate; the canary counts a given-up month as not accepted.

**A number that is not used here.** The weekly report of step 25 shows 8 of 10 months accepted. Those are 100 invented jobs that tested the report. They measure nothing about the worker.

## Why the autonomy rate can't rise from a lesson today

*(Added 25 December 2026.)* The rate counts the entries the AI worker proposed and a reviewer didn't change. A lesson never reaches that worker: it is told only the client and the month, and `test/learning/worker-without-lessons.test.ts` fails if that changes. A lesson is shown to a person, beside a question about a line that sits in a holding account. The approved rulebook lets the AI clear such a line only on a person's answer or a document (A4.4.4). So a lesson can save the reviewer time and can't raise this rate. What it could change is review minutes, and those need a real reviewer.

**So Claude advises against paying for a before and after on made-up months.** The founder has not decided yet; the limit talked about was $2.

- The three staging months cost $0.0338 on average, so $2 pays for about 59 months: 29 before and 29 after.
- To tell a rate of 80% from one of 90% takes about 197 months on each side. To tell 70% from 90% takes about 59. This is arithmetic for two groups, with a 1 in 20 chance of a false alarm and a 4 in 5 chance of seeing a real change.
- The reviewer would be a script that we write, so we would also be writing the answer.

**The nearest measured figure** is from step 21, on 14 December 2026, before any learning: 20 made-up documents, each with an answer written before its first run, and none checked by an accountant. The worker did 14 of 20 right the first time, 6 as an entry and 8 as a question that needed asking. It asked 6 needless questions and drafted no wrong entry. It cost $0.0456 a document. A document is not an assignment, and with 20 of them the true share could be anywhere from 48% to 86%. (`step-21-your-product-as-an-mcp-connector/evidence/slice-03-after-score/`, run 2 and the second set.)

## What learning has cost so far

| Run on two made-up firms | Dreams | Gates | Total |
| --- | --- | --- | --- |
| 1, Haiku proposes, Sonnet judges | $0.000946 | $0.012692 | $0.013638 |
| 2, Sonnet proposes, Haiku judges | $0.013394 | $0.001127 | $0.014521 |
| 3, as run 1, after the rules were committed | $0.000842 | $0.013372 | $0.014214 |
| 4, as run 1, after the first review | $0.000866 | $0.013642 | $0.014508 |
| 5, as run 1, on the code after Codex's review | $0.000822 | $0.011432 | $0.012254 |

From `step-43-the-worker-that-learns/evidence/two-firms-run-1` to `5`. Trying the models before that cost $0.0887 ($0.0832 for Sonnet, $0.0055 for Haiku). In runs 3 to 5, one firm's dream with its three or four gates cost $0.0058 to $0.0087. Building and testing step 44 called no model. Its first showing on staging cost $0.002304, for one made-up firm's dream and one judgement. Both proposals were refused. Testing the changed instructions then cost $0.7045: $0.3363 for a first run that stopped early and $0.3682 for the second. Testing the one-word rule cost $0.265953. The second showing's learning run cost $0.001813, for one made-up firm's dream and one judgement. The third showing's learning run, whose lesson was approved, cost $0.001756.

## Did learning pay for itself?

Book lesson 37.5 works it out like this:

> net value = chance that the lesson is right × future assignments it touches × what it saves on each − what learning cost − what a bad lesson is expected to cost

| Part | What we know |
| --- | --- |
| Chance that a lesson is right | Not measured yet on real books. In each of runs 3 to 5, 6 of 7 lessons passed the gate, on cases we wrote ourselves |
| Future assignments it touches | Not measured yet. It needs real clients and how often a supplier returns |
| What it saves on each | Not measured yet. A suggestion saves the reviewer's time, not a model call, so it needs review minutes with and without it |
| What learning cost | $0.0058 to $0.0087 for one made-up firm's dream and gates |
| What a bad lesson costs | Not measured yet. It needs corrections that a lesson caused, and the time to undo them |

One of five parts has a number, so there is no answer yet.

## What would measure it

| Missing number | The run that gives it | What it needs |
| --- | --- | --- |
| Review minutes for a question with a suggestion and without one | A trial at a real firm, which compares the two sides' minutes | Three finished months of one client, a lesson, and a real reviewer |
| Autonomy rate and cost before | The weekly report (`scripts/weekly-report.sh`) over real months, before the first release | A pilot firm's finished months |
| The same after a release | The canary's own comparison: `zsh scripts/release.sh status <firm ID>` | A lesson, so at least three finished months of one client, and then the founder's number of jobs on each side |
| The same after the typed tool | The golden set before and after, then the weekly report | A new comparison with ordinary supplier names, and then the tool in use. The founder decided on 25 December 2026 to leave the tool off, so neither is planned |

**How long a canary takes.** At a share of one job in ten, 3 jobs on the new release need about 30 client months. A firm with 10 clients gets there in about 3 months, and a firm with one client in about 30. This is arithmetic, not a measurement. It is also why a release belongs to a firm and not to one client.

## What the comparison leaves out

*(Added after Codex's review, 25 December 2026.)*

- **The cost of looking up a suggestion.** Each lookup asks a small model for the meaning of a line. That cost is logged, and the trial's comparison doesn't count it. How much it is for one month: not measured yet. The log lines `lessons-*` of a first real month would show it.
- **Calls whose answer was lost.** The budget keeps the most such a call could have cost until the month ends. Nothing compares it with the provider's bill afterwards.
- **Months with questions and no proposed entry.** They have no review minutes, so a trial made of such months can wait without an end. The page shows how many months have minutes, and a person can take the trial back. How often it happens: not measured yet. A first real firm's trial would show it.
- **Step 31's own suite.** A release is checked with the planted details and its own lessons. Step 31's tests of model requests, logs and stored data run with our code, not for each release.

## Assumed by Claude

- "The right account beside the question" is the fairest before and after for a lesson as the product works today.
- One client's month is the assignment. A chat turn is not one.
- The model price list in `src/prices.ts` is still the current one; the costs above were worked out with it on the day of each run.
