# Codex review of step 9, seventh run (10 December 2026, finished at 07:27 UTC)

Run by Claude from the shell at my request, read-only (`codex exec -s read-only`), on the working tree including uncommitted changes, at the same time as the runs for steps 10 and 11 or 9. Codex's report is below, unchanged except that its scores are removed and local file paths are shortened. Fixes made after it are listed in this step's `NOTES.md`.

---

**Step 9 scores [score removed] and fails. The pass mark is 7.** The latest edits improve the interview guide and make several scoring gaps explicit. The worked cases still leave results that two graders could score differently. I graded the working tree, including uncommitted and untracked changes, with no deduction for their status. Step 9 does not require customer interviews, and their absence cost no points. I edited no files.

## 1. What changed since the prior review

The first table covers every finding in the prior review’s disposition table. The second covers the additional findings and proxy limits that review raised. File names in the tables link to the current working tree.

| Prior finding | Status | Current evidence |
|---|---|---|
| P1 could pass below three clients and $12,000–$18,000. O1 could pass below the claimed costs. | **Partly fixed** | “A pass is not a fit” correctly calls the floors continuation thresholds. P1 now collects a fee for each comparable client. The annual aggregation and missing-data rules remain incomplete. [Problem 225–227] · [Guide 374] |
| O1’s financial loss was missing from the interview. | **Fixed** | B asks for interest or fees and any lost supplier discount for each borrowing event. How to score a partly known cost remains open. [Guide 317–321] |
| P1 collection was unscorable and section 6 was duplicated. | **Partly fixed** | Section 7 controls. F gets monthly counts, reasons for each turn-away, and postponed starts separately. It now records “no date,” but the scoring rule for that answer is still missing. [Guide 299–301] · [Guide 370–375] |
| O2 overstated failure and omitted when invoices entered the records. | **Fixed** | The result says “no support for O2.” B2 asks when invoices appeared as unpaid. The timing proxy still has the limits below. [Problem 216] · [Guide 322–329] |
| P4 lacked its own extension and blurred ending one outcome with ending both. | **Fixed** | The tie gets its own extra round. G records both outcomes and asks what caused any change. [Problem 218] · [Guide 363–366] |
| P5’s small-sample threshold and binding-bar precedence. | **Partly fixed** | The ceiling arithmetic is right and question 6 now asks about a bar. The usable denominator and the precedence between “never considered” and a binding bar remain open. [Problem 219] · [Problem 288–294] · [Guide 384–388] |
| P9 was mandatory in one place, optional or scored in another. | **Fixed** | P9 is must-ask and has no pass mark. The Problem row now explicitly identifies the old wording and points to the live question. [Problem 172] · [Guide 390–394] · [Guide 420] |
| The December 5 research trail did not support the reasons for the first revisions. | **Partly fixed** | Notes now says the pages were not kept. That accounts for the gap. “As I dug more” and “as I researched more” still give no traceable observation. The December 10 proposal was declined. [Notes 117] · [Problem 45–47] · [Problem 93] · [Research 3–14] |
| O1 could combine one large gap with a different costly gap. | **Fixed** | Two individual gaps must each clear both floors. [Problem 214] · [Problem 224] |
| O1 treated low and unknown costs alike. | **Partly fixed** | Low costs and unknown costs now have separate dispositions. Excluding unknowns can still turn 2 of 10 interviewed into a pass on 2 of 6 measured. Mixed costs appear only as “Claude’s reading” in the worked cases. [Problem 229] · [Problem 276–279] |
| Several follow-ups were hypothetical, leading or presupposing. | **Fixed for the cited prompts** | The guide branches before asking about discounts, unpaid invoices and consequences. It asks for an actual comparable fee and what happened before outsourcing stopped. The new wording gaps below still matter. [Guide 319–334] · [Guide 374] · [Guide 384–388] |
| Changing the rule after seeing results conflicted with deciding in advance. | **Fixed** | The log treats those first interviews as a trial if a rule needs changing and scores the amended rule only on later interviews. [Log 217–220] |
| The case against said seven owners never felt pain and called offshore work cheaper without a price comparison. | **Fixed** | It now allows smaller or rarer gaps and says the file contains no offshore price comparison. [Problem 305–307] |
| P1 could pass on two practices while the fee needed three. | **Partly fixed** | A continuation pass with the fee “not tested” is explicit. “Whatever the result,” replace every figure, still contradicts it. The open list recognizes that conflict and leaves it unsettled. [Problem 226–227] · [Problem 294] |
| P1 and P4 could issue opposite decisions on ending the practice route. | **Fixed for that conflict** | P1 controls whether the route ends. P4 narrows the buyer if P1 passes. The separate inference about room for the service remains partly fixed. [Problem 218] · [Problem 256] |
| Capacity-specific turn-aways, invoice timing, tool attribution and skipped P5 branches were mishandled. | **Fixed for the cited collection defects** | The guide captures each reason, asks for the invoice record date and the reported cause of tool-related changes, and records a skipped branch as “not asked.” [Guide 328] · [Guide 366] · [Guide 374] · [Guide 406] |
| The “1 time in 4” explanation lacked a basis, and Notes overstated founder authorship. | **Partly fixed** | The probability was withdrawn. Notes still says the six earlier reasons were “in my own words,” while the log includes accepted Claude reasoning. The log’s blanket claim that why cells quote the founder is also too broad. [Problem 233] · [Notes 97] · [Log 203] · [Log 215–216] |
| Claude’s 4-of-10 rule lacked founder adoption and some reasons were thin or absent. | **Partly fixed** | “Chosen now” records adoption. “I gave no reason” and “None was shown to me” are explicit. The approved wording explains fixing the rule in advance. It gives no reason for choosing four. [Problem 258] · [Log 223] |

