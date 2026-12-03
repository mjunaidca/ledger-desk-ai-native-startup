# Step 23: Long Work in the Chat: Tasks, Events and Confirmations

Real work takes longer than a chat reply. A month's close runs for minutes or days, waits for people, and sometimes needs a yes before it does something that can't be undone. In this step your connector handles that work the MCP way. **Tasks** let a customer start long work from Claude or ChatGPT, get a handle back at once, and check its status or collect the result later, while your step 19 Workflow does the work. **Events** let your server tell the customer's AI app when something happens, such as "the bank feed is in" or "the close is waiting for you". And **confirmations** (MCP elicitation) make every irreversible action ask the signed-in person first, with a plain fallback for apps that can't ask.

> 🚀 **For your venture:** the owner says to Claude "start October's close". Claude gets a task handle at once and says the worker is on it. An hour later an event says six questions are waiting, and the owner answers them on the step 22 screen. When the accountant says "approve the close" in ChatGPT, the connector asks "Approve October for Sample Hardware? This locks the month." before anything is locked.

> ✨ **Your Universal AI Application:** the standalone AI Worker and the app inside Claude and ChatGPT are one product. Here the chat starts, follows and approves the work your worker does in the background. See [where this fits in the architecture](../docs/universal-ai-application.md#the-architecture).

> 🧪 **Client support:** Tasks and Events are MCP extensions that Claude and ChatGPT are still rolling out. Check the [client support matrix](https://modelcontextprotocol.io/extensions/client-matrix) and build the fallback in every case: a `get_job_status` tool for apps without Tasks, and status on the step 22 screen for apps without Events.

**Time:** about 10 hours.

## Learn first

> **Note:** the book covers Tasks in one section of lesson 20.14 and does not yet cover Events. Use the official docs below to fill the gaps.

- [20.1 What is an MCP extension?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/what-an-mcp-extension-is/). How extensions are added, and how fallbacks work when an app doesn't support one.
- [20.14 How does a program sign in with no person?, section "What is the Tasks extension?"](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/machines-with-no-person/#what-is-the-tasks-extension). Task handles, `tasks/get` and `input_required`.
- [Field guide: change notifications](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/field-guide-connectors/#change-notifications). How a server tells a client that something changed, the core mechanism Events builds on.
- *Refresh:* [17.7 What if a record tells the AI what to do?](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/untrusted-output/). What a task result or event may and may not carry.

**Official docs:**

- [MCP: Tasks](https://modelcontextprotocol.io/extensions/tasks/overview). Task handles, `tasks/get` and the task lifecycle.
- [MCP: Events](https://modelcontextprotocol.io/extensions/events/overview). How clients subscribe and servers emit events.
- [MCP: Elicitation](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation). Asking the person for a confirmation or for input in the middle of a tool call.
- [Cloudflare Workflows](https://developers.cloudflare.com/workflows/). The engine behind each task, from step 19.

## Why this step matters

A product that can only answer quick questions in the chat is a demo. A product a customer can hand real work to, from the AI app they already use, is a business. Long work needs three things a single tool call can't give: a handle to come back to, a way to hear when the work needs you, and a firm "are you sure?" before anything irreversible. Get them wrong and the chat times out, the customer never learns the work is stuck, or a model approves a month nobody checked.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/diagram-long-work-in-the-chat-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="../assets/diagram-long-work-in-the-chat-light.png">
  <img src="../assets/diagram-long-work-in-the-chat-light.png" alt="A customer starts long work in Claude or ChatGPT, gets a task handle at once, the Workflow runs the worker, an Event says the work is waiting, a confirmation is asked before anything irreversible, and the result appears on a screen. Each extension has a fallback." width="100%">
</picture>

## Why this technology for a startup: Tasks, Events and elicitation

- **What it is.** Three standard MCP features. Tasks turn a tool call into a job with a handle and a status. Events let a server push a short notice to a subscribed client. Elicitation lets a tool pause and ask the person a question (a form for a confirmation, a link for anything sensitive).
- **Why a founder uses it.** Your worker's real jobs (a close, an import, a report) become things a customer starts, follows and approves without leaving Claude or ChatGPT.
- **What it solves.** Chat timeouts on long work; customers who never hear that the worker needs them; irreversible actions taken because a model said so.
- **Alternatives.** Email and links back to your own site (works, but pulls customers out of the chat), or polling tools only (works everywhere, and is the fallback you build anyway).

**In the Agent Factory Stack.** The connector stays stateless: each task is a step 19 Workflow run whose ID is the task handle, events go out through a Queue so no tool call waits on them, and a confirmation's `requestState` is sealed and bound to the company, person, tool, arguments and an expiry, so it can't be replayed by someone else.

## What you will learn

- Start long work as an MCP Task backed by a Cloudflare Workflow, and report its status and result
- Emit Events when work changes state or needs a person, with payloads that carry no customer data
- Confirm every irreversible action with elicitation, with a sealed `requestState` and a two-call fallback
- Re-check the person's current role before each consequential step of background work
- Build fallbacks for apps that don't support an extension yet

## What you will build

In `venture/product/`:

- **A task** on your longest tool (for Ledger Desk, `start_close`): it starts the step 19 Workflow with the tenant envelope (company, person, request ID), returns a task handle at once, and reports status and the result through `tasks/get`. A `get_job_status` tool gives the same answer to apps without Tasks.
- **Events** for the moments a customer cares about (for Ledger Desk, `close.waiting_for_you` and `close.ready_to_approve`), published through a Queue, scoped to the company, carrying IDs and a short summary, never record contents.
- **Confirmations** on every destructive or irreversible tool (for Ledger Desk, `approve_close`): elicitation in form mode with a plain question naming the company and the effect, a `requestState` sealed with an HMAC and bound to company, person, tool, arguments and an expiry, and a two-call fallback (the tool returns a confirmation code the person must send back) for apps without elicitation.
- **Authority at run time:** before each consequential step, the Workflow re-checks the person's current membership and role, and stops with a clear reason if they were removed or demoted mid-run.
- Tests for all of it, and screenshots `claude.png` and `chatgpt.png` showing a task started and a confirmation asked.

## Key concepts

- **Task**: A tool call turned into a job with a handle, a status and a result to collect later.
- **Event**: A short notice a server sends a subscribed client when something happens.
- **Elicitation**: A tool pausing to ask the person for a confirmation or input.
- **Sealed `requestState`**: The confirmation's context, signed so it can't be changed or reused by someone else.
- **Two-call fallback**: A confirmation done in two tool calls for apps that can't ask.
- **Authority at run time**: Checking the person's rights when the action happens, not when the work started.

## Outline

1. Work longer than a reply
2. A task backed by a Workflow
3. Status, results and the fallback tool
4. Events that tell the customer
5. Are you sure? Confirmations with elicitation
6. Sealed state and the two-call fallback
7. Removed mid-run
8. Claude and ChatGPT

## Prerequisites

- [Step 22](../step-22-your-first-mcp-app/)
- Your step 19 Workflow

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** List every action that can't be undone before you write a line of code: each one needs a confirmation.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks which moments a customer must hear about and which they don't. As your **developer**, it builds the task, the events and the confirmations, with their fallbacks and tests. As your **domain expert**, it names the actions in your field that must never happen without a person's yes. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 23, and write your "Done when" sentence at the top of `step-23-long-work-in-the-chat/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-23-long-work-in-the-chat/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. List the long work, the moments and the irreversible actions.** Write `venture/product/docs/long-work.md` yourself: which tools start long work, which events a customer should get and when, and every action that can't be undone, with the question the person must answer. Then:

```text
Read the MCP Tasks, Events and Elicitation docs, book lesson 20.14's Tasks section and my venture/product/docs/long-work.md. Check my list: is there an irreversible action I missed? Does any event carry customer data it shouldn't? Which apps support each extension today, according to the client support matrix, and what does each fallback look like? Answer as a table; don't edit the file.
```

**3. Tests first.**

```text
Write failing tests in venture/product/test/long-work/: start_close returns a task handle at once and the Workflow runs with the tenant envelope; tasks/get and get_job_status report the same status for the right company only; events go only to subscribers of the same company and carry no record contents; approve_close asks for confirmation and does nothing until it gets one; a sealed requestState replayed by another person, for another company, with changed arguments or after expiry is refused; the two-call fallback works for an app without elicitation; a reviewer demoted mid-run stops the Workflow before the approval, with a clear reason. Use made-up data. Show me them failing.
```

**4. Build it.**

```text
Implement docs/long-work.md in my existing MCP server, with only standard MCP APIs. Back each task with my step 19 Workflow (the run ID is the task handle), publish events through a Queue, add elicitation confirmations with a requestState sealed by HMAC and bound to company, person, tool, arguments and expiry, and the two-call fallback. Re-check the person's current role before each consequential Workflow step. Keep the server stateless. Run the tests after each part.
```

**5. Try it in Claude and ChatGPT.** Deploy to staging, connect in Claude and ChatGPT, start a long job for a made-up company, follow it, and approve it through the confirmation. Where an app doesn't support an extension yet, use the fallback and note which one in `NOTES.md`. Save `claude.png` and `chatgpt.png`.

**6. Talk it through with your co-founder.** Rehearse the waiting. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Play a customer who starts a long job and then goes to lunch. Walk me through what they see, hear and must do until the work is approved, in Claude and in ChatGPT, and tell me where they would be confused or would miss something. Then challenge one event as noise and one confirmation as too easy to click through. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-23: <what you did>`, tag it `step-23-done` in **History**, and click **Push origin**.

## Testing targets

- The long-work tests pass, including the replay, expiry and mid-run demotion tests
- A long job started, followed and approved in Claude and ChatGPT, with the fallbacks used where an extension isn't supported

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-23-long-work-in-the-chat/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] Long work runs as an MCP Task backed by your Workflow, with a status tool as the fallback
- [ ] Events go out through a Queue, carry no record contents, and reach only the same company
- [ ] Every irreversible action asks for confirmation, with a sealed `requestState` and a two-call fallback, with tests for replay and expiry
- [ ] A person removed or demoted mid-run stops the work before the next consequential step, with a test
- [ ] Tenant isolation: a task handle, status or event from one company can't be read by another, with a test
- [ ] `claude.png` and `chatgpt.png` show a task started and a confirmation asked; `NOTES.md` says which fallbacks each app needed
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-23-done` and pushed

## References

- [MCP: Tasks](https://modelcontextprotocol.io/extensions/tasks/overview)
- [MCP: Events](https://modelcontextprotocol.io/extensions/events/overview)
- [MCP: Elicitation](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation)
- [Chapter 20. Interactive connectors](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/overview/)

---

← [Step 22: Your First MCP App: Approve in the Chat](../step-22-your-first-mcp-app/) · [Roadmap](../README.md#roadmap) · [Step 24: Security Review Before Any User](../step-24-security-review-before-any-user/) →
