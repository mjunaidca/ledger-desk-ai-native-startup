# Step 23: Long Work in the Chat: Tasks, Events and Confirmations

> Real work (a month's close) takes longer than a chat reply, waits for people and sometimes needs a yes before something that can't be undone. This step lets a customer start that work from Claude or ChatGPT, hear when it needs them, and approve it safely. At the end you hold a task on `start_close`, two events, a sealed confirmation on `approve_close`, a run-time role check and a fallback for each extension, all tested.

**Milestone:** 3, Build the MVP · **Time:** about 10 hours · **Gate/defence:** none (Defence 3 is the next step, 24) · **Done when:** you write your own sentence; a fair one is "A made-up company's close is started, followed and approved through a confirmation in both Claude and ChatGPT, with fallbacks where an extension isn't supported, and the long-work tests (replay, expiry, mid-run demotion) pass."

## The 7 things to remember

1. Long work never blocks a reply: `start_close` returns a task handle at once, and that handle is your step 19 Workflow's run ID, so the connector stays stateless (it keeps no memory between calls).
2. `tasks/get` and the fallback tool `get_job_status` must report the same status, and only to the same company.
3. Events are short notices (IDs and a short summary, never record contents), published through a Queue so no tool call waits on them, and they reach only subscribers of the same company.
4. Every irreversible action (for Ledger Desk, `approve_close`) asks the signed-in person a plain question naming the company and the effect, and does nothing until it gets a yes.
5. The confirmation's `requestState` is sealed with an HMAC and bound to company, person, tool, arguments and an expiry, so a replay by another person, for another company, with changed arguments or too late is refused.
6. Authority is checked at run time: before each consequential Workflow step, re-check the person's current membership and role, and stop with a clear reason if they were removed or demoted mid-run.
7. Build every fallback in every case (`get_job_status` for no Tasks, status on the step 22 screen for no Events, a two-call confirmation code for no elicitation): fall back for features, never for proof of who someone is.

## Why this step matters

- **Demo versus business.** A product that only answers quick questions in the chat is a demo; one a customer can hand real work to, from the AI app they already use, is a business.
- **Three things one tool call can't give:** a handle to come back to, a way to hear when the work needs you, and a firm "are you sure?" before anything irreversible. Get them wrong and the chat times out, the customer never learns the work is stuck, or a model approves a month nobody checked.
- **What it is.** Three standard MCP (Model Context Protocol, the standard way AI apps connect to tools) features: Tasks turn a tool call into a job with a handle and a status; Events let a server push a short notice to a subscribed client; elicitation lets a tool pause and ask the person (a form for a confirmation, a link for anything sensitive).
- **Why a founder uses it / what it solves.** The worker's real jobs (a close, an import, a report) become things a customer starts, follows and approves without leaving Claude or ChatGPT. It fixes chat timeouts, customers who never hear the worker needs them, and irreversible actions taken "because a model said so".
- **Alternatives.** Email and links back to your own site (works, but pulls customers out of the chat), or polling tools only (works everywhere, and is the fallback you build anyway).
- **Universal AI Application.** The standalone AI Worker and the app inside Claude and ChatGPT are one product: here the chat starts, follows and approves work the worker does in the background.

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| MCP extension | An optional add-on to MCP that works only when both the AI app and your server switch it on | A tow bar on a car: the car drives without it | Tasks and Events are extensions Claude and ChatGPT are still rolling out, so each needs a fallback |
| Task | A tool call turned into a job with a handle, a status and a result to collect later | A dry-cleaner's ticket you get at once and bring back later | The close runs minutes or days; unlike a ticket, the server still checks your company on every `tasks/get` |
| Event | A short notice a server sends a subscribed client when something happens | A pharmacy text: "order 4512 is ready", nothing about what's in it | `close.waiting_for_you` tells the owner to come back without exposing the books |
| Queue | A line of messages that another part of the system delivers later, so the sender never waits | Dropping a letter in a postbox and walking away | Events go out through a Queue so no tool call waits on them |
| Elicitation | A tool pausing mid-call to ask the person a question | The "Are you sure you want to empty the bin?" box, naming what will be lost | The person, not the model, approves "This locks the month" |
| Sealed `requestState` | The confirmation's context, signed with an HMAC (a code made from the data plus a secret only your server holds; change one character and it no longer matches) | A concert ticket printed with your name, seat and date, with a tamper-proof hologram | It can't be reused by someone else, for another company, with changed arguments or after expiry |
| Two-call fallback | For apps that can't ask: the tool returns a confirmation code, and the person must send it back in a second call | Typing a project's name back to confirm deleting it: the name is shown right there, so it proves you meant it, not who you are | Every app gets a confirmation, even one without elicitation |
| Authority at run time | Checking the person's rights when the action happens, not when the work started | A hotel key card that stops working the moment you check out | A reviewer demoted mid-run must not approve the close an hour later |
| Tenant envelope | The company, person and request ID the Workflow carries from the start | The address label on a parcel | Every step knows whose books it is working on; the company never comes from tool input or the model |

## What you build

In `venture/product/`:

- `venture/product/docs/long-work.md` (you write it yourself): which tools start long work, which events a customer gets and when, and every action that can't be undone, with the question the person must answer.
- **A task** on your longest tool (`start_close`): starts the step 19 Workflow with the tenant envelope, returns the handle (the run ID) at once, reports status and result through `tasks/get`; a `get_job_status` tool gives the same answer to apps without Tasks.
- **Events** `close.waiting_for_you` and `close.ready_to_approve`: published through a Queue, scoped to the company, carrying IDs and a short summary, never record contents.
- **Confirmations** on every destructive or irreversible tool (`approve_close`): elicitation in form mode with a plain question naming the company and the effect, a `requestState` sealed with an HMAC and bound to company, person, tool, arguments and expiry, plus the two-call fallback.
- **Authority at run time:** the Workflow re-checks membership and role before each consequential step and stops with a clear reason if the person was removed or demoted mid-run.
- **Tests** in `venture/product/test/long-work/`, using made-up data.
- **Screenshots** `claude.png` and `chatgpt.png` (in the step folder) showing a task started and a confirmation asked.
- `step-23-long-work-in-the-chat/NOTES.md`: "Done when" first, which fallbacks each app needed, Gilsdorf grades with evidence, what you'd do differently, and the three-line Reflection last. Decisions go in `venture/docs/decision-log.md`.
- Commit `step-23: <what you did>`, tag `step-23-done`, push.

## The build path

Before any code (the 🧭 note): list every action that can't be undone; each one needs a confirmation. The three roles: as **co-founder** the AI asks which moments a customer must hear about and which they don't; as **developer** it builds the task, events, confirmations, fallbacks and tests; as **domain expert** it names the actions in bookkeeping that must never happen without a person's yes (a draft, checked by a qualified professional).

1. **Start a new session** in Claude Code (Code tab of Claude Desktop) or Codex, write "Done when" at the top of `NOTES.md`. The prompt has the co-founder read `AGENTS.md`, this README, `venture/CLAUDE.md`, `venture/product/CLAUDE.md` and your step 22 notes, then say what the step asks, what it needs first and which commands need your permission, without changing files.
2. **List the long work, the moments and the irreversible actions** in `venture/product/docs/long-work.md` yourself. **Key decision:** which actions are irreversible and which moments deserve an event. Then the AI checks it against the Tasks, Events and Elicitation docs and lesson 20.14: a missed irreversible action, an event carrying data it shouldn't, and which apps support each extension (per the client support matrix) with each fallback, as a table, no edits.
3. **Tests first** in `venture/product/test/long-work/`: handle returned at once and the Workflow runs with the tenant envelope; `tasks/get` and `get_job_status` agree for the right company only; events reach only the same company and carry no record contents; `approve_close` does nothing until confirmed; replay by another person, another company, changed arguments or after expiry refused; the two-call fallback works; a reviewer demoted mid-run stops the Workflow before the approval. Watch them fail.
4. **Build it** in your existing MCP server with standard MCP APIs only: run ID as handle, events through a Queue, HMAC-sealed `requestState`, the two-call fallback, role re-checks before each consequential step, server kept stateless; run tests after each part.
5. **Try it in Claude and ChatGPT:** deploy to staging, connect in both, start, follow and approve a long job for a made-up company. Where an app lacks an extension, use the fallback and note which in `NOTES.md`. Save the two screenshots.
6. **Talk it through with your co-founder:** it plays a customer who starts a long job and goes to lunch, walks through what they see, hear and must do until approval in both apps, points out where they'd be confused, then challenges one event as noise and one confirmation as too easy to click through. One question at a time; decisions go in the decision log.
7. **Improve, check and commit:** paste the end-of-step prompt, improve in rounds, read the whole diff in GitHub Desktop (no secrets, personal details or customer data), commit, tag `step-23-done` in **History**, **Push origin**.

## Ledger Desk example

- The owner tells Claude "start October's close". Claude gets a task handle at once and says the worker is on it; the step 19 Workflow does the work in the background.
- An hour later `close.waiting_for_you` says six questions are waiting; the owner answers them on the step 22 screen. Later `close.ready_to_approve` fires.
- The accountant says "approve the close" in ChatGPT. Before anything is locked, the connector asks: "Approve October for Sample Hardware? This locks the month."
- If the app can't ask, `approve_close` returns a confirmation code the person must send back. If the accountant was demoted while the close ran, the Workflow stops before the approval and says why.
- Without Tasks, the owner uses `get_job_status`; without Events, status shows on the step 22 screen.

## What the supporting links teach

### [20.1 What is an MCP extension?](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/what-an-mcp-extension-is/)

- An extension is optional, named (official ones start `io.modelcontextprotocol/`) and off by default. It is used only when both sides name it: the app lists what it supports with each request; the server lists what it offers in its answer to `server/discover`.
- Three stages: Experimental (anything may change), Beta (breaking changes rare and written down), Stable (fixed within a protocol revision). Build products only on Beta or Stable, and record the stage you built on.
- If one side lacks an extension, the other falls back to plain MCP, or refuses with an error when the extension is required.
- The rule: fall back for features, never on proof of who someone is. "A missing sign-in check is a breach."
- Support changes often; the MCP project's support matrix says which app supports what today.

### [20.14 How does a program sign in with no person?, section "What is the Tasks extension?"](https://agentfactory.panaversity.org/building-ai-workers/mcp-apps/machines-with-no-person/#what-is-the-tasks-extension)

- `io.modelcontextprotocol/tasks` is a Beta extension planned for the core protocol: the connector may answer with a task handle instead of the result.
- The caller checks with `tasks/get` until the work has finished, failed or been stopped; a task that needs input shows the status `input_required`.
- A task ID survives a dropped connection, so the caller can check again after reconnecting.
- The connector must never return a task to a caller that didn't declare the extension (which is why `get_job_status` exists).
- The same lesson's main topic: a scheduled job gets its own identity (OAuth Client Credentials) instead of borrowing a person's, with the least scope it needs.

### [Field guide: change notifications](https://agentfactory.panaversity.org/building-ai-workers/connectors-and-mcp/field-guide-connectors/#change-notifications)

- A notification is a message that needs no answer ("my tool list changed"). A client that wants them sends `subscriptions/listen` and the response stays open as a stream; a server that announces `listChanged: true` should send them. Events builds on this.
- Same page, "More input during a call": a tool needing a confirmation returns `resultType: "input_required"` with `inputRequests` and a `requestState` the client must not read; the client sends the whole request again with `inputResponses` and the same `requestState`. If `requestState` affects authorization or business logic, the server MUST protect it from change.
- Same page, "State across calls": the protocol has no sessions; for any handle, check the caller's authorization on every call, keep it opaque, state its lifetime, and answer an expired or unknown handle with a tool error that says to start again.

### [MCP: Events](https://modelcontextprotocol.io/extensions/events/overview)

- `io.modelcontextprotocol/events` is Beta, needs protocol revision `2026-07-28` or later, and both sides must opt in.
- Plain notifications fall short: no payload or arguments, a live connection required, nothing recovered after a disconnect. Events adds `events/list` (each type has a `name`, `inputSchema`, `payloadSchema` and `delivery` modes), occurrences `{eventId, name, timestamp, data, cursor}`, and resuming from a stored cursor (`truncated: true` flags a gap).
- Three delivery modes: poll (`events/poll`, no per-client state on the server, good for stateless servers), push (`events/stream`) and webhook (`events/subscribe`, signed with HMAC, `https` only).
- Security: payloads are untrusted data; keep them minimal (enough to identify and triage, fetch the rest with tools); check permission at subscribe time and again at delivery; receiving an event never authorizes the agent to act.
- Use Tasks, not Events, when the client is waiting for the result of work it started itself.

### [MCP: Elicitation](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation)

- Two modes: **form** (a flat JSON schema of strings, numbers, booleans and enums) and **URL** (out of band, for anything that must not pass through the client). Servers MUST NOT ask for passwords, API keys, tokens or payment credentials in form mode.
- In this revision the server returns an `InputRequiredResult` holding an `elicitation/create` request (`mode`, `message`, `requestedSchema`); the client retries the call with the answers.
- Three answers: `accept` (with `content`), `decline` (an explicit no) and `cancel` (dismissed). Servers must handle decline and cancel and never assume an elicitation succeeds.
- Clients must show which server is asking and offer decline and cancel; servers MUST NOT send a mode the client didn't declare, hence the fallback.
- Servers MUST bind elicitation requests to the client and user identity, taken from authorization, never from what the user or client claims.

Not read: *Refresh* 17.7 What if a record tells the AI what to do?, MCP: Tasks (official), Cloudflare Workflows, the client support matrix.

## Testing targets and what graders check

- **Testing targets:** the long-work tests pass, including replay, expiry and mid-run demotion; a long job started, followed and approved in Claude and ChatGPT, with fallbacks used where an extension isn't supported.
- **Step items:** long work runs as an MCP Task backed by your Workflow, with a status tool as fallback; events go through a Queue, carry no record contents and reach only the same company; every irreversible action confirms with a sealed `requestState` and a two-call fallback, with replay and expiry tests; a person removed or demoted mid-run stops the work before the next consequential step, with a test.
- **Tenant isolation:** a task handle, status or event from one company can't be read by another, with a test. A cross-tenant leak fails a step.
- **Evidence:** `claude.png` and `chatgpt.png` show a task started and a confirmation asked; `NOTES.md` says which fallbacks each app needed.
- **Standard items:** fork synced; work in `venture/`, notes in `NOTES.md`; no secrets, real personal details or customer data; `NOTES.md` opens with "Done when" and records Gilsdorf grades with evidence and what you'd do differently; ends with the Reflection; tagged `step-23-done` and pushed. Submit through your fork (SUBMITTING.md), never a pull request to the academy repo. No defence here.

## Mistakes to avoid

- Running the close inside the tool call so the chat waits and times out; return the handle at once and let the Workflow work.
- Taking the company from tool input, the handle or the model; it comes from the signed-in person via the tenant envelope, and every `tasks/get` or `get_job_status` checks it again.
- Putting record contents (amounts, vendors, transactions) in an event, or treating an event as permission to act.
- Treating `decline`, `cancel` or silence as yes; `approve_close` does nothing until it gets a yes.
- A loosely bound `requestState`: without the arguments bound, October's yes approves November; without an expiry, it works next week. An HMAC signs but doesn't hide, so put nothing secret in it.
- Checking the role only when the job started, so a demoted reviewer can still lock a month.
- Skipping a fallback because "Claude supports it now", or returning a task to an app that didn't declare Tasks; support is still rolling out.
- Real names or customer data in tests or screenshots: use a made-up company, and treat the AI's list of irreversible actions as a draft a qualified professional checks.

## How it connects

**Builds on:** the step 19 Workflow (the engine behind each task), the step 20 customer door (signed-in company, roles, row-level security), the step 21 MCP connector (the server you extend) and the step 22 MCP App screen (where questions are answered and where status shows without Events). · **Sets up:** step 24's security review before any user (Defence 3), whose threat model lists task handles, events and confirmations as doors and whose own pass reads the confirmation sealing line by line; step 30's cross-tenant suite in CI, which must keep passing; step 33's `docs/client-matrix.md`, which records what each app supports today (Tasks, Events, elicitation) and the fallback you use where it doesn't.

## Check yourself

**1. Why make the task handle the Workflow's run ID instead of storing a new ID in the MCP server?**

<details><summary>Answer</summary>

The server stays stateless: the Workflow already persists the run and its status, so `tasks/get` and `get_job_status` only look it up after checking the caller's company. A handle kept in server memory would vanish on a restart or differ between instances. Because the run lives on, the handle still works after a dropped connection.

</details>

**2. Claude supports Tasks but not Events for your connector. What does the owner experience, and what must you have built?**

<details><summary>Answer</summary>

They can start the close and get a handle, but nobody pushes "six questions are waiting", so they must look. The fallback is status on the step 22 screen (Claude can still check the task with `tasks/get`), and `NOTES.md` records that Claude needed it. That fallback is fine because it is a feature; a missing proof of identity would be refused, not worked around.

</details>

**3. Someone captures the `requestState` from the accountant's October approval and sends it again to approve November for another company. What stops each attempt, and which tests prove it?**

<details><summary>Answer</summary>

The HMAC seal means changed arguments no longer match the signature, and the binding to company, person, tool and expiry means the server checks them against the signed-in person and the current call. Another person, another company, changed arguments and an expired state are each refused. Your replay and expiry tests in `venture/product/test/long-work/` prove each case.

</details>

**4. Why not put the six questions' text in `close.waiting_for_you` so the owner can answer straight from the notice?**

<details><summary>Answer</summary>

Events carry IDs and a short summary, never record contents: payloads can travel through other systems and into a model, and the Events docs treat them as untrusted. The owner fetches the questions through tools or the step 22 screen, which check company and role on every call. Receiving an event never authorizes anything.

</details>

**5. A reviewer is demoted 30 minutes into a two-hour close. Where must the check happen, and what goes wrong if you only checked at the start?**

<details><summary>Answer</summary>

Before each consequential Workflow step, against their current membership and role, not the role they had when the work started. Checked only at the start, a person who has lost the right could still approve and lock the month an hour later. The Workflow must stop before the approval and give a clear reason.

</details>

**6. The accountant closes the confirmation box without clicking anything. What should `approve_close` do, and how is that different from "decline"?**

<details><summary>Answer</summary>

That is `cancel` (dismissed without a choice), while `decline` is an explicit no; neither is `accept`, so nothing is locked and the month stays open. The server may ask again later after a cancel, or offer alternatives after a decline. Never treat a missing answer as consent.

</details>
