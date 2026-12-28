# Scale gate

*Step 51, 24 December 2026, brought up to date on 26 December. Evidence gathered by Claude. **The decision at the end is the founder's: park the company until Part II is done.***

> **Ledger Desk has 0 customers and has earned $0.** No real firm has started a month ([PMF verdict](pmf-verdict.md), [traction](traction.md)). Every result below comes from made-up firms, unless it says otherwise.

| Part | What the evidence shows today | In one line |
| --- | --- | --- |
| 1. The company runs without its founder | **Not shown** | Two of our own jobs run on workers on production since 26 December. The week away is planned for 11 to 15 January, and nobody but the founder can approve |
| 2. The moat holds | **Not shown** | 0 of 20 real hard cases, 0 integrations used by a customer, 3 of 15 on the five moats, scores that Claude proposed and the founder agreed to. The founder chose on 25 December to build the hard cases first. On cases written by an AI our worker did worse than plain Claude, as the table below shows |
| 3. It earns more than it costs, and keeps improving | **Not met** | Nobody has paid, so there is no contribution, cost per customer, lifetime value or payback |

This table is Claude's reading, which the step asks for. It isn't the decision. A gate passes on honesty, so "go back" or "park" can pass as well as "go on".

## 1. The company runs without its founder

| For | Against |
| --- | --- |
| Cadence, spec template and bug triage are written ([cadence](operations/cadence.md), [triage](operations/bug-triage.md)) | Used for hours, not weeks. No real report has met the triage ([launch gate](launch-gate.md)) |
| A weekly brief is built and on staging since 24 December ([release](../../step-42-the-founder-operating-system/evidence/staging/release.txt)) | It has sent itself once, about made-up firms, and Telegram accepted it. Nobody recorded reading it ([record](../../step-42-the-founder-operating-system/evidence/staging/first-scheduled-run.txt)). Production's first is due on 28 December ([deploy page](../product/docs/deploy.md)) |
| Two weeks of the founder's work are sorted into what only they can do and what a worker could ([audit](operations/founder-audit.md)) | Rebuilt from records, not a log kept at the time |
| Two workers for our own company, for support messages and for late months, have been **on in production since 26 December** ([release](../../step-46-the-company-runs-on-workers/evidence/release/README.md)). A made-up serious message became a case after about 28 minutes, and a made-up small one was filed ([record](../../step-46-the-company-runs-on-workers/evidence/production/README.md)) | Tried with made-up messages only. Claude sent them and closed the case at the founder's keyboard, so the founder has not yet answered one there. Telegram accepted the alert; its arrival on the phone was not seen |
| A five-day simulation lost no message ([log](../../step-46-the-company-runs-on-workers/evidence/five-day-simulation.md)) | **The real week has not happened.** It is planned for 11 to 15 January 2027 ([week away](operations/week-away.md)). The second person is an AI, which can remind and pause but not approve, so its own page says the week can't show that the company ran without the founder |
| | Every release and every severe fault still needs the founder. No second person has access ([incident drill](../product/docs/incident-drill.md)) |

## 2. The moat holds

| For | Against |
| --- | --- |
| 143 rule documents, approved by a qualified accountant on the founder's report ([index](../ksor/knowledge/index.md)) | A stranger can't check that approval |
| A runner for the hard cases is built and tested ([moat](moat.md)) | **0 of 20 real hard cases** are in it, so "better than a plain assistant" is not shown. Cases from an AI playing the expert are counted apart. On those our worker did worse than plain Claude: 5 right of 26, against 20 ([what happened](../../step-45-your-moat/evidence/hard-cases/README.md)). On 30 new ones, after it was given freer tools, it got 29 right and plain Claude 30, and the cases were too easy to tell them apart ([result](../../step-45-your-moat/evidence/three-way-test/README.md)) |
| A public API, two signed messages and a QuickBooks adapter exist ([integration audit](integration-audit.md)). In Intuit's practice companies the adapter passed all 17 shared checks, on one run ([all runs](../../step-45-your-moat/evidence/sandbox/README.md)) | **0 customers use any of them.** One check was added to the adapter after that run. The adapter and the messages are switched off, and there is no page to connect QuickBooks |
| Sign-up, billing and records are ours, not an AI app's ([growth and platform risk](growth-and-platform-risk.md)) | Intuit's own tool has been inside Claude since 8 December ([PMF verdict](pmf-verdict.md), section 5) |
| | The five moats' scores and the answer to the rival were proposed by Claude and agreed by the founder. Nobody has challenged them independently |

## 3. It earns more than it costs, and keeps improving