| Additional finding from that review | Status | Current evidence |
|---|---|---|
| O1 can pass with just two qualifying owners out of ten, and mixed costs were undefined. | **Partly fixed** | The example and both denominators are now disclosed. No minimum measured sample was adopted, and the mixed-cost cases remain interpretations. [Problem 276–279] · [Problem 290] |
| P5 can have one or zero usable answers and the guide omitted the binding-bar probe. | **Partly fixed** | The probe is back. The example with one usable answer is still explicitly unsettled. [Guide 388] · [Problem 291] |
| P4 inferred “never tried” and room for a service from current use. | **Partly fixed** | The explanation now limits the inference to the tool’s performance, and question 3 asks about abandoned tools. The score table still says “That fills the software space” and asks whether the worker “has room there.” The decision log still uses “never tried” for the trigger. [Problem 218] · [Problem 256] · [Guide 360–366] · [Log 221] |
| P1 lacked deadline and annual fee rules. | **Partly fixed** | The expected-date question is anchored to the three months and monthly fees are multiplied by 12. The promised-date question still says “What date do you give them,” and the rule still lacks a missing-date disposition and a complete aggregation method. [Guide 371–374] · [Problem 225–227] · [Problem 292] |
| Current pointers and descriptions disagreed. | **Fixed for the cited discrepancies** | The top pointer names the controlling table, P9 points to the live question, Notes distinguishes the four research additions from P9, and Journey corrects “showed” to a calculation on assumptions. The December 5 Journey is a dated snapshot. [Problem 25] · [Problem 172] · [Notes 99] · [Journey 198] |
| The borrowing calculation and rounded hypothesis were conflated. | **Fixed** | $258–$516 interest plus a $200 discount gives $458–$716 per event, or $916–$1,432 for two. The file now distinguishes that from the hypothesis of $500–$700 per event. [Problem 67–74] · [Notes 5] |
| O2’s timing proxy can pass without avoidable loss or fail despite useful warning. | **Not fixed** | An invoice in the records 14 days ahead and awareness 5 days ahead can count even if the owner had no useful action available. A useful warning available 10 days ahead can miss the floor. [Problem 149] · [Problem 216] |
| O5 can pass on owners who never had the cash-gap problem. | **Not fixed** | Three owners who bought routine bookkeeping can pass O5 even if none had the qualifying pain. The stated limit is accurate. The result still drives a decision about buyer priority. [Problem 152] · [Problem 217] |
| P5 can miss first-time buyers and pass without evidence they would accept this arrangement. | **Not fixed** | It measures past offshore objections. “Never considered” is excluded, and a fixable objection can count without any history of accepting supervised work by the proposed team. [Problem 168] · [Problem 219] · [Guide 384–388] |

