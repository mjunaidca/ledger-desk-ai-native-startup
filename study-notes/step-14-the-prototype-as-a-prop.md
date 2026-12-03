# Step 14: The Prototype as a Prop

> This step is about learning whether real people can do the one thing your whole solution depends on, before you build any product. At the end you hold a tiny prop that runs on made-up data, five real sessions recorded as what people *did*, and a solution concept you changed because of what you watched.

**Milestone:** 2, Idea · **Time:** about 6 hours, plus five sessions · **Gate/defence:** none (the Idea gate, Defence 2, is the next step) · **Done when:** (the README has you write your own; for example) my prop runs from its README on synthetic data, five real, consented sessions are in `prototype-sessions.md` as behaviour, and `solution-concept.md` has a new version with at least one change that came from watching.

## The 7 things to remember

1. A prototype in the Idea stage is a **prop** for a conversation: it provokes behaviour, it does not prove you have a business.
2. Build only the **one core interaction** your solution can't work without (the riskiest one), then stop.
3. The prop uses **synthetic data only**: no sign-in, no database, no deploy, no real customer data.
4. In a session you **watch, not pitch**: give a task, stay quiet, and write down what they did, kept apart from what they said.
5. Write your **predictions** in `NOTES.md` before the sessions, then compare; the gap between guess and reality is the lesson.
6. Every session is **real and consented**; raw notes and recordings stay outside Git, and an invented session fails the step.
7. The step isn't finished until `solution-concept.md` has a **new version** with at least one change that came from watching.

## Why this step matters

