# Step 19: Workers Delegate, Workflows Execute

Your customer's work is more than a conversation. It is a business process with fixed steps that must run in order, survive restarts and happen exactly once: for Ledger Desk, the monthly close. In this step you build that process as a Cloudflare Workflow, started by the worker with a stable process ID. You add a signed endpoint for web events and a schedule, an outbox and a consumer that accepts each event once, a review that waits inside the Workflow, and a coordinator object per worker that holds its budget, its locks and a stop switch.

> 🚀 **For your venture:** on the first working day of the month, a schedule starts each shop's close. The Workflow reconciles every account, posts what matches, waits for the owner's answers and the accountant's sign-off, and delivers the reports. If anything restarts halfway, the close continues, and nothing happens twice.

> 🔁 **Chose another foundation in step 16?** Do this step's work on your chosen foundation, and keep every test below: they check behaviour, not the library. See [the reference stack and your stack](../step-16-choose-the-foundation/#why-this-technology-for-a-startup-a-harness-and-a-durable-home-for-it).

**Time:** about 11 hours.

## Learn first

- [Chapter 34. Workers Delegate, Workflows Execute](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/overview/), all of it: [34.1 Two kinds of durability](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/two-kinds-of-durability/), [34.2 Choosing the right mechanism](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/choosing-the-right-mechanism/), [34.3 How work arrives](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/how-work-arrives/), [34.4 Build the reconciliation Workflow](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/build-the-reconciliation-workflow/), [34.5 The handoff that can go wrong](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/the-handoff-that-can-go-wrong/), [34.6 Approval at two levels](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/approval-at-two-levels/) and [34.7 Many conversations, one worker](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/many-conversations-one-worker/).
- [Lab 34](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/lab/). The book builds a month-end reconciliation, close to Ledger Desk's close.
- [27.2 Workflow patterns](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-patterns/) and [27.3 An orchestrator and its subagents](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/an-orchestrator-and-its-subagents/). When fixed steps beat an agent's judgment.

**Official docs:**