## 2. Rubric score

| Rubric part | Score | Reason |
|---|---:|---|
| Real evidence | **[score removed]** | The borrowing illustration is reproducible from stated inputs. The original research behind two revisions is untraceable, and the later desk research is labelled unchecked and unadopted. |
| Builds what the step asks | **[score removed]** | The versions, risks, questions, stopping actions and case against are present. The first draft missed the prescribed four-sentence form, and parts of the final claims still lack usable measurement rules. |
| Tested and measured | **[score removed]** | Worked examples document failures but leave them in force. The current script has never been rehearsed end to end. The rubric says “A failed test outweighs everything else in this row.” |
| Honest reasoning | **[score removed]** | The log records rejected options and distinguishes founder choices from AI suggestions. P1 still calls the statement “false for this group” on a small continuation test, and P4’s table still claims more than the answers establish. |
| Safety, privacy and spend | **[score removed]** | The reviewed Step 9 material exposed no secrets, identifying customer details or customer data. There is no product side effect or spend to demonstrate here. |
| NOTES | **[score removed]** | The founder’s Done when, reflection and what they would do differently are present. The required account of what they did and the choices they made is partly AI-written. |
| **Total** | **[score removed]** | **Fail.** |

[Rubric 119–132] · [Step README 97–100] · [Guide 299–301] · [Notes 21–27]

## 3. Worked cases, open points and interview coverage

### Worked cases

| Case in Problem §3 | Grader’s check |
|---|---|
| O1, everyone measured and one short | **Correct with an input assumed.** 3/10 passes. 2/10 gets one extra round, and 4/15 passes. The shorthand cases need the qualifying borrowing and cause from the full rule. |
| O1, some left out | **Correct.** The four exclusions leave six measured. 2/6 is 33.3%, above 30%. The guard sees 4/8, exactly 50%, and applies only above half. With those four known low, 2/10 gets an extra round. |
| O1, guard applies | **Correct.** 5/7 is about 71%, so the result is “not tested.” |
| O1, $200 plus unknown | **Reasonable interpretation, unsettled rule.** With exactly two eligible gaps, the $200 gap makes a pass impossible. Keeping the owner in the denominator follows that logic. The written exclusion could still be read to remove the owner, and the guard could count the owner as unknown. |
| O1, $500, $200 and unknown | **Reasonable interpretation, unsettled rule.** The unknown can supply the second qualifying gap, so the result is genuinely indeterminate. The rule should say this explicitly and cover the converse case where two gaps already qualify and a third is unknown. |
| P1, pass | **Correct if all five are eligible and both positives have scorable deadlines.** Two meet both conditions, so 2/5 passes. |
| P1, fee with three practices | **Arithmetic correct under the example’s assumption.** If the three quoted fees apply to both turn-aways at their respective practices, annual estimates are $8,000, $8,000 and $10,000. The median is $8,000 and the median fee is $4,000. F collects a fee per turn-away, so the general rule must sum each practice’s actual pair or larger set before taking the median of practice totals. It also needs to define which comparable fees enter the per-client median. |
| P4, exactly half | **Correct.** 2/4 is exactly half, so one extension applies. A remaining exact tie is “not tested.” The table leaves the result of an extension with zero additional usable answers implicit. |
| P5, clear and binding bar | **Correct on the facts stated.** Three positives among five is 60% if “unclear” stays in the denominator under the fail cell. A binding bar overrides a fixable quality objection. That example does not settle what happens when the same practice is also “never considered.” |

[Problem 212–229] · [Problem 268–286] · [Guide 370–388]

### The six open points