- **People can't judge what they can't picture.** Asking "would you use this?" gets guesses; a prop lets them show you, and showing beats telling.
- **It keeps you honest.** If five people from your target profile can't use the one interaction your solution depends on, no amount of features behind it will help.
- **The trap to avoid: building the product.** Claude Code or Codex makes it tempting to keep going (sign-in, a database, a second screen). Every hour there is an hour not spent learning whether the core interaction works, and code written before the evidence is in becomes debt you carry into the MVP. One interaction, made-up data, stop.
- **Constraints are part of the work.** The 🧭 line says to keep the prop small, because the brief's constraints are part of the work; you build it in hours, not weeks. Saying "no" to extras is part of the job.
- **It feeds the Idea gate.** You arrive at step 15 with behaviour-based evidence, not only what people told you in interviews.

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| **Prop** | A pretend version built so people act, not so it works for real | A phone on a theatre stage: real enough for the scene, can't make calls | You only need it real enough that people behave naturally |
| **Core interaction** | The one exchange your solution can't work without | The handle on a mug: a lovely mug you can't pick up is useless | It is the only thing the prop builds |
| **Riskiest interaction** | Of all the exchanges, the one you are least sure people will do | Testing the rope-bridge plank you trust least first | Your co-founder should challenge you if you pick a comfortable one |
| **Behaviour over opinion** | What someone did with the prop, not what they said about it | Friends say they'll join the gym; you count who shows up | Only behaviour counts as evidence in `prototype-sessions.md` |
| **Synthetic data** | Made-up data shaped like the real thing | A crash-test dummy: shaped and weighted like a person, nobody gets hurt | Lets you test safely; no customer data in the prop or in Git |
| **Watching, not pitching** | You set a task and stay silent while they try | A driving examiner who never grabs the wheel | Helping them hides exactly where the design fails |
| **Predict, then compare** | Write what you expect before, check after | Writing your guess before a science experiment | Stops you from "knowing it all along" afterwards |
| **Consent** | Saying who you are, why, how notes are kept, that they can stop, and asking before recording | Asking before you take someone's photo | Required before every session; graders may check one privately |
| **Workflow or agent** | A fixed sequence of steps written in code, or the model choosing its next steps | A bus on a fixed route versus a taxi driver picking the route (the lesson's own analogy) | The interaction you show may not need an AI agent at all |

## What you build

- `step-14-the-prototype-as-a-prop/NOTES.md`: your "Done when" sentence at the top, your predictions for each session (from the co-founder talk), what you did, Gilsdorf grades with their evidence, what you'd do differently, and three Reflection lines at the end.
- `venture/docs/solution-concept.md`: the solution in a paragraph, the one core interaction, and what the prop leaves out on purpose. Then a **new version** with at least one change from watching.
- `venture/prototype/`: the prop (a single page, a Claude artifact, or a script on sample files), **synthetic data only**, plus a `README.md` saying how to run it. No sign-in, no database, no real customer data.
- `venture/evidence/prototype-sessions.md`: five anonymized sessions, one section each: the task, what they did, where they hesitated or got it wrong, what they tried that the prop didn't support; then the patterns.
- `venture/docs/decision-log.md`: any decision you make while talking it through.
- **Outside Git** (a private, encrypted place only you and your partner can open): raw notes, recordings, who each person is.
- A commit `step-14: <what you did>`, the tag `step-14-done`, pushed.

## The build path

1. **Start a new session.** Open the repo in Claude Code (Code tab of Claude Desktop) or Codex, write your "Done when" sentence in `NOTES.md`. The co-founder reads `AGENTS.md`, this README, `venture/CLAUDE.md` and your previous `NOTES.md`, says what the step asks of each of you and which commands need permission, and changes nothing yet.
2. **Find the core interaction.** From `venture/docs/problem.md`, your interview syntheses and your vertical decision, draft `solution-concept.md`: one paragraph, the single interaction it depends on most, and what a prop should leave out. **Key decision:** which interaction is the riskiest. The prompt tells your co-founder to challenge you if it isn't, and not to build yet.
3. **Build the prop.** In `venture/prototype/`, as small as possible, synthetic data shaped like your real data, no sign-in, database or deploy, with a run `README.md`. The AI stops when the interaction works and tells you what it left out (that list belongs in the concept's "left out on purpose").
4. **Run five sessions.** Open each with your step 11 consent script (`venture/docs/discovery/consent.md`) and ask before recording screen or voice. Give a task ("You've just got this on your phone. Do what you'd do."), then watch and stay quiet. Raw notes go **outside the repo**. Then paste only anonymized notes and have the AI write `prototype-sessions.md`, keeping said apart from did, listing patterns and suggesting concept changes that follow from behaviour. You decide which changes to make in the new version.
5. **Talk it through with your co-founder: predict, then compare.** Do the first half **before** the sessions in instruction 4: the co-founder asks what you expect each person to do and writes your predictions in `NOTES.md`. Afterwards it compares what people did with what you predicted and says what the difference means for the concept. One question at a time, disagreement stated plainly, no file changes unless you ask, decisions in `decision-log.md`.
6. **Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) (Gilsdorf rounds toward 9.5 of 10), read the whole diff in GitHub Desktop (no secrets, personal details or customer data), commit `step-14: <what you did>`, tag `step-14-done` in **History**, **Push origin**.

**The three roles (🦄):** as **co-founder**, it asks what the prop must prove and what it must *not* promise; as **developer**, it builds the prop; as **domain expert**, it plays a user from your field so you can **rehearse** a session before the real five. A rehearsal is practice, never one of the five, and its domain knowledge is a draft, not evidence.

## Ledger Desk example

- **Core interaction (from the 🚀 line):** "the owner gets three questions about unclear transactions on their phone, answers them in a minute, and sees the month close." Watching five owners answer tells you more than any survey.
- **`solution-concept.md`** might say: Ledger Desk keeps the books and closes the month; the owner only answers what it can't decide. Left out on purpose (for example): bank connections, sign-in, real categorising, receipts, reports, any messaging channel.
- **The prop** could be one phone-sized page with three made-up bank lines (invented date, description, amount), a question on each, and a "month closed" screen at the end. No real statement, not even the tester's own.
- **What you watch for:** did they answer all three, how long it took, which question made them pause, whether they tried something the prop doesn't do (typing a free answer, splitting a line, asking why they're being asked).
- **Anonymize like your interviews:** "an independent retailer, three shops", never a name or a company.
- **The 27.1 lens (illustration):** in the real product, picking the unclear lines and doing the close arithmetic are fixed steps for code; wording a question might be the model's step; the answer is the owner's. The prop can fake the model's part with fixed text, because what you are testing is the owner's behaviour.
- **A change that counts** would read like "three of five tried to do X, so the concept now does Y", not "one tester suggested Y".

