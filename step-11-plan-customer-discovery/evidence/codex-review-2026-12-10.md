# Codex review of step 11 (10 December 2026)

Run by Claude from the shell at my request, read-only (`codex exec -s read-only`), on the working tree including uncommitted changes. Codex's report is below, unchanged except that its scores are removed and local file paths are shortened and that my first name, which the report quoted once from a message draft, is replaced with "[first name]" (changed by Claude on 10 December 2026). Fixes made after it are listed in this step's `NOTES.md`.

---

**[score removed] — fail.** It falls below 7 and also triggers the rubric’s automatic fail for committed personal details.

I graded the working tree, including the 10 December revisions. Uncommitted edits receive **no deduction**. I changed no files.

| Rubric part | Score | Reason |
|---|---:|---|
| Real evidence | [score removed] | There is a documented rehearsal, audit and tracker. The private lead-list counts cannot be independently checked from this submission, and the founder’s source checks remain blank. Customer interviews are not required to pass this planning step. |
| Builds what the step asks | [score removed] | The artifacts exist, but the practices’ guide was not written by the founder first. Current instructions remain inconsistent. |
| Tested and measured | [score removed] | The current tracker validator passes. Interview coverage still has gaps, and the expanded guide has no demonstrated complete rehearsal. |
| Honest reasoning | [score removed] | The main decision records the founder’s choice and the alternative. Five later reasons remain unwritten, and important sampling decisions remain unresolved. |
| Safety, privacy and spend | [score removed] | A real first name remains in a committed file outside the permitted founder biography. Other privacy and consent gaps remain below. |
| NOTES | [score removed] | Some required passages are the founder’s words; the account of the work and deviations is AI-written, and part of the reflection is an AI option. |
| **Total** | **[score removed]** | **Fail; automatic-fail condition also applies.** |

**Problems with the questions and tests**

1. **O1 can miss qualifying earlier gaps when the latest late payment did not require borrowing.**  
   [interview-guide.md:257](venture/docs/discovery/interview-guide.md:257): “Only if they said they borrowed or used a card to get through that week”; otherwise, “go to ‘how many other times’.”  
   At line 260, the question is “How many other times did **that** happen in the last 12 months?” After a cash-on-hand answer, “that” can mean paying from cash rather than financing a gap. Yet [problem.md:212](venture/docs/problem.md:212) requires two qualifying credit-funded gaps. Earlier events also need to be explicitly tied to late payment for finished jobs.  
   **Fix: editing from existing tests.** Ask about all relevant gaps in the period regardless of how the latest one was covered; collect financing and cause separately for each.

2. **P3 does not establish the required date for rework.**  
   [interview-guide.md:165](venture/docs/discovery/interview-guide.md:165): “Take the last batch of work that came back from them.”  
   The follow-ups ask about changes, but only the *client-reaching error* question specifies the last three months. The latest batch could be older. [problem.md:218](venture/docs/problem.md:218) counts “rework or an error that reached a client in the last 3 months.”  
   **Fix: editing.** Date the batch and rework. P3 is now a side question, so this is not a missing main-assumption test.

3. **P4 collects before/after answers without explicitly collecting the attribution its scoring rule requires.**  
   [interview-guide.md:286](venture/docs/discovery/interview-guide.md:286): “Before that, were contractor clients’ books finished after their date? … And since?”  
   [problem.md:216](venture/docs/problem.md:216) counts a practice that says “an AI tool has ended” both problems. A hiring change or reduced client load could explain the before/after difference.  
   **Fix: editing.** Ask what changed the outcome and what else changed at that time. Do not infer that the tool caused it.

4. **A hypothetical probe survives in the written outreach.**  
   [outreach.md:77](venture/docs/discovery/outreach.md:77): “What would have made you keep going?”  
   The guide explicitly replaces this at [interview-guide.md:289](venture/docs/discovery/interview-guide.md:289) with “What happened just before you stopped?” That correction has not reached the outreach follow-up.  
   **Fix: editing.** Apply the recorded replacement.