1. **O1 minimum measured sample.** The 2/6 example is a valid reading of the current rule. Reporting 2/6 measured and 2/10 interviewed prevents a misleading headline, but still leaves the continuation decision dependent on exclusions.
2. **P5 minimum usable answers.** The one-answer example exposes a real ambiguity. Zero usable answers also needs an explicit outcome. The minimum of three should say which answers count toward the minimum as well as toward the share.
3. **P1 missing client dates.** This is a real scoring hole. In a month with five clients, two late, two on time and one without a deadline, the same answers give 2/5 or 2/4. That can change whether the practice counts.
4. **P5 “never considered” plus a bar.** This is a real conflict. The live guide can now produce both labels because question 6 asks about a bar “whatever they answered.”
5. **P1 fee with fewer than three positives.** This is a direct conflict between “not tested” and “each statement’s figures … are replaced.” The same gap exists when three practices count but one or more supply no comparable fee.
6. **Incomplete extra rounds.** Partly overstated in the open list. The problem table lacks explicit P1 and O5 minimums for a short round, but the log already says an incomplete P1 extension is “not tested.” O1 gives a share when owners are excluded for missing costs. It does not clearly extend that share to a recruitment shortfall. The “rule not settled” holding line prevents a false verdict while leaving these differences unresolved.

[Problem 214–227] · [Problem 288–297] · [Log 223] · [Guide 384–388]

### Can section 7 collect everything the rules need?

**No.** Some inputs are now collected. These remaining gaps can change a verdict.

| Test | What the script can collect and what still breaks |
|---|---|
| **O1** | B gets each borrowing’s cause, amount, instrument, duration and cost components. The new distinction between borrowing and a cash gap needs an event identifier. A card draw and a credit-line draw covering the same shortfall could be counted as two gaps. “How much was it?” also needs to distinguish the total gap from the amount financed. An unknown discount or unknown gap size still has no complete scoring rule. [Guide 313–321] · [Problem 214] |
| **O2** | B2 gets sent, due and record dates. The script should tie them to the invoice that caused the same shortfall. An unrelated overdue invoice could satisfy the timing rule. Question 4 also does not explicitly select the most recent shortfall if there were several. The rule has no disposition for “I don’t know” about the record date. [Guide 322–329] · [Problem 216] |
| **O5** | Question 2 covers last month’s bookkeeping and “any other work” in the last year. Someone who cancelled ordinary paid bookkeeping two months ago can hear “other work” as catch-up or forecasting and be missed. Ask explicitly about routine paid bookkeeping at any point in the 12 months. The scoring rule still measures spending across owners generally. [Guide 309–312] · [Problem 217] |
| **P1** | F gets monthly denominators, the turn-away reason, and a fee per comparable client. It still asks for promised dates in the present tense and does not explicitly collect a distinct promised or expected date for each client-month when those dates changed. The practice screen asks how many clients are contractors, not whether at least five are **monthly bookkeeping** clients. F can supply the monthly count, but the eligibility screen should use that answer. The script can supply a reported comparable fee. It cannot establish that the rejected prospect would have signed or stayed. [Guide 356–359] · [Guide 370–375] · [Problem 124–126] · [Problem 225] |
| **P4** | G collects before and after for both outcomes and asks about attribution. “And since?” gives no minimum follow-up or comparable workload. A respondent who used a tool for one quiet month can say turn-aways stopped without having had prospects to turn away. “Before those” is also awkward when no current tool was named. The guide can record a past tool trial. It has no question that establishes willingness to hand over a whole close. [Guide 360–369] · [Problem 218] · [Problem 256] |
| **P5, P3 and P9** | P5 now collects the binding-bar answer, including when someone never considered offshore work. “Ever stopped you” can surface an expired bar, so the current route needs a check that it still applies. P3 now covers rework in earlier batches and dates of errors reaching clients. P9 collects actual prior AI-prepared work and has no pass mark. The short practice list still spends time on question 4 before F and the P5 branch, even though F replaces question 4’s turn-away follow-up. It is still possible to run out of time before P5. [Guide 367–388] · [Guide 390–406] |

The latest edits also leave three document-level discrepancies:

