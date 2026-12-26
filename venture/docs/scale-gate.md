# Scale gate

*Step 51, 24 December 2026, brought up to date on 26 December. Evidence gathered by Claude. **The decision at the end is the founder's, and is empty until they make it.***

> **Ledger Desk has 0 customers and has earned $0.** No real firm has started a month ([PMF verdict](pmf-verdict.md), [traction](traction.md)). Every result below comes from made-up firms, unless it says otherwise.

| Part | What the evidence shows today | In one line |
| --- | --- | --- |
| 1. The company runs without its founder | **Not shown** | No week away has been held yet, and nobody but the founder can approve |
| 2. The moat holds | **Not shown** | 0 of 20 real hard cases, 0 integrations used by a customer, 3 of 15 on the five moats, scores that Claude proposed and the founder agreed to. The founder chose on 25 December to build the hard cases first. On cases written by an AI our worker did worse than plain Claude, as the table below shows |
| 3. It earns more than it costs, and keeps improving | **Not met** | Nobody has paid, so there is no contribution, cost per customer, lifetime value or payback |

This table is Claude's reading, which the step asks for. It isn't the decision. A gate passes on honesty, so "go back" or "park" can pass as well as "go on".

"(draft)" marks a link to a step that is not merged or approved yet.

## 1. The company runs without its founder

| For | Against |
| --- | --- |
| Cadence, spec template and bug triage are written ([cadence](operations/cadence.md), [triage](operations/bug-triage.md)) | Used for hours, not weeks. No real report has met the triage ([launch gate](launch-gate.md)) |
| A weekly brief is built and on staging since 24 December ([release](../../step-42-the-founder-operating-system/evidence/staging/release.txt)) | Its first scheduled run was due on 25 December at 08:00 in Pakistan, and no file here records it. Production doesn't send it |
| Two weeks of the founder's work are sorted into what only they can do and what a worker could ([audit](operations/founder-audit.md)) | Rebuilt from records, not a log kept at the time |
| Two workers for our own company are built, for support messages and for late months. A five-day simulation lost no message ([log](../../step-46-the-company-runs-on-workers/evidence/five-day-simulation.md)) | **Both are on in production since 26 December, with made-up messages only** ([record](../../step-46-the-company-runs-on-workers/evidence/production/README.md)). Claude, not the founder, closed the first case there. The five days away are booked for 11 to 15 January 2027 and have not happened ([week away](operations/week-away.md)). The second person is an AI, which can remind and pause but not approve, by the founder's choice |
| | Every release and every severe fault still needs the founder. No second person has access ([incident drill](../product/docs/incident-drill.md)) |

## 2. The moat holds

| For | Against |
| --- | --- |
| 143 rule documents, approved by a qualified accountant on the founder's report ([index](../ksor/knowledge/index.md)) | A stranger can't check that approval |
| A runner for the hard cases is built and tested ([moat](moat.md)) | **0 of 20 real hard cases** are in it, so "better than a plain assistant" is not shown. Cases from an AI playing the expert are counted apart. On those our worker did worse than plain Claude: 5 right of 26, against 20 ([what happened](../../step-45-your-moat/evidence/hard-cases/README.md)). On 30 new ones, after it was given freer tools, it got 29 right and plain Claude 30, and the cases were too easy to tell them apart ([result](../../step-45-your-moat/evidence/three-way-test/README.md)) |
| A public API, two signed messages and a QuickBooks adapter exist ([integration audit](integration-audit.md)) | **0 customers use any of them.** The adapter passed all 17 shared checks in Intuit's practice companies, on one run, before one later change to it ([all runs](../../step-45-your-moat/evidence/sandbox/README.md)). It is switched off, with no page to connect it |
| Sign-up, billing and records are ours, not an AI app's ([growth and platform risk](growth-and-platform-risk.md)) | Intuit's own tool has been inside Claude since 8 December ([PMF verdict](pmf-verdict.md), section 5) |
| | The five moats' scores and the answer to the rival were proposed by Claude and agreed by the founder. Nobody has challenged them independently |

