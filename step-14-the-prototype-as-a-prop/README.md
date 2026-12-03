# Step 14: The Prototype as a Prop

A prototype in the Idea stage is a prop for a conversation, not proof that you have a business. In this step you build only the single interaction your solution depends on, with Claude Code or Codex and nothing more: a Claude artifact, a small page, or a script run on sample files. You show it to five people from your target profile and write down what each one did with it, not what they said about it. Then you change your solution concept based on what you saw.

> 🚀 **For your venture:** for Ledger Desk, the core interaction might be "the owner gets three questions about unclear transactions on their phone, answers them in a minute, and sees the month close". Watching five owners answer those questions tells you more than any survey.

**Time:** about 6 hours, plus five sessions.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the Idea stage: designing the solution concept and building a lightweight prototype, and its warning against scaling before the evidence is in.
- [27.1 Workflow or agent](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-or-agent/). Whether the interaction you are showing needs an agent at all, or a fixed sequence of steps.
- [docs/privacy-and-evidence.md](../docs/privacy-and-evidence.md). Consent before every session, and what you may keep about the people you watch.

## Why this step matters

People can't tell you whether they would use something they can't picture. A prop lets them show you, and showing beats telling. It also keeps you honest: if five people can't use the one interaction your solution depends on, no amount of features behind it will help.

## The trap to avoid

Building the product. Claude Code or Codex makes it tempting to keep going: sign-in, a database, a second screen. Every hour spent there is an hour not spent learning whether the core interaction works, and code written before the evidence is in becomes debt you carry into the MVP. Build one interaction, with made-up data, and stop.

## What you will learn

- Find the one interaction your solution depends on
- Build it as a prop, in hours, with Claude Code or Codex
- Run a session where you watch instead of pitch
- Record behaviour, not opinions
- Change the solution concept from what you saw

## What you will build

- `venture/docs/solution-concept.md`: the solution in a paragraph, the one core interaction, and what the prop leaves out on purpose.
- `venture/prototype/`: the prop, with **synthetic data only**, and a `README.md` saying how to run it. No sign-in, no database, no real customer data.
- `venture/evidence/prototype-sessions.md`: five sessions with people from your target profile (anonymized like your interviews): what you asked them to do, what each one did, where they hesitated or got it wrong, and anything they tried that the prop didn't support.
- A new version of `solution-concept.md` with at least one change that came from watching.

## Key concepts

- **Prop**: A prototype built to provoke behaviour in a conversation, not to run a business.
- **Core interaction**: The one exchange your solution can't work without.
- **Behaviour over opinion**: What someone did with the prop, not what they said about it.
- **Synthetic data**: Made-up data shaped like the real thing.

## Outline

1. The one interaction
2. A prop in an afternoon
3. Watching, not pitching
4. Five sessions
5. What changes

## Prerequisites

- [Step 13](../step-13-price-it-before-you-build/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Keep the prop small: the brief's constraints are part of the work.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks what the prop must prove, and what it must not promise. As your **developer**, it builds the prop. As your **domain expert**, it plays a user from the field so you can rehearse a session before the real five. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 14, and write your "Done when" sentence at the top of `step-14-the-prototype-as-a-prop/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-14-the-prototype-as-a-prop/README.md, venture/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Find the core interaction.**

```text
From venture/docs/problem.md, my interview syntheses and my vertical decision, help me write venture/docs/solution-concept.md: the solution in one paragraph, the single interaction it depends on most, and what a prop should leave out. Challenge me if the interaction I pick isn't the riskiest one. Don't build anything yet.
```

**3. Build the prop.**

```text
Build the core interaction from solution-concept.md as a prop in venture/prototype/, as small as possible: [a single page / a Claude artifact / a script on sample files]. Use synthetic data only, shaped like my venture's real data. No sign-in, no database, no deploy. Add a README with how to run it. Stop when the interaction works; tell me what you left out.
```

**4. Run five sessions.** Show the prop to five people from your target profile. Open each session with your consent script from step 11 (`venture/docs/discovery/consent.md`), and ask before recording the screen or their voice. Give each a task ("You've just got this on your phone. Do what you'd do."), then watch and stay quiet. Write raw notes outside the repo.

```text
Here are my anonymized notes from five prototype sessions: [paste]. Write venture/evidence/prototype-sessions.md, one section per session: the task, what they did, where they hesitated or erred, and what they tried that the prop didn't support. Keep what they said apart from what they did. Then list the patterns, and suggest changes to solution-concept.md that follow from what they did.
```

**5. Talk it through with your co-founder.** Predict, then compare. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Before my sessions, ask me what I expect each person to do with the prop, and write my predictions in this step's NOTES.md. After the sessions, compare what people did with what I predicted, and tell me what the difference says about my solution concept. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**6. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-14: <what you did>`, tag it `step-14-done` in **History**, and click **Push origin**.

## Testing targets

- Five sessions recorded as behaviour, kept apart from opinions
- The prop runs from its README with synthetic data only

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-14-the-prototype-as-a-prop/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `solution-concept.md` names the one core interaction, and has a new version after the sessions
- [ ] `venture/prototype/` runs from its README and uses synthetic data only
- [ ] `prototype-sessions.md` records five real sessions, anonymized, keeping what people did apart from what they said
- [ ] Every session is real and began with consent: you can show a grader one session's consent and raw notes privately if asked (invented sessions fail the step)
- [ ] At least one change to the solution concept came from watching people use the prop
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-14-done` and pushed

## References

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [27.1 Workflow or agent](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-or-agent/)

---

← [Step 13: Price It Before You Build](../step-13-price-it-before-you-build/) · [Roadmap](../README.md#roadmap) · [Step 15: The Idea Gate](../step-15-the-idea-gate/) →