## What the supporting links teach

### [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)

- The fetched page was the playbook's landing page. It frames the four stages (Idea, MVP, Launch, Scale) and looks at what each stage looks like when AI is central, which tools suit each phase, and how founders compress timelines.
- The step README points to its Idea stage for three things: designing the solution concept, building a lightweight prototype, and a warning against scaling before the evidence is in. The repo's `docs/playbook-map.md` maps "Designing the solution concept; a lightweight prototype" to this step.
- The academy treats the playbook's customer stories as claims, not evidence.

### [27.1 Workflow or agent](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-or-agent/)

- A **workflow** has its steps, order, branches and stopping point written in advance in code; an **agent** lets the model decide its next steps and tool use. Opening analogy: a bus (fixed route) versus a taxi (the driver picks the route).
- The choice is made **for each step, not for the whole job**; one job often mixes both, and some steps belong to a person.
- Three tests per step: **business requirements** (is the step known before the run, or does it depend on what is found?), **error tolerance** (what does a wrong choice cost, and would a check catch it?), **audit constraints** (must the path be identical every time, or is a record enough?).
- When the model keeps a step, code still supplies **a stop** (a turn limit), **a boundary** (only the tools that step needs) and **a check** (code that tests what comes back). "Always" lives in code as a loop, "never" as a missing tool; costly errors with no check go to a person.
- Agents cost more, can compound early mistakes, and take less predictable paths. Its operating rule: for each step, ask who decides what happens next, and write it down.
- For this step: be clear whether the interaction you show truly needs an agent or a fixed sequence; the prop doesn't need either to be real.

### [docs/privacy-and-evidence.md](../docs/privacy-and-evidence.md)

- **Four rules:** no real person's details in Git (names, emails, photos, voice, anything identifying; refer by role); no customer data in Git; no company name without written permission (use segment and size band); never invent evidence (fabrication fails outright; honest shortfalls stated with reasons are allowed).
- **Prototype sessions:** in Git, what each person did, anonymized; outside Git, recordings and raw notes.
- **Consent** before every session: who you are, why you ask, how notes are kept, that they can stop any time, and ask before recording. Your tracker records *that* consent was given, never who gave it.
- **Private place:** an encrypted folder or a private drive with two-factor sign-in, shared only with your partner, never inside the repo folder, where the AI or a mistaken commit could pick it up.
- **Proving it's real:** a grader may ask, on a private call, to see one session's consent and raw notes, so keep them.
- **With your AI:** paste only anonymized notes; if raw notes slip in, have it anonymize before anything is written, and check. A second AI reviewer may see anonymized evidence, never raw notes. If something reaches Git: remove and commit, ask in an issue (without repeating the detail) about history, tell the person affected, and log it in `NOTES.md`.

Not read: the playbook's Idea-stage chapter itself (only its landing page loaded).

## Testing targets and what graders check

**Testing targets:**
- Five sessions recorded as behaviour, kept apart from opinions.
- The prop runs from its README with synthetic data only.

**This step's checklist items:**
- `solution-concept.md` names the one core interaction and has a new version after the sessions.
- `venture/prototype/` runs from its README and uses synthetic data only.
- `prototype-sessions.md` records five real sessions, anonymized, keeping what people did apart from what they said.
- Every session is real and began with consent; you can show a grader one session's consent and raw notes privately (invented sessions fail the step).
- At least one change to the solution concept came from watching people use the prop.

**Standard items:** fork synced; work committed in `venture/`, notes in this step's `NOTES.md`; no secrets, real person's details or customer data; `NOTES.md` opens with "Done when" and records what you did, Gilsdorf grades with evidence and what you'd do differently; ends with the three-line [Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect); tagged `step-14-done` and pushed. Submit through your fork per [SUBMITTING.md](../SUBMITTING.md); never open a pull request to the academy repo.

