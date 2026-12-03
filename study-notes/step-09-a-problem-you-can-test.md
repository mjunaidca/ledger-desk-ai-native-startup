# Step 9: A Problem You Can Test

> A startup idea is a guess about someone else's problem. This step turns that guess into a sentence a stranger could prove wrong. At the end you hold `venture/docs/problem.md`: a sharpened problem statement with its version history, your three riskiest assumptions with their tests and kill criteria, and Claude's case against it.

**Milestone:** 2, Idea · **Time:** about 3 hours · **Gate/defence:** none (it feeds step 15, the Idea gate, Defence 2) · **Done when:** (a suggestion; the README asks you to write your own) `venture/docs/problem.md` holds a four-part testable statement with every version, three riskiest assumptions each with a "last time" interview question and a kill criterion, and a committed case against, tagged `step-09-done`.

## The 7 things to remember

1. Write the problem so it can be proved wrong: a statement that can't be wrong can't guide you, while a testable one tells you whom to interview, what to listen for and what result would make you stop.
2. A testable statement has four parts: **who** has the problem, **how often**, **how badly** (in hours or money), and **what they do about it now**, and every word in it must be testable.
3. The current alternative, including doing nothing, is your real competitor.
4. Write version 1 by hand before asking Claude anything, then sharpen it in rounds (at most four), keeping every version and what changed, and never letting Claude add facts you didn't give it.
5. Pick the three assumptions that would end the idea if false, and give each one what must be true, an interview question about the **last time** it happened (never the future), and what you will do if it is false.
6. Decide your kill criterion before step 12's interviews, and hear Claude's strongest case against the problem, writing down what you changed and what you chose not to change, and why.
7. Building is not validating: a demo you could build tonight proves only that you can build it, and in the Idea stage a conversation with a stranger beats a feature.

## Why this step matters

