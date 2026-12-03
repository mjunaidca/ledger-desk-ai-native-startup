# Step 4: Agent Skills

An Agent Skill is a folder with a `SKILL.md` file (and any scripts or references it needs) that tells Claude how to do one kind of task. Claude reads only each skill's short description until a task needs it, then loads the rest. That makes skills the way an AI-native company writes down how its expert does the work, so Claude does it the same way every time. In this step you write your first two skills: one for founder work you will repeat throughout the academy, and one that captures a piece of your expert's craft. You test both on real inputs, fix the one Claude misuses, and keep them in Git like code.

> 🚀 **For your venture:** your expert's judgment is the most valuable thing your company owns, and today it lives in one person's head. A skill is the first place it goes on paper. For Ledger Desk: how your accountant decides whether a transaction is a business expense or the owner's personal spending.

**Time:** about 4 hours, plus an hour with your expert.

## Learn first

Skills are half of the academy's distribution strategy: this step and step 38 practise Chapter 16, part of the first part of Part III of the book, [Chapters 12 to 20](https://agentfactory.panaversity.org/building-ai-workers/overview/), which teaches MCP and skills in depth.

- [16.1 From a prompt you repeat to a skill](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/from-a-prompt-to-a-skill/). When a prompt you keep pasting should become a skill.
- [16.2 Choosing the right piece](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/choosing-the-right-piece/). A skill, a command, a subagent, a connector or a plugin: which fits which job.
- [16.3 Writing a skill with the expert](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/writing-a-skill-with-the-expert/). How to get a professional's method onto the page.
- [16.9 Installing is a trust decision](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/installing-is-a-trust-decision/). Why you read someone else's skill before you install it.

**Official docs:**