- **The worked table implies more authority than it has.** “Each row applies the rules above exactly as they are written” is too strong for the mixed-cost rows and the P1 aggregation. The mixed-cost rows disclose that they are interpretations. The P1 row should do the same for applying one fee to both clients. [Problem 268–281]
- **The P4 conclusion was corrected in one place.** “That is all it shows” in the explanation is sound. “That fills the software space” in the scoring table, and the log’s “never tried” trigger, still point to stronger conclusions. [Problem 218] · [Problem 256] · [Log 221]
- **P1’s literal failure claim conflicts with the continuation framing.** “The statement in section 2 is false for this group” can follow from 3 of 10 even though the result only misses a provisional threshold in a small sample. Conversely, 2 of 5 can pass with two $4,000 turn-aways per practice. That supports continuing under the chosen floor and cannot also serve as confirmation of the original prevalence and annual-fee claims. [Problem 124] · [Problem 215] · [Problem 225–227]

The main monetary sums add up. Three clients at $4,000–$6,000 gives $12,000–$18,000. Two $375 losses give $750. The new worked fee example’s problem is the aggregation assumption, rather than multiplication.

## 4. Where the founder’s own words are expected

Authorship below follows the files’ labels. I had no underlying chat or decision cards to independently establish authorship.

| Place | What the academy requires | What is present |
|---|---|---|
| **First problem draft** | **Required.** “Write the problem statement in four sentences, by hand, before you ask Claude anything.” [Step README 69] | Founder-attributed, one sentence per buyer. Notes says the founder filled Claude’s one-sentence frame, so the record does not establish the before-AI sequence. This affects the build score. [Problem 31–33] · [Problem 79–81] · [Notes 50–54] |
| **Done when** | **Required founder entry.** “Write your ‘Done when’ sentence at the top.” [Step README 63] | Founder’s words. The subsequent update is separately labelled Claude’s wording and placed by the founder’s choice. [Notes 3–5] |
| **What I did, choices and what I would do differently** | **Required in founder wording.** “What you did, the choices you made and what you would do differently, in your own words.” [Rubric 130] | The main activity summary is Claude’s wording. The deviations paragraph and later review history mix AI wording, founder selections and direct quotes. “Next time I would…” is explicitly the founder’s wording. A separate deviations paragraph is a fork convention. This affects the Notes score. [Notes 21–27] · [Notes 48–58] · [Notes 97–117] |
| **Three reflection lines** | **Required in founder wording.** “`NOTES.md` ends with three lines in your own words.” [Step README 224] | All three are founder-attributed with spelling fixes. The count in the last line was selected by the founder. All are filled. [Notes 119–123] |
| **Practice questions** | **Independent answers required.** “Answer on your own, without AI.” [Step README 104] | The founder’s answer letters are recorded as answered alone, with Claude scoring them. Score and missed domain are filled. |
| **Main decision and rejected options** | **Founder ownership required.** “The step’s main decision is yours, made before your AI argued the other side.” The checklist asks for “the options you weighed and who decided it.” [Step README 223] | Founder’s initial picks and rejected options are recorded. The first final practice set was an accepted AI suggestion, disclosed as such. The current P1 selection records the founder’s “P1 is the statement” and alternatives. The academy does not require a verbatim explanation of every threshold. [Log 207–208] · [Log 214] · [Log 223] |
| **Response to the case against** | **Response required.** “Help me write … what I changed because of your argument and what I chose not to change, and why.” The step permits help with the wording. [Step README 86] | The change, the reason for keeping the core idea, and “I don’t know yet” are founder-attributed. Claude wrote the explanation of the remaining risk and what might resolve it. [Problem 314–324] |
| **A personal reason for each version** | **Fork convention for verbatim reasons.** The academy asks for “each version of the statement and what changed.” [Step README 218] | The reasons at Problem 45, 93 and 136 are founder-attributed. The reason at 75 is Claude’s reading, confirmed by the founder. The version changes are present. The missing source trail is an evidence issue. |
| **A personal reason on every log row** | **Fork convention.** The academy grades honest attribution and founder ownership of the main decision with rejected options. [Rubric 128] | The December 10 Step 9 rows contain founder quotes, short selections and accepted AI reasoning. Row 219 says “Not given,” and row 223 says “I gave no reason.” Rows 218, 220, 222 and 223 label the approved AI explanations. The blanket authorship claim at 203 should match those labels. No deduction for empty verbatim reasons on individual rows. [Log 203] · [Log 211–223] |
| **Early risks, Journey’s “In my words,” and declined research fields** | **Fork conventions.** | The three risks and Journey reflection are founder-attributed. The declined proposal’s four decision cells and two “Why (my words)” lines are empty by design. The surrounding research is Claude’s wording and the proposal was declined. [Notes 7–11] · [Journey 207] · [Research 20–29] · [Research 102] · [Research 126] |