5. **The local-accountant guide still contains leading wording and unresolved test coverage.**  
   [interview-guide.md:220](venture/docs/discovery/interview-guide.md:220): “What did they change?” assumes the reviewer changed something.  
   Line 223 asks about paying for something “to make closes faster,” supplying the purpose rather than discovering it. Line 244 admits: “Questions 1 to 4, 6, 8 and 9 have no pass mark yet.”  
   **Fix: mixed.** Neutral wording is an edit. Whether these are exploratory conversations or a new scored sample, and what their tests are, needs the founder’s decision.

6. **The practice sample is insufficiently screened, and the local sample has no target profile.**  
   [target-profile.md:66](venture/docs/discovery/target-profile.md:66) specifies a “US practice of 1 to 10 staff,” but line 69’s screening questions establish contractor clients and outsourcing—not staff size or the respondent’s authority.  
   [interview-guide.md:206](venture/docs/discovery/interview-guide.md:206) says local interview eligibility “is set in `target-profile.md`, and that change is mine to word.” No local-accountant profile is present there.  
   **Fix: mixed.** Add the already-defined practice screening by editing. The local group and who counts require the founder’s decision.

**Contradictions and unfinished operating instructions**

7. **The call has incompatible time promises.**  
   [interview-guide.md:78](venture/docs/discovery/interview-guide.md:78): “Is he or she in for two minutes?”  
   [outreach.md:270](venture/docs/discovery/outreach.md:270): “15 minutes at a time that suits you.”  
   [interview-guide.md:296](venture/docs/discovery/interview-guide.md:296) estimates 12 minutes for owners and 14 for practices, but still says outreach asks for 10. The practice priority order puts the P5 branch last.  
   **Fix: founder decision, then editing.** Distinguish a two-minute invitation from the interview, choose the promised duration, and rehearse the full revised must-ask sequence including consent.

8. **The current definition of an agreed written conversation has not reached the target profile.**  
   [target-profile.md:5](venture/docs/discovery/target-profile.md:5): “answering all 3 outreach questions with a real past event.”  
   [outreach.md:280](venture/docs/discovery/outreach.md:280) instead counts a late-payment event plus the payroll follow-up, or an explicit statement that it did not happen. It expressly preserves the old rule only for old messages.  
   **Fix: editing.** Carry that version-specific rule into the target profile. Booked calls counting for reach, including no-shows, is an explicit decision—not itself a contradiction.

9. **Identity wording is settled, but files still describe it as unsettled.**  
   [consent.md:11](venture/docs/discovery/consent.md:11) and the guide’s version-two opening agree on “an independent founder with accounting training.”  
   Nevertheless, [interview-guide.md:84](venture/docs/discovery/interview-guide.md:84) says “Not settled yet” and describes obsolete Ledger Desk/software-builder introductions. [outreach.md:245](venture/docs/discovery/outreach.md:245) also incorrectly says the opening “still says” software builder.  
   **Fix: editing.** Mark those notices resolved. The explicitly preserved old opening is history, not a current identity violation.

10. **There is no single usable current outreach sequence.**  
    [outreach.md:348](venture/docs/discovery/outreach.md:348): “One message for everyone … Every message carries the guide link.”  
    But [outreach-flow.md:11](venture/docs/discovery/outreach-flow.md:11) still directs drafting from version 4. The follow-up at [outreach.md:213](venture/docs/discovery/outreach.md:213) says “one line on question 2,” although the new message has one question. Line 354 acknowledges this remains unsettled.  
    **Fix: mixed.** Consolidate recorded decisions by editing; the replacement follow-ups are explicitly assigned to the founder.

11. **P1’s promotion to a main risk has not reached the planning summary.**  
    [target-profile.md:68](venture/docs/discovery/target-profile.md:68) still lists “P3 … P4 … P5” as its tests. [problem.md:249](venture/docs/problem.md:249) explicitly replaces P3 with P1.  
    **Fix: editing.** Update the current coverage summary and NOTES. Preserve the original dated decision as history.

**Privacy, checklist and founder-authorship failures**

