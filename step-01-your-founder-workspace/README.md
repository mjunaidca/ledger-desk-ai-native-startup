# Step 1: Your Founder Workspace

Every later step happens in the workspace you set up here: your fork of this repo on your computer, Claude Code or Codex, which plays three roles, your AI co-founder to think and plan with, your developer that develops, tests and deploys, and your domain expert who teaches you the field, and GitHub Desktop to review and commit what Claude did. You also start your company's own folder, `venture/`, with the instructions Claude reads in every session and a log of your decisions. And you practise the way you will work throughout the academy, the Panaversity AI Method, on something small: a one-page founder bio.

> 🚀 **For your venture:** a startup built with AI moves fast, so it needs a record of every change and a person who approves each one. From today, nothing reaches your company's files unless you have read it.

**Time:** about 3 hours.

## Learn first

- [How the Panaversity team works](https://agentfactory.panaversity.org/claude-and-chatgpt-2/new-way-of-working/how-the-panaversity-team-works/). The method you use in every step: define the problem, set up the environment, write a four-part brief, improve in graded rounds, then check and commit yourself.
- [12.2 The workspace](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/the-workspace/). Where Claude Code works, and what it can see.
- [12.3 Permissions, and plan before you act](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/permissions-and-plan/). Why Claude asks before it acts, and how to set what it may do alone.
- [12.4 Rules the agent reads](https://agentfactory.panaversity.org/building-ai-workers/agentic-coding/rules-the-agent-reads/). What a `CLAUDE.md` file is, and why it is the most important file in your company.
- [15.1 Git through the agent](https://agentfactory.panaversity.org/building-ai-workers/code-review/git-through-the-agent/). Commits, diffs and branches, from zero.

**Official docs:**

- [Claude Code overview](https://code.claude.com/docs/en/overview). What Claude Code is, and how to install it.
- [Codex app](https://learn.chatgpt.com/docs/app) and [Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md). What Codex is, how to install it, and how it reads your instructions.
- [GitHub Desktop documentation](https://docs.github.com/en/desktop). Cloning, committing, tagging and pushing without the command line.

## Why this step matters

Claude can write a hundred files in an afternoon. That is the opportunity and the danger. A founder who can't see what changed, or who lets an assistant push to the company's code on its own, soon has a product nobody understands. Your workspace makes every change visible, keeps every version, and leaves the final word with you.

## Why this technology for a startup: Git, and Claude Code or Codex as your co-founder

- **What it is.** Git keeps every version of your files. GitHub holds the shared copy. Claude Code (in the **Code** tab of Claude Desktop) and Codex (OpenAI's coding agent, in the Codex app) both work in your local folder with your files and your company's standing instructions (`CLAUDE.md` for Claude Code, `AGENTS.md` for Codex): they discuss, plan, write and build, one session per piece of work, reading, editing and running commands. Pick one as your main tool; the other makes a good independent reviewer.
- **Why a founder uses it.** Your company's documents (decisions, interview notes, gate memos) and its code live in one repo, so a co-founder, an investor or a grader can see what you knew and when.
- **What it solves.** Lost work, unseen changes, and the "who changed this?" question.
- **Alternatives.** Shared folders and documents (no line-by-line history, no tests), or letting an AI commit and push directly (fast, until it breaks something nobody reviewed).

## What you will learn

- Fork and clone a repo, read a diff, commit, tag and push in GitHub Desktop
- Work with Claude Code or Codex as your AI co-founder, developer and domain expert: discuss, decide, then build
- Give Claude least access: what it may run alone, what it asks for, and what it never does
- Write a four-part brief and improve a document in Dr. Gilsdorf rounds
- Work as a founding pair on one fork, with branches and reviews

## What you will build

Your workspace, and the skeleton of your company:

```
venture/
├── CLAUDE.md            # what Claude must know about your company, read in every session
├── docs/
│   └── decision-log.md  # one row per decision: date, decision, options considered, who decided, why, evidence, what would change it
├── evidence/            # anonymized evidence, from step 11 on
└── founder-bio.md       # one page on you (and your partner), improved in graded rounds
```

`venture/CLAUDE.md` starts short: the company's working name, what it does in two sentences, the rules every session follows (never commit or push; never write a real person's personal details or a customer's data in a file; keys never go in files), and where things live. It grows all bootcamp.

## Key concepts

- **Fork**: Your own copy of this repo on GitHub, where all your work goes.
- **Diff**: Exactly what changed, line by line, shown before you commit.
- **Commit**: A saved version, made by you after reading the diff.
- **Least access**: Claude gets only the permissions the step needs; anything irreversible waits for you.
- **`CLAUDE.md`**: Standing instructions Claude reads at the start of every session in that folder.
- **Four-part brief**: Outcome, context, format and constraints, in one message.
- **Dr. Gilsdorf round**: Claude grades the work out of 10 with evidence, improves it, and grades again, toward 9.5.

## Outline

1. Install GitHub Desktop and Claude Code or Codex
2. Fork, clone and open the folder in Claude Code or Codex
3. Least access: what Claude may do alone
4. Your company's folder and its `CLAUDE.md`
5. A four-part brief and three graded rounds
6. Review, commit, tag, push
7. Working as a pair

## Prerequisites

- [Step 00](../step-00-readiness-check/), with the four founder checks done
- The [main README](../README.md)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** This step sets up its step 2, the environment, and practises the other four on a one-page bio.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it interviews you about the company you want to build. As your **developer**, it sets up your `venture/` folder and its `CLAUDE.md`. As your **domain expert**, it explains, in plain words, how the work you want to automate is done today. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Install the tools.** Install [GitHub Desktop](https://desktop.github.com/download/) and sign in to GitHub. Then install your main AI tool: the Claude desktop app with its **Code** tab, following the [Claude Code overview](https://code.claude.com/docs/en/overview), or the [Codex app](https://learn.chatgpt.com/docs/app). Install the other one too if you can: it will be your independent reviewer. If you did Step 00's instructions 1 and 2, your fork is already cloned and open; otherwise do them now.

**2. Start a new session for this step, and set least access.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), and start a new session for step 1.

```text
Read AGENTS.md and step-01-your-founder-workspace/README.md. Explain, in plain words for someone who has never used Git, what a fork, a clone, a diff, a commit and a push are, using this repo as the example. Then show me which permissions you have in this session, and help me set them so you can read files, edit files and run tests without asking, but must ask me before deleting anything, installing anything, or deploying, and can never run git commit or git push. Don't change any files yet.
```

**3. Start your company's folder.**

```text
Create the venture/ skeleton described in this step's README: venture/CLAUDE.md, a one-line venture/AGENTS.md that tells Codex to read and follow venture/CLAUDE.md, venture/docs/decision-log.md (a table with the columns date, decision, options considered, who decided, why, evidence, and what would change it; who decided is me, a rail of the academy, an academy default I kept, or your suggestion I accepted) and an empty venture/evidence/ folder with a .gitkeep. Ask me for the company's working name and its two-sentence description first (if I'm on the default venture, use "Ledger Desk (working name)": bookkeeping and monthly close for small businesses and retailers). In CLAUDE.md, write the rules every session follows: never commit or push; never write a real person's name, contact details or a customer's data in any file; keys never go in files; notes for each step go in that step's NOTES.md. Add a short section, 'How you work with me': you play three roles, my AI co-founder, my developer and my domain expert; as co-founder, before a big change you ask questions and propose options with their trade-offs; you challenge my assumptions with evidence and say plainly when you disagree; as developer, you do all the development, testing and deployment, write the tests first, never call a task done until its tests pass, and deploy only when I approve; as domain expert, you explain how the work is done in my field and mark what a qualified professional must confirm; you never invent evidence; and every decision, and every commit, is mine. Keep the file under 50 lines. Add the first line to the decision log: today's date, the venture I chose and why.
```

**4. Write a brief, then improve in rounds.** Write the brief for your founder bio yourself first, with all four parts, then paste it with this:

```text
Here is my four-part brief for a one-page founder bio in venture/founder-bio.md: [paste your brief]. Before writing, tell me which part of my brief is weakest and what you would otherwise have to guess. Then write the bio from what I tell you. Grade it out of 10 in three areas (clear, specific, honest about what I haven't done yet), with evidence for each grade, and improve it for at most three rounds toward 9.5. Never invent an achievement.
```

**5. Meet your co-founder.** From now on you will discuss every important decision with Claude Code or Codex before you make it. Start now, on your venture.

```text
You are my AI co-founder for this academy, as venture/CLAUDE.md says. Interview me about the company I want to build: ask me ten questions, one at a time, about the problem, who has it, why me, what I don't know yet and what scares me. Push back where my answer is vague. Then summarize, in five lines, what we agree on and the three biggest unknowns, and add them to venture/docs/decision-log.md after I confirm them.
```

**6. Review and commit yourself.** In GitHub Desktop, read every line of the diff. Discard any change you don't want (right-click it, **Discard changes**). Commit it as `step-01: founder workspace`. If you work as a founding pair, read [Working as a pair](#working-as-a-pair) below first.

**7. Improve, check and tag.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step), fix what it finds, commit again, then tag the last commit `step-01-done` in **History** (right-click, **Create Tag…**) and click **Push origin**.

### Working as a pair

A founding pair shares one fork, owned by one partner, who adds the other as a collaborator on GitHub. Each partner works on a branch (**Current Branch → New Branch**, named for the work, such as `pair/interview-guide`), pushes it, and opens a pull request **inside the fork** on github.com. The fork's owner reads the diff and merges it. Nobody opens a pull request to the academy repo.

## Testing targets

- A change Claude made, read in GitHub Desktop and committed by you
- Claude Code or Codex can't commit or push in this session

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-01-your-founder-workspace/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `venture/CLAUDE.md` has the company's working name, two sentences on what it does, and the rules every session follows
- [ ] `venture/docs/decision-log.md` has its first dated decision
- [ ] `venture/founder-bio.md` went through at least one Dr. Gilsdorf round, and `NOTES.md` records the grades and what changed
- [ ] Claude has no permission to commit or push, and `NOTES.md` lists what it may run without asking
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-01-done` and pushed

## References

- [How the Panaversity team works](https://agentfactory.panaversity.org/claude-and-chatgpt-2/new-way-of-working/how-the-panaversity-team-works/)
- [Claude Code overview](https://code.claude.com/docs/en/overview)
- [Codex app](https://learn.chatgpt.com/docs/app)
- [GitHub Desktop documentation](https://docs.github.com/en/desktop)

---

← [Step 00: Are You Ready? Readiness Check](../step-00-readiness-check/) · [Roadmap](../README.md#roadmap) · [Step 2: How AI Workers Work](../step-02-how-ai-workers-work/) →
