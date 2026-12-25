# Step 44 notes

**Done when:**

## Things that could go wrong

*(I name three before I read the rest. The right column is written by Claude from the review.)*

| My fear | What the review found |
| --- | --- |
| | |
| | |
| | |

## Practice questions

Practice: 7 of 10 (25 December 2026; my answers, marked by Claude from the key).

- My answers: 1 D, 2 C, 3 A, 4 B, 5 B and D, 6 D, 7 C, 8 A, 9 A, 10 B
- Missed: 6, 9 and 10, all Domain 4, objective 4.13, Improving the Worker Safely

## Where this step stands *(written by Claude, 24 December 2026)*

| The step asks for | State |
| --- | --- |
| Releases with manifests, a canary, rollback | Built and tested on a throwaway database |
| No release promoted that fails step 31's planted details | Built and tested |
| A learning budget with stop rules | Built and tested. **The numbers are mine to set.** Until then nothing dreams and no canary starts |
| A company's release only on its own jobs | Built and tested, for the firm and for each client |
| One typed tool that calls no model | **Not built.** I picked the job on 25 December 2026: the AI leads and has counting code to use if needed. Its specification, `venture/product/docs/typed-tools/count-filings.md`, waits for my approval |
| The golden set before and after | Not done yet. It needs the typed tool and paid model calls |
| `learning-report.md` | Written, and almost every number in it is "not measured yet" |
| On staging or production | Not yet |

## What was built *(written by Claude from the code)*

| Part | What it does | Where |
| --- | --- | --- |
| Release | A numbered list of one firm's approved lessons, each with its version, candidate, gate report and approver, and the versions of our own code beside it. Nobody can change one | `src/learning/releases.sql`, `releases.ts` |
| Check | Step 31's planted details must be hidden, no lesson may hold a personal detail, and the client's newest test cases must come out right with all the release's lessons together. Without a pass on today's cases, a release can't be tried or promoted. It runs again every night, and a release that fails goes back | `releases.ts`, `src/privacy/planted.ts` |
| Canary | A share of the firm's jobs gets the new release. A job keeps the one it got | `releases.sql` |
| Stop rules | Goes back by itself on more corrections, longer reviews, a higher cost or one critical error. Going forward always needs a person | `releases.sql` |
| A person's own yes | Before anything a person asks for is done, sign-in's own database role notes who the session belongs to, what they asked for and exactly which lesson or release. The database takes the person from that note, once, within five minutes. A name alone can approve nothing | `src/learning/signoff.ts`, `releases.sql` |
| Reviewer's page | Approve a lesson, make a release, try it, use it for every month, or take it back. Add a test case, or report a critical error in a month. Everything that gives the worker something new needs a passkey touch for exactly that act, with a passkey the firm's owner confirmed | `src/api/lessons.ts`, `web/src/pages/lessons.tsx` |
| One command back | `zsh venture/product/scripts/release.sh rollback <firm ID> <release>` | `scripts/release.sh` |
| Learning budget | Each model call reserves the most it can cost before it starts. Dreams stop when the month's budget is spent, after a number of dreams in a row with nothing passing, or when no month has ended since the last dream | `src/learning/budget.ts` |
| Frame for typed tools | Checks what goes in and what comes out. A tool that crashes or answers in the wrong shape has not answered | `src/typed-tools/contract.ts` |

**Where the build differs from the step.**

A release belongs to a firm, but every lesson in it still reaches only the client it came from. If each client had its own releases, one job in ten would be about one month a year, and a comparison would take years.

The shared layer (our code, rules, instructions and models) is written into each release, but it changes for all firms at once when we deploy. The step describes a canary for it too. We don't have one: a job can't stay on old code.

## What it can't do yet

- The page was tried in a real browser with made-up answers. It has not run against a real server and a real passkey yet.
- The passkey's signature is still checked by our server, not by the database. The database checks that the session is open, that the passkey belongs to that person, and that the yes is for exactly this. Someone who took over our server's code and both of its database logins could still write a false yes. Someone who had only the records login could not.
- A test case can't be taken out again on the page, so a wrong one needs us. The page refuses an account the client's months never used, which catches most typing mistakes.
- A new test case is checked against the release in use the next night, not at once.
- With few clients a canary is slow. At one job in ten, 3 jobs on the new release take about 30 client months.
- When a release is taken back, all the lessons it added are held out of later ones, good ones too, because we don't know which was at fault.
- Three jobs on a side prove very little. The rules catch a clearly worse release, not a slightly worse one.
- Nobody is sent a message when a canary goes back by itself. It is in the firm owner's activity log, with the reason, and in `release.sh status`.
- When a firm leaves in the middle of its weekly learning run, the run isn't cancelled. The database shows it nothing and refuses what it writes, so no new model call starts for that firm. A call already on its way still finishes, and its answer is not kept.
- Everything is proven on made-up firms.

## A canary on made-up firms

*(Written by Claude from `evidence/canary-made-up-firm.txt`. The endings of the jobs are invented, so this shows the mechanism and not whether a lesson helps.)*

| Made-up firm | Jobs on the new release | Corrected there | Verdict | What happened |
| --- | --- | --- | --- | --- |
| Every job ended equally well | 6 of 60 | 0 | ok | Waits for a person |
| One job on the new release was corrected | 5 of 60 | 1 | worse | Went back by itself |
| Only twelve jobs ended | 1 of 12 | 0 | waiting | Goes on |

These used a share of 10 percent and at least 3 jobs on each side. Those are the test's numbers, not mine.

## The checks *(written by Claude)*

On step 43's version `848c92c`, whose files are the same as main at `47d497d`, in the cloud, 25 December 2026. No model was called.

| Check | Result |
| --- | --- |
| Type check, product and web | Clean |
| Worker tests | 2,019 passed |
| Database tests | 1,030 passed. One is skipped: it only prints the canary table above |
| Architecture check | 30 passed |
| The showing planned for staging, rehearsed on a throwaway database with a written AI answer | Passed: three made-up months, one approved lesson, and the suggestion on a later month (`venture/product/test/learning/staging-lesson.node.ts`) |
| Each guard of this step broken on purpose | 91 of 91 noticed (`evidence/guards-broken-fourth-run.txt`), and three more in the staging script |
| Step 43's guards broken again on the changed code | 60 of 65 noticed at first. The other five breaks were aimed at rules step 43 had replaced that morning. Aimed at the rules in force, all five were noticed (`evidence/step-43-guards-again.txt`) |
| The reviewer's page in a real browser, with made-up answers | 9 of 9 |
| Staging | Not released yet. The steps are in `evidence/staging-steps.md` |
| The second AI review (Codex) | Not done yet |

The rehearsal found a fault before staging did: the sample client's own line carries no supplier name in our ledger, so no lesson could ever match it. The staging script adds one line that does.

### Known gap

A supplier that moves to another account can come back as a new lesson after three agreeing months (rules version 2). If a reviewer's older test case still names the old account, that lesson fails its test every time, and the page has no way to correct the case. Until it does, such a lesson is never offered. Nothing wrong is suggested.

## Gilsdorf grades

Not done yet. The step is not finished.

## What I would do differently

## Reflection

- What I learned:
- What was hard, and how I got past it:
- What I will learn next:

## Assumed by Claude

- A job is one client's month, as in step 43.
- "My measures" for a worse canary are corrections, review minutes, cost and critical errors. I set how much worse is too much.
