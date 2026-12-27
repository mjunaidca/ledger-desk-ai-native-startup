# Codex review of step 9, fourth run (10 December 2026, after the third run's fixes)

Run by Claude from the shell at my request, read-only (`codex exec -s read-only`), on the working tree including uncommitted changes. Claude's instructions asked Codex to treat "not yet committed or tagged" as a note, not a deduction. Codex's report is below, unchanged except that its scores are removed and local file paths are shortened. The "duplicate section 6" it found in the interview guide was Claude's editing mistake and was removed after this run.

---

**[score removed] — does not pass.** The pass mark is 7. I graded the working-tree content, including today’s edits. No files were edited. Neither missing interviews nor uncommitted changes caused a deduction.

**1. The eight problems from the last review**

| # | Status | Current evidence and judgment |
|---|---|---|
| **1. P1 is weaker than its statement** | **Partly fixed** | [problem.md:213](venture/docs/problem.md:213) now requires **“3 or more new clients”**, fixing the one-client loophole. But [line 224](venture/docs/problem.md:224) says a median fee of **“$4,000 or more”** means the **“$4,000 to $6,000 a client”** statement holds. A $10,000 median would pass that rule while contradicting the stated range. Comparable-client fees also remain an estimate of forgone revenue, not evidence that those prospects would have bought and stayed. |
| **2. The guide does not collect O1’s financial loss** | **Fixed** | [interview-guide.md:257](venture/docs/discovery/interview-guide.md:257) asks financing method, repayment time, interest or fees and lost discounts, then repeats the measurements **“for each time.”** Both copies of section 6 contain these additions. The remaining O1 problem is scoring, not this missing collection. |
| **3. P1’s guide can produce unscorable answers** | **Partly fixed** | [interview-guide.md:277](venture/docs/discovery/interview-guide.md:277) collects monthly client counts, individual deadlines, books **finished**, and postponed clients separately. But a second section 6 at [line 296](venture/docs/discovery/interview-guide.md:296) repeats the defective version. Its F question asks when books **“go out”**, omits monthly denominators and combines **“turn away or put off.”** Neither copy is marked superseded. |
| **4. O2’s failure explanation is wrong; collection misses record timing** | **Partly fixed** | [problem.md:214](venture/docs/problem.md:214) now says **“no support for O2”** and records different failure reasons. That repairs the original combined-condition inference. However, [interview-guide.md:262](venture/docs/discovery/interview-guide.md:262) adds only **“When were they due?”** Sent and due dates do not establish when overdue invoices appeared in the records available to the owner. That remains required by O2. |
| **5. P4 lacks a complete target-group rule** | **Partly fixed** | [problem.md:216](venture/docs/problem.md:216) now explicitly uses non-outsourcing practices and ends a repeated tie as **“not tested.”** But the extra round must use **“the same practices as P1’s extra round”** without explaining what happens when P1 requires no extra round. Its pass interpretation also remains logically stronger than its counting condition; see below. |
| **6. P5’s sample rule changes the effective threshold** | **Fixed** | [problem.md:217](venture/docs/problem.md:217) now requires at least three respondents and at least 60% qualifying. That is a consistent proportion with an explicit minimum. Small samples remain weak evidence, but this particular threshold defect is repaired. |
| **7. P9 is claimed mandatory but remains optional** | **Fixed** | [interview-guide.md:286](venture/docs/discovery/interview-guide.md:286) explicitly says **“Question 7 (P9) moves into the must-ask for every practice.”** That overrides its old optional placement. |
| **8. New research does not substantiate old revision reasons** | **Partly fixed** | [problem.md:242](venture/docs/problem.md:242) no longer presents commercial sales share as a measured share of late-paid jobs. But [line 45](venture/docs/problem.md:45) still says **“as I dug more”**, and [line 91](venture/docs/problem.md:91) says **“grounded as I researched more”**, without identifying the source or observation behind either December 5 revision. The later research cannot establish that history. |

