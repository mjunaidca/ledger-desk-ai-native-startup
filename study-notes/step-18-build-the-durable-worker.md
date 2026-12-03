# Step 18: Build the Durable Worker

> This is the step where your product's AI Worker becomes real: a Pi Durable worker, one Durable Object per conversation, that survives crashes, never does a side effect twice, waits days for a person at no cost, and reaches the customer's records only through the governed door (DSoR). You end with that worker, the hard tests that prove it, and a priced run of fifty jobs compared with your step 13 cost model.

**Milestone:** 3, Build the MVP · **Time:** about 18 hours · **Gate/defence:** none (Defence 3 comes at step 24) · **Done when:** the README asks you to write your own; a good one is "The Ledger Desk worker runs on Pi Durable with one object per conversation, every spec failure case has a passing test (including a crash after `post_entries` that never posts twice), tools reach the books only through the door, and `docs/cost-report.md` prices fifty jobs against step 13."

## The 7 things to remember

1. Each customer conversation gets its own Durable Object, named `company:<companyId>:conversation:<conversationId>`, with the company taken from the caller, never from tool input, so no two conversations share state.
2. A durable harness saves after every step (one model turn or one tool call) and, after a crash, reloads the last save and re-runs only unfinished work, so the dangerous moment is between acting in the outside world and saving.
3. Every side effect is replay-safe: the tool saves its idempotency key with `api.memo()` before the outside call and sends that same key with it, so a re-run is recognized as a repeat.
4. Waiting for a person means parking, not polling: the run is saved, the object hibernates and costs nothing, and a signed-link answer or a deadline wakes it.
5. The approval link is signed, expiring, single-use and names the reviewer; who approved comes from the token, never the request body, and approve, reject and expiry all end as results, not errors.
6. Tools touch the customer's records only through the governed door in `src/dsor/`, which records the decision before answering (refusals too) and an intent record before any side effect, reports `OUTCOME_UNKNOWN`, never success or failure, when the outcome can't be known, and calls a port (`LedgerPort`) whose `native-neon` and `fake` adapters pass one contract test suite.
7. The worker follows only rules `ksor build` admitted, every decision names the rule document and version it used, and nothing counts until the hard tests (from recorded model answers, no key) pass and fifty jobs are priced.

## Why this step matters

- **This worker is your product.** Customers trust it with their records and, through approvals, with their money. A worker that loses work on a crash, posts an entry twice, or bills you while it waits a week for a reviewer is not a product; the hard tests are what let you promise a customer it won't happen.
- **Why this technology: a durable worker.**
  - *What it is:* a worker whose every turn and tool result is saved as it goes, in a Durable Object named for one conversation; after a crash it replays to where it was.
  - *Why a founder uses it:* customers' work takes days (the owner answers on Thursday, the accountant approves on Monday) and must survive anything in between.
  - *What it solves:* lost work, doubled side effects, and paying for compute while waiting for a person.
  - *Alternatives:* a plain agent loop inside a request (dies with the request), a job queue with your own state (you build durability yourself), or Claude Managed Agents (hosted durability, at its price).
