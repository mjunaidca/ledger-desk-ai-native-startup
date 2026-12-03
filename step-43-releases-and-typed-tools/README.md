# Step 43: Releases and Typed Tools

A lesson that passed the gate still isn't trusted by every job. In this step you build the second half of the self-improvement platform: candidate states and immutable releases with a manifest; a canary that tries a new release on about one assignment in ten, and a rollback; one repeated activity turned into a typed tool that calls no model at all, proposed by dreaming, built by Claude Code or Codex and approved by you; a learning budget with stop rules; and the verified autonomy rate and cost per assignment, before and after.

> 🚀 **For your venture:** dreaming notices that Ledger Desk asks a model to read the same bank's statement format a thousand times a month. You turn it into a plain parser, a typed tool that costs nothing per call. The canary shows closes are as accurate and cheaper. If anything goes wrong, one command rolls back.

**Time:** about 10 hours.

## Learn first

- [36.5 Evolution: from candidate to release](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/from-candidate-to-release/), [36.6 From reasoning to code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/from-reasoning-to-code/), [36.7 Learning on a budget, and who learns from whom](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/learning-on-a-budget/), [36.8 Measuring improvement](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/measuring-improvement/) and [36.9 When Claude Code gets it wrong, and the limits](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/when-claude-code-gets-it-wrong/).
- [37.5 Is learning worth it?](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/is-learning-worth-it/). Whether the learning pays for itself.
- [29.5 Release planning](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/release-planning/).

## Why this step matters

Releases make learning safe: every change to what the worker reads is a numbered version, tried on a few jobs first, and undone in one step. Typed tools make learning profitable: every repeated piece of reasoning turned into code is a model call you never pay for again, and can't get wrong in a new way. And a learning budget keeps the second loop from costing more than it saves.

## Why this technology for a startup: releases, canaries and typed tools

- **What it is.** A release is an immutable, numbered set of what the worker reads (instructions, memory, tools), with a manifest. A canary runs a new release on a small share of assignments and compares. A typed tool is a plain function with a typed input and output that replaces a repeated model activity.
- **Why a founder uses it.** You can change the product every week without betting every customer's work on each change, and your cost per job falls as the worker learns.
- **What it solves.** Learning that breaks things silently; reasoning paid for again and again.
- **Alternatives.** Changing memory in place (one bad lesson reaches every job at once), or never turning reasoning into code (you pay the model forever).

## What you will learn

- Move candidates through states into immutable releases with a manifest
- Run a canary on about one assignment in ten, compare, and roll back
- Turn a repeated activity into a typed tool that calls no model
- Set a learning budget with stop rules
- Measure the verified autonomy rate and cost per assignment, before and after

## What you will build

In `venture/product/`:

- Candidate states (proposed, gated, approved, released, retired) and immutable releases, each with a manifest of what it contains and why, per company and for the shared layer.
- A canary: a new release runs on about one assignment in ten for its company, with the results compared against the current release; an automatic rollback when the canary does worse on your measures; a manual rollback in one command.
- One typed tool: an activity dreaming found repeated, specified by you, built by Claude Code or Codex with tests, approved by you, that calls no model; the worker uses it instead of reasoning.
- A learning budget per company (model spend on dreaming and gating per month) with stop rules (stop dreaming when the budget is spent, or when three dreams in a row produce nothing that passes).
- `docs/learning-report.md`: the verified autonomy rate and cost per assignment before and after the release and the typed tool, and whether learning paid for itself, as in 37.5.

## Key concepts

- **Release**: An immutable, numbered set of what the worker reads, with a manifest.
- **Canary**: Trying a release on a small share of work first.
- **Rollback**: Returning to the previous release in one step.
- **Typed tool**: Code, with typed input and output, that replaces a repeated model activity.
- **Learning budget**: The most you will spend on learning per period, with rules for stopping.

## Outline

1. From candidate to release
2. The manifest
3. The canary and the rollback
4. From reasoning to code
5. Learning on a budget
6. Did it get better, and cheaper?

## Prerequisites

- [Step 42](../step-42-the-worker-that-learns/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** You approve every release and every typed tool; Claude proposes.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks which reasoning step should become code. As your **developer**, it builds the releases, the canary and the typed tools. As your **domain expert**, it says which decisions in the field are fixed rules and which need judgment. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 43, and write your "Done when" sentence at the top of `step-43-releases-and-typed-tools/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-43-releases-and-typed-tools/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Tests first.**

```text
Read book lessons 36.5 to 36.9. Write failing tests: a release is immutable once created; a canary sends about one assignment in ten for its company to the new release and never to another company's; a canary that does worse than the current release on my measures rolls back automatically; a manual rollback restores the previous release in one command; dreaming stops when the company's learning budget is spent. Show me them failing.
```

**3. Releases and the canary.**

```text
Build candidate states, immutable releases with a manifest (what is in it, from which candidates, gated how, approved by whom), the canary on a share of assignments per company that I choose (about one in ten is a sensible start; record my choice in venture/docs/decision-log.md), comparison against the current release, and automatic and manual rollback. Run the tests after each part. Then release one approved lesson from step 42 to a made-up company and show me the canary's comparison.
```

**4. From reasoning to code.**

```text
From my experience records, list the activities the worker repeats most that a plain function could do, with how often each happens and what it costs. I'll pick one and write its spec in venture/product/docs/typed-tools/. Then write the tests from my spec, show them failing, and build the typed tool so it calls no model. Make the worker use it, and run the golden set before and after.
```

**5. The budget and the report.**

```text
Add a learning budget per company with stop rules from book lesson 36.7. Then write docs/learning-report.md: verified autonomy rate and cost per assignment before and after the release and the typed tool, and whether learning paid for itself as book lesson 37.5 works it out. Use measured numbers only, and say how many assignments they rest on.
```

**6. Talk it through with your co-founder.** Defend your release rules, then plan for a bad release. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Argue against my canary share and my rollback rule as well as you can: what a smaller or larger canary would catch or cost us, and what my rule would miss. I decide whether to keep or change them. Then walk me through what happens if tomorrow's release makes the worker worse for one company only. Ask me when we would notice, who would notice first and how fast we could roll back, and point out every step that depends on me being awake. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md, with who decided.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-43: <what you did>`, tag it `step-43-done` in **History**, and click **Push origin**.

## Testing targets

- The release, canary, rollback and budget tests pass
- The typed tool passes its Vitest tests and the Promptfoo golden set, with no model call

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-43-releases-and-typed-tools/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] Immutable releases with manifests, a canary on about one assignment in ten, and rollback, with tests
- [ ] One repeated activity turned into a typed tool that calls no model, specified and approved by you
- [ ] A learning budget with stop rules
- [ ] `learning-report.md` gives the verified autonomy rate and cost per assignment before and after, from measured numbers
- [ ] Tenant isolation: a company's release and canary only ever run on that company's assignments, with a test
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-43-done` and pushed

## References

- [36.5 Evolution: from candidate to release](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/from-candidate-to-release/)
- [36.6 From reasoning to code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/from-reasoning-to-code/)
- [37.5 Is learning worth it?](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-economics-of-digital-ftes/is-learning-worth-it/)

---

← [Step 42: The Worker That Learns](../step-42-the-worker-that-learns/) · [Roadmap](../README.md#roadmap) · [Step 44: Your Moat](../step-44-your-moat/) →