## 5. Three fixes, in order

1. **Settle the scoring rules and rerun the worked cases through the live guide.** Decide O1’s measured minimum and mixed-cost rule, P5’s usable minimum and binding-bar precedence, P1’s missing-date rule, and the stopping result for each incomplete round. Then rehearse a missing, mixed and ordinary case using section 7 from start to finish and record the result and time. **Needs founder decisions and file edits. The rehearsal needs no web source or customer interview.**
2. **Make each verdict match its evidence.** Define the P1 fee median and the median of per-practice annual totals, including when either is unavailable. Align the P4 table, explanation and log with what the tool history can show. Tighten the O2 link between the invoice and the shortfall, and decide whether O5 measures general spending or spending among owners with the pain. **Needs file edits and founder decisions about which answers warrant changing course.**
3. **Write the founder’s short account in Notes and close the December 5 source trail honestly.** The founder should describe what they did and why they kept or changed the decisive choices. Notes already says the December 5 pages were not retained. A web source needs opening if the founder recovers a specific page and wants to rely on it, or if the fork adopts a claim from the declined research. **Needs the founder’s own words. Opening a replacement source cannot establish what drove the original revisions.**

**This can reach 7 before interviews.** The biggest available gain is in Tested and measured. Settled rules and a rehearsal that produces consistent results would address the reason for the zero. The founder still needs to make the unresolved stopping decisions and supply the required Notes account. Interviews will test the business hypotheses themselves.

Files read: **9 unique, 1 referenced from memory** (the supplied AGENTS.md). External claims were graded on the evidence trail in the submitted files.

