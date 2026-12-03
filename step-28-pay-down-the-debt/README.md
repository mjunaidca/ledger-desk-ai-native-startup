# Step 28: Pay Down the Debt

The Launch stage begins by paying for the speed of the MVP. Code written fast, by many AI sessions, under pilot pressure, has brittle parts, expensive shortcuts and thin tests. In this step Claude Code or Codex audits your whole product, Claude triages what it finds into fix now, fix in parallel and acceptable debt, and you sequence the fixes across sprints. You do the first sprint, with tests added, and write the decisions that lived only in your head into `CLAUDE.md`.

> 🚀 **For your venture:** the close Workflow that worked for two shops may have a query that scans every transaction, a retry that hides an error, and no test for a shop with two bank accounts. At fifty shops, each of those becomes an incident.

**Time:** about 10 hours.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the Launch stage: why technical debt comes due as soon as you grow.
- [33.8](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/when-claude-code-gets-it-wrong/), [34.8 Mistakes, limits and how today's tools realize it](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/limits-and-todays-tools/) and [35.8](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-worker-platform/when-claude-code-gets-it-wrong/). The mistakes Claude Code makes on this stack, to audit for.
- [15.7 Checks that block](https://agentfactory.panaversity.org/building-ai-workers/code-review/checks-that-block/) and [24.3 Regression tests in CI](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/checks-and-regression-tests-in-ci/). Checks that stop a bad change before it merges.
- [19.6 Changing tables that are in use](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/changing-the-tables-safely/). Migrations with customers on the system.
- [27.6 Diagnosing a misbehaving agent](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/diagnosing-a-misbehaving-agent/).

**Official docs:**

- [GitHub Actions: quickstart](https://docs.github.com/en/actions/writing-workflows/quickstart). Running your tests on every push.

## Why this step matters

Debt isn't a moral failing; it is a loan you took to learn faster. The founders who get into trouble are the ones who don't know what they owe. An audit, a triage and a sequence turn a vague worry into a plan, and checks that block stop new debt from arriving faster than you pay the old.

## The trap to avoid

Debt that grows faster than you pay it. With Claude Code or Codex, every session adds code in minutes, so shortcuts pile up at the speed of your prompts, and each one looked reasonable when it was written. The playbook calls this the moment technical debt comes due. Don't try to fix everything at once, and don't ignore it until a customer finds it: audit, triage, pay the riskiest items first, and let checks that block keep new debt out while you do.

## What you will learn

- Run an architectural audit with Claude Code or Codex, and read it critically
- Triage debt into fix now, fix in parallel and acceptable
- Sequence the work across sprints without stopping customer work
- Add tests and checks that block a bad change
- Move decisions from your head into `CLAUDE.md`

## What you will build

- `venture/product/docs/debt-audit.md`: findings in brittle parts, expensive shortcuts, thin test coverage, unsafe migrations, missing limits and drift from `CLAUDE.md`, each with its evidence (file and line) and its risk at ten times today's customers.
- `venture/product/docs/debt-plan.md`: each finding triaged into **fix now**, **fix in parallel** or **acceptable debt** (with a reason and a date to revisit), and sequenced across sprints.
- The first sprint done: every fix-now item fixed with a test.
- Continuous integration in your fork's GitHub Actions: type check, tests, the cross-tenant suite and the tool-selection eval on every push, blocking a merge to `main` when any fails.
- `venture/product/CLAUDE.md` updated with every decision the audit found that lived only in your head.

## Key concepts

- **Technical debt**: Shortcuts that save time now and cost time later.
- **Triage**: Sorting by risk: fix now, fix alongside other work, or accept.
- **Acceptable debt**: Debt you choose to keep, in writing, with a reason and a date.
- **Check that blocks**: An automated check that stops a change from merging.
- **Drift**: Code that no longer follows the decisions in `CLAUDE.md`.

## Outline

1. Claude Code or Codex audits the product
2. Read the audit critically
3. Triage
4. A sequence across sprints
5. The first sprint
6. Checks that block
7. Decisions out of your head

## Prerequisites

- [Step 27](../step-27-the-pmf-verdict/), with a decision to launch

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Read the audit before you accept any finding: Claude can be wrong about its own code.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks which debt would hurt a customer first. As your **developer**, it audits the code, fixes it in sprints and adds blocking checks. This step doesn't need its **domain expert** role.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 28, and write your "Done when" sentence at the top of `step-28-pay-down-the-debt/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-28-pay-down-the-debt/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. The audit.**

```text
Audit venture/product/ as a senior engineer who must run it at ten times today's customers. Look for brittle parts, expensive shortcuts (queries, model calls, retries), thin test coverage, unsafe migrations, missing limits, and code that drifts from venture/product/CLAUDE.md, and check the mistakes listed in book lessons 33.8, 34.8 and 35.8. For each finding give the file and line, the evidence, and what happens at ten times the load. Write venture/product/docs/debt-audit.md. Don't fix anything.
```

**3. Triage and sequence.** Read every finding. Mark any you think is wrong, and why. Then:

```text
Triage the findings in debt-audit.md that I haven't rejected into fix now, fix in parallel and acceptable debt, with the reason for each, and sequence them across three sprints so that customer work continues. Write venture/product/docs/debt-plan.md. For acceptable debt, give a date to revisit.
```

**4. The first sprint.**

```text
Do sprint 1 of debt-plan.md. For each item, write a failing test that shows the problem first, then fix it, then run all tests including the cross-tenant suite. Any migration must be safe on a table in use, as in book lesson 19.6, and tested on a Neon branch from production first.
```

**5. Checks that block, and decisions written down.**

```text
Add a GitHub Actions workflow to my fork that runs the type check, the tests, the cross-tenant suite and the tool-selection eval (from recorded answers, no key) on every push and pull request, and explain how I make it block merges to main in my fork's settings. Then list every decision you found in the audit that isn't in venture/product/CLAUDE.md, and add the ones I approve.
```

**6. Talk it through with your co-founder.** Question every debt you keep. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Go through the debt plan with me as the co-founder who must explain it to a new engineer. For each item marked acceptable debt, ask me why we keep it and what event would make it urgent. Challenge any reason that really means 'we're busy'. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-28: <what you did>`, tag it `step-28-done` in **History**, and click **Push origin**.

## Testing targets

- Every fix-now item has a test that failed before the fix
- CI runs on every push and blocks a merge when a check fails

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-28-pay-down-the-debt/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `debt-audit.md` has findings with evidence, and `NOTES.md` lists any you rejected and why
- [ ] `debt-plan.md` triages and sequences the findings, with dates for acceptable debt
- [ ] Sprint 1 done, each fix with a test that failed first
- [ ] CI runs the tests, the cross-tenant suite and the tool-selection eval, and blocks merges to `main`
- [ ] Tenant isolation: the cross-tenant suite runs in CI on every push and passes
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-28-done` and pushed

## References

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [15.7 Checks that block](https://agentfactory.panaversity.org/building-ai-workers/code-review/checks-that-block/)
- [19.6 Changing tables that are in use](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/changing-the-tables-safely/)

---

← [Step 27: The PMF Verdict](../step-27-the-pmf-verdict/) · [Roadmap](../README.md#roadmap) · [Step 29: The Worker Platform](../step-29-the-worker-platform/) →
