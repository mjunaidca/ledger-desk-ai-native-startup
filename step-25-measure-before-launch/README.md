# Step 25: Measure Before Launch

Before your first user arrives, you decide what success would look like, so you can't fool yourself afterwards. In this step you write the numbers that would show real product-market fit for your product (activation, Day 7 and Day 30 retention, revenue and referral) and what a false positive would look like. You add usage rows with one correlation ID per job, a first measure of how often a person had to correct the worker (the baseline for your verified autonomy rate), a weekly report query, and the Sean Ellis survey, ready to send.

> 🚀 **For your venture:** for Ledger Desk, "activated" might mean a shop's first month closed and signed; "retained" means it is still closing with you at Day 30 and Day 60; and a false positive is twenty sign-ups that never connect a bank feed.

**Time:** about 6 hours.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the MVP stage: building your measurement framework before launch, and falling for false product-market fit.
- [35.6 Context on a budget, and seeing the cost](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-worker-platform/context-and-cost/). One correlation ID per assignment, and cost you can see per job.
- [36.8 Measuring improvement](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/measuring-improvement/). The verified autonomy rate: how much work the worker finished that a person accepted without correcting.
- [24.6 Metrics you can defend](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/metrics-you-can-defend/) and [29.6 Reading a usage report](https://agentfactory.panaversity.org/building-ai-workers/model-selection-and-cost/reading-a-usage-report/).

**Official docs:**

- [The Sean Ellis test](https://pmfsurvey.com/). The question "How would you feel if you could no longer use this product?" and why 40 percent "very disappointed" is a common bar.

## Why this step matters

After launch, every number looks like good news if you want it to. Targets written before the first user, with a definition of a false positive, make your step 27 verdict honest. And usage rows built in now become your contribution statement (step 35) and your learning loop (step 42).

## The trap to avoid

False product-market fit, named in the playbook: sign-ups without activation, activation without retention, revenue from a friend, praise without use. Write down now what each would look like for your product, so you recognize it in step 27.

## What you will learn

- Define activation, retention, revenue and referral for your product
- Set targets before the first user, and write what a false positive looks like
- Record usage per job with one correlation ID
- Measure how often a person corrected the worker
- Write a weekly report and get the Sean Ellis survey ready

## What you will build

- `venture/docs/metrics.md`: the definition and target for activation, Day 7 and Day 30 retention, revenue and referral; what a false positive looks like for each; and the date written (before any user).
- In `venture/product/`: a `usage` table in Neon (company, job, correlation ID, kind of work, model, tokens in and out, cost, review minutes, accepted or corrected), written by the worker and the Workflow for every job, under row-level security; and a correlation ID that follows each job through the worker, the Workflow, the MCP server and the logs.
- A query and a script for the weekly report: active companies, activation, retention by weekly cohort, jobs, cost per job, and the share of jobs a person accepted without correcting (your verified autonomy rate's baseline).
- `venture/docs/sean-ellis-survey.md`: the survey, when it is sent (after a customer's second completed job), and how answers are stored without personal details.

## Key concepts

- **Activation**: The first moment a customer gets the value they came for.
- **Retention**: Whether they keep getting it, by cohort, at Day 7, Day 30 and later.
- **False positive**: A number that looks like product-market fit and isn't.
- **Correlation ID**: One ID that follows a job through every part of the system.
- **Verified autonomy rate**: The share of work a person accepted without correcting it.
- **Sean Ellis test**: Asking users how they would feel without the product; 40 percent "very disappointed" is a common signal.

## Outline

1. What success means for your product
2. Targets, before the first user
3. What a false positive looks like
4. Usage per job, one correlation ID
5. How often a person corrected the worker
6. The weekly report
7. The survey, ready

## Prerequisites

- [Step 24](../step-24-security-review-before-any-user/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Commit `metrics.md` before any user arrives: its date is part of the evidence.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks which number would make you change course. As your **developer**, it builds the usage rows, the report and the survey. As your **domain expert**, it says which outcome a professional in the field would measure. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 25, and write your "Done when" sentence at the top of `step-25-measure-before-launch/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-25-measure-before-launch/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Write the targets.**

```text
Read the playbook's MVP-stage advice on measurement as I describe it, book lesson 24.6, and venture/docs/idea-gate.md. Help me draft venture/docs/metrics.md: a definition and target for activation, Day 7 and Day 30 retention, revenue and referral for my product, each with what a false positive would look like. Challenge any target that is too easy to hit. Date it today.
```

Commit `metrics.md` on its own now.

**3. Usage rows and correlation IDs.**

```text
Read book lesson 35.6. Add a usage table to venture/product/ (company, job, correlation ID, kind of work, model, tokens in and out, cost, review minutes, accepted or corrected) under forced row-level security, written by the worker and the Workflow for every job. Generate one correlation ID per job and carry it through the worker, the Workflow, the MCP server and every log line. Write tests: every job writes exactly one usage row per model call, and a company can only read its own rows.
```

**4. The weekly report and the baseline.**

```text
Write a query and a script for the weekly report: active companies, activation, retention by weekly cohort, jobs, cost per job, and the share of jobs accepted without correction, as in book lesson 36.8. Run it on fifty made-up jobs on the dev branch and show me the report. Record the made-up baseline separately; the real one starts in step 26.
```

**5. The survey.**

```text
Draft venture/docs/sean-ellis-survey.md: the main question and two follow-ups (what is the main benefit, what would you use instead), when it is sent, and how answers are stored without names or contact details.
```

**6. Talk it through with your co-founder.** Commit to predictions before the data arrives. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Ask me to predict our activation, retention, revenue and referral numbers for the pilot before we see any data, and write my predictions in this step's NOTES.md. Then show me what a false positive would look like for each target, so I recognise it if it happens. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-25: <what you did>`, tag it `step-25-done` in **History**, and click **Push origin**.

## Testing targets

- Every job writes its usage rows with one correlation ID, with tests
- The weekly report runs on the dev branch

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-25-measure-before-launch/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `metrics.md` defines activation, retention, revenue and referral, with targets and false positives, committed before any user
- [ ] Usage rows with one correlation ID per job, from the worker, the Workflow and the MCP server
- [ ] The weekly report runs and shows the share of jobs accepted without correction
- [ ] The Sean Ellis survey is ready, with answers stored without personal details
- [ ] Tenant isolation: usage rows are under forced row-level security, and a test proves a company reads only its own
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-25-done` and pushed

## References

- [36.8 Measuring improvement](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/measuring-improvement/)
- [35.6 Context on a budget, and seeing the cost](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-worker-platform/context-and-cost/)
- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)

---

← [Step 24: Security Review Before Any User](../step-24-security-review-before-any-user/) · [Roadmap](../README.md#roadmap) · [Step 26: First Users](../step-26-first-users/) →
