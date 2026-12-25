# Learning report

Written by Claude on 24 December 2026 from the files named here. **It can't yet say whether learning pays.** No real client has a finished month, no release has run for a customer, and the one typed tool that is built is switched off.

## Before and after

| | Before | After the release | After the typed tool |
| --- | --- | --- | --- |
| Verified autonomy rate, real assignments | Not measured yet (0 assignments) | Not measured yet (0) | Not measured yet (0) |
| Cost per assignment, real assignments | Not measured yet (0) | Not measured yet (0) | Not measured yet (0) |
| Model cost of one rehearsal month | $0.0328 to $0.0459 (5 months signed in December) | Not measured yet | Not measured yet |

The rehearsal figure is from `step-36-know-your-numbers/evidence/december-rehearsal.md`: 54 model calls, $0.2305 in all, on made-up books. It leaves out our support time and the firm's checking time.

**What counts.** An assignment is one client's month. The verified autonomy rate is the months a reviewer accepted without changing anything the worker chose, divided by all months started, given-up ones included. The approvals our product always asks for don't count against it. A reviewer who approves without looking makes this rate look better than it is, so the weekly report also counts reviews under two minutes. That report shows months nobody has decided yet on their own line and leaves them out of its rate; the canary counts a given-up month as not accepted.

**A number that is not used here.** The weekly report of step 25 shows 8 of 10 months accepted. Those are 100 invented jobs that tested the report. They measure nothing about the worker.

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
| Chance that a lesson is right | Not measured yet. In each of runs 3 to 5, 6 of 7 lessons passed the gate, on cases we wrote ourselves |
| Future assignments it touches | Not measured yet. It needs real clients and how often a supplier returns |
| What it saves on each | Not measured yet. A suggestion saves the reviewer's time, not a model call, so it needs review minutes with and without it |
| What learning cost | $0.0058 to $0.0087 for one made-up firm's dream and gates |
| What a bad lesson costs | Not measured yet. It needs corrections that a lesson caused, and the time to undo them |

One of five parts has a number, so there is no answer yet.

## What would measure it

| Missing number | The run that gives it | What it needs |
| --- | --- | --- |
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

- One client's month is the assignment. A chat turn is not one.
- The model price list in `src/prices.ts` is still the current one; the costs above were worked out with it on the day of each run.