## 3. It earns more than it costs, and keeps improving

| Number | Today | Source |
| --- | --- | --- |
| Price | $25 a signed client month up to 200 transactions, $37 above, and $0.25 for each transaction above 400. Nobody has paid it | [pricing](pricing.md) |
| Contribution | **Not measured.** The estimate is $17.55 left of $25 (100 transactions), and $25.84 left of $37 (400 transactions) | [fleet and price](finance/fleet-and-price.md) (draft) |
| Cost to win a customer (CAC) | **None:** no customer has been won. 117 trades owners and 15 accounting practices were written to, and 0 replied | [funnel](funnel.md) |
| Lifetime value (LTV) and payback | **None:** nobody has stayed, because nobody has started | [unit economics](unit-economics.md) |
| AI cost of one month | $0.033 to $0.046, measured in rehearsals on small made-up books | [unit economics](unit-economics.md) |
| Files needed to break even, on estimates, quotes and assumptions | 7 for the bills apart from the founder's $220 Claude plan, after a first firm starts; 17 with that plan, 33 with the expert paid too, 103 with the founder paid as well. It takes half the files to be small ($25) and half bigger ($37), and no firm has told us its mix | [fleet and price](finance/fleet-and-price.md) (draft) |
| Autonomy rate (work accepted without correction) | **No real rate, so no trend.** One reading on made-up jobs: 8 of the 10 decided that week | [report](../evidence/step-25/weekly-report-dev-2026-12-19-2.txt) |
| Cost per job over time | **No trend.** Learning (step 43) and safe releases of what is learned (step 44) are built. One approved lesson came back as the right suggestion on staging, with made-up books. No real job has used one | [step 44's notes](../../step-44-releases-and-typed-tools/NOTES.md) |

## How far the gates have come

| Gate | Decision | What was missing then | Has it arrived? |
| --- | --- | --- | --- |
| [Idea](idea-gate.md), 11 December | Pivot to accounting firms | A firm that says the work is slow and painful | No. The [test log](../evidence/tie-out-test-log.md) has no rows |
| [MVP](pmf-verdict.md), 20 December | Adjust and run more cycles | One real firm | No |
| [Launch](launch-gate.md), 24 December | Go on to Scale, with growth not met | A channel, a customer, a person's drill | No |

## The decision

*The founder's. Claude recommends nothing here until the founder has picked.*

| Option | What it would mean | What must be written with it |
| --- | --- | --- |
| A. Go on, with the Scale gate not passed | Finish the worked example (Parts II to IV) while looking for the first firm | What stops it |
| B. Go back to Launch | Stop adding to the product until one real firm has started a month | Who is asked, how many, by when |
| C. Start as a service first | Do one firm's month by hand with the product behind it, for a fee | Which firm, what fee, who signs |
| D. Pivot | Change the buyer or the problem | Which evidence points there |
| E. Park | Keep it running for almost nothing and stop | What would reopen it |

**My first pick, and why:**

**Claude's argument against it:** *(written after the pick)*

**My final decision, and why:**

**What would change my mind, with a date:**

*Two dates already bind this: "going back if nothing works till 30th Jan" (the founder's words, 24 December; "works" means one real firm starts a month, [launch gate](launch-gate.md)), and 31 January, when the [PMF targets](pmf-verdict.md) end.*

## The strongest case that the company can't run without me yet

The step asks for this case. Because it argues about the decision, it waits in [a separate file](../../step-51-capstone-demo-day/evidence/after-your-first-pick.md) until the founder has picked. Copy it here afterwards.

## Second AI review

Codex reviewed this page and the rest of the step on 24 December 2026, before the fixes listed in the [step's notes](../../step-51-capstone-demo-day/NOTES.md#codexs-review-and-what-was-done-about-it): 4.5 out of 10 for the step and 8.5 out of 20 for the capstone. It has not seen the fixes.

## Assumed by Claude

- "Not shown" means nobody has tested it. "Not met" means the numbers it needs don't exist.
- The step 45 and 49 figures may change when the founder approves those steps.