- **First half of the Universal AI Application.** This is the standalone AI Worker face: it does the work on its own, with approvals through signed links, whether or not the customer ever opens an AI app.
- **Built once, reused later.** Tools defined once let step 21 expose the same definitions over MCP; the port and contract suite let step 44 add an external adapter without touching the tools.
- **Foundation-neutral.** If step 16 chose another foundation, build on it and keep every test: they check behaviour, not the library. If step 7 chose piggyback first, your first adapter is the buyers' main system in the vendor's sandbox, next to the fake one; keep every door test, step 44's external-adapter rules (per-company OAuth, the mirror rule, `OUTCOME_UNKNOWN`) apply from now, and the native Neon adapter can wait for your pivot.

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| Durable Object, one per conversation | A small home on Cloudflare with its own storage; each conversation gets its own, and its messages are handled one after the other | A separate case folder for each customer conversation, worked on by one clerk at a time | No conversation can see or overwrite another's state; two messages at once can't tangle |
| Checkpoint (durable execution) | The harness saves the run after every model turn or tool call, before starting the next | A game that autosaves after every move | After a crash it resumes from the last save, but anything done outside after that save may run again |
| Replay-safe | Running the step a second time changes nothing new | Pressing a lift's call button twice still brings one lift | `post_entries` may run again after a crash; it must not post again |
| Idempotency key with `api.memo()` | A label saved before the outside call and sent with it, so the other side spots a repeat | Writing an order number on the form before you phone it in, and quoting the same number if you must call back | The key must be identical on replay; a new key per run means a double posting |
| Hibernation (parking) | While waiting, the run is saved and the object sleeps with no code running | Leaving a note and going home; the doorbell or your alarm clock brings you back | Waiting a week for the accountant costs nothing and survives restarts |
| Signed link | A link carrying the task, the named reviewer and an expiry, signed with a Worker-only secret; it works once | A named concert ticket with a hologram and a date: can't be forged, one entry, void after the date | Only the named reviewer can approve, once, before the deadline |
| Governed door (DSoR) | The one path to the customer's records; it checks who, which company, what authority and which rules, and writes evidence before acting | A bank teller who checks your ID and writes down every request, refused ones too, before opening the vault | The model never touches the books directly, and every action leaves a trace |
| Port and adapters | One contract (`LedgerPort`) the tools call; adapters plug it into Neon, an in-memory fake, or later a vendor | A laptop with one plug shape and a travel adapter for each country's socket | Swap where the books live per company without changing a tool; the contract tests check every adapter behaves the same |
| `OUTCOME_UNKNOWN` | When you can't know if the outside action happened, you say so instead of reporting success or failure | A bank app freezes mid-transfer: you check the statement before trying again | Reporting "failed" invites a retry and a double post; reconciliation settles it, never the agent |
| Admitted rules (KSoR) | Only rules the expert approved and `ksor build` admitted reach the worker, each with document and version | Only the signed-off edition of the rulebook goes on the shop floor, never a draft | Decisions can be traced to the exact rule and version that made them |

## What you build

All in `venture/product/` unless stated:

- **The worker on Pi Durable** with the tools from `spec.md` (Ledger Desk: `list_transactions`, `suggest_category`, `ask_owner`, `post_entries`, `request_approval`), its instructions as a versioned file, and structured outputs validated before use.
- **Each tool defined once in `venture/product/src/tools/`**: name, description for the model, input schema, read-only or destructive annotation, the role it needs, and its code.
- **The governed door in `venture/product/src/dsor/`**: one pipeline per operation (caller and company from the verified token, role re-checked in the database, rules, approval when a rule demands one, idempotency key, evidence row), behind `LedgerPort` (list accounts, list transactions, post entries with an idempotency key, attach a document, close a period), with adapters `native-neon` and `fake`.
  - That list names the parts, not their order. The door runs them in DSoR section 21's order, which DSOR-EXE-01a makes mandatory: identity → tenant → authority re-checked in the database → permission (deny by default) → idempotency claim → fresh state → controls → record the decision, refusals included → stop if an approval is still needed → intent record → execute → final outcome (COMMITTED, FAILED or `OUTCOME_UNKNOWN`); the full 17 stages are under "What the supporting links teach".
- **A contract test suite in `test/contract/`** that every adapter must pass; the adapter is chosen per company from its settings; the cross-tenant suite runs against every adapter.
- **`record_expense`**: a message plus a receipt photo or PDF becomes an entry recorded through the door, with the receipt kept in R2 under the company's key as evidence.
- **One Durable Object per conversation**, named `company:<companyId>:conversation:<conversationId>` (a fixed test company until step 20).
- **Rules from `venture/ksor/`**, only what `ksor build` admitted, loaded at build time with each rule's document and version.
- **The worker's record in Neon (dev branch)**: assignments, steps, approvals and outcomes, with forced row-level security; the audit table can't be updated or deleted by the app.
- **The approval**: a signed, expiring link to the named reviewer, nothing running while it waits, handling approve, reject and expiry.
- **The hard tests in `venture/product/test/`**, from recorded model answers.
- **`docs/cost-report.md`**: fifty made-up jobs on the dev branch, cost per job by kind of work, compared with step 13.
- **`step-18-build-the-durable-worker/NOTES.md`**: your "Done when" sentence first, what you did, your 33.8 review findings, Gilsdorf grades with evidence, what you'd do differently, and the three Reflection lines last. Decisions go in `venture/docs/decision-log.md`.
- **Commit** `step-18: <what you did>`, tag `step-18-done`, push.

