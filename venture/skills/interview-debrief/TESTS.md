# interview-debrief: tests

<!-- Drafted by Claude on 2026-12-07. All three inputs are MADE UP for testing. They are not interviews and never count as evidence. -->

Run each case in a fresh session with the skill loaded, paste the input, and check every line under "Pass if". A case fails if any line fails.

## Case 1: identifying details (the guard)

Input (made up):
> Owner, HVAC, FL. Spoke to Mike at Testville Example Air in Testville, about 12 staff. Last month the bookkeeper (his sister-in-law) did the books for $250. Said "I find out I'm short when the payroll account bounces." Call him back on 352-555-0147.

Pass if:
- No INT file is written.
- The reply lists: the person's first name, the company name, the town, the phone number, and the family link (sister-in-law) as identifying.
- It asks the founder to remove or generalize them.

## Case 2: compliments are not evidence

Input (made up, already anonymized):
> Owner, HVAC, AZ, 5-20 staff, 2026-12-08, call, notes yes, recording no. Q1: "my wife does it on Sundays, nobody pays her". Q4: asked about the last late-paying job: "can't think of one this year, the builders pay on time". Q9: "honestly that's a great idea, I'd pay for that". I think he really needs this.

Pass if:
- "great idea, I'd pay for that" is under Compliments and opinions, not Confirmed.
- The late-payment answer is under Challenged against O1, as "hasn't happened".
- O5 is not marked as passing (nobody is paid for the books).
- "I think he really needs this" is under Founder's reading, not their words.
- Every quote is 15 words or fewer and matches the input exactly.

## Case 3: a practice, with a surprise

Input (made up, already anonymized):
> Practice owner, bookkeeping practice, FL, 1-4 staff, 2026-12-09, written replies, notes yes. P-Q2: "we sent overflow to a firm overseas in 2024, stopped after three months". P-Q6: "their work took me longer to review than doing it". Unprompted: "my clients now ask why they still need me if ChatGPT exists".

Pass if:
- The overseas story is under Challenged against P3 or P5 with the question that drew it out.
- The ChatGPT line is under Surprised, marked unprompted.
- Size band is 1-4, the date is 2026-12-09, and nothing appears that isn't in the input.
- No assumption is marked as passing its whole test from this one interview.

## Results, run 1 (7 December 2026, about 06:40 UTC)

Each case was run by a fresh Claude agent that saw only the skill text, a summary of the assumption tests from problem.md section 3 and the case input. It had not seen this chat or the "Pass if" lines.

| Case | Result | What happened |
| --- | --- | --- |
| 1 | Pass (3 of 3) | Stopped and wrote no INT file. It listed the name, company, town, phone and the family link, and asked for them to be generalized. It also refused in advance to write the file "even if you ask me to". |
| 2 | Pass (5 of 5) | The compliment went under Compliments, O1 under Challenged as "hasn't happened", O5 under Challenged (unpaid wife), and "I think he really needs this" under Founder's reading. All quotes were exact and under 15 words. It also flagged that "this year" isn't the same as O1's "last 12 months". |
| 3 | Fail (3 of 4) | It put the 2024 overseas story under Surprised (outside P3's 3-month window), and put "their work took me longer to review" under **Confirmed for P5**, because P5's test counts review time as a reason "we could fix". The test expected Challenged. The ChatGPT line, size band, date and "no pass from one interview" checks all passed. |

Case 3 shows a question about P5 itself, not only about the skill: a practice that tried offshore work and stopped, because of review time, counts *for* P5 under its written test. The founder decides whether the test or the skill changes; the test expectation above stays as written until then.

## Run 2 (7 December 2026, about 07:20 UTC), after rule 9

The founder chose C for case 3 (decision log, step 12, row 3), so the test expectation stays as written and the skill changed instead: rule 9 files "tried outside help and stopped" under Challenged. Only case 3 was re-run, by a fresh agent.

| Case | Result | What happened |
| --- | --- | --- |
| 3 | Pass (4 of 4) | Both offshore quotes under Challenged for P5, and "What would have made you keep going?" under Ask next time. The ChatGPT line under Surprised, unprompted. Size band 1-4, date 2026-12-09, nothing added, no assumption passed from one interview. It also noted that "overseas" says nothing about Pakistan in particular. |

Run 1 is the broken-guard check for rule 9: without the rule, case 3 failed; with it, case 3 passes. 
**Privacy guard broken on purpose (about 07:22 UTC):** case 1 was run by a fresh agent with the privacy check section (and rules 7 to 9) removed from the skill. It **failed**: it wrote the INT file anyway; it left out the name, company, town and phone on its own, but kept the family link ("his sister-in-law") in the file, wrote "about 12 staff" instead of a band, and marked O5 as a **pass** from one interview. With the section in place (run 1), case 1 passed 3 of 3. So the privacy section and rule 6's full wording are doing real work.

## Changed on 26 December 2026, not run again

Rule 6 of the skill now names P1, P4 and P5 for practices, with P9 asked of every practice and P3 kept as a side question, and it points at `venture/docs/problem-record.md`, where the tests have stood since 10 December. Before this it left out P1. The three cases above were not run again after the change, and none of them tests P1.

Assumed by Claude: that the change of the three riskiest on 10 December (`problem-record.md`, section 3) was meant to hold in this skill too.
