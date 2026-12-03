# Step 41: The Founder Operating System

The last part of the Launch exit test is the hardest for founders: operations that run without you. In this step you audit everything you personally handle and sort it into automate, delegate and founder-only. You set a sprint cadence, a minimum spec template that every feature needs before Claude Code or Codex touches it, a bug-triage decision tree, and a weekly metrics brief built from your real data that runs on a schedule without you. Then you defend the Launch gate, all three parts, with evidence. This is where the [one-person unicorn](../docs/one-person-unicorn.md) starts to become real: your time goes only to what a founder must do, and Claude and your workers do the rest.

> 🚀 **For your venture:** every Monday at 8, without you lifting a finger, the founders get a one-page brief: shops closed on time, open exceptions, cost per close, new customers from the channel, and the one number that moved most. Bugs arrive already sorted, and no feature reaches Claude Code or Codex without a spec.

**Time:** about 8 hours, plus the defence.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the Launch stage: the founder becoming the bottleneck, building the systems that replace founder attention, and standing up product management processes; and its exit criteria.
- [34.3 How work arrives: web events and schedules](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/how-work-arrives/). Schedules that run without you.
- [33.2 Write the spec](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/write-the-spec/). The spec your template is built from.

**Official docs:**

- [Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/). A brief that runs every Monday.

## Why this step matters

A company whose every decision waits for the founder grows only as fast as the founder's day. The playbook calls this the moment the founder becomes the bottleneck. The fix isn't working harder; it is writing down how decisions are made, so the routine runs without you and only the real decisions reach you.

## The Launch gate

| Part | Passes when | Evidence from |
| --- | --- | --- |
| **Repeatable growth with known unit economics** | One channel brings customers at a known CAC, and LTV and payback are known and defensible | Steps 35 and 40 |
| **A product that holds production load** | Load, service levels, alerts, restores and a drill, all evidenced | Step 34 |
| **Operations that run without the founder** | The routine runs on schedule and by written rules; you can name what you stopped doing | This step |

## What you will learn

- Audit your own time, and sort it into automate, delegate and founder-only
- Set a sprint cadence and a minimum spec for every feature
- Write a bug-triage decision tree
- Build a weekly metrics brief that runs on a schedule without you
- Defend a stage gate with evidence

## What you will build

In `venture/docs/operations/`:

- `founder-audit.md`: two weeks of everything you personally handled, each item sorted into **automate**, **delegate** or **founder-only**, with what you will do about each.
- `cadence.md`: your sprint length, the weekly rhythm (planning, review, metrics), and who does what.
- `spec-template.md`: the minimum spec every feature needs before Claude Code or Codex touches it (the problem, the user evidence that meets the scope's evidence rule, the done-when sentence, failure cases, tenant impact, cost impact).
- `bug-triage.md`: a decision tree from a reported bug to its severity, owner and response time (a cross-tenant leak is always the top severity).

In `venture/product/`: a weekly metrics brief, built from usage rows, the contribution report and the funnel, run by a Cron Trigger (or a scheduled Claude task), delivered to the founders without anyone starting it.

`venture/docs/launch-gate.md`: the three parts of the Launch gate, each with linked evidence, and your decision: **go on to Scale**, or **stay in Launch** and fix what's missing. Plus **Defence 6**.

## Key concepts

- **Founder bottleneck**: Work that waits because only the founder can do or decide it.
- **Automate, delegate, founder-only**: The three places a task can go.
- **Minimum spec**: The least a feature needs written down before it is built.
- **Triage**: Sorting incoming work by severity and owner, by rule.
- **Metrics brief**: A short, scheduled report of the numbers that matter.

## Outline

1. Two weeks of your time
2. Automate, delegate, founder-only
3. Cadence and the minimum spec
4. Bug triage by rule
5. The brief that runs without you
6. The Launch gate
7. Defence 6

## Prerequisites

- [Step 40](../step-40-a-repeatable-channel/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** This is a milestone step: a second AI reviews the gate document.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks what only you can do. As your **developer**, it builds the brief and the triage that run without you. This step doesn't need its **domain expert** role.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 41, and write your "Done when" sentence at the top of `step-41-the-founder-operating-system/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-41-the-founder-operating-system/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Audit your time.** For two weeks, keep a rough log of everything you handled for the company, outside the repo if it names anyone. Then:

```text
Here is my log of everything I handled for the company over two weeks, anonymized: [paste]. Sort each item into automate, delegate or founder-only, with a reason, and for each automate item say how (a worker, a Workflow, a schedule, a rule). Write venture/docs/operations/founder-audit.md. Challenge anything I've marked founder-only that a written rule could handle.
```

**3. Cadence, spec template and triage.**

```text
Draft venture/docs/operations/cadence.md, spec-template.md (from book lesson 33.2 and my scope's evidence rule, including tenant impact and cost impact) and bug-triage.md (a decision tree from a report to severity, owner and response time, with a cross-tenant leak always at the top). Keep each to a page.
```

**4. The brief that runs without you.**

```text
Build a weekly metrics brief in venture/product/: from usage rows, the contribution report and the funnel, a one-page summary of the numbers in my metrics.md and unit-economics.md, the one that moved most, and anything over a threshold, delivered to the founders every Monday by a Cron Trigger. Tests first, from made-up data. Every company's figures are read under its own row-level security or by an audited service identity, and the brief shows no customer names.
```

**5. Defend the gate.**

```text
Read venture/docs/ and venture/evidence/. Create venture/docs/launch-gate.md with the three parts of the Launch gate from this step's README, each with linked evidence for and against, and propose whether each passes. Then make the strongest case that I'm not ready for Scale. I'll decide and write the decision.
```

Give `launch-gate.md` to a second AI, as the [method](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) describes, and let Claude weigh its review. Then record **Defence 6**, up to five minutes (see [SUBMITTING.md, section 10](../SUBMITTING.md#10-defend-your-project)): the Launch exit test, all three parts, with evidence; your decision and the strongest argument against it; and one thing you stopped doing yourself. Put the link at the top of `NOTES.md`.

**6. Talk it through with your co-founder.** Find the decisions that don't need you. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Ask me to list every decision I made this week. For each, ask whether it needed me, and if not, who or what should make it next time and by what rule. Then tell me which three would free the most of my time. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-41: <what you did>`, tag it `step-41-done` in **History**, and click **Push origin**. Make sure the defence link is at the top of `NOTES.md` before you tag.

## Testing targets

- The weekly brief runs on schedule without you, from tested code
- Each part of the Launch gate has linked evidence

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-41-the-founder-operating-system/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `founder-audit.md` sorts two weeks of your work into automate, delegate and founder-only
- [ ] `cadence.md`, `spec-template.md` and `bug-triage.md` are written, and one feature this week went through the template
- [ ] A weekly metrics brief runs on schedule without you
- [ ] `launch-gate.md` answers all three parts with evidence, and a second AI reviewed it
- [ ] Tenant isolation: the brief reads each company's figures under its own walls or an audited service identity, and shows no customer names
- [ ] Defence 6 recorded and linked at the top of `NOTES.md`
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-41-done` and pushed

## References

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/)

---

← [Step 40: A Repeatable Channel](../step-40-a-repeatable-channel/) · [Roadmap](../README.md#roadmap) · [Step 42: The Worker That Learns](../step-42-the-worker-that-learns/) →
