# Step 12: Talk to Real People

> This step is about getting evidence from real people instead of your own head: at least ten interviews with people from your target profile, each debriefed the same day, and a synthesis after every five that puts the evidence for and against your idea side by side. At the end you hold ten anonymized interview files, two honest syntheses and a problem statement that fits what people actually said.

**Milestone:** 2, Idea · **Time:** about 15 hours of work, spread over two to six weeks of waiting for people's calendars · **Gate/defence:** none (but you cannot pass step 15, Defence 2, the Idea gate, until these interviews are in) · **Done when:** the README has you write your own; a good one is "at least ten real, anonymized interviews, each with a same-day debrief, two syntheses with evidence for and against and Claude's balance check, `problem.md` re-checked against the evidence, the tracker matching, tagged `step-12-done` and pushed."

## The 7 things to remember

1. Hold at least ten real interviews; five is the floor for a pass, with the reason you couldn't reach ten in `NOTES.md`, and a fabricated interview fails the step outright, because the academy grades the honesty of your evidence, not whether your idea worked.
2. Ask for stories about the last time the problem happened (what they did, what it cost, what they tried), not opinions about the future: "I'd pay for that tomorrow" is a wish, not evidence.
3. Debrief every interview the same day with your `interview-debrief` skill: what confirmed your hypothesis, what challenged it, what surprised you.
4. After every five interviews, write a synthesis with two lists, evidence for and evidence against each of your three riskiest assumptions, every point linked to the interview it came from, plus any pattern by segment.
5. Make Claude check the balance: if one list is much longer, does that reflect what people said or what you chose to write down? AI will find support for anything you ask it to support, so point it the other way.
6. Only anonymized notes go in Git (role, segment, size band, date, short quotes); raw notes, recordings, names and contacts stay in a private place outside the repo, and you keep them, because a grader may ask to see one interview's consent and raw notes privately, on a call.
7. After ten, you check `problem.md` against the evidence and add a new version only if you agree; the interviews then feed pricing (step 13), the prototype (step 14) and the Idea gate (step 15).

## Why this step matters