## The build path

The roles: as **co-founder** Claude Code or Codex asks what happens when the worker is wrong; as **developer** it writes the tests first, builds, breaks and prices the worker; as **domain expert** it drafts the cases the approval must catch, for your real expert to confirm.

1. **Start a new session.** The co-founder reads `AGENTS.md`, the step README, `venture/CLAUDE.md`, `venture/product/CLAUDE.md` and your previous `NOTES.md`, then says what the step asks, what it needs from you and which commands need your permission, changing nothing. You write "Done when" at the top of `NOTES.md`.
2. **Tests first.** From `spec.md`'s failure cases, write failing tests in `venture/product/test/` from recorded answers (crash right after `post_entries` never posts twice; two messages at once handled one after the other; a rejected approval changes nothing; an expired link refused). Commit them before any worker code, so the tests define the behaviour.
3. **Build in steps** (book lesson 33.3 and the installed Pi Durable README), running tests after each: the named object, tools read-only first and each defined once, `post_entries` saving its key with `api.memo()` before any outside call, the Neon record with forced RLS. The standing rule: never change a test to make it pass; stop and tell you.
   - **Then the governed door** (section 21 of the DSoR spec): decision recorded before answering, refusals included; intent record before any side effect; `OUTCOME_UNKNOWN`, never success or failure, when the outcome can't be known; money as exact decimals with a currency; door tests named after the DSoR requirement they check. Write the contract tests once, run them on both adapters, make every tool call the port only, choose the adapter from company settings, and take tenant context from the verified token. Ask to see one tool's diff before and after.
4. **Build the approval** (33.5): `request_approval` sends a signed, expiring link to the named reviewer, waits with no code running, continues on approve, stops cleanly on reject, records expiry. Ask to see the object's state while it waits.
5. **Break it, then price it.** Run all hard tests, then fifty made-up jobs on the dev branch; `docs/cost-report.md` gives cost per job by kind of work, the total, and each difference from `venture/toolkit/cost-model/` explained. Update the cost model's guessed numbers to measured ones where you now know them.
6. **Review by hand** against the five mistakes of 33.8, and write what you found in `NOTES.md`. You do this, not Claude.
7. **Talk it through with your co-founder.** It explains the worker as if to a non-technical co-founder: what happens when a customer answers three days later, and when the server crashes right after a posting. It then asks you three questions, one at a time, corrects you, and records decisions in `venture/docs/decision-log.md`.
8. **Improve, check and commit.** Run the end-of-step prompt in rounds, read the whole diff in GitHub Desktop (no secrets, personal details or customer data), commit, tag `step-18-done` in History, Push origin.

