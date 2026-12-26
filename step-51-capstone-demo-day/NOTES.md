Done when: the gate has my reason, my three picks have numbers and dates, a stranger can open my recording, and the test of one firm against another passes on the version I tag.

Defence 7 (Demo Day recording): not done yet
Production: https://ledger-desk-prod.mr-junaid-ca.workers.dev   Staging: https://ledger-desk-staging.mr-junaid-ca.workers.dev
Route: On my own
Hours: 10 so far (26 December 2026)

# Step 51 notes: Capstone Demo Day

**We worked on this step together: I decided and confirmed; Claude researched, drafted, built and checked.** *(24 to 26 December 2026.)*

## What was done

*24 December 2026, and brought up to date on 26 December.*

Claude gathered the evidence from steps 9 to 50 and drafted the pages below. **The product itself was not changed, nothing was released, sent or recorded, and no money was spent.**

- [Scale gate](../venture/docs/scale-gate.md): evidence for and against, and the decision
- [Evidence trail](../venture/docs/evidence-trail.md), [three questions](../venture/docs/three-questions.md), [five tests](../venture/docs/universal-ai-application.md), [traction](../venture/docs/traction.md)
- [Next ninety days](../venture/docs/next-90-days.md): the three picks, and the dates that bind
- [What is missing](evidence/evidence-table.md), item by item
- [Plan for the slow status board](status-board-speed-plan.md): a plan with a first count, not a change
- For Demo Day: [plan](evidence/demo-plan.md), [ten hard questions](evidence/hard-questions.md), [Defence 7 cues](defence-7-cues.md)
- [The case kept back until the first pick](evidence/after-your-first-pick.md), now copied into the gate

**What was checked:** local links, 56 claims against the files they come from, and a scan for private details ([check](evidence/check-capstone.mjs), [result](evidence/check-result.txt)). It compares figures and a few key words, and can't tell whether a sentence is fair. The pages were broken on purpose in 19 ways and the check noticed each ([record](evidence/guards-broken.txt)). One test script of the product changed after Codex's review: the production isolation suite no longer counts a server error as an answer.

## Main decision