- **Everything at the Idea gate rests on it.** Step 15 asks whether the solution answers what interviewees described, not what you assumed before step 12. Without real interviews there is nothing to judge.
- **It is the evidence others trust.** A grader, a partner and an investor will believe ten real conversations over any amount of desk research, and these are the conversations most likely to surprise you.
- **It makes everything downstream better.** A founder who has heard ten people describe the problem in their own words writes a better product, a better price and a better pitch.
- **The trap to avoid: hearing what you hope.** It is easy to remember the one owner who said "I'd pay for that tomorrow" and forget the three who shrugged. Write the evidence against with the same care as the evidence for, let Claude check the balance, and never invent an interview.
- **A related playbook warning (step 9's trap, still true here).** Building is now so easy that a prototype can feel like proof. It isn't: conversations with real people are the evidence, and a prototype is only a prop for having them (step 14).

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| **Interview (story, not opinion)** | A conversation where you ask what actually happened last time, not what they think they would do someday | "What did you eat last Tuesday?" gets a fact; "Will you eat healthier next year?" gets a wish | Only stories about the past are evidence you can build on |
| **Debrief** | A short write-up the same day: what confirmed, what challenged, what surprised | Writing a dream down right after waking: wait an hour and you remember a tidier version | Memory quietly bends toward your hopes; same-day notes keep it honest |
| **Synthesis** | The pattern across several interviews, with evidence for and against side by side | A pair of scales: each piece of evidence goes on the "for" or "against" pan, and you see which way it tips | It turns ten separate chats into a judgment you can defend at the gate |
| **Disconfirming evidence** | Anything an interviewee said that cuts against your hypothesis | A smoke alarm: unpleasant, but the signal you most need to hear | It is what stops you building the wrong thing |
| **Segment** | A group within your target profile that may answer differently | Asking students and teachers how the school day went: same day, different answers | Averaging two segments can hide that the problem is real for only one |
| **Riskiest assumptions** | The three beliefs in `problem.md` your idea collapses without (from step 9) | Load-bearing walls: if one is wrong, the house comes down | Each synthesis tests evidence for and against each one |
| **Anonymized notes** | Notes that describe a person by role, segment, size band and date, never by name or company | A medical case study that says "a shop owner, three shops", never the patient's name | Your fork is public; real people's trust depends on it |
| **Consent** | Saying who you are, why you ask, how notes are kept, that they can stop, and asking before recording | Knocking and asking before you enter someone's room | It is asked before every interview, and the tracker records that it was given |
| **Hearing what you hope (confirmation bias)** | Noticing and remembering only what agrees with you | Searching "reasons my team will win": you always find some | It is this step's named trap; the balance check is the cure |

## What you build

- At least **ten real interviews** with people from your target profile (or at least five, with the reason in `NOTES.md`).
- `venture/evidence/interviews/INT-01.md` to `INT-10.md`: anonymized notes (role, segment, company size band, date; never a name or company name), short quotes, and the debrief written by your `interview-debrief` skill.
- `venture/evidence/interviews/synthesis-1.md` (after INT-01 to INT-05) and `synthesis-2.md` (after the next five): evidence for, evidence against, patterns by segment, and Claude's check on the balance.
- `venture/evidence/discovery-tracker.csv`: the tracker from step 11, updated after each conversation, matching the interview files, with no personal details.
- `venture/docs/problem.md`: a new version of the problem statement, added only if you agree it fits the evidence.
- `venture/docs/decision-log.md`: any decision made in the co-founder debrief.
- `step-12-talk-to-real-people/NOTES.md`: your "Done when" sentence at the top, what you did, Gilsdorf grades with evidence, what you'd do differently, and the three-line Reflection at the end.
- **Outside the repo:** recordings, raw notes and anything identifying, kept so you can show a grader one interview's consent and raw notes privately.
- A commit `step-12: <what you did>`, tagged `step-12-done` and pushed.

## The build path

The method note sets the tone: Claude helps you prepare and analyse; the interviews are yours alone. Claude Code or Codex plays three roles: **co-founder** (asks what surprised you after each interview), **developer** (keeps the tracker and syntheses tidy), **domain expert** (explains terms and workflows people mention, which you then check with them; its knowledge is a draft, not evidence).

1. **Start a new session.** Open the repo in Claude Code (Code tab of Claude Desktop) or Codex, write your "Done when" sentence in `NOTES.md`, and have the co-founder read `AGENTS.md`, the step README, `venture/CLAUDE.md` and your last `NOTES.md`, then tell you what the step asks of each of you, without changing files.
2. **Prepare.** Send your outreach and book the conversations; before each one, re-read your interview guide and consent script from step 11. While waiting you may start step 13 or 14, but you may not pass step 15 until your interviews are in.
3. **Debrief each interview the same day.** Raw notes go outside the repo. You paste notes you have already anonymized; Claude checks them again for anything identifying, uses the `interview-debrief` skill to write `INT-NN.md`, and updates that row of the tracker. The prompt forbids paraphrased quotes and additions: short phrases, exactly as you wrote them, nothing you didn't write.
4. **Synthesize every five.** Claude reads INT-01 to INT-05 and `problem.md` and writes `synthesis-1.md`: for and against each of your three riskiest assumptions, linked to interviews, with segment patterns. Then the balance check: if one list is much longer, is that the data or your choice of what to write down, citing the notes? Last, what to ask differently in the next five.
5. **After ten, update the problem.** Claude reads both syntheses and shows, with links to the evidence, which parts of `problem.md` the interviews support, which they contradict and what you didn't expect, then suggests a revised problem statement. **Key decision (yours):** whether to accept it; it is added as a new version only if you agree.
6. **Talk it through with your co-founder.** A debrief with someone "who wasn't in the room", from anonymized notes only: what surprised you, what you are tempted to ignore, what you would need to hear to change your mind, and where you are quoting your hopes rather than what was said. One question at a time, disagreement stated plainly, no file changes unless asked, decisions recorded in `venture/docs/decision-log.md`.
7. **Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. In GitHub Desktop read the whole diff (no secrets, personal details or customer data), commit `step-12: <what you did>`, tag `step-12-done` in **History**, and **Push origin**.

## Ledger Desk example

- **Who:** ten shop owners and bookkeepers, each telling you about the last month they closed (the monthly close: finishing and checking a month's books).
- **What you hear:** some will say the problem is real and painful; some will say they solved it years ago. Both are worth hearing, and the second group belongs in "evidence against" with the same care.
- **Segments:** owners and bookkeepers relate to the close differently, so the synthesis looks for patterns by segment rather than one average. *Illustration, not real evidence:* if owners who keep their own books describe the pain and owners with a bookkeeper shrug, the problem may be real for only one segment, and the new version of `problem.md` might narrow to it.
- **A file header might read** (illustration): role "owner", segment "independent retailer", size band "1 to 3 shops", a date, then short quotes and the confirmed / challenged / surprised debrief. Never the shop's name.
- **Domain expert role:** if an owner mentions something like reconciliation or a term you don't know, the co-founder explains it, and you then check with the interviewee what they meant.
- **Worth noting for later:** the systems buyers already run (their books software, spreadsheets), because step 15 checks your entry route (piggyback first or native first) against what interviews found.

## What the supporting links teach

### [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)

(Idea stage chapter, read from the guide's linked PDF.)

- The Idea stage's goal is research-oriented validation: assemble solid evidence that a real problem exists before committing to building. Its exit is problem-solution fit, and you are ready to leave when the problem is real and specific (who has it, how often, how badly, what they do now), your solution addresses the problem validation revealed rather than the one you assumed, and you have enough signal to justify building. Certainty never comes, and waiting for it is its own failure.
- A named challenge is **loss of objectivity**: "Confirmation bias now comes with a research engine." Ask AI to support your idea and it will; the antidote is the same tool pointed the other way, as a devil's advocate.
- Stress-test your assumptions before discovery, so interviews stay open-ended rather than a hunt for confirmation.
- Ask about the relevant past ("the last time you dealt with this"), never a generic question about the future such as whether they would use something like it.
- Post-interview analysis: after each conversation, sort your notes into confirmed, challenged and genuinely surprising; after a batch, look for recurring themes, contradictions and the strongest signals in both directions, then have the AI flag where your reading is pattern-matching to what you want to hear. The five-interview rhythm and the two-list asymmetry check in this step come from here.
- A prototype is easy to mistake for evidence; it is a prop, and the conversations are the real evidence. The playbook suggests Claude Cowork for batch synthesis; in this academy the same job is done in Claude Code or Codex, on anonymized notes only.

### [docs/privacy-and-evidence.md](../docs/privacy-and-evidence.md)

- **Four rules:** no real person's personal details in Git (refer to everyone, your expert included, by role); no customer's data in Git; no company name without written permission (use segment and size band); never invent evidence (an honest five with the reason stated passes).
- **What goes where:** anonymized notes (interview ID, role, segment, size band, date, short quotes), outreach templates and the anonymized tracker go in Git; raw notes, recordings, the outreach list and each person's name and contact stay outside, in an encrypted folder or a private drive with two-factor sign-in, shared only with your partner and never inside the repo folder.
- **Consent** before every interview: who you are, why you're asking, how notes are kept, that they can stop at any time, and asking before recording. The tracker records that consent was given, never the person's details. Data-protection law where you and they live applies.
- **Proof without exposure:** notes, tracker and syntheses show the pattern; a grader may ask on a private call to see one interview's consent and raw notes; commit dates show when evidence arrived.
- **With your AI:** paste only anonymized notes; if raw notes slip in, have it anonymize before anything is written to a file and check the result yourself. A second AI reviewer sees anonymized evidence only.
- **If something slips into Git:** remove it and commit; the old commit still exists, so ask in an issue (without repeating the detail) how to clear history, tell the affected person if their details were exposed, and record it in `NOTES.md`.

Not read: none of the Learn first links were skipped. Linked from the README but not read for these notes: `SUBMITTING.md`, `docs/panaversity-ai-method.md`, `docs/take-charge-of-your-own-learning.md`.

## Testing targets and what graders check

**Testing targets**
- At least ten anonymized interviews (five is the floor, with a reason), each with a same-day debrief.
- Two syntheses, each with evidence for and against, linked to the interviews.

**The step's own checklist items**
- At least ten interview files, each anonymized, with a debrief; or at least five, with the reason in `NOTES.md`.
- Two syntheses, each with evidence for and against and Claude's check on the balance.
- The tracker matches the interview files and holds no personal details.
- Every interview is real: you can show a grader one interview's consent and raw notes privately if asked. Invented interviews fail the step.

**Standard items:** fork synced; work committed in `venture/` with notes in `step-12-talk-to-real-people/NOTES.md`; no secrets, real person's personal details or customer data committed; `NOTES.md` starts with the "Done when" sentence and records what you did, Gilsdorf grades with evidence and what you'd do differently; it ends with the three Reflection lines (what you learned, what was hard and how you got past it, what you'll learn next on your own); tagged `step-12-done` and pushed. No pull request to the academy repo.

There is no `Tenant isolation:` item or defence in this step (it doesn't change the product); its evidence is judged at the Idea gate in step 15.

## Mistakes to avoid

- **Hearing what you hope:** keeping the enthusiast's quote and dropping the three shrugs. The against list gets the same care as the for list.
- **Asking opinions instead of stories,** or pitching your idea mid-interview. Questions about the future invite polite answers.
- **Debriefing late,** or all ten at the end. The same-day debrief is the requirement, and it lets the next interviews improve.
- **Letting Claude embellish:** paraphrased "quotes", added detail, or a tidy synthesis with no links to INT files. Short exact phrases only, nothing you didn't write.
- **Treating the co-founder's domain knowledge as evidence.** It's a draft; check terms with interviewees, and only what real people said counts.
- **Leaking identity:** names, company names, contacts or recordings in Git, a tracker column that could hold them, raw notes pasted into the AI, or the private folder inside the repo. The playbook speaks of feeding call transcripts to Claude; here you anonymize first.
- **Inventing or "topping up" interviews to reach ten.** That fails outright; five real ones with a stated reason passes.
- **Letting the AI run the conversations or contact people,** or rewriting `problem.md` without your agreement. The interviews and the decisions are yours.

## How it connects

**Builds on:** step 11 (`venture/docs/discovery/target-profile.md`, `interview-guide.md`, `outreach.md`, `consent.md` and `venture/evidence/discovery-tracker.csv`); step 4 (`venture/skills/interview-debrief/SKILL.md`, which turns anonymized notes into confirmed / challenged / surprised; step 4 offered it or `competitor-teardown` as the founder skill, and this step's debrief prompt needs `interview-debrief`); step 9 (`venture/docs/problem.md` and its three riskiest assumptions); `venture/CLAUDE.md`, which repeats the privacy rules every session; `venture/docs/decision-log.md`.

**Sets up:** step 13 (pricing reads your interview files; you may start it after five interviews); step 14 (prototype sessions, anonymized like your interviews); step 15, the Idea gate (Defence 2), which checks that the solution answers what interviewees described and that your entry route fits the systems they told you they run.

## Check yourself

1. After six interviews, your evidence-for list is three times longer than your evidence-against list. What do you do before booking more?

<details><summary>Answer</summary>

Run the balance check: ask Claude, citing the notes, whether the imbalance reflects what people said or what you chose to write down. Look for shrugs and workarounds you skipped, and check whether your questions led people or asked about the future. Then change what you ask in the next interviews, as step 4 of the build path does.

</details>

2. An interviewee says, "I'd definitely use that, sign me up." How much weight does it carry, and what should you have asked?

<details><summary>Answer</summary>

Very little: it's an opinion about the future, often politeness. Ask for the story instead: the last time the problem happened, what they did, what it cost them and what they've already tried. A real workaround they pay for in time or money is stronger evidence than enthusiasm.

</details>

3. Why debrief the same day instead of writing up all ten interviews at the end?

<details><summary>Answer</summary>

Memory fades and quietly reshapes itself toward what you hoped to hear, so a later write-up is less honest. A same-day debrief also tells you what surprised you while there is still time to ask better questions next, and it keeps the tracker matching the files.

</details>

4. Owners keeping their own books describe the close as painful; owners with a bookkeeper say they solved it years ago. What does that mean for `problem.md`?

<details><summary>Answer</summary>

It's a segment pattern, and averaging the two would hide it. The problem may be real for one segment only, and the "solved" answers show the current alternative you compete with. The new version of the problem statement might narrow to the segment that feels the pain, but only if the evidence supports it and you agree.

</details>

5. After five weeks you've reached only five people. Your co-founder suggests "rounding out" the set with plausible composites. What do you do?

<details><summary>Answer</summary>

Refuse: a fabricated or composite interview fails the step outright, and the academy grades honesty, not whether the idea worked. Five real interviews is the floor for a pass with the reason in `NOTES.md`. Difficulty reaching people is itself evidence worth recording (for example about your channels).

</details>

6. You pasted raw notes containing a shop's name into Claude, and later find the name in a committed `INT-07.md`. What now?

<details><summary>Answer</summary>

Remove it from the file and commit, knowing the old commit still exists and a public fork may already have been copied. Ask in an issue, without repeating the detail, how to remove it from history (or rewrite history if you know how), tell the person affected if their details were exposed, and record what happened in `NOTES.md`. Next time, anonymize before pasting, and if raw notes slip in, have the AI anonymize before anything is written to a file and check the result yourself.

</details>