12. **A real first name is committed outside the permitted biography.**  
    [outreach-flow.md:41](venture/docs/discovery/outreach-flow.md:41): “[first name] again.”  
    This is the founder’s message draft, not a labelled fictional interviewee. Git shows the file is tracked and unchanged in the working tree. [SUBMITTING.md:132](SUBMITTING.md:132) makes committed personal details an automatic fail. The local exception permits the founder’s name only in `venture/founder-bio.md`.  
    **Fix: editing the current file.** Replace it with the established placeholder. That does not remove the existing committed copy. I found no prospect names or contact details in the reviewed submission; “Dale” and “Linda” are explicitly fictional.

13. **Written participants are not told that AI will read their anonymized answers.**  
    [consent.md:13](venture/docs/discovery/consent.md:13) tells callers that “a course reviewer and an AI assistant read them.” The written disclosure at line 20 says only “a public course project.”  
    **Fix: editing.** Carry the already-established disclosure into written messages.

14. **Required privacy checks are deferred until after initial contact.**  
    [target-profile.md:130](venture/docs/discovery/target-profile.md:130) leaves applicable rules unchecked until volume goes “past the first 200.” [consent.md:35](venture/docs/discovery/consent.md:35) postpones confirmation until interviews go “past the first few.”  
    **Fix: requires verification, not merely editing.** These are acknowledged gaps in the submission’s own privacy requirements. This is not a finding that any particular law was violated.

15. **The hand-written-first checklist item is not met for practices.**  
    [interview-guide.md:138](venture/docs/discovery/interview-guide.md:138): “you write the questions”; “I did not write them by hand first.”  
    That directly fails [README.md:221](step-11-plan-customer-discovery/README.md:221). Accepting an AI draft does not satisfy authorship.  
    **Fix: founder work.** Write a fresh guide and have it audited; retain the original history honestly.

16. **Founder-owned passages remain empty or AI-written.**

    | Location and quoted text | What is missing | Fix |
    |---|---|---|
    | [decision-log.md:285](venture/docs/decision-log.md:285): “Mine to add”; same gap at lines 287–290 | Reasons for five decisions | Founder’s words |
    | [interview-guide.md:70](venture/docs/discovery/interview-guide.md:70): “Why, in my words: not written yet” | Reason for changing the AI question | Founder’s words |
    | [interview-guide.md:92](venture/docs/discovery/interview-guide.md:92): “My answer, in my words: not written yet” | Answer to the price-question objection | Founder’s words |
    | [founder-journey.md:249](venture/docs/founder-journey.md:249): “In my words:” | Entire founder reflection line | Founder’s words |
    | [NOTES.md:191](step-11-plan-customer-discovery/NOTES.md:191): “Claude’s: the deviation paragraph … and every fact list” | Own-word account required by the NOTES rubric | Founder’s words |
    | [NOTES.md:210](step-11-plan-customer-discovery/NOTES.md:210): “Claude wrote the options” | Part of the required own-word reflection | Founder’s words |
    | [link-check.md:3](step-11-plan-customer-discovery/link-check.md:3): “My column is mine to fill” | All six founder-check cells remain blank | Founder performs checks and records results |

The artifact-existence and practice-score checklist items are met. The hand-written guide, privacy and wholly own-word reflection items are not. The main decision is recorded; its later missing reasons reduce reasoning credit. The local `step-11-done` tag exists; current remote synchronization and push status were not independently verified.

**The three most valuable fixes, in order**

1. **Remove the committed-name defect from the current submission and finish privacy disclosures/checks.** This addresses the automatic-fail condition and unresolved participant protections.
2. **Produce one current, test-complete interview and outreach sequence.** Resolve O1 enumeration, P3 dates, P4 attribution, sample screening, duration and written-response counting; then rehearse it end to end.
3. **Complete the founder’s work personally.** Write the practice guide, missing reasons, objection response, journey line and own-word NOTES passages. AI confirmation cards cannot replace them.

Files read: **16 unique, 16 referenced from memory for this report.**