What does the Scale gate decide? The options are in [the gate](../venture/docs/scale-gate.md#the-decision), without a recommendation before the pick. What parking means in practice is [on its own page](../venture/docs/operations/parked.md), which I agreed to.

**My first pick, and why:** "We will put full time to complete Part II and then go for finding customers, as the industry is moving fast with Dots and Duet AI. This looks sensible." *(26 December 2026)*

**Claude's argument against it:** in [the gate](../venture/docs/scale-gate.md#the-decision), written after the pick

**My final pick:** "E) Park the company until Part II is done." "We will be better positioned to reach firms after the next bootcamp, as it's all connected." *(26 December 2026; the first sentence is worded by Claude and picked by the founder)*

## Three things that could go wrong

1. Somebody takes the made-up firms for real customers.
2. I say more than the evidence shows.
3. My recording is missing.

## The Scale exit test

*For each part: does it pass, and which evidence convinced you?*

1. **Runs without me:** No. Every release, every severe fault and every sale still needs me, and nobody else has access. The week away is planned for 11 to 15 January and hasn't happened yet ([gate, part 1](../venture/docs/scale-gate.md#1-the-company-runs-without-its-founder)).
2. **The moat holds:** Not shown yet. We have 0 of 20 real hard cases, and no customer uses an integration. On made-up cases plain Claude got 20 of 26 right and our worker 5; on 30 easier ones it was 30 against 29 ([gate, part 2](../venture/docs/scale-gate.md#2-the-moat-holds)).
3. **Earns more than it costs, and keeps improving:** No. 0 firms have paid, so what we keep from a month is only an estimate, and there is no trend ([gate, part 3](../venture/docs/scale-gate.md#3-it-earns-more-than-it-costs-and-keeps-improving)).

## Required reading: Sell the work, not the software

*After rereading [the page](https://agentfactory.panaversity.org/from-skills-to-income/sell-the-work-not-the-software/), which I have done many times: which service or product, to whom, at what price per result, and how that changed since step 7.*

**My paragraph:** I sell one client's month, prepared so that a reviewer can check and sign it, to accounting firms, at $25 for each month they sign, or $37 above 200 transactions and $0.25 more for each one above 400. In step 7 I planned to sell finished books and a weekly cash note to US contractors, for a monthly fee. That changed because 132 firms were written to and none replied, and the people I could really talk to were mostly accountants. Nobody has paid yet.

**Facts to check it against** *(gathered by Claude)*

| | Step 7 | Now |
| --- | --- | --- |
| Buyer | Heating, plumbing and electrical contractors with 5 to 20 staff in the US ([decision](../venture/docs/vertical-decision.md)) | Accounting firms, since 11 December ([idea gate](../venture/docs/idea-gate.md)) |
| What they get | Finished books, a monthly close and a weekly cash note | One client's month, prepared and proved, for the firm's reviewer to sign ([scope](../venture/docs/scope.md)) |
| Price | $149 a month for owners, set in step 13 ([first price](../venture/docs/first-price.md)) | $25 a signed client month, $37 above 200 transactions ([pricing](../venture/docs/pricing.md)) |
| Who has paid | Nobody | Nobody |

## Grades

Claude has given no grade yet. It comes after my recording and the test on the final version, because both are part of what is graded. **Codex gave 4.5 out of 10 for the step and 8.5 out of 20 for the capstone** on 24 December, before the fixes below, and nobody has graded it since.

## Codex's review, and what was done about it

*24 December 2026.* Its report quotes step 49's finance figures from before 26 December. That day the founder said the finance pages may be public and corrected two sums, so three break-even figures in the gate moved by one: 17, 33 and 103.

| # | What it found | What was done |
| --- | --- | --- |
| 1 | The isolation evidence was told too strongly, and one check in the production suite could count a server error as an answer | **Wording and suite fixed.** The run itself stands: every one of those calls answered 200. It was run again on 26 December on the release up to step 47: 84 checks, none wrong |
| 2 | The checker passed wrong claims | **Fixed.** Each claim is compared with the file linked beside it, a missing file is a problem, the isolation run's lines are counted against its summary, and `--filled` looks at all my empty lines |
| 3 | Test 1 rested on pictures and tool choice | **Wording fixed,** now "shown in part". **Still to do:** record one made-up month from start to signature in Claude, and one in ChatGPT |
| 4 | The demo could stop in the middle | **Fixed in the plan:** a signing step, and one firm, client and place. The month to show is chosen the day before |
| 5 | Two dates went past their source | **Fixed.** My words of 23 December are quoted, with where they come from. On 27 December I look at the speed again; the fix is live since step 47's release on 26 December. It is due before a firm with more than eight clients starts |
| 6 | "132 firms" mixed two groups | **Fixed:** 117 trades owners and 15 accounting practices |
| 7 | The gate left out the extra price and the mix of files | **Fixed** |
| 8 | The speed test would accept a failed board | **Fixed,** and run again on the joined code: the same counts. Asked for a client that isn't theirs, it now fails |
| | The sealed file, line 3 | **Not changed.** Codex gave no reason, because it was asked not to describe the file |
| | One shared test that every path uses the door, and a drill that switches to a second model | **The first half was done on 26 December.** While the product's whole test suites ran, every call to a client's books was watched. From the product's own code, every one that could be traced was asked for by the door, and one could not be traced ([what was watched, and what it can't show](evidence/door-paths/README.md)). The drill that switches to a second model is **not done** |

## Tenant isolation

**The product's own tests on this version:** on 26 December, 11:23 to 11:36 UTC, both suites were run in full on commit `e76f8b1`: 1,280 passed and 1 skipped on a real Postgres, and 3,315 in the Worker's own runtime, where one test failed only because of the watch that ran with it and passed without it ([record](evidence/door-paths/README.md)). The product's source, tests and pages are the same in that commit, in the version on production (`510d970c`) and on main (`34e2b58a`).

The test of one firm against another passed on 26 December, 11:09 to 11:12 UTC, on the version now on production (`eed0394b`, up to step 47): 84 checks, none wrong ([run](evidence/production-cross-tenant-eed0394b.txt)). This step changes documents only, so the tagged commit has the same product. The test browser on the Mac used TLS 1.2 without QUIC, because of that Mac's network. Nothing else was different. The demo will show made-up firms only.

## Practice questions

Score: 8 of 10, 26 December 2026. Answered by me and sent as letters; Claude scored them from the answer key and the domain lines.
Domains missed: question 8, Domain 8, Scaling a Company That Runs Without Its Founder (8.1); question 9, Domain 4, Building Universal AI Applications (4.1).

*For the record: while Claude searched this step's README for the exit test, some practice answers were printed in the output. Claude has not used or repeated them.*

## What I would do differently

Talk to people I know in the first week, and send fewer cold emails.

## Assumed by Claude

- The step's file names follow its README.
- The founder's route is "On my own", as in earlier notes.
- Watching the tests counts as "one shared test that every path uses the door" for the paths the tests walk, and not for others.
- The tests were run by Claude on its cloud machine, not on the version tag itself; the product's files were compared with git and are the same.

## Reflection

- **What I learned:** A product can be live and tested and still show nothing about whether anyone wants it.
- **What was hard and how I got past it:** 132 messages brought 0 replies, so I talked to accountants directly.
- **What I will learn next:** By 18 January 2027 I will read the log of the week away and name the 3 jobs that stopped most.
