# Step 9: A Problem You Can Test

A startup idea is a guess about someone else's problem. In this step you write that guess so it can be proved wrong: who has the problem, how often, how badly in time or money, and what they do about it today. You sharpen it with Claude, in rounds, until a stranger could test it. Then you name the three assumptions your idea depends on most, what would have to be true for each, and what you will do if one turns out false. Claude argues against the problem before you move on.

> 🚀 **For your venture:** "Small businesses hate bookkeeping" can't be tested. "Owners of independent shops with one to three outlets spend six to ten hours a month on their books, pay a part-time bookkeeper or fall months behind, and find out about cash problems too late" can, and step 12 will.

**Time:** about 3 hours.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the Idea stage: its goal, its exit criteria, and what it says about defining and pressure-testing a problem hypothesis.
- [Starting an AI-native services firm](https://agentfactory.panaversity.org/from-skills-to-income/starting-an-ai-native-services-firm/). How a services firm states the problem it solves for its clients.

## Why this step matters

The playbook's main point is that the hard part is no longer building, it is choosing what to build. A problem statement you can test is the first tool for choosing: it tells you whom to interview, what to listen for, and what result would make you stop. A statement that can't be wrong can't guide you.

## The trap to avoid

Mistaking building for validating. With Claude Code or Codex you could have a working demo by tonight, and it would feel like progress. It proves only that you can build it, not that anyone needs it. In the Idea stage, a conversation with a stranger beats a feature.

## What you will learn

- Write a problem statement that names who, how often, how badly and what they do now
- Sharpen it in rounds until it can be proved wrong
- Find the three assumptions your idea depends on most
- Decide in advance what result would change your mind

## What you will build

`venture/docs/problem.md`:

1. **The problem statement**: who has it, how often, how badly (in hours or money), and what they do about it now. Every word should be testable.
2. **Version history**: each round's version and what changed, so a reader sees how it sharpened.
3. **The three riskiest assumptions**, each with what would have to be true, how step 12's interviews will test it, and what you will do if it is false.
4. **The case against**: Claude's devil's-advocate argument, and what you changed because of it.

## Key concepts

- **Problem hypothesis**: A guess about someone's problem, written so it can be proved wrong.
- **Current alternative**: What people do about the problem today, including doing nothing. It is your real competitor.
- **Riskiest assumption**: The belief that, if false, ends the idea.
- **Kill criterion**: A result, decided in advance, that would make you change course.

## Outline

1. Who, how often, how badly, what now
2. Rounds of sharpening
3. The three riskiest assumptions
4. What would change your mind
5. The case against

## Prerequisites

- [Step 8](../step-08-the-founding-pair/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Here the Gilsdorf rounds sharpen a statement, not code.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it pushes back where your problem statement is vague. As your **developer**, it has no code to write yet. As your **domain expert**, it tells you how people in the field describe this problem, and which words they would never use. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 9, and write your "Done when" sentence at the top of `step-09-a-problem-you-can-test/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-09-a-problem-you-can-test/README.md, venture/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Write the first version yourself.** Write the problem statement in four sentences, by hand, before you ask Claude anything.

**3. Sharpen it in rounds.**

```text
Here is my problem statement: [paste]. Create venture/docs/problem.md with it as version 1. Grade it out of 10 on one question: could a stranger test it and prove it wrong? For each part (who, how often, how badly, what they do now), say what is vague and ask me one question to make it specific. Write each improved version below the last, with what changed, for at most four rounds. Don't add facts I haven't given you.
```

**4. Find the riskiest assumptions.**

```text
List every assumption my idea depends on, from the problem statement, venture/docs/vertical-decision.md and the expert's rules in venture/ksor/knowledge/rules/. Then help me pick the three that would end the idea if false. For each, write what would have to be true, the interview question that would test it (about the last time it happened, never about the future), and what I will do if it is false. Add them to problem.md.
```

**5. Hear the case against.**

```text
Act as a devil's advocate who believes this problem isn't worth solving. Make the strongest case: the problem is rare, mild, already solved well enough, or felt by people who won't pay. Then help me write, in problem.md, what I changed because of your argument and what I chose not to change, and why.
```

**6. Talk it through with your co-founder.** Try to prove your problem wrong. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Challenge my problem hypothesis like a co-founder who wants it to be wrong. Ask me what would make it false, which assumption I'm most afraid to test, and who I'd be uncomfortable asking. Then help me rank the riskiest assumptions by what it would cost us to be wrong. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-09: <what you did>`, tag it `step-09-done` in **History**, and click **Push origin**.

## Testing targets

- The final statement names who, how often, how badly and what they do now, each testable
- Each riskiest assumption has an interview question about the last time, and a kill criterion

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-09-a-problem-you-can-test/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `problem.md` shows each version of the statement and what changed
- [ ] Three riskiest assumptions, each with a test and a kill criterion
- [ ] A devil's-advocate round is committed beside the statement: Claude's case against the problem, and what you changed because of it
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-09-done` and pushed

## References

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [Starting an AI-native services firm](https://agentfactory.panaversity.org/from-skills-to-income/starting-an-ai-native-services-firm/)

---

← [Step 8: The Founding Pair](../step-08-the-founding-pair/) · [Roadmap](../README.md#roadmap) · [Step 10: Market and Competitors](../step-10-market-and-competitors/) →