**Not in this step:** no `Tenant isolation:` item (the prop has no product, tenants or database) and no defence.

## Mistakes to avoid

- **Building the product:** sign-in, a database, a second screen, a deploy. Each is debt carried into the MVP and an hour not spent learning.
- **Pitching instead of watching:** explaining, rescuing a stuck tester, or asking "do you like it?". Their hesitation is the data; set a task and stay quiet.
- **Mixing said and did:** praise is opinion; time taken, errors and attempts the prop didn't support are behaviour. Keep them in separate places.
- **Real data in the prop:** no real statements, invoices or customer records, including a tester's own. Synthetic data shaped like the real thing only.
- **Personal details leaking:** names, screen or voice recordings and raw notes in the repo folder or pasted raw into the AI.
- **Faking sessions:** an AI role-play is a rehearsal, never one of the five. Invented sessions fail the step.
- **Skipping consent,** or recording without asking first.
- **Changing nothing, or changing from opinions:** the new concept version needs at least one change traced to what people did. And don't reach for an agent by default when a fixed sequence would do (27.1).

## How it connects

**Builds on:** your vertical decision (step 7), `venture/docs/problem.md`, your interview syntheses and anonymizing habits (step 12), the consent script `venture/docs/discovery/consent.md` (step 11), and pricing before building (step 13, the prerequisite). · **Sets up:** the Idea gate (step 15, Defence 2), where this behavioural evidence is part of what you argue from; the core interaction and the "left out on purpose" list then shape what the MVP builds first (step 17 reads `solution-concept.md` when you choose the first complete slice).

## Check yourself

1. Your co-founder offers to add sign-in "so testers feel it's real." What do you answer, and why?
<details><summary>Answer</summary>

No. Sign-in isn't the core interaction, so it spends hours that teach you nothing about whether people can do the one thing your solution needs, and it becomes code you carry into the MVP. The prop only has to feel real at the moment of the interaction; everything behind it can be fake.

</details>

2. A tester says "I love this, I'd use it every month," but paused for a long time on the second question and asked you what it meant. What goes in `prototype-sessions.md`, and which counts more?
<details><summary>Answer</summary>

Both, kept apart: the praise under what they said, the pause and the question under what they did. The behaviour counts more: it shows the second question isn't clear yet, which is something you can change. The compliment tells you almost nothing about whether they'd actually use it.

</details>

3. You have two candidate interactions: one you are sure people will do, and one you think they will but have never seen. Which do you build, and what if you pick wrong?
<details><summary>Answer</summary>

Build the one you are least sure of, if the solution can't work without it: that is where your risk lives. If you prop up the safe one, five smooth sessions prove little and the real risk reaches the MVP untested. That is why the prompt in build instruction 2 asks your co-founder to challenge you.

</details>

4. You managed only three real sessions. Can you have Claude role-play two owners to reach five?
<details><summary>Answer</summary>

No. AI role-play is for rehearsing before the real sessions; using it as evidence is fabrication, which fails the step outright. Keep recruiting from your target profile to reach five, and if you truly fall short, say so plainly with the reason in `NOTES.md`: the academy treats honesty as recoverable and invented evidence as a fail.

</details>

5. Does the Ledger Desk prop need a real AI model behind its three questions? Use the 27.1 lesson.
<details><summary>Answer</summary>

Not for the prop. 27.1 says decide who owns each step: finding unclear lines could be code, wording a question could be the model, answering is the owner. The prop tests the owner's behaviour, so pre-written questions on synthetic lines are enough, cheaper and more predictable; whether a step needs the model is a product decision for later.

</details>

6. After the sessions, one articulate tester suggests a new feature, while three of five quietly tried to do something the prop didn't support. Which should drive your concept change?
<details><summary>Answer</summary>

The three attempts: a repeated pattern of behaviour is evidence, and the step asks for a change that came from watching. A single suggestion is an opinion; note it, but don't let it steer the concept unless behaviour backs it. Compare against your written predictions to see what genuinely surprised you.

</details>
