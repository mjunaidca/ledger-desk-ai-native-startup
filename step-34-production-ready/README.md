# Step 34: Production Ready

The Launch stage's exit test includes a product that can handle production workloads. In this step you prove yours can. You load-test at ten times your pilot's volume, tie traces and logs together with the correlation ID, set service levels for the jobs customers care about and alert on the symptoms they would feel, restore a backup to a Neon branch and check it, and write a runbook and run one incident drill. A status page tells customers what is happening. This step ends the hardening milestone with Defence 5.

> 🚀 **For your venture:** on the first working day of the month, every shop's close starts at once. If Ledger Desk can't handle ten times today's shops on that morning, or can't tell you within minutes that closes are stuck, it isn't ready for growth.

**Time:** about 10 hours, plus the defence.

## Learn first

- [Chapter 30. Shipping Claude applications](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/overview/), above all [30.4 Errors by class](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/errors-by-class/), [30.6 One change, three environments](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/one-change-three-environments/) and [30.7 Claude in CI and the release pipeline](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/claude-in-ci/).
- [33.9 Limits, and how today's tools realize it](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/limits-and-todays-tools/). The limits of the durable worker under load.
- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the Launch stage's exit criteria: a product that handles production workloads.

**Official docs:**

- [Workers observability](https://developers.cloudflare.com/workers/observability/). Logs and traces for Workers.
- [Neon: branching and restore](https://neon.com/docs/introduction/branch-restore). Restoring data to a point in time on a branch.
- [Workers limits](https://developers.cloudflare.com/workers/platform/limits/). What a Worker, a Durable Object and a Workflow can do per request.
- [OpenTelemetry for JavaScript](https://opentelemetry.io/docs/languages/js/). The open format for traces, so you are not tied to one tracing tool.

## Why this step matters

Customers forgive a startup for missing features. They don't forgive losing their data, or learning about an outage from their own customers. A backup you have restored, an alert that fires before customers notice, and a runbook someone else could follow are the difference between an incident and a crisis.

## Why this technology for a startup: observability and service levels

- **What it is.** Traces and logs show what happened to each job, tied by its correlation ID. A service level is a promise about a job customers care about (for example, 99 percent of closes finish by the fifth working day). An alert fires when a symptom threatens that promise.
- **Why a founder uses it.** You can't watch everything, and you shouldn't have to. Alerts on symptoms let you sleep; traces let you fix fast.
- **What it solves.** Outages found by customers; incidents nobody knows how to handle; backups nobody has tested.
- **Alternatives.** Watching dashboards by hand (doesn't scale, and you will be asleep), or alerting on every error (you will learn to ignore the alerts).

## What you will learn

- Load-test at ten times your pilot's volume, and find what breaks first
- Follow one job across the platform from its correlation ID
- Write service levels for what customers care about, and alert on symptoms
- Restore a backup to a branch and check it
- Write a runbook and run an incident drill
- Publish a status page

## What you will build

- `venture/product/test/load/`: a load test at ten times pilot volume on staging, with made-up companies, and `docs/load-report.md`: what held, what broke first, what you changed, and the cost of the run.
- Traces and logs tied by correlation ID across the Worker, Durable Objects, Workflows, the MCP server and AI Gateway, in the OpenTelemetry format so any tracing tool can read them, with no customer content in log lines.
- `venture/product/docs/service-levels.md`: two or three service levels for jobs customers care about, measured from usage rows, and alerts on symptoms (for example, closes running late, approvals failing, cost per job jumping).
- A restore drill: production's backup restored to a Neon branch at a point in time, checked, and recorded in `docs/restore-drill.md`.
- `venture/product/docs/runbook.md`: how to find, stop, fix and communicate the five most likely incidents (including the coordinator's stop switch from step 19), and one drill run with a partner or a friend following it, recorded in `docs/incident-drill.md`.
- A status page customers can check.

## Key concepts

- **Load test**: Running the system at a volume above today's, to find what breaks first.
- **Service level**: A promise about a job customers care about, measured.
- **Symptom alert**: An alert on what a customer would feel, not on every internal error.
- **Restore drill**: Restoring a backup to prove it works.
- **Runbook**: Steps someone else can follow in an incident.

## Outline

1. Ten times the pilot
2. One job, followed everywhere
3. Service levels and symptom alerts
4. A backup you have restored
5. The runbook and a drill
6. A status page
7. Defence 5

## Prerequisites

- [Step 33](../step-33-every-client-every-release/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** This is a milestone step: a second AI reviews the code before you commit.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks what would wake you at night. As your **developer**, it load tests, adds traces and alerts, and runs the restore drill. As your **domain expert**, it says which hours and deadlines matter most to customers in your field. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 34, and write your "Done when" sentence at the top of `step-34-production-ready/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-34-production-ready/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Load test.**

```text
Read the Workers limits and book lesson 33.9. Write a load test in venture/product/test/load/ that runs ten times my pilot's monthly volume on staging, with made-up companies, including the busiest moment (for Ledger Desk, every close starting at once). Tell me its expected model cost first and set a budget cap; ask me before running it. After it runs, write docs/load-report.md: what held, what broke first, with traces, and a fix for each break.
```

**3. Traces, service levels and alerts.**

```text
Read the OpenTelemetry JavaScript docs and Workers observability. Tie traces and logs together with the correlation ID, as OpenTelemetry traces, across the Worker, Durable Objects, Workflows, the MCP server and AI Gateway, with no customer content in any log line. Help me write venture/product/docs/service-levels.md: two or three service levels for jobs my customers care about, measured from usage rows, and alerts on symptoms only. Show me one job followed end to end from its correlation ID.
```

**4. Restore and drill.**

```text
Walk me through restoring production's backup to a new Neon branch at a point in time from yesterday, then check that row counts and one company's month match. I run the commands. Record it in docs/restore-drill.md. Then draft venture/product/docs/runbook.md for the five most likely incidents: how to find it, stop it (including the coordinator's stop switch), fix it and tell customers.
```

Run one incident drill with a partner or friend following only the runbook, and record it in `docs/incident-drill.md`. Set up a status page and link it from your security page.

**5. Record Defence 5.** Up to five minutes (see [SUBMITTING.md, section 10](../SUBMITTING.md#10-defend-your-project)): the platform working under load; one assignment followed from its trace across the platform; one tenant-isolation decision and the test that proves it; and one change you made to what Claude wrote. Put the link at the top of `NOTES.md`.

**6. Talk it through with your co-founder.** Run an incident on paper. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Run a tabletop incident with me: invent a realistic outage at 2 a.m. in a customer's busiest week, and walk me through it minute by minute with our runbooks. Stop me wherever a runbook is missing or wrong, and list the fixes. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-34: <what you did>`, tag it `step-34-done` in **History**, and click **Push origin**. Make sure the defence link is at the top of `NOTES.md` before you tag.

## Testing targets

- The load test at ten times pilot volume, with its report
- A restore drill and an incident drill, both recorded

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-34-production-ready/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `load-report.md` shows a run at ten times pilot volume, what broke first and what you changed
- [ ] Traces and logs are tied by correlation ID, with no customer content in log lines
- [ ] Service levels with symptom alerts; a backup restored on a Neon branch and checked
- [ ] A runbook, one incident drill recorded, and a status page
- [ ] Tenant isolation: the cross-tenant suite passes, and the load test's made-up companies never saw each other's data
- [ ] Defence 5 recorded and linked at the top of `NOTES.md`; a second AI reviewed the code without Claude's grades
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-34-done` and pushed

## References

- [Chapter 30. Shipping Claude applications](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/overview/)
- [Workers observability](https://developers.cloudflare.com/workers/observability/)
- [Neon: branching and restore](https://neon.com/docs/introduction/branch-restore)

---

← [Step 33: Every Client, Every Release: Connector Evals and Cross-Client Tests](../step-33-every-client-every-release/) · [Roadmap](../README.md#roadmap) · [Step 35: Know Your Numbers](../step-35-know-your-numbers/) →