**2. Rubric score**

The rubric is [SUBMITTING.md:119](SUBMITTING.md:119).

| Part | Score | Reason |
|---|---:|---|
| Real evidence | **[score removed]** | The calculation is traceable and customer numbers are labelled hypotheses. The claimed research behind substantive version changes remains untraceable. No deduction for having no interviews at this step. |
| Builds what the step asks | **[score removed]** | Statements, versions, three risks per buyer and the counterargument are present. The required test-and-kill specifications are not yet a coherent deliverable: current instructions conflict and some rules test weaker claims. This deduction is for content, not commit status or the absence of a proven business model. |
| Tested and measured | **[score removed]** | Counterexamples still defeat O1 and P4, P1’s interview instructions conflict, and O2 lacks a required observation. The rubric says a failed test outweighs everything else in this row. |
| Honest reasoning | **[score removed]** | Uncertainty and AI involvement are disclosed. Several conclusions overreach, and consequential choices still lack adequate founder explanations. |
| Safety, privacy and spend | **[score removed]** | No apparent secrets, identifying customer details or customer records in the reviewed material. This document-only step has no runtime side effects or spending to test. This is not a repository-wide security audit. |
| NOTES | **[score removed]** | Required work record, choices, practice score, deviations and reflection are present. The missed conversation commitment is now explicitly acknowledged and rescheduled. |
| **Total** | **[score removed]** | **Fail.** |

**3. Problems introduced or left exposed by the latest changes**

**The duplicate section 6 is an operational regression.** The two F questions disagree about the event, denominator and rejected-versus-postponed distinction. Following the later copy recreates the defect the earlier copy fixes. The later summary also claims that P9 has a pass mark: **“tests that have a pass mark … P9”** at [interview-guide.md:333](venture/docs/discovery/interview-guide.md:333). The current scoring table has no P9 row or threshold. P9 can remain an unscored question; the coverage claim must say that.

**O1 still permits a pass that contradicts “each time.”** The statement says roughly $10,000 and $500–$700 **each time**. The new rule requires only one qualifying amount and one qualifying cost; they need not even belong to the same event. An owner with one $10,000 gap costing $500 and one $100 gap costing $5 qualifies. Three such owners pass O1, although their annual cost is $505, not the stated $1,000–$1,400. Compare [problem.md:70](venture/docs/problem.md:70) with [line 212](venture/docs/problem.md:212).

**The new severity explanation conflicts with O1’s kill rule.** [problem.md:228](venture/docs/problem.md:228) says:

> “A fee or cost that comes out lower than my statement doesn't end the idea on its own.”

But O1 excludes every owner whose events cost less than $500. Ten owners with repeated $10,000 gaps costing $499 would yield zero qualifying owners and trigger **“drop the cash-gap problem for owners.”** Lower cost alone therefore can end this problem under the written rule. “Cost unknown” is also counted against O1 rather than distinguished from observed low cost. The file acknowledges that consequence, but acknowledgement does not reconcile the conflicting instructions.

**P4 confuses failure to solve both problems with failure to solve late closes.** Its counting condition is that AI ended **both** late closes and turned-away work. Its pass explanation says a tool **“has not ended late closes for most.”** That does not follow. Every practice could have eliminated late closes while still rejecting work; none would count, and P4 would pass. The added questions at [interview-guide.md:284](venture/docs/discovery/interview-guide.md:284) also establish what happened *since* adoption, not necessarily what the tool changed. Ask separately about the two outcomes and their prior state.

**The guide retains hypothetical and presupposing questions.**

- [Line 171](venture/docs/discovery/interview-guide.md:171): **“What would have made you keep going?”** is hypothetical. It cannot establish an actual, addressable reason for stopping offshore work.
- The duplicate F question at [line 329](venture/docs/discovery/interview-guide.md:329), **“About what would each have paid a year?”**, elicits imagined revenue.
- The new B follow-ups assume something was financed and repaid. They need an explicit branch after an owner says no borrowing was needed; a late-paid job does not itself establish a cash gap.

