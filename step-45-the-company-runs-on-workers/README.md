# Step 45: The Company Runs on Workers

The Scale stage's exit test is a company that keeps working without its founder in the loop. In this step you find everything that still runs through you, hand at least two of your own operations to AI Workers on your own platform, with role contracts and escalation paths, and then test it for real: a week away (or five working days with the founder unreachable), with a log of what stalled and the fixes. Your company proves its own product by depending on it. This is the heart of the [one-person unicorn](../docs/one-person-unicorn.md): one human, with Claude or ChatGPT and AI Workers as the workforce, running a company that doesn't stop when the human does.

> 🚀 **For your venture:** Ledger Desk's support triage and its renewal tracking run as workers on the Ledger Desk platform. Support questions are answered from the docs or routed to the right person; renewals due next month get their reminders and their contracts of success reviewed. The founders take a week off, and the closes still finish by the fifth.

**Time:** about 10 hours, plus the week away.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the Scale stage: delegating the operational layer, and handing off day-to-day tasks.
- [35.3 The control plane](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-worker-platform/the-control-plane/) and [35.5 The role contract in code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-worker-platform/the-role-contract-in-code/). Your own workers, registered and governed like your customers'.
- [34.6 Approval at two levels](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/approval-at-two-levels/). Escalation to a person when a worker reaches its limit.

## Why this step matters

A company that stops when its founder is ill, on holiday or busy selling isn't a company yet. Running your own operations on your own platform does two things at once: it frees you, and it proves to customers and investors that the platform works for real operations, because you bet your own company on it.

## The trap to avoid

Becoming the bottleneck without noticing. Founders say yes to every approval, answer every question and fix every stall, because it is quicker than writing it down, until the company moves at the speed of their inbox. Handing work to AI Workers only helps if each one knows what it may do alone and who to escalate to. And a week away planned but never taken proves nothing: take it, and log what broke.

## What you will learn

- Map every workflow, decision and approval that still runs through you
- Pick the operations to hand to workers first
- Give your own workers role contracts and escalation paths
- Run the company for a week without you, and learn from what stalled

## What you will build

- `venture/docs/operations/bottleneck-map.md`: every workflow, decision and approval that still routes through you, how often, and what stalls if you are away for a week.
- At least **two of your own operations** run as AI Workers on your platform (for example, support triage and renewal tracking, or the monthly finance report), each registered in the control plane as a worker of your own company (an internal tenant), with a role contract (what it may do alone, what it must escalate, to whom) and escalation paths that reach a named person (by role) within a stated time.
- Tests for each worker's role contract and escalation, from recorded answers.
- `venture/docs/operations/week-away.md`: the dates, who was reachable for what (by role), a log of everything that stalled, needed a person, or went wrong, and the fix for each.

## Key concepts

- **Bottleneck map**: Everything that waits for the founder, and what it blocks.
- **Internal tenant**: Your own company, as a tenant on your own platform.
- **Escalation path**: Who a worker hands a case to when it reaches its limit, and how fast.
- **Week away**: The real test of whether the company runs without you.

## Outline

1. What still runs through you
2. Two operations to hand over
3. Role contracts and escalation
4. A week away
5. What stalled, and the fixes

## Prerequisites

- [Step 44](../step-44-your-moat/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Your own workers get the same tests and walls as your customers'.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks which work you still do that a worker could. As your **developer**, it builds your company's own workers. As your **domain expert**, it explains how a firm in your field runs its back office. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 45, and write your "Done when" sentence at the top of `step-45-the-company-runs-on-workers/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-45-the-company-runs-on-workers/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Map the bottlenecks.**

```text
Read venture/docs/operations/founder-audit.md, cadence.md and bug-triage.md, and my decision log. Help me write venture/docs/operations/bottleneck-map.md: every workflow, decision and approval that still routes through me, how often, and what stalls if I'm unreachable for a week. Rank them by what a week's stall would cost. Recommend two operations to hand to workers first.
```

**3. Build your own workers.** Write each worker's role contract yourself in `venture/product/docs/internal-workers.md`: its job, its tools, what it may do alone, what it must escalate, to whom (by role) and how fast.

```text
Read my internal-workers.md. Register my company as an internal tenant on our platform and build the two workers as worker definitions in the control plane, with their role contracts checked in code and escalation through the approval mechanism, tests first from recorded answers. Each escalation must reach the named role within the stated time, and nothing outside the contract may happen without a person. Run the full test suite, including the cross-tenant suite.
```

**4. A week away.** Agree the dates with your partner or a trusted helper, set who may be reached for what, and step away for five working days. Keep a log yourself afterwards from the workers' records and escalations.

```text
Read the workers' records, escalations, the weekly brief and the support and renewal logs for my week away (anonymized). Help me write venture/docs/operations/week-away.md: everything that stalled, needed a person or went wrong, with the cause and a fix for each. Tell me plainly whether the company ran without me, and what to fix before the capstone.
```

**5. Talk it through with your co-founder.** Review the week away honestly. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Review the week-away log with me. For every stall, ask whether a worker, a rule or a person should have handled it, and help me choose the fix. Then tell me honestly whether the company ran without me or only waited for me. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**6. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-45: <what you did>`, tag it `step-45-done` in **History**, and click **Push origin**.

## Testing targets

- Each internal worker's role contract and escalation are tested
- A real week away, logged

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-45-the-company-runs-on-workers/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `bottleneck-map.md` lists what runs through you and what a week's absence would stall
- [ ] At least two of your own operations run as AI Workers on your platform, with role contracts and escalation paths, tested
- [ ] `week-away.md` records a real week (or five working days) with you unreachable, what stalled, and the fixes
- [ ] Tenant isolation: your internal workers run as your own company's tenant and can't read customers' data beyond what their contract allows, with a test
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-45-done` and pushed

## References

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [35.3 The control plane](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-worker-platform/the-control-plane/)

---

← [Step 44: Your Moat](../step-44-your-moat/) · [Roadmap](../README.md#roadmap) · [Step 46: Enterprise Ready](../step-46-enterprise-ready/) →
