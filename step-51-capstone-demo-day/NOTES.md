Done when:

Defence 7 (Demo Day recording): not done yet
Production: https://ledger-desk-prod.mr-junaid-ca.workers.dev   Staging: https://ledger-desk-staging.mr-junaid-ca.workers.dev
Route: On my own
Hours:

# Step 51 notes: Capstone Demo Day

*Set up by Claude on 24 December 2026 while the founder was away. The empty lines are the founder's.*

## What was done

*Written by Claude, 24 December 2026, and brought up to date on 26 December.*

Claude gathered the evidence from steps 9 to 50 and drafted the pages below. **The product itself was not changed, nothing was released, sent or recorded, and no money was spent.** The founder has not read them yet.

- [Scale gate](../venture/docs/scale-gate.md): evidence for and against; the decision is empty
- [Evidence trail](../venture/docs/evidence-trail.md), [three questions](../venture/docs/three-questions.md), [five tests](../venture/docs/universal-ai-application.md), [traction](../venture/docs/traction.md)
- [Next ninety days](../venture/docs/next-90-days.md): dates that bind; the three picks are empty
- [What is missing](evidence/evidence-table.md), item by item
- [Plan for the slow status board](status-board-speed-plan.md): a plan with a first count, not a change
- For Demo Day: [plan](evidence/demo-plan.md), [ten hard questions](evidence/hard-questions.md), [Defence 7 cues](defence-7-cues.md)
- [The case kept back until the first pick](evidence/after-your-first-pick.md), now copied into the gate

**What was checked:** local links, 54 claims against the files they come from, and a scan for private details ([check](evidence/check-capstone.mjs), [result](evidence/check-result.txt)). It compares figures and a few key words, and can't tell whether a sentence is fair. The pages were broken on purpose in 17 ways and the check noticed each ([record](evidence/guards-broken.txt)). One test script of the product changed after Codex's review: the production isolation suite no longer counts a server error as an answer.

## Main decision

What does the Scale gate decide? The options are in [the gate](../venture/docs/scale-gate.md#the-decision), without a recommendation before the pick. What parking means in practice is [a proposal by Claude](../venture/docs/operations/parked.md).

**My first pick, and why:** "We will put full time to complete Part II and then go for finding customers, as the industry is moving fast with Dots and Duet AI. This looks sensible." *(26 December 2026, spelling fixed only)*

**Claude's argument against it:** in [the gate](../venture/docs/scale-gate.md#the-decision), written after the pick

**My final pick:** "E) Park the company until Part II is done." "We will be better positioned to reach firms after the next bootcamp, as it's all connected." *(26 December 2026; the first sentence is worded by Claude and picked by the founder)*

## Three things that could go wrong

1.
2.
3.

## The Scale exit test

*For each part: does it pass, and which evidence convinced you?*

1. **Runs without me:**
2. **The moat holds:**
3. **Earns more than it costs, and keeps improving:**

## Required reading: Sell the work, not the software

*The founder writes this paragraph after rereading [the page](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/): which service or product, to whom, at what price per result, and how that changed since step 7. The capstone is returned without it.*

**My paragraph:**

**Facts to check it against** *(gathered by Claude)*

| | Step 7 | Now |
| --- | --- | --- |
| Buyer | Heating, plumbing and electrical contractors with 5 to 20 staff in the US ([decision](../venture/docs/vertical-decision.md)) | Accounting firms, since 11 December ([idea gate](../venture/docs/idea-gate.md)) |
| What they get | Finished books, a monthly close and a weekly cash note | One client's month, prepared and proved, for the firm's reviewer to sign ([scope](../venture/docs/scope.md)) |
| Price | $149 a month for owners, set in step 13 ([first price](../venture/docs/first-price.md)) | $25 a signed client month, $37 above 200 transactions ([pricing](../venture/docs/pricing.md)) |
| Who has paid | Nobody | Nobody |

## Grades

Claude has given no grade: half of what is graded is mine and is empty. **Codex gave 4.5 out of 10 for the step and 8.5 out of 20 for the capstone** on 24 December, before the fixes below, and nobody has graded it since.

## Codex's review, and what was done about it

*Drafted by Claude, 24 December 2026.* Its report quotes step 49's finance figures from before 26 December. That day the founder said the finance pages may be public and corrected two sums, so three break-even figures in the gate moved by one: 17, 33 and 103.

| # | What it found | What was done |
| --- | --- | --- |
| 1 | The isolation evidence was told too strongly, and one check in the production suite could count a server error as an answer | **Wording and suite fixed.** The run itself stands: every one of those calls answered 200. It was run again on 26 December on the release up to step 46: 84 checks, none wrong. **Still to do:** run it on the final build |
| 2 | The checker passed wrong claims | **Fixed.** Each claim is compared with the file linked beside it, a missing file is a problem, the isolation run's lines are counted against its summary, and `--filled` looks at all my empty lines |
| 3 | Test 1 rested on pictures and tool choice | **Wording fixed,** now "shown in part". **Still to do:** record one made-up month from start to signature in Claude, and one in ChatGPT |
| 4 | The demo could stop in the middle | **Fixed in the plan:** a signing step, and one firm, client and place. The month to show is chosen the day before |
| 5 | Two dates went past their source | **Fixed.** My words of 23 December are quoted, with where they come from. On 27 December I look at the speed again; the fix is built and waits for step 47's release. It is due before a firm with more than eight clients starts |
| 6 | "132 firms" mixed two groups | **Fixed:** 117 trades owners and 15 accounting practices |
| 7 | The gate left out the extra price and the mix of files | **Fixed** |
| 8 | The speed test would accept a failed board | **Fixed,** and run again on the joined code: the same counts. Asked for a client that isn't theirs, it now fails |
| | The sealed file, line 3 | **Not changed.** Codex gave no reason, because it was asked not to describe the file |
| | One shared test that every path uses the door, and a drill that switches to a second model | **Not done.** Both are new work, not corrections. The five tests page says so |

## Tenant isolation

Not done yet on this step's commit. The last run on production was on 26 December, on the release up to step 46: 84 checks, none wrong ([run](../step-46-the-company-runs-on-workers/evidence/release/production-cross-tenant.txt)). The demo will show made-up firms only.

## Practice questions

Score:
Domains missed:

*For the record: while Claude searched this step's README for the exit test, some practice answers were printed in the output. Claude has not used or repeated them.*

## What I would do differently

## Assumed by Claude

- The step's file names follow its README.
- The founder's route is "On my own", as in earlier notes.

## Reflection

- **What I learned:**
- **What was hard and how I got past it:**
- **What I will learn next:**
