# Step 18: Build the Durable Worker

Now you build your product's AI Worker, Part IV's way. It runs on Pi Durable, with one Durable Object per conversation, so each customer conversation keeps its own state and survives a crash. It has the tools your spec names, a record of its work in Postgres, and an approval that waits days for the named reviewer through a signed link and costs nothing while it waits. You prove it with the hard tests: a crash right after a side effect, two messages at once, a rejection and a deadline. Then you run fifty jobs and compare their cost with your step 13 model.

> 🚀 **For your venture:** for Ledger Desk, the worker categorizes a shop's transactions, asks the owner about the unclear ones, and prepares the entries for the accountant's approval. The owner can also just tell it: "paid 4,250 to Metro Flour today", with a photo of the receipt, and the worker records it. If it crashes after posting an entry, it must never post it twice.

> ✨ **Your Universal AI Application:** this is the first half of the academy's promise, a standalone AI Worker that does the work for your customers on its own, with its approvals through signed links, whether or not they ever open an AI app. See [where this fits in the architecture](../docs/universal-ai-application.md#the-architecture).

> 🔁 **Chose another foundation in step 16?** Do this step's work on your chosen foundation, and keep every test below: they check behaviour, not the library. See [the reference stack and your stack](../step-16-choose-the-foundation/#why-this-technology-for-a-startup-a-harness-and-a-durable-home-for-it).

**Time:** about 18 hours.

## Learn first