[Step README 63]: step-09-a-problem-you-can-test/README.md:63
[Step README 69]: step-09-a-problem-you-can-test/README.md:69
[Step README 86]: step-09-a-problem-you-can-test/README.md:86
[Step README 97–100]: step-09-a-problem-you-can-test/README.md:97
[Step README 104]: step-09-a-problem-you-can-test/README.md:104
[Step README 218]: step-09-a-problem-you-can-test/README.md:218
[Step README 223]: step-09-a-problem-you-can-test/README.md:223
[Step README 224]: step-09-a-problem-you-can-test/README.md:224
[Rubric 119–132]: SUBMITTING.md:119
[Rubric 128]: SUBMITTING.md:128
[Rubric 130]: SUBMITTING.md:130
[Problem 25]: venture/docs/problem.md:25
[Problem 31–33]: venture/docs/problem.md:31
[Problem 45–47]: venture/docs/problem.md:45
[Problem 67–74]: venture/docs/problem.md:67
[Problem 79–81]: venture/docs/problem.md:79
[Problem 93]: venture/docs/problem.md:93
[Problem 124]: venture/docs/problem.md:124
[Problem 124–126]: venture/docs/problem.md:124
[Problem 149]: venture/docs/problem.md:149
[Problem 152]: venture/docs/problem.md:152
[Problem 168]: venture/docs/problem.md:168
[Problem 172]: venture/docs/problem.md:172
[Problem 212–229]: venture/docs/problem.md:212
[Problem 214]: venture/docs/problem.md:214
[Problem 214–227]: venture/docs/problem.md:214
[Problem 215]: venture/docs/problem.md:215
[Problem 216]: venture/docs/problem.md:216
[Problem 217]: venture/docs/problem.md:217
[Problem 218]: venture/docs/problem.md:218
[Problem 219]: venture/docs/problem.md:219
[Problem 224]: venture/docs/problem.md:224
[Problem 225]: venture/docs/problem.md:225
[Problem 225–227]: venture/docs/problem.md:225
[Problem 226–227]: venture/docs/problem.md:226
[Problem 229]: venture/docs/problem.md:229
[Problem 233]: venture/docs/problem.md:233
[Problem 256]: venture/docs/problem.md:256
[Problem 258]: venture/docs/problem.md:258
[Problem 268–281]: venture/docs/problem.md:268
[Problem 268–286]: venture/docs/problem.md:268
[Problem 276–279]: venture/docs/problem.md:276
[Problem 288–294]: venture/docs/problem.md:288
[Problem 288–297]: venture/docs/problem.md:288
[Problem 290]: venture/docs/problem.md:290
[Problem 291]: venture/docs/problem.md:291
[Problem 292]: venture/docs/problem.md:292
[Problem 294]: venture/docs/problem.md:294
[Problem 305–307]: venture/docs/problem.md:305
[Problem 314–324]: venture/docs/problem.md:314
[Guide 299–301]: venture/docs/discovery/interview-guide.md:299
[Guide 309–312]: venture/docs/discovery/interview-guide.md:309
[Guide 313–321]: venture/docs/discovery/interview-guide.md:313
[Guide 317–321]: venture/docs/discovery/interview-guide.md:317
[Guide 319–334]: venture/docs/discovery/interview-guide.md:319
[Guide 322–329]: venture/docs/discovery/interview-guide.md:322
[Guide 328]: venture/docs/discovery/interview-guide.md:328
[Guide 356–359]: venture/docs/discovery/interview-guide.md:356
[Guide 360–366]: venture/docs/discovery/interview-guide.md:360
[Guide 360–369]: venture/docs/discovery/interview-guide.md:360
[Guide 363–366]: venture/docs/discovery/interview-guide.md:363
[Guide 366]: venture/docs/discovery/interview-guide.md:366
[Guide 367–388]: venture/docs/discovery/interview-guide.md:367
[Guide 370–375]: venture/docs/discovery/interview-guide.md:370
[Guide 370–388]: venture/docs/discovery/interview-guide.md:370
[Guide 371–374]: venture/docs/discovery/interview-guide.md:371
[Guide 374]: venture/docs/discovery/interview-guide.md:374
[Guide 384–388]: venture/docs/discovery/interview-guide.md:384
[Guide 388]: venture/docs/discovery/interview-guide.md:388
[Guide 390–394]: venture/docs/discovery/interview-guide.md:390
[Guide 390–406]: venture/docs/discovery/interview-guide.md:390
[Guide 406]: venture/docs/discovery/interview-guide.md:406
[Guide 420]: venture/docs/discovery/interview-guide.md:420
[Notes 3–5]: step-09-a-problem-you-can-test/NOTES.md:3
[Notes 5]: step-09-a-problem-you-can-test/NOTES.md:5
[Notes 7–11]: step-09-a-problem-you-can-test/NOTES.md:7
[Notes 21–27]: step-09-a-problem-you-can-test/NOTES.md:21
[Notes 48–58]: step-09-a-problem-you-can-test/NOTES.md:48
[Notes 50–54]: step-09-a-problem-you-can-test/NOTES.md:50
[Notes 97]: step-09-a-problem-you-can-test/NOTES.md:97
[Notes 97–117]: step-09-a-problem-you-can-test/NOTES.md:97
[Notes 99]: step-09-a-problem-you-can-test/NOTES.md:99
[Notes 117]: step-09-a-problem-you-can-test/NOTES.md:117
[Notes 119–123]: step-09-a-problem-you-can-test/NOTES.md:119
[Log 203]: venture/docs/decision-log.md:203
[Log 207–208]: venture/docs/decision-log.md:207
[Log 211–223]: venture/docs/decision-log.md:211
[Log 214]: venture/docs/decision-log.md:214
[Log 215–216]: venture/docs/decision-log.md:215
[Log 217–220]: venture/docs/decision-log.md:217
[Log 221]: venture/docs/decision-log.md:221
[Log 223]: venture/docs/decision-log.md:223
[Journey 198]: venture/docs/founder-journey.md:198
[Journey 207]: venture/docs/founder-journey.md:207
[Research 3–14]: venture/evidence/research/step-09-problem-desk-research-2026-12-10.md:3
[Research 20–29]: venture/evidence/research/step-09-problem-desk-research-2026-12-10.md:20
[Research 102]: venture/evidence/research/step-09-problem-desk-research-2026-12-10.md:102
[Research 126]: venture/evidence/research/step-09-problem-desk-research-2026-12-10.md:126