- [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview). How skills load, and what goes in `SKILL.md`.
- [Agent Skills best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices). Writing descriptions Claude can match, and keeping skills small.
- [agentskills.io](https://agentskills.io/). The open format, so the same skill works in other AI tools.

## Why this step matters

Skills come back four times in this academy: here, inside your product's worker, shipped to customers over MCP (step 38), and as the heart of your moat (step 44). A founder who can write a skill that Claude picks at the right moment, and does the same way each time, can package expertise. That is what an AI-native services company sells.

## Why this technology for a startup: Agent Skills

- **What it is.** A folder with a `SKILL.md` (a name, a one-line description, then instructions) and optional files. Claude sees the descriptions of all your skills, and loads a skill's full text only when a task matches.
- **Why a founder uses it.** It turns "how we do it here" into something Claude follows, a new hire can read, and Git can version.
- **What it solves.** Inconsistent results from the same prompt; know-how that leaves when a person does; context wasted on instructions a task doesn't need.
- **Alternatives.** A long `CLAUDE.md` (always loaded, so it crowds out the task), pasted prompts (forgotten, unversioned), or fine-tuning a model (expensive, slow, and locked to one model).

## What you will learn

- What goes in `SKILL.md`, and why the description decides everything
- How to interview an expert and write down their method, with examples and sources
- How to test a skill on real inputs and see when Claude uses it and when it doesn't
- When a skill is the right piece, and when a command, subagent, connector or plugin is
- Why installing someone else's skill is a trust decision

## What you will build

`venture/skills/` with two skills, each in its own folder:

1. **A founder skill** you will use throughout the academy: `interview-debrief` (turns anonymized interview notes into what confirmed, what challenged and what surprised, with quotes kept short) or `competitor-teardown`.
2. **An expert skill** that writes down one piece of the work as your expert does it, written with them: for Ledger Desk, `business-or-personal`, with the rules, five worked examples and where each rule comes from.

Each has a `TESTS.md`: three real inputs (anonymized), what the skill should do with each, what it did, and one request that should *not* trigger it. Copy each skill folder into `.claude/skills/` (for Claude Code) and `.agents/skills/` (for [Codex](https://learn.chatgpt.com/docs/build-skills)) at the root of your fork as well, so your tool finds and uses the skills in every later session.

## Key concepts

- **Skill**: A folder of instructions and files Claude loads only when a task needs it.
- **Description**: The one line Claude reads to decide whether to load a skill. Most skill failures are description failures.
- **Progressive disclosure**: Claude reads the description first, the full skill only when needed, and extra files only when the skill points to them.
- **Expert skill**: A professional's method on paper: rules, examples and sources.
- **Trust decision**: Installing a skill gives its author a say in what Claude does, so you read it first.

## Outline

1. From a repeated prompt to a skill
2. Anatomy of `SKILL.md`
3. A founder skill
4. An hour with your expert
5. Test on three inputs, and one that shouldn't trigger it
6. Fix the description
7. Which piece, when

## Prerequisites

- [Step 3](../step-03-code-you-can-direct/)
- An hour with your expert, booked (or, if you are the expert, an hour set aside to write down your own method)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** A skill is a four-part brief that Claude keeps and reuses.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks which judgment is worth turning into a skill. As your **developer**, it writes and tests both skills. As your **domain expert**, it explains your field's method step by step, so you can capture it with your expert. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 4, and write your "Done when" sentence at the top of `step-04-agent-skills/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-04-agent-skills/README.md, venture/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Write the founder skill.**

```text
Read the Agent Skills overview and best practices. Help me write venture/skills/interview-debrief/SKILL.md: a description that says exactly when to use it (and when not), then instructions that turn anonymized interview notes into three lists (confirmed, challenged, surprised), each point with a short quote and the question that drew it out, and a line on what to ask next time. It must refuse to include any name, company name or contact detail. Keep it under 80 lines. Explain each choice in the description.
```

**3. Capture your expert's method.** Spend an hour with your expert on one decision they make often. Ask for the rules, then for real (anonymized) examples where each rule applied, and for where each rule comes from (a standard, a law, their experience). Write rough notes yourself.

```text
Here are my rough notes from an hour with our expert on [the decision]: [paste]. Turn them into venture/skills/[skill-name]/SKILL.md, with the rules in the expert's words, five worked examples, and a source for each rule. Mark anything you inferred rather than read in my notes, so the expert can check it. Don't invent a rule.
```

Then take the draft back to your expert, and change what they correct. The expert, not Claude, approves every rule.

**4. Test both skills.**

```text
Help me write TESTS.md for each skill in venture/skills/: three real, anonymized inputs with what the skill should produce, and one request that looks similar but should not use the skill. Then run each input in a fresh AI session and record whether you used the skill and whether the result matched. Be honest about any input where you didn't load the skill or loaded it wrongly.
```

**5. Fix the description.** For the input where the skill was missed or misused, rewrite the description, and run the tests again until all four behave.

**6. Talk it through with your co-founder.** Draw out your expert's judgment. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Interview me (or my expert, if they are with me) about how the work is really done: what they check first, what makes them stop, and what a beginner gets wrong. Then tell me which rule in the expert skill still sounds generic, and the question that would make it specific. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-04: <what you did>`, tag it `step-04-done` in **History**, and click **Push origin**.

## Testing targets

- Each skill loads for its three inputs and not for the look-alike request
- The expert has checked and approved every rule in the expert skill

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-04-agent-skills/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `venture/skills/` has a founder skill and an expert skill, each with a `SKILL.md` and a `TESTS.md`
- [ ] Every rule in the expert skill has an example and a source, and `NOTES.md` says the expert approved them
- [ ] `TESTS.md` records one input where a skill was missed or misused, and the description you rewrote so Claude picks it at the right time
- [ ] No real name, company name or contact detail appears in any skill or test input
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** any decision this step asked of you is in `venture/docs/decision-log.md`, with the options you weighed and who decided it, and the main one is yours
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-04-done` and pushed

## References

- [Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- [16.3 Writing a skill with the expert](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/writing-a-skill-with-the-expert/)
- [agentskills.io](https://agentskills.io/)

---

← [Step 3: Code You Can Direct](../step-03-code-you-can-direct/) · [Roadmap](../README.md#roadmap) · [Step 5: The Cloud in an Afternoon](../step-05-the-cloud-in-an-afternoon/) →