- **The hard part moved.** The playbook's main point, as the README puts it, is that the hard part is no longer building but choosing what to build. A testable problem statement is your first tool for choosing.
- **It aims your interviews.** Step 12 tests this exact statement with real people. A vague statement lets any interview "confirm" it; a sharp one can actually fail.
- **The trap to avoid: mistaking building for validating.** With Claude Code or Codex you could have a working demo by tonight, and it would feel like progress. It proves you can build it, not that anyone needs it.
- **It protects your objectivity.** Founders fall in love with their idea. Deciding in advance what would change your mind, and making Claude argue against you, keeps you honest when the results come in.
- **Cheap to be wrong here.** Being wrong on paper costs you a rewrite of four sentences; being wrong after you build costs you the build.

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| Problem hypothesis | A guess about someone's problem, written so it can be proved wrong | A forecast of "rain in the city tomorrow, 2 to 5 pm" can be checked; "the weather may change" can't | It is the main thing `problem.md` holds, and what step 12 tests |
| The four parts | Who has it, how often, how badly (hours or money), what they do now | A doctor's note: which patient, how often the pain comes, how bad on a scale, what medicine they take now | Each part becomes something you can check in an interview |
| Testable ("a stranger could prove it wrong") | Someone who isn't you could go out, ask people, and find out it's false | A recipe with exact amounts, which anyone can follow to see if the cake comes out | The one question Claude grades each round on |
| Current alternative | What people do about the problem today, including nothing | A new café's real rival is people making coffee at home, or skipping it | It is your real competitor, and the "what they do now" part |
| Riskiest assumption | A belief that, if false, ends the idea | The bottom block in a tower: pull it out and everything falls | You test these first, because being wrong about them costs the most |
| Kill criterion | A result, decided in advance, that would make you change course | A hiker's "turn back" time, set at breakfast, not on the cold ridge | Stops you explaining away bad results after the interviews |
| "Last time" question | An interview question about something that already happened | "What did you eat for lunch yesterday?" versus "Will you eat healthier next week?" | Past events are facts the person can report; future plans are guesses |
| Rounds of sharpening | Grade the statement out of 10, fix what is vague, repeat, keeping each version | Sanding wood with finer paper on each pass | Here the Gilsdorf rounds sharpen a statement, not code |
| Case against (devil's advocate) | Claude argues, on purpose, that the problem isn't worth solving | A sparring partner who hits you in practice so the real fight hurts less | You find the weak spots before customers or the Idea gate do |

## What you build

- **`venture/docs/problem.md`**, in four parts:
  1. **The problem statement:** who has it, how often, how badly (in hours or money), and what they do about it now. Every word testable.
  2. **Version history:** each round's version and what changed, so a reader sees how it sharpened.
  3. **The three riskiest assumptions:** each with what would have to be true, how step 12's interviews will test it, and what you will do if it is false.
  4. **The case against:** Claude's devil's-advocate argument, and what you changed because of it (and what you chose not to change, and why).
- **`venture/docs/decision-log.md`:** any decision you make while talking it through with your co-founder.
- **`step-09-a-problem-you-can-test/NOTES.md`:** your "Done when" sentence at the top; what you did; your Gilsdorf grades with their evidence; what you would do differently; and, last, the three Reflection lines (what you learned, what was hard and how you got past it, what you will learn next on your own).
- **Git:** a commit named `step-09: <what you did>`, the tag `step-09-done`, pushed to your fork. No code in this step.

## The build path

> 🦄 The three roles here: as **co-founder**, Claude Code or Codex pushes back where the statement is vague; as **developer**, it has no code to write yet; as **domain expert**, it tells you how people in the field describe this problem and which words they would never use. Its domain knowledge is a draft, not evidence.

1. **Start a new session for step 9.** Open the folder in Claude Code (Code tab of Claude Desktop) or Codex, start a fresh session, and write your "Done when" sentence at the top of `NOTES.md`. The opening prompt has the co-founder read `AGENTS.md`, the step README, `venture/CLAUDE.md` and your step 8 notes, then tell you what the step asks of each of you, what it needs first and which commands need your permission, without changing files.
2. **Write the first version yourself.** Four sentences, by hand, before asking Claude anything. This keeps the statement your thinking, and the history then shows what the rounds really changed.
3. **Sharpen it in rounds.** Claude creates `problem.md` with your text as version 1 and grades it out of 10 on one question: could a stranger test it and prove it wrong? For each part (who, how often, how badly, what now) it names what is vague and asks you one question. Each improved version goes below the last with what changed, for at most four rounds. The prompt forbids Claude from adding facts you haven't given.
4. **Find the riskiest assumptions.** Claude lists every assumption the idea depends on, from the statement, `venture/docs/vertical-decision.md` (step 7) and the expert's rules in `venture/ksor/knowledge/rules/` (step 8). **Your key decision: which three would end the idea if false.** For each: what must be true, the interview question about the last time it happened, and what you will do if it is false.
5. **Hear the case against.** Claude plays a devil's advocate who believes the problem isn't worth solving, making the strongest case on four lines: the problem is **rare**, **mild**, **already solved well enough**, or **felt by people who won't pay**. You then write what you changed, what you chose not to change, and why.
6. **Talk it through with your co-founder.** Topic: try to prove your problem wrong. The co-founder asks what would make it false, which assumption you're most afraid to test, and who you'd be uncomfortable asking, then helps you rank the riskiest assumptions by what it would cost to be wrong. One question at a time, plain disagreement, no file changes unless asked, decisions recorded in `venture/docs/decision-log.md`.
7. **Improve, check and commit.** Paste the end-of-step prompt from `docs/panaversity-ai-method.md`: Claude walks the checklist, grades correctness (for a document, every claim backed by linked evidence), safety and privacy, and clarity, improving in up to three rounds toward 9.5, and never commits. Then in GitHub Desktop read the whole diff, commit as `step-09: <what you did>`, tag `step-09-done` in **History**, and click **Push origin**.

## Ledger Desk example

- **Untestable:** "Small businesses hate bookkeeping." Nobody can prove it wrong: which businesses, how much, compared with what?
- **Testable (the README's version):** "Owners of independent shops with one to three outlets spend six to ten hours a month on their books, pay a part-time bookkeeper or fall months behind, and find out about cash problems too late." Step 12 will test it.
- **The four parts in that sentence:**
  - *Who:* owners of independent shops with one to three outlets.
  - *How often:* every month.
  - *How badly:* six to ten hours a month, and cash problems discovered too late.
  - *What they do now:* pay a part-time bookkeeper, or fall months behind (the current alternative).
- **Possible riskiest assumptions** (my illustration, not from the README): owners really spend those hours themselves; finding cash problems late has actually cost them something; the bookkeeper they pay today doesn't already solve it. A matching "last time" question: "Tell me about the last time you caught up on your books: when was it, how long did it take, and who helped?" A kill criterion would name, before step 12, the share of owners whose answers would make you change the segment or the problem (your own threshold).
- **The case against** might say a part-time bookkeeper already solves it "well enough". You either change the statement, or keep it and turn the objection into an assumption step 12 tests.

## What the supporting links teach

### [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)

*The fetched page held only the guide's landing page and contents, not the Idea-stage text, so these points come from that page plus the academy's `docs/playbook-map.md`.*

- The guide reframes the four standard startup stages (Idea, MVP, Launch, Scale) for AI-native development: what each looks like when AI does much of the technical and organizational work, and which tools fit each phase.
- Its core claim, as the academy summarizes it: the bottleneck is now what you choose to build, not what you can build.
- The Idea stage's goal is problem-solution fit, practised across steps 7 to 15; "defining and pressure-testing the problem hypothesis" is practised in this step.
- It names three Idea-stage challenges: mistaking building for validating, competitor neglect, and losing objectivity. Step 9 takes the first as its trap; steps 10 and 12 take the others.
- Its exit criteria are practised at step 15, the Idea gate. Its customer stories are claims those companies make, not evidence.

### [Starting an AI-native services firm](https://agentfactory.panaversity.org/from-skills-to-income/starting-an-ai-native-services-firm/)

- The lesson changes the question from "what AI app can I sell?" to which service clients **already pay for** that AI Workers could deliver faster, better and cheaper. That is a problem statement anchored in a real current alternative.
- Start with one service clients already outsource, in a field you or a partner know well, because your method becomes the product (the "who" and the "what they do now").
- Measure hours before and after: work for one client first by hand, then with an AI Worker. Its example is a small accounting firm whose month-end report fell from about two days to about two hours, which is "how badly" stated in hours.
- Price the result, not the hours, because hourly billing penalizes you for getting faster (taken further in step 13).
- Sell first, automate second, scale third, each with a gate (a client pays; the numbers work; the service repeats), and don't advance until the gate is passed. It also warns you to validate demand before investing heavily in a multi-tenant platform.
- A named expert reviews and signs off everything that leaves the firm, with a licensed professional where the law requires one. That is the same reason Claude's domain knowledge stays a draft.

Not read: the playbook's Idea-stage chapter itself (its text was not on the fetched page).

## Testing targets and what graders check

- **Testing targets:**
  - The final statement names who, how often, how badly and what they do now, each testable.
  - Each riskiest assumption has an interview question about the last time, and a kill criterion.
- **This step's checklist items:**
  - `problem.md` shows each version of the statement and what changed.
  - Three riskiest assumptions, each with a test and a kill criterion.
  - A devil's-advocate round committed beside the statement: Claude's case against and what you changed because of it.
- **Standard items:** fork synced; work in `venture/` and notes in `step-09-a-problem-you-can-test/NOTES.md`; no secrets, no real person's personal details, no customer data; `NOTES.md` opens with "Done when" and records what you did, Gilsdorf grades with evidence and what you'd do differently; Reflection lines at the end; tagged `step-09-done` and pushed. Submit through your fork, and never open a pull request to the academy repo.
- **Tenant isolation:** not applicable, because the step changes no product.
- **Defence:** none here. Step 15's Idea gate (Defence 2) judges its first gate, a real and specific problem, on evidence from steps 9 and 12.

## Mistakes to avoid

- **Building instead of testing.** A demo tonight feels like progress but proves nothing about need.
- **Words that can't be wrong:** "hate", "struggle", "small businesses", "a lot of time". Replace each with a who, a frequency and a number of hours or amount of money.
- **Letting Claude fill gaps.** It must not add facts you didn't give, and a statistic from its memory is a draft, not evidence. Presenting a guess as a finding breaks the rule never to invent evidence; a fabricated interview, user, letter of intent, pilot or payment fails a step outright.
- **Future-tense questions** like "Would you use…?" or "Would you pay…?" Ask about the last time it happened.
- **Setting the kill criterion after you see results**, or quietly moving it. Decide it now and write it down.
- **Overwriting versions.** Graders need every version and what changed, not only the final one.
- **A one-sided devil's-advocate section.** Record what you chose not to change, and why, as well as what you changed.
- **Real names in the repo.** "Who I'd be uncomfortable asking" means a type of person in your notes, never a name or contact detail.

## How it connects

**Builds on:** step 7's `venture/docs/vertical-decision.md` (your vertical and route), step 8's founding pair and the expert's rules in `venture/ksor/knowledge/rules/`, `venture/CLAUDE.md`, `venture/docs/decision-log.md`, and the Gilsdorf rounds from `docs/panaversity-ai-method.md`.

**Sets up:** step 10 (market and competitors, starting from the current alternative), step 11 (plan customer discovery: whom to interview and what to ask, from your assumptions' "last time" questions), step 12 (talking to real people, which tests the statement and your three riskiest assumptions), step 13 (pricing, where the "won't pay" doubt gets tested) and step 15 (the Idea gate, whose first gate, a real and specific problem, takes its evidence from steps 9 and 12, and whose pivot exit sends you back to step 9 with a new problem hypothesis).

## Check yourself

**1. Your statement reads "Retail owners struggle with bookkeeping." What exactly is wrong with it, and how do you fix it?**

<details><summary>Answer</summary>

It can't be proved wrong: "retail owners" isn't a specific who, "struggle" has no frequency or measured cost, and it says nothing about what they do now. Rewrite it with a narrow segment, a frequency (monthly), a cost in hours or money, and the current alternative, as in the Ledger Desk version, so that a stranger's interviews could show it false.

</details>

**2. Why must the kill criterion be written before step 12's interviews rather than after them?**

<details><summary>Answer</summary>

After you hear the answers, it is easy to explain bad news away and keep the idea you love: that is losing objectivity. A criterion fixed in advance turns the interviews into a real test with a pass or fail, and it tells you what to listen for during each conversation.

</details>

**3. You have eight assumptions. How do you choose the three riskiest?**

<details><summary>Answer</summary>

Keep the ones that would end the idea if false, then rank them by what it would cost you to be wrong. The risk is highest where the whole idea rests on an assumption and you have the least evidence for it. An assumption that would only change a feature is not one of the three.

</details>

**4. Why does each test question ask about "the last time it happened" instead of "would you use a tool that…"?**

<details><summary>Answer</summary>

What someone actually did last time is a fact they can report, with details you can check: when, how long, who helped, what it cost. A question about the future invites a polite guess, often the answer they think you want. Only the first can prove your assumption wrong.

</details>

**5. The devil's advocate says the problem is "already solved well enough" by the part-time bookkeeper. You disagree. What goes into `problem.md`?**

<details><summary>Answer</summary>

Record the argument, then what you chose not to change and why, so the reader sees you weighed it. Then turn your disagreement into something testable, such as an assumption that owners with a bookkeeper still discover cash problems too late, with a "last time" question and a kill criterion for step 12. A disagreement with no test behind it is only an opinion.

</details>

**6. During a sharpening round Claude adds "most independent shop owners lose money from late books." What do you do?**

<details><summary>Answer</summary>

Don't accept it as a fact: the prompt says Claude must not add facts you haven't given, and its domain knowledge is a draft, not evidence. Either remove it, or keep it clearly marked as a guess and make it an assumption to test in step 12. Writing it up as a finding would be presenting invented evidence.

</details>