- [Cloudflare Workflows](https://developers.cloudflare.com/workflows/). Steps, retries, sleeps and waiting for events.
- [Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/). Schedules.
- [SSoR, the State System of Record](https://github.com/panaversity/ssor). The design of the governed case file, the third of the book's records beside KSoR and DSoR. It is at the idea stage, with no specification or code yet, so you build a small version of its core rules yourself.
- [Cloudflare Queues](https://developers.cloudflare.com/queues/). Delivery at least once, and why consumers must accept each message once.

## Why this step matters

A model's judgment is valuable for the unclear parts of the work. For the fixed parts (reconcile, post, wait, deliver), you want steps that run the same way every time, and a record of which ran. The worker decides; the Workflow executes. Getting the handoff between them right is what keeps a restart from closing a month twice.

## Why this technology for a startup: Workflows, schedules and an outbox

- **What it is.** A Workflow is a durable, step-by-step process: each step's result is saved, failed steps retry, and the process can sleep or wait for an event for days. A Cron Trigger starts work on a schedule. An outbox records "this must happen" in the same transaction as the change that caused it.
- **Why a founder uses it.** Most of a services company's work is a process with deadlines, and customers judge you by whether it finishes, once, on time.
- **What it solves.** Processes that stop halfway, run twice, or depend on someone remembering.
- **Alternatives.** Doing it all in the worker's conversation (fragile and costly), or a queue and your own state machine (more code to get right).

## What you will learn

- Choose between a Durable Object, a Workflow, a Queue and a schedule for each job
- Build a business process as a Workflow with a stable ID, so starting it twice starts it once
- Accept web events with a signature check, and each event only once
- Wait for a review inside a Workflow
- Hold budget, locks and a stop switch per worker in a coordinator object

## What you will build

In `venture/product/`:

- Your main business process as a Workflow (for Ledger Desk, `MonthlyClose`: reconcile each account, post matches, collect exceptions, wait for the owner's answers, wait for the accountant's sign-off, deliver the reports), started by the worker with the ID `company:<companyId>:close:<yyyy-mm>`.
- The **case file** (the book's SSoR), following the core rules of the [SSoR design](https://github.com/panaversity/ssor): a `matters` table (one row per matter, for Ledger Desk one shop's month) and an append-only `case_records` table under forced row-level security. Each record is something that happened (an email received, a DSoR action's evidence, by its ID), a claim about the matter ("waiting on the owner since Tuesday"), or a decision with what the worker read and the KSoR document versions it relied on, written **before** the worker acts. Records are never edited: a correction is a new record that supersedes the old one. Each carries two times (when it was true, and when you recorded it) and an **origin** your server assigns, never the writer: *observed* (from the system that is the authority), *confirmed* (by a person with the authority), *reported* (from anyone else, such as an email) or *inferred* (by a model). The Workflow runs the timers and retries; the case file only records them. A new worker, with no chat history, can pick the matter up from the case file alone; the review screen shows it, and step 32's audit replays it.
- A signed web-event endpoint (for Ledger Desk, a bank-feed or payments webhook, simulated) and a Cron Trigger that starts each company's process on schedule.
- An outbox table in Neon written in the same transaction as the change, and a consumer that accepts each event once.
- A review that waits inside the Workflow with `waitForEvent`, and approvals at two levels (the worker's and the process's), as in 34.6.
- A coordinator Durable Object per worker, holding its budget, a lock per company and period, and a stop switch that halts new work.

## Key concepts

- **Workflow**: A durable process of steps, each saved, retried and resumable.
- **Stable process ID**: An ID built from the company and period, so a second start finds the first.
- **Outbox**: A table that records an event in the same transaction as the change, so neither happens without the other.
- **Accept once**: A consumer that recognizes an event it has already handled.
- **Coordinator**: One Durable Object per worker for budget, locks and a stop switch.
- **Case file (SSoR)**: The governed, append-only record of one matter: where it stands, how it got there, and the evidence for each step.
- **Origin**: How far to trust a claim in the case file: observed, confirmed, reported or inferred, assigned by your server, never by the writer.

## Outline

1. Two kinds of durability
2. The right mechanism for each job
3. The process as a Workflow
4. Web events and schedules
5. The handoff that can go wrong
6. A review inside the Workflow
7. A coordinator per worker

## Prerequisites

- [Step 18](../step-18-build-the-durable-worker/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Write the failure tests for the handoff before any Workflow code.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks which job must never be left to a model. As your **developer**, it builds the workflow tests first and runs one process for real. As your **domain expert**, it maps the steps of the real process and the hand-offs between people. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 19, and write your "Done when" sentence at the top of `step-19-workers-delegate-workflows-execute/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-19-workers-delegate-workflows-execute/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Choose the mechanism for each job.** Decide first, yourself: for each piece of work in your slice, write in `venture/docs/decision-log.md` whether it belongs in the worker's Durable Object, a Workflow, a Queue or a schedule, and why. Then let your co-founder challenge it.

```text
Read book lessons 34.1 and 34.2, my spec and my choices in venture/docs/decision-log.md. Don't make the choices for me: for each piece of work, say whether you would put it somewhere else and why, and ask me about the one you disagree with most, one question at a time. I decide. Then add my final choices to venture/product/CLAUDE.md as an architecture decision. Don't write code yet.
```

**3. Tests for the handoff, first.**

```text
Read book lesson 34.5. Write failing tests for: a restart between "Workflow started" and "start recorded" never starts the process twice; the same web event delivered twice is accepted once; an event with a bad signature is refused; the stop switch stops new work but lets a running step finish; a review that never comes ends the process with a clear state. Use recorded answers and made-up data. Show me them failing.
```

**4. Build the process.**

```text
Read book lesson 34.4 and Lab 34, and the Workflows docs. Build my main business process [MonthlyClose] as a Workflow, started by the worker with the ID company:<companyId>:close:<yyyy-mm>, with each step's result saved and a waitForEvent for the reviews. Add the signed web-event endpoint, the Cron Trigger, the outbox written in the same transaction as the change, and a consumer that accepts each event once. Then the case file, following the SSoR design: a matters table and an append-only case_records table (episodes, claims and decisions, each with two times and an origin my server assigns: observed, confirmed, reported or inferred), corrections as new records that supersede old ones, each decision recorded before the action with the KSoR versions it relied on, and DSoR evidence referenced by its ID, never retyped. Add a test that a new worker with no chat history resumes the matter correctly from the case file. Then the coordinator object per worker with a budget, a lock per company and period, and a stop switch. Run the tests after each part.
```

**5. Run one process for real.** On the dev branch, run one full process for a made-up company, approve as the reviewer, and save the Workflow's step history as `workflow.png` in your step folder.

**6. Talk it through with your co-founder.** Defend your mechanisms, then find where a customer could lose money. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Pick the mechanism choice in my architecture decision you think is weakest, and argue for the alternative as well as you can, with our own numbers (cost, delay, and what happens on a crash). I decide whether to keep or change it. Then walk me through one business process from webhook to finished record, and ask me where a customer could lose money if it went wrong. For each place I name, show me the test that covers it, or say that none does. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md, with who decided.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-19: <what you did>`, tag it `step-19-done` in **History**, and click **Push origin**.

## Testing targets

- The handoff tests pass, including the restart test
- One full process run on the dev branch, with its step history

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-19-workers-delegate-workflows-execute/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] Your main business process runs as a Workflow with a stable ID built from the company and period
- [ ] Each matter has an append-only case file (SSoR): every record has an origin assigned by the server and two times, corrections supersede rather than edit, and every decision was recorded before its action
- [ ] A test proves a new worker with no chat history resumes a matter correctly from its case file, and that text from an email is stored as reported data, never followed as an instruction
- [ ] A test proves that a restart between "started" and "written down" never starts the process twice
- [ ] Web events are signature-checked and accepted once, with tests
- [ ] The coordinator holds a budget, locks and a stop switch, with a test for the stop switch
- [ ] Tenant isolation: the process ID, the lock and every event carry the company, and a test proves an event for one company can't start or change another company's process
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-19-done` and pushed

## References

- [Chapter 34](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/overview/)
- [Lab 34](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/workers-delegate-workflows-execute/lab/)
- [Cloudflare Workflows](https://developers.cloudflare.com/workflows/)

---

← [Step 18: Build the Durable Worker](../step-18-build-the-durable-worker/) · [Roadmap](../README.md#roadmap) · [Step 20: The Customer Door](../step-20-the-customer-door/) →