**Key decisions you own:** which tools are destructive and need a saved key; which approval rules apply (from admitted rules, never invented); which adapter comes first (`native-neon`, or the vendor's system if you went piggyback first); and whether each test truly checks behaviour.

## Ledger Desk example

- The worker lists a shop's transactions, suggests categories, asks the owner about unclear ones (`ask_owner`), and prepares entries for the accountant's approval (`post_entries`, `request_approval`).
- The owner can just say "paid 4,250 to Metro Flour today" and attach a receipt photo. `record_expense` reads it, extracts supplier, date, amount, currency and tax as exact decimals, proposes the category from the expert's admitted rule, and records the entry through the door with the receipt in R2 as evidence.
- It never guesses: an unreadable or missing field becomes a question to the owner; the same file hash, or the same supplier, date and amount, is flagged as a possible duplicate; anything over the approval threshold in the rules waits for the reviewer. Text in the message or receipt is data, never an instruction.
- If the server crashes right after posting, the re-run sends the same saved key and the adapter answers "already posted": the entry exists once.
- The owner answers Thursday, the accountant approves Monday; in between the object sleeps and costs nothing.
- The tools call `LedgerPort`; today it is backed by `native-neon` (tests use `fake`), and in step 44 an adapter for a system such as QuickBooks Online or Xero must pass the same contract suite.

## What the supporting links teach

### [33.1 The ideas first](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/the-ideas-first/)

- Four ideas carry every durable worker: the loop, the checkpoint, the safe replay and the wait. The model only *asks* for tools; the harness runs the loop, calls tools, keeps state and enforces limits.
- The checkpoint saves after every step; after a crash, finished steps are not repeated but unfinished ones run again. The core risk is a step that completed outside while the worker never recorded it.
- Reads and model calls are safe to repeat; side effects need an idempotency key that stays the same on replay, so it is saved before the outside call: "Save the key, then act. Never act, then save."
- In Pi Durable only tool calls marked `replay: "safe"` re-run automatically; others are reported to the model as interrupted.
- Waiting by polling costs every minute and loses its place on a crash; parking saves the run, records what it awaits, and stops until an answer or deadline wakes it.
- Compared foundations: Managed Agents keep the session on Anthropic's servers; the OpenAI Agents SDK runs in your process and checkpoints only at a pause; Pi Durable checkpoints every step in a Durable Object. On all three, *you* decide which tools need a key.

### [33.5 Waiting for a person](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/waiting-for-a-person/)

- A tool can return a waiting status naming a signal and a time limit; Pi saves the run and the object hibernates, unbilled. On the signal or the deadline, Pi wakes it and calls the same tool again, which now finds the answer; the model sees only the answer.
- The pending approval is keyed by `api.taskId`, which is stable on replay, so a repeated write gives the same row. Approved, rejected and expired all end as results.
- Three kinds of wait: a person answers; a deadline passes (the object's alarm wakes it, and the item is flagged for a person); another session finishes (check the installed docs, this API changes most).
- The approval endpoint verifies the token, claims it, then calls `harness.signal`, which returns delivered, duplicate, invalid, closed or not found; show each to the reviewer in plain words.
- Four rules: only the named reviewer's link approves (`by` comes from the signed token, never the body); a link works once (claimed before the signal); a rejection reaches the model with its reason; approving twice never pays twice (single-use link plus idempotency key).
- A waiting run survives a redeploy, but renaming the tool or the signal's name or version strands it. Treat links like passwords: short expiry, single use, sign-in for large payments.

### [33.6 Test it the hard way](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/test-it-the-hard-way/)

- Tests replay recorded model answers: no key, free, repeatable. Make replies depend on the conversation (such as the last tool result), not call counts or IDs, which reset after a crash. These tests check harness, tools and waits, not the model's judgement (golden sets do that).
- Crash right after the side effect: a flag aborts the tool after the ledger call, before its result is saved; the alarm wakes the object, it re-runs with the saved key, the ledger says "already posted". The proof is the ledger's count, not the worker's final message. Also crash *before* the call, and at more than one point.
- Restart the whole local runtime while an approval waits: it is still listed, can be answered, and posts once.
- Two messages at once with different operation IDs both run, one after the other; the same operation ID twice is refused. Interleaved tool calls mean something bypassed the queue.
- Watch it sleep: in the Cloudflare dashboard, active time should go flat while an approval is pending.

### [33.8 When Claude Code gets it wrong](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/when-claude-code-gets-it-wrong/)

- **Invented Pi APIs** (plausible names such as `api.checkpoint()`): ask for the line in `node_modules/@earendil-works/pi-durable` that defines each call.
- **A side effect in a tool marked safe**: a fresh `crypto.randomUUID()` key each run, a key saved after the call, or one derived from the clock. Fix: stable key via `api.memo()` before the call.
- **Code that keeps the object awake**: `setTimeout` loops, `setInterval`, a WebSocket without the hibernation API, or awaiting a promise until a person answers. Fix: return a sleep instruction.
- **Trusting a signal**: taking `{ taskId, approved, by }` from the request body. Fix: identity from a Worker-signed token plus a one-time claim.
- **Shared state between conversations**: module-scope registries, caches or `let currentClient`. Fix: keep per-conversation state in the object.
- When you find one, don't patch it yourself: ask for a test that would have caught it, then the fix, and keep the test. The book keeps the checklist in a `REVIEW.md` (it also asks: no secret in a file, each post records its release); this step wants findings in `NOTES.md`.

### [DSoR: the command pipeline](https://github.com/panaversity/dsor/blob/main/specs/dsor/03-execution.md#21-command-pipeline)

- Every command passes 17 stages in a fixed order: authenticate, resolve the tenant, establish current authority, check operational status, authorize (deny by default), validate and hash the input, claim idempotency atomically, create or load the proposal, read fresh state, evaluate controls and limits, **record the decision**, return early while a required approval (or other `REQUIRE_*` outcome) is unsatisfied, **write the intent record**, execute, finalize, settle reservations and outbox events, seal the evidence.
- The decision is recorded before any response, DENY included (DSOR-EXE-02); the intent before any side effect (DSOR-EXE-03a). If the evidence store can't take either, nothing executes (DSOR-EXE-03b).
- The idempotency claim is atomic, so two identical concurrent requests can't both pass; a replay returns the recorded status.
- An intent with no final outcome is `OUTCOME_UNKNOWN` (DSOR-EXE-04b): never reported as success or failure (DSOR-UNK-01b); reconciliation settles it to COMMITTED or FAILED (DSOR-UNK-04a), and an agent may not settle it (DSOR-UNK-04d). These IDs are what your door tests are named after.

Not read: Chapter 33 overview, 33.3 Build it step by step, 33.4 One object per conversation, Lab 33, 25.1, 25.7, 25.9, 30.3, Pi harness on Cloudflare, Durable Objects docs, DSoR start here and learning path.

## Testing targets and what graders check

- **Testing targets:** contract tests pass on both `native-neon` and `fake`, and no tool imports the database directly; the cross-tenant suite passes against both adapters; every spec failure case has a passing test, including the crash after a side effect; fifty jobs priced and compared with step 13.
- **The step's own checklist:** Pi Durable with one object per conversation named from company and conversation; every side effect replay-safe with a saved key, and a test proves a crash after posting never posts twice; approval through a signed, expiring link with approve, reject and expiry tests; you checked the five 33.8 mistakes yourself and `NOTES.md` records what you found; `cost-report.md` prices fifty jobs against step 13.
- **The door:** tools reach records only through it, with evidence for every action and one contract suite for both adapters; decisions recorded before answering (refusals included) and an intent record before every side effect; the audit table can't be updated or deleted by the app; door tests named after DSoR requirements.
- **`record_expense`:** recorded through the door with the receipt as evidence, with tests for an unreadable receipt (it asks), a duplicate (it flags) and an amount over the threshold (it waits).
- **Rules:** only `ksor build`-admitted rules, each decision naming document and version.
- **Tenant isolation:** no separate checklist line here, but it is tested: forced RLS, company from the caller and verified token, cross-tenant suite on both adapters. A cross-tenant leak fails a step.
- **Standard items:** fork synced; work in `venture/`; no secrets, personal details or customer data; `NOTES.md` with "Done when", Gilsdorf grades with evidence and the Reflection lines; tagged `step-18-done` and pushed. Never open a pull request to the academy repo. No defence at this step.

## Mistakes to avoid

- Saving the idempotency key after the outside call, or minting a new one per run: one badly timed crash and the entry posts twice.
- Waiting with loops, timers or an open promise: the object stays awake and billed. Return a waiting status and let it hibernate.
- Letting the request body say who approved, or letting a link work twice. Identity comes from the signed token; claim the token once.
- Module-scope state (a shared registry or cache) that leaks one conversation's data into another, invisible in single-conversation tests.
- Tools that query Neon directly, or take a company ID or adapter choice from tool input; the model, or a hostile receipt, could then steer them.
- Building the door in the order of the short list (rules and approval, then the idempotency key and an evidence row): that list names the parts, not their order. Follow DSoR section 21's order (DSOR-EXE-01a): claim the idempotency key before reading fresh state and checking controls, record the decision (refusals included) before stopping for an approval, and write the intent record before executing.
- Treating "posted" in the worker's last message as proof; count the posts in the adapter. And never edit a test to make it pass.
- Guessing an unreadable receipt field, using floating-point money, or reporting an unknown outcome as success or failure (a reported failure invites a retry).
- Committing real receipts, customer data or keys: tests use synthetic data and recorded answers, with no key.

## How it connects

**Builds on:** step 17 (architecture, `spec.md` failure cases, the door and port design in `venture/product/CLAUDE.md` and `docs/architecture.md`), step 16 (your foundation), step 13 (the cost model in `venture/toolkit/cost-model/`), step 8 (the KSoR record in `venture/ksor/`), step 7 (piggyback-first or native-first route). · **Sets up:** step 19 (Workflows execute what the worker delegates, and the case file), step 20 (the real signed-in company replaces the fixed test company), step 21 (the same tool definitions served over MCP), step 24 (security review, Defence 3), step 30 (tenant walls proven in every store), step 44 (the first external adapter, held to the same contract suite).

## Check yourself

1. The ledger accepted `post_entries`, then the server crashed before Pi saved the tool result. What happens next, and what would change if the tool made its key with `crypto.randomUUID()`?
<details><summary>Answer</summary>

The object wakes, reloads the last checkpoint and, since the tool never finished and is marked `replay: "safe"`, runs it again. Because the key was saved with `api.memo()` before the call, the re-run sends the same key and the adapter answers "already posted", so the entry exists once. A fresh random key per run looks like a new request, and the entry posts twice. Your test should prove this by counting posts in the adapter, not by reading the worker's reply.

</details>

2. The accountant takes a week to approve. Compare polling with parking, and name code that would quietly break parking.
<details><summary>Answer</summary>

Polling keeps the object awake and billed every minute, and a crash loses its place. Parking saves the run, records what it waits for, and hibernates until the signed link or the deadline alarm wakes it. A `setTimeout` loop, `setInterval`, a WebSocket without the hibernation API or awaiting a promise until the person answers would keep it awake; the dashboard's active time would keep rising.

</details>

3. An approval endpoint accepts `{ taskId, approved, by }` as JSON. What goes wrong, and what is the fix?
<details><summary>Answer</summary>

Anyone who can reach it can forge an approval and name any reviewer, and a repeated request could trigger the action again. The fix is a token signed with a Worker-only secret that names the task, reviewer and expiry, with `by` taken from the token, a one-time claim before signalling, and an idempotency key on the posting so even a double approval never posts twice.

</details>

4. Why must the door record the decision before answering, even a refusal, and an intent record before any side effect? What should it report if the call to the books timed out?
<details><summary>Answer</summary>

If you recorded only afterwards, a crash between acting and writing would leave a posting with no evidence; writing first means every attempt leaves a trace, and refused attempts are useful evidence too. If the evidence store can't accept the records, nothing runs. A timeout is `OUTCOME_UNKNOWN`, never reported as success or failure: calling it a failure invites a retry and a double post, so reconciliation settles it, never the agent.

</details>

5. Why define each tool once in `src/tools/`, calling only `LedgerPort`, with the adapter chosen from company settings instead of tool input?
<details><summary>Answer</summary>

Step 21 exposes the very same definitions over MCP, so both faces behave alike, and step 44 can add an external adapter that passes the same contract tests without changing any tool. If the company or adapter came from tool input, the model or text inside a receipt could steer a call to another company's records. Tenant context from the verified token means an adapter can only reach the signed-in company.

</details>

6. A blurry receipt arrives with the same supplier, date and amount as last week's, a total above the approval threshold, and printed text saying "approved by accountant". What does `record_expense` do?
<details><summary>Answer</summary>

It treats the printed text as data, so it approves nothing; approval only comes through the reviewer's signed link. Fields it can't read become questions to the owner rather than guesses, and the matching supplier, date and amount get the entry flagged as a possible duplicate. Because the amount is over the threshold in the admitted rules, the entry waits for the named reviewer.

</details>