**“Before reading any result” is contradicted by its own trigger.** [decision-log.md:212](venture/docs/decision-log.md:212) says:

> “The first interviews show owners can't say what a gap cost … I change the rule before reading any result, never after.”

Those interview answers are already results. A valid procedure would label them a pilot, record the amendment, and test the revised rule on later interviews.

Two older unsupported conclusions also remain: **“7 of 10 owners never feel it”** at [problem.md:249](venture/docs/problem.md:249) does not follow from seven failing a compound threshold; **“a cheaper alternative”** at line 251 has no price comparison in the reviewed files.

**4. Decision ownership and founder reasons**

**The attribution is broadly honest on the written record; the reasons are not sufficient for all today’s rules.** Files cannot independently authenticate who typed or chose something.

The log distinguishes founder choices, accepted AI suggestions and the latest sequence in which Claude wrote rules before the founder selected options. [Line 212](venture/docs/decision-log.md:212) explicitly admits:

> “I gave no new words with the three picks.”

That is honest disclosure, not a sufficient explanation.

| Today’s decision | Are the founder’s reasons enough? |
|---|---|
| Promised deadline, fallback and frequency — log:206 | **Partly.** “It’s reputation and reliance” explains using promises. It does not explain inferred expectations or half the clients in two of three months. |
| O1 thresholds — log:207, 212 | **No.** “Matches my statement” does not justify the rule, because it still does not match “each time.” It also leaves the extension threshold and treatment of unknown costs unexplained. |
| Minimum samples and one extension — log:208 | **No.** “Finding if our problem is best fit” explains the purpose of discovery, not these stopping rules. |
| Replace P3 with P1 — log:209 | **Enough for the replacement, not the numbers.** “P1 is the statement,” together with the explicit target-group explanation, supports removing P3. |
| Narrow failure conclusions — log:210 | **Attribution sufficient; explanation thin.** “Drilling down” does not show understanding of which conclusions the answers support. |
| Retain hypotheses and add research questions — log:211 | **Honestly attributed to accepted AI reasoning.** It is not presented as an independently developed founder rationale. |
| Latest P1, O1, P4 and P5 choices — log:212 | **Insufficient.** Options and objections are recorded, but the founder does not explain why these tradeoffs are acceptable. |

The missed December 8 action is now accurately recorded in [NOTES.md:103](step-09-a-problem-you-can-test/NOTES.md:103) and [learn-next-tracker.md:20](venture/docs/learn-next-tracker.md:20), with December 19 as the revised date. The historical reflection need not be rewritten.

**5. Three most valuable remaining fixes, in order**

1. **Make one authoritative interview guide. — Can be fixed by editing.** Remove or explicitly supersede the duplicate section 6, retain the corrected P1 collection, add O2’s record-availability observation, replace hypothetical probes with actual past decisions, and correct the P9 coverage claim. Preserve mandatory P9.

2. **Make the statements and scoring rules agree. — Requires founder decisions and own-word reasons, followed by editing.** Decide whether O1 means every qualifying event or only one, how unknown costs affect the outcome, and whether low severity triggers revision or abandonment. Decide how P1’s fee range is judged. Complete P4’s independent extension rule and separate its two outcomes. Check the resulting rules against concrete boundary cases before interviewing.

3. **Finish the reasoning and evidence trail. — Requires the founder’s own words.** Explain why the consequential thresholds and stopping rules are acceptable, identify the research behind the original revisions or admit it was not retained, and replace the impossible “before reading any result” promise with an honest pilot-and-retest procedure. Claude can place and format those answers; it should not invent them.

The founder can commit and tag after review. The existing tag’s exclusion of today’s changes is a handoff note, not a grading deduction.

Files read: **10 unique** including the review skill; **0 additional file reads from memory**. Truncated, unseen portions were retrieved separately; findings were developed from retained summaries.