| Number | Today | Source |
| --- | --- | --- |
| Price | $25 a signed client month up to 200 transactions, $37 above, and $0.25 for each transaction above 400. Nobody has paid it | [pricing](pricing.md) |
| Contribution | **Not measured.** The estimate is $17.55 left of $25 (100 transactions), and $25.84 left of $37 (400 transactions) | [fleet and price](finance/fleet-and-price.md) |
| Cost to win a customer (CAC) | **None:** no customer has been won. 117 trades owners and 15 accounting practices were written to, and 0 replied | [funnel](funnel.md) |
| Lifetime value (LTV) and payback | **None:** nobody has stayed, because nobody has started | [unit economics](unit-economics.md) |
| AI cost of one month | $0.033 to $0.046, measured in rehearsals on small made-up books | [unit economics](unit-economics.md) |
| Files needed to break even, on estimates, quotes and assumptions | 7 for the bills apart from the founder's $220 Claude plan, after a first firm starts; 17 with that plan, 33 with the expert paid too, 103 with the founder paid as well. It takes half the files to be small ($25) and half bigger ($37), and no firm has told us its mix | [fleet and price](finance/fleet-and-price.md) |
| Autonomy rate (work accepted without correction) | **No real rate, so no trend.** One reading on made-up jobs: 8 of the 10 decided that week | [report](../evidence/step-25/weekly-report-dev-2026-12-19-2.txt) |
| Cost per job over time | **No trend.** Learning (step 43) and safe releases of what is learned (step 44) are built. On staging, one lesson the founder approved came back as the right suggestion, on made-up books. No firm on production learns, and no real job has used a lesson | [step 44's notes](../../step-44-releases-and-typed-tools/NOTES.md) |

## How far the gates have come

| Gate | Decision | What was missing then | Has it arrived? |
| --- | --- | --- | --- |
| [Idea](idea-gate.md), 11 December | Pivot to accounting firms | A firm that says the work is slow and painful | **Not for checking.** Three more accounting firms were heard by 26 December. In all three the slow part was waiting for the client, and where a time was given the check took 10 to 20 minutes ([synthesis](../evidence/interviews/synthesis-2.md)). The planned [test log](../evidence/tie-out-test-log.md) has no rows |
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

**My first pick, and why:** "We will put full time to complete Part II and then go for finding customers, as the industry is moving fast with Dots and Duet AI. This looks sensible."

*(26 December 2026. The founder gave a direction and no letter. It fitted A or E.)*

**Claude's argument against it,** written on 26 December 2026, after the pick:

1. **It gives up the founder's own date without saying so.** The line about 30 January needs one real firm that starts a month. Looking for customers after Part II means that almost nobody is asked before that day. Then the date tests nothing: a miss would show that nobody was asked, not that nobody wanted it.
2. **More building was already turned down, yesterday.** For the weakest moat the founder agreed to "one firm's real month", with "more building" as the option not taken ([decision log](decision-log.md), 25 December). Part II is more building.
3. **A fast industry makes building worth less, not more.** Plain Claude already beat our worker 20 to 5 on one set of made-up cases ([what happened](../../step-45-your-moat/evidence/hard-cases/README.md)), and got 30 to our 29 on the next ([moat](moat.md)). What the big labs can't ship is a firm that trusts us with its books, and its corrections.
4. **Part II can't close any open part of this gate.** Real hard cases, a real cost for each month and a firm that stays all need a firm.
5. **The newest talks changed the question.** Three of three firms said the slow part is waiting for the client. Asking what that waiting costs takes hours, and the answer could change what is worth building in Part II.

**For the founder's side:** a worker that acts by itself could chase the client's papers, which is the slow part those firms named. No customer is let down by the wait, and the bills are small.

**The question to answer:** what would you see by a named day that makes you stop building and go and ask?

**After the argument, the founder kept the direction:** "We will be better positioned to reach firms after the next bootcamp, as it's all connected." *(26 December 2026.)*

**My final decision, and why:** "E) Park the company until Part II is done." "We will be better positioned to reach firms after the next bootcamp, as it's all connected."

*(26 December 2026. The first sentence is option E, worded by Claude and picked by the founder after the argument. How the company is kept while it is parked was proposed by Claude and agreed by the founder the same day ([parked](operations/parked.md)).)*

**What would change my mind, with a date:** "My guess is 10 days, so Jan 10th is right."

*(26 December 2026: the founder's date for Part II to be done. If it isn't done by 10 January 2027, the founder looks at this gate again that day. That second part is from Claude's question, and Claude reads "rest looks ok" as a yes to it.)*

*Two dates already bind this: "going back if nothing works till 30th Jan" (the founder's words, 24 December; "works" means one real firm starts a month, [launch gate](launch-gate.md)), and 31 January, when the [PMF targets](pmf-verdict.md) end.*

**Moved on 26 December 2026:** the first of the two is now 28 February 2027 ([launch gate](launch-gate.md)). The first firm is asked by 22 January and 10 people by 31 January ([pipeline](gtm/pipeline.md)). Claude proposed the dates and the founder agreed: "yes all good". The first point of Claude's argument was about the old date. The second, 31 January, moved to 28 February later the same day ([PMF verdict](pmf-verdict.md)).

## The strongest case that the company can't run without me yet

*Written by Claude, and kept in [a separate file](../../step-51-capstone-demo-day/evidence/after-your-first-pick.md) until the founder had given a first direction. That file also says what speaks the other way.*

1. **There is no company to run yet.** Without a customer, five quiet days would show that nothing happened, not that the work went on.
2. **Every important path ends with one person.** Releases, severe faults, sales, the accountant's questions and the passkeys all need the founder. The [incident drill](../product/docs/incident-drill.md) had an AI as the helper, and nobody else has access.
3. **The operating rules are days old.** The brief has arrived on its own schedule once, about made-up firms, and the two weeks of work behind the audit were rebuilt from records.
4. **The accountant is a second single point.** One person approves the rules and there is nobody to stand in.
5. **The way back is close.** By 28 February one real firm must have started a month (30 January when this was written). Calling the company ready before then would contradict the founder's own line.

## Second AI review

Codex reviewed this page and the rest of the step on 24 December 2026, before the fixes listed in the [step's notes](../../step-51-capstone-demo-day/NOTES.md#codexs-review-and-what-was-done-about-it). It read the whole step again on 26 December, after the fixes. Both times the capstone was under the pass mark. Both reviews are in Git, without the scores: [24 December](../../step-51-capstone-demo-day/evidence/codex-review-2026-12-24.md), [26 December](../../step-51-capstone-demo-day/evidence/codex-review-2026-12-26.md). Our one grade is in the [step's notes](../../step-51-capstone-demo-day/NOTES.md#grades).

## Assumed by Claude

- "Not shown" means nobody has tested it. "Not met" means the numbers it needs don't exist.
- The step 49 figures may change when that step is approved.
- "By 26 December" is the day the talks were written up. The day of each talk isn't recorded.