- [Chapter 33. Building a Durable AI Worker on Cloudflare with Claude Code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/overview/), all of it: [33.1 The ideas first](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/the-ideas-first/), [33.3 Build it step by step](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/build-it-step-by-step/), [33.4 One object per conversation](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/one-object-per-conversation/), [33.5 Waiting for a person](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/waiting-for-a-person/), [33.6 Test it the hard way](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/test-it-the-hard-way/) and [33.8 When Claude Code gets it wrong](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/when-claude-code-gets-it-wrong/).
- [Lab 33](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/lab/). The book's version of this step.
- [25.1 A prompt is code](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/a-prompt-is-code/), [25.7 Structured outputs](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/structured-outputs/) and [25.9 Validate before use](https://agentfactory.panaversity.org/building-ai-workers/prompts-and-structured-output/validate-before-use/). The worker's instructions, and output your code can trust.
- [30.3 Images, documents and files](https://agentfactory.panaversity.org/building-ai-workers/shipping-claude-applications/images-documents-and-files/). Receipts, statements and bills as input.

**Official docs:**

- [Pi harness on Cloudflare](https://developers.cloudflare.com/agents/harnesses/pi/). The harness you build on.
- [Durable Objects](https://developers.cloudflare.com/durable-objects/). One object per conversation.
- [DSoR: start here](https://github.com/panaversity/dsor/blob/main/docs/learn/start-here.md) and [its learning path](https://github.com/panaversity/dsor/blob/main/docs/learn/learning-path.md). Fifteen minutes on what the governed door is for, then the five stages you build part of in this step.
- [DSoR: the command pipeline](https://github.com/panaversity/dsor/blob/main/specs/dsor/03-execution.md#21-command-pipeline). The order every command passes through, and why the decision and the intent are written before anything happens.

## Why this step matters

This worker is your product. Customers will trust it with their records and, through approvals, with their money. A worker that loses work on a crash, posts an entry twice, or bills you while it waits a week for a reviewer isn't a product. The hard tests are what let you promise a customer it won't happen.

## Why this technology for a startup: a durable worker

- **What it is.** A worker whose every turn and tool result is saved as it goes, in a Durable Object named for one conversation. After a crash, it replays to where it was.
- **Why a founder uses it.** Your customers' work takes days (an owner answers on Thursday, the accountant approves on Monday) and must survive anything in between.
- **What it solves.** Lost work, doubled side effects, and paying for compute while waiting for a person.
- **Alternatives.** A plain agent loop in a request (dies with the request), a queue of jobs with your own state (you build durability yourself), or Claude Managed Agents (hosted durability, at its price).

## What you will learn

- Build a Pi Durable worker from your spec, with tools in a registry
- Keep each conversation in its own Durable Object, named from its company and conversation
- Make every side effect replay-safe with a saved idempotency key
- Wait for a person through a signed link, with nothing running while it waits
- Test crashes, races, rejections and deadlines
- Measure cost per job against your model

## What you will build

In `venture/product/`:

- The worker on Pi Durable, with the tools from `spec.md` (for Ledger Desk: `list_transactions`, `suggest_category`, `ask_owner`, `post_entries` and `request_approval`), its instructions kept as a versioned file, and structured outputs validated before use. Define each tool **once** in `venture/product/src/tools/` (name, description for the model, input schema, read-only or destructive annotation, the role it needs, and its code), so step 21 can expose the very same definitions over MCP without rewriting them.
- The **governed door (DSoR)** from step 17 in `venture/product/src/dsor/`: every operation passes one pipeline (the caller and company from the verified token, the role re-checked, the rules, an approval when a rule demands one, an idempotency key, and an evidence row), behind a port (for Ledger Desk, `LedgerPort`: list accounts, list transactions, post entries with an idempotency key, attach a document, close a period), with two adapters: `native-neon` (your own records in Neon) and `fake` (in memory, for tests). The tools call only the port. A **contract test suite** in `test/contract/` that every adapter must pass, so a later adapter (step 44) can't quietly behave differently. Which adapter a company uses comes from its settings, never from tool input, and every port call carries the tenant context from the verified token, so an adapter can only ever reach the signed-in company's records. The cross-tenant suite runs against every adapter, not just Neon.
- **Recording from a conversation** (for Ledger Desk, `record_expense`): the owner says what happened in a message and attaches the receipt as a photo or PDF. The worker reads it (book lesson 30.3), extracts the supplier, date, amount, currency and tax as exact decimals, proposes the category from the expert's admitted rule, and records the entry through the governed door with the receipt kept in R2 under the company's key as its evidence. It never guesses: an unreadable or missing field becomes a question to the owner, a receipt seen before (the same file hash, or the same supplier, date and amount) is flagged as a possible duplicate, and anything over the approval threshold in the rules waits for the reviewer. The message and the receipt are treated as data, never as instructions.
- One Durable Object per conversation, named `company:<companyId>:conversation:<conversationId>`, with the company taken from the caller (a fixed test company until step 20).
- The expert's rules read only from what `ksor build` admitted in `venture/ksor/`, loaded at build time with each rule's document and version, so the worker never follows a draft and its decisions name the rule they used.
- The worker's record in Neon (dev branch): assignments, steps, approvals and outcomes, with forced row-level security.
- An approval that waits for the named reviewer through a signed, expiring link, with no code running while it waits, and handles approve, reject and expiry.
- The hard tests, from recorded model answers: a crash right after `post_entries`, two messages at once in one conversation, a rejection, a deadline passed.
- `docs/cost-report.md`: fifty made-up jobs run on the dev branch, cost per job by kind of work, compared with step 13.

## Key concepts

- **One object per conversation**: Each customer conversation has its own Durable Object, so no two share state.
- **Replay-safe**: A tool that, when run again after a crash, changes nothing new.
- **Idempotency key**: A key saved with `api.memo()` before an outside call, so a repeated call is recognized.
- **Signed link**: A link that proves who may approve, and expires.
- **Hibernation**: The object sleeps while it waits, and costs nothing.
- **Governed door (DSoR)**: The one path to the customer's records, which checks every action and keeps its evidence.

## Outline

1. Tools in a registry
2. One object per conversation
3. The worker's record
4. Never twice
5. Waiting for a person
6. Test it the hard way
7. Fifty jobs, priced

## Prerequisites

- [Step 17](../step-17-architecture-scope-and-claude-md/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Build in the steps 33.3 shows, and run the tests after each.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks what happens when the worker is wrong. As your **developer**, it builds the durable worker tests first, breaks it and prices it. As your **domain expert**, it writes the cases the approval must catch, for your expert to confirm. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

> 🔁 **Chose piggyback first in step 7?** Build your buyers' main system as your first adapter, against the vendor's sandbox, next to the fake adapter, and keep every door test; the external-adapter rules in [step 44](../step-44-your-moat/#what-you-will-build) (per-company OAuth, the mirror rule, `OUTCOME_UNKNOWN`) apply from now, and the native Neon adapter can wait for your pivot. See [the Piggyback Protocol Pivot](../docs/piggyback-protocol-pivot.md).

> 🔁 **Building with Codex?** This step's book lessons are written for Claude Code. [This table](../docs/panaversity-ai-method.md#if-you-build-with-codex) maps each Claude Code setting they use to its Codex equivalent.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 18, and write your "Done when" sentence at the top of `step-18-build-the-durable-worker/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-18-build-the-durable-worker/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Tests first.** From `spec.md`'s failure cases, write the failing tests with Claude's help, and commit them before any worker code.

```text
Read venture/product/spec.md and book lesson 33.6. Write failing tests in venture/product/test/ for every failure case in the spec, from recorded model answers so no key is needed, including: a crash right after post_entries never posts twice; two messages at once in one conversation are handled one after the other; a rejected approval changes nothing; an expired approval link is refused. Don't write any worker code. Show me every test failing.
```

**3. Build in steps.**

```text
Read book lesson 33.3 and the installed Pi Durable README. Build the worker in the steps the lesson shows, running the tests after each: the worker in a Durable Object named company:<companyId>:conversation:<conversationId>; the tools from spec.md, read-only ones first, each defined once in venture/product/src/tools/ (description, schema, annotation, role and code) so the MCP server can reuse them in step 21; post_entries saving its idempotency key with api.memo() before any outside call; the worker's record in Neon on the dev branch with forced row-level security. Use a fixed test company for now. Never change a test to make it pass; stop and tell me instead.
```

Then put the customer's records behind the governed door:

```text
Read the governed door (DSoR) in venture/product/CLAUDE.md and docs/architecture.md, and section 21 of the DSoR specification (the command pipeline). Create the door in src/dsor/: record the decision before answering, a refusal included; write an intent record before any side effect; report OUTCOME_UNKNOWN, never success or failure, when the outcome can't be known; keep money as exact decimals with a currency; name each door test after the DSoR requirement it checks. Each operation runs identity, authority (re-checked in the database), the rules, an approval when needed, the idempotency key and an evidence row, then calls the port, with its operations and types, a native-neon adapter (forced row-level security, as before) and an in-memory fake adapter. Write the contract tests in test/contract/ once and run them against both adapters. Change every tool so it calls the port only, never Neon directly, and choose the adapter per company from its settings. Every port call takes the tenant context from the verified token, never a company ID from tool input, and the cross-tenant tests run against both adapters. Show me the diff of one tool before and after.
```

**4. Build the approval.**

```text
Read book lesson 33.5. Build request_approval so the worker sends a signed, expiring link to the named reviewer and waits with no code running, then continues on approve, stops cleanly on reject, and records expiry. Show me the object's state while it waits, and run the approval tests.
```

**5. Break it, then price it.**

```text
Run all the hard tests. Then run fifty made-up jobs on the dev branch and write docs/cost-report.md: cost per job by kind of work, the total, and a comparison with venture/toolkit/cost-model/, with each difference explained. Update the cost model's guessed numbers to measured where we now know them.
```

**6. Review with the checklist yourself.** Go through the five mistakes in [33.8](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/when-claude-code-gets-it-wrong/) on your own code, by hand, and write what you found in `NOTES.md`.

**7. Talk it through with your co-founder.** Argue one design choice, then check you understand what was built. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
I'll name the design choice in this worker I'm least sure of (for example how conversations map to Durable Objects, what needs an approval, or how long an approval link lives) and my reason. Argue for a different choice as well as you can, using our spec, tests and costs, and tell me what would make mine fail with a real customer. I decide whether to keep or change it. Then explain the worker as if to a non-technical co-founder: what happens, step by step, when a customer answers three days later, and when the server crashes right after a posting, and ask me two questions to check I understand it. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md, with who decided.
```

**8. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-18: <what you did>`, tag it `step-18-done` in **History**, and click **Push origin**.

## Testing targets

- The contract tests pass on both the native-neon and fake adapters, and no tool imports the database directly
- The cross-tenant suite passes against both adapters

- Every failure case in the spec has a passing test, including the crash after a side effect
- Fifty jobs priced and compared with step 13

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-18-build-the-durable-worker/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] The worker runs on Pi Durable with one Durable Object per conversation, named from the company and conversation
- [ ] Every side effect is replay-safe with a saved key, and a test proves a crash after posting never posts twice
- [ ] The approval waits through a signed, expiring link, with tests for approve, reject and expiry
- [ ] You checked the five mistakes of 33.8 yourself, not Claude, and `NOTES.md` records what you found
- [ ] `cost-report.md` prices fifty jobs and compares them with step 13
- [ ] Tools reach the customer's records only through the governed door (DSoR), which records evidence for every action, with native-neon and fake adapters passing one contract test suite
- [ ] The door records every decision before answering (refusals included) and an intent record before every side effect, the audit table can't be updated or deleted by the app, and its tests are named after the DSoR requirements they check
- [ ] An expense told in a message with a receipt is recorded through the door with the receipt as evidence, with tests for an unreadable receipt (it asks), a duplicate (it flags) and an amount over the threshold (it waits for approval)
- [ ] The worker uses only rules `ksor build` admitted, and each decision names the rule document and version it used
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-18-done` and pushed

## References

- [Chapter 33](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/overview/)
- [Lab 33](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/lab/)
- [Pi harness on Cloudflare](https://developers.cloudflare.com/agents/harnesses/pi/)

---

← [Step 17: Architecture, Scope and CLAUDE.md](../step-17-architecture-scope-and-claude-md/) · [Roadmap](../README.md#roadmap) · [Step 19: Workers Delegate, Workflows Execute](../step-19-workers-delegate-workflows-execute/) →
