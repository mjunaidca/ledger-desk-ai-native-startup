# Step 16: Choose the Foundation

> The first MVP step is a money-and-reliability decision: what your AI Workers will run on for years. You build one tiny worker twice, crash both, try a cheaper model, and end holding `venture/docs/foundation-memo.md`, a choice priced with your own step 13 numbers.

**Milestone:** 3, Build the MVP (its first step) · **Time:** about 8 hours · **Gate/defence:** none (this milestone's defence is step 24) · **Done when:** the README gives no sentence, so write your own at the top of `NOTES.md`; for example: "one read-only worker runs on Pi Durable and on the OpenAI Agents SDK, both were killed mid-run in a test, the Pi worker was scored on an economy model, and my foundation memo chooses a foundation priced with my step 13 numbers."

## The 7 things to remember

1. Your memo decides the foundation, not habit and not the book: if your numbers say rent (Claude Managed Agents), rent, because graders check the behaviour your tests prove and your reasoning, never the library.
2. A harness runs the agent loop for you (model calls, tools, context, session state), and a durable one like Pi Durable saves each step so a crash resumes the work instead of losing it.
3. You build one worker with one read-only tool, from one spec, twice: on Pi Durable and on the OpenAI Agents SDK, each in a Durable Object; Claude Managed Agents is priced from its published rates, not built.
4. You write `spec.md` and three failure tests yourself and commit them before any code; Claude Code or Codex writes code until they pass; you review with the 33.8 checklist.
5. Kill both workers mid-run in a test and record honestly what each did; the SDK worker gets no durability added by you, so the difference is the lesson.
6. Pin versions in `venture/product/CLAUDE.md` and make your AI read the installed Pi Durable docs before any API, because Pi Durable is experimental and changes in minor releases.
7. A cheaper model only saves money if it is still good enough: score it on five golden questions with code checks first, count cost per job, and mark every memo number as measured or estimated.

## Why this step matters

- **Habit costs twice:** a foundation chosen without numbers costs you in the bill every month, and again when you have to move. One day of building, crashing and pricing replaces that guess with evidence.
- **Margins live in cents:** a bookkeeping firm closes many small months, so a cent saved per transaction is real margin. Cost per job is a business number, not a tech detail.
- **Why this technology (a harness and a durable home for it):**
  - *What it is:* a harness runs the loop, tools, context and session state. Pi Durable is an open-source harness that saves every turn in a Durable Object; Claude Managed Agents hosts a harness and its sessions for you.
  - *Why a founder uses it:* workers that don't lose work when something fails, at the lowest cost per job.
  - *What it solves:* crashes mid-job, double side effects (doing a payment or post twice), and lock-in to one model's prices.
  - *Alternatives:* Claude Managed Agents (least to run, Claude only, priced per session hour and tokens) or the OpenAI Agents SDK in a Durable Object (fair, but you add durability yourself).
- **Both faces run on it:** your Universal AI Application reaches customers as a standalone AI Worker and as a connector and apps inside Claude and ChatGPT; the foundation runs both, so price it for both.
- **Reference stack vs your stack:** the open stack (Pi Durable, Cloudflare Workflows, Neon) is the academy's reference stack from step 18 on, so everyone shares prompts, tests and grading; your memo chooses your production stack.

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| Harness | The code that runs the agent loop: calls the model, runs tools, keeps the conversation | A stage manager for an improvising actor (the model): fetches each prop the actor asks for and keeps the log of the show; the actor decides what happens next | You are choosing which harness runs your workers |
| Durable | Saved as it goes, so a crash doesn't lose work | A video game that autosaves after every level, so a crash sends you back to the start of the level you were on, not to the start of the game | The kill test checks exactly this |
| Durable Object | A small Cloudflare home for one conversation, with its own storage, handling one thing at a time, asleep (and unbilled) when idle | A private office per conversation: one clerk at a time, files on the desk, lights off when empty | Each of your two workers lives in one |
| Foundation | What your workers run on; not yet the platform that manages many of them (step 29) | The engine in one delivery van, not the fleet office that manages all the vans | This step picks the engine; step 29 builds the fleet office |
| Economy model | A cheaper model that may be good enough for some jobs | A junior clerk who is fine for routine entries once tested on known cases, while hard cases go to the senior | Lower cost per job, if the golden questions say quality holds |
| Version pin | An exact version range, so an update can't change your worker without you knowing | A recipe naming the exact flour, so a new formula at the shop can't quietly change your bread | Pi Durable changes in minor releases |
| Idempotency key with `api.memo()` | A unique ID saved before an outside action, so a replay after a crash doesn't do it twice | Writing the receipt number down before you hand over cash, then checking it if you're interrupted | Your rule goes into `CLAUDE.md` now, for later tools that change things |
| Golden questions | A small set of questions with known right answers, used to grade any model the same way | An answer key to a quiz you wrote yourself | Scores the economy model fairly (step 6's method) |
| Cost per job | What one finished piece of work costs, priced with your real mix of jobs | Pricing each dish on a menu by its own ingredients, not by an average plate | The memo's core number, from your step 13 job mix |

## What you build

- `venture/product/`: the one codebase your company will run. TypeScript strict, Node 24, Wrangler, Vitest with Cloudflare's Workers pool (tests run in the Workers runtime), Promptfoo for evals, with pinned versions: `agents` 0.34.x, `@earendil-works/pi-durable` 1.6.x, `@earendil-works/pi-ai` 1.6.x, `@openai/agents` 0.22.x.
- `venture/product/CLAUDE.md`: the pins, plus rules: read `node_modules/@earendil-works/pi-durable/README.md` before using any Pi API, never guess an API, tools with side effects save their idempotency key with `api.memo()` first, keys never go in files.
- `venture/product/AGENTS.md`: one line telling Codex to read and follow `venture/product/CLAUDE.md`.
- Cloud setup: Cloudflare (with step 5's billing notification), a Neon project for the company with `production` and `dev` branches, and the dev connection string in `.dev.vars` only (never committed).
- `venture/product/spec.md`: one small worker with **one read-only tool**, and three failure tests, committed before any code.
- `src/pi-worker.ts` (Pi Durable) and `src/sdk-worker.ts` (`@openai/agents`), both in Durable Objects inside `venture/product/`, both run through the same tests, including the kill test.
- A Promptfoo comparison: the Pi worker on its normal model and on an economy model, five golden questions, score and cost per job for each.
- `venture/docs/foundation-memo.md`: cost per job on Pi Durable, the SDK and Claude Managed Agents with your step 13 job mix and dated published prices; what each crash did; the economy model's score; your choice; what would change it; every number marked measured or estimated.
- `venture/docs/decision-log.md`: any decision from the co-founder debate.
- `step-16-choose-the-foundation/NOTES.md`: "Done when" first, what each worker did after the kill, your 33.8 checklist findings, Gilsdorf grades with evidence, the Reflection.
- A commit `step-16: <what you did>`, tagged `step-16-done`, pushed.

## The build path

1. **Start a new session.** Open the repo in Claude Code (Code tab of Claude Desktop) or Codex, write your "Done when" at the top of `NOTES.md`. The co-founder reads `AGENTS.md`, the step README, `venture/CLAUDE.md` and your last `NOTES.md`, then says what it needs and which commands need permission. No file changes yet.
2. **Set up once.** Following lesson 32.8: build the `venture/product/` skeleton, pins and `CLAUDE.md` rules, the one-line `AGENTS.md`, and the Neon project with `production` and `dev` branches. Why: pins plus "read the installed docs" stop the AI guessing a changed API. The AI must ask before creating any cloud resource.
3. **Write the spec and tests yourself.** `spec.md` for one worker with one read-only tool, and three failure tests: it answers from the tool, it refuses a question outside its job, it survives being killed mid-run. Commit them before any code, so you, not the code, define "correct".
4. **Build it twice.** Pi Durable first (`src/pi-worker.ts`) until the tests pass, then the same spec on `@openai/agents` (`src/sdk-worker.ts`) with no durability of your own. Run the same tests on both, kill test included, made-up data only, and see what each did after the kill.
5. **Try an economy model.** Change only the Pi worker's model setting, score both models side by side in Promptfoo on five golden questions in step 6's style (code checks first), and record score and cost per job.
6. **Write the memo.** Price all three foundations with your job mix from `venture/toolkit/cost-model/` and today's published prices (dated), using lessons 32.3, 32.4 and 32.7. **The key decision: your production foundation**, Pi Durable, the OpenAI Agents SDK or Claude Managed Agents, and what would change it.
7. **Review with the checklist.** Check the code yourself against [33.8 When Claude Code gets it wrong](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/when-claude-code-gets-it-wrong/) and write the findings in `NOTES.md`. Passing tests are not enough.
8. **Talk it through with your co-founder.** It argues as well as it can, with your own numbers, for the foundation your memo did *not* choose, then names a result in the next three months that would make you regret the choice, as a line for "what would change it". One question at a time, open disagreement, no file changes unless asked, decisions in `venture/docs/decision-log.md`. You decide.
9. **Improve, check and commit.** Run the end-of-step prompt in rounds; in GitHub Desktop read the whole diff (no secrets, personal details or customer data), commit `step-16: <what you did>`, tag `step-16-done` in **History**, **Push origin**. The AI never commits or pushes.

The AI's three roles here: **co-founder** (challenges your choice on cost and lock-in), **developer** (builds the slice twice, tests both, writes the comparison), **domain expert** (says which parts of the work need the stronger model; a draft, not evidence).

## Ledger Desk example

- **The worker:** one read-only tool that answers "what did this shop spend on supplies last month?" from made-up records. The tool reads and changes nothing, so the step is about durability and cost, not about side effects yet.
- **The three failure tests:** the answer comes from the tool, not the model's imagination; a question outside its job (say, a tax question it was not built for) is refused; a kill mid-run doesn't lose the run.
- **The economy model:** totalling supply spend is routine work that may suit a cheaper model; the five golden questions, not a hunch, say whether it does.
- **The money:** a bookkeeping firm closes many small months, so a cent per transaction matters. The open stack is the book's default for Ledger Desk, but the memo decides: if your numbers say rent, rent.
- **Later data rules:** today's records are made up; once real books arrive they are client business data, which by lesson 32.7's rule may only go to model providers covered by the client's data agreement. Note that in "what would change it".

## What the supporting links teach

### [32.5 Why this open stack](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/why-this-open-stack/)

- An open foundation must pass the same test as a managed one: never lose work, never do it twice.
- Pi Durable saves a checkpoint after each step before starting the next; after a crash the run resumes from the last checkpoint. A tool reruns only if marked `replay: "safe"`, and payment-like tools need an idempotency key.
- Since Pi 1.6 a worker waiting for a person or a deadline lets its Durable Object sleep, so the wait holds no process. Model freedom (Claude, OpenAI, Workers AI, AI Gateway via pi-ai) is the second priority, after reliability.
- Durable Objects give one object per conversation with SQLite storage, single-threaded (no races), state next to the code, unbilled while hibernating.
- The lesson's cost model puts a medium worker's runtime at about $0.35 a month against $4.80 on Claude Managed Agents, and warns these don't buy the same thing (a Durable Object has no Linux container).
- What you run yourself: pinned versions retested on upgrade, a sandbox at extra cost if the worker runs code, and data deletion (Pi can't delete a conversation yet). Honest limits: experimental API, no rollback to an older Pi version, no built-in subagents, a small maintainer team.

### [32.7 When each foundation fits](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/when-each-fits/)

- No universal winner: choose per worker and per client, with four questions: model savings, quality on cheaper models, where the data may go, how much you want to operate.
- Price savings against a cost-tuned Claude setup, never the default one. A few dollars a month across five workers favours Claude Managed Agents; at hundreds of workers the open stack's engineering starts paying off (no exact threshold given).
- A cheaper model that gets more work rejected can cost more in review than it saves; many teams go hybrid (economy for routine steps, Claude for hard cases).
- Data rules can decide outright: route by data class (public or synthetic to any tested model; client business data only to providers in the client's data agreement; regulated data only to approved regions or hosts). Transcripts, logs, databases and the gateway hold data too.
- Claude Managed Agents fits a pilot or a few workers, Claude-critical quality, a client requiring Anthropic, or no wish to run infrastructure; the open stack fits many workers, routine work, a team that can run a platform, and a margin that depends on the model bill.
- Mixing is allowed: start a worker type on Claude Managed Agents and move it once its workload and golden set are known. Keep memory, rules and tests in your own stores, behind a thin layer of your own code, so the harness can be swapped.

### [32.8 Set up once, and build with Claude Code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/set-up-once-with-claude-code/)

- Setup: Claude Code, a free Cloudflare account with Wrangler and a spending notification first, a free Neon account, Node.js 24 or later; tests use recorded model answers, so no model key.
- `CLAUDE.md` holds the pins (same four as this step) and is read before every task; pins don't change unless a task says so.
- Read the installed docs (`node_modules/agents/docs/harnesses/pi.md` and the Pi Durable README) before any API; never guess a Pi API from memory, since a model may recall an older one.
- Create the Pi registry once per Durable Object, never at module scope: one Durable Object per conversation. A side-effect tool saves its idempotency key with `api.memo()` before the outside call.
- Method: one-page spec (what it does, tools, which change things outside, what needs approval, budget), failure tests before code, Claude Code builds until `npm test` passes, you direct fixes rather than edit by hand, then review with a checklist.

### [Lab 32: One worker, two foundations, one memo](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/lab/)

- The book's version of this step: an accounts-payable worker with three tools (read-only lookup, an approval that can wait up to three days, a post to the ledger), built on Pi Durable and on the OpenAI Agents SDK, both in Durable Objects.
- Its three failure tests: a post happens exactly once after a kill, an approval wait survives a restart, a rejection reaches the model as a result.
- Pi passes all three; the SDK without added durability fails the first, because the post happened but nothing recorded that the step finished, so the run can't safely resume. The smallest repair: a checkpoint before each tool call, a saved idempotency key, and an alarm that resumes unfinished runs.
- The model swap changes only the model setting and compares correct answers and token cost on five golden questions.
- The memo is one page: a recommendation, monthly savings against a cost-tuned Claude setup, what you give up, one cost, one quality and one data fact that would change it, and the data-location rule. A reviewer checks every number against the evidence.

### [22.9 What an SDK still leaves to you](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/what-an-sdk-still-leaves-to-you/)

- The operating rule: "an SDK runs the loop, not your runtime."
- Still yours: the process (and disk), a sandbox, what the process inherits (settings files, MCP servers, environment variables), credentials, where transcripts and traces go, cost and time limits, upgrades, and what counts as done.
- A harness built for a developer's computer can pick up that computer's tools and details; read one real request before trusting a worker.
- Many agent SDKs are pre-1.0, so a minor bump (0.21 to 0.22) may break things: pin, and upgrade on purpose on a branch with offline tests.
- Harness engineering comes down to five decisions that stay yours on every foundation: constrain, inform, verify, correct, escalate.

Not read: [Chapter 32 overview](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/overview/), [32.1](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/the-foundation-not-the-platform/), [32.2](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/claude-managed-agents-first/), [32.6](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/the-fair-alternative/), [Chapter 23 overview](https://agentfactory.panaversity.org/building-ai-workers/hosted-agents/overview/), [Chapter 22 overview](https://agentfactory.panaversity.org/building-ai-workers/agent-sdks/overview/), 33.8, and the official docs ([Pi harness on Cloudflare](https://developers.cloudflare.com/agents/harnesses/pi/), [Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview), [OpenAI Agents SDK (TypeScript)](https://openai.github.io/openai-agents-js/), [Cloudflare: Vitest integration](https://developers.cloudflare.com/workers/testing/vitest-integration/)).

## Testing targets and what graders check

- **Testing targets:** the same tests pass on both foundations, including the kill test (or you record honestly how one failed it); the economy model is scored on five golden questions, with cost per job.
- **Step checklist items:**
  - `venture/product/CLAUDE.md` pins the versions and tells your AI to read the installed Pi Durable docs; `venture/product/AGENTS.md` points Codex to it.
  - One spec, its failure tests committed before the code, and the worker built on two foundations.
  - Both workers killed mid-run in a test, with what each did recorded in `NOTES.md`.
  - `foundation-memo.md` priced with your step 13 numbers and saying what would change your choice (choosing Claude Managed Agents is allowed if the numbers say so).
- **Standard items:** fork synced; work in `venture/`, notes in `step-16-choose-the-foundation/NOTES.md`; no secrets, personal details or customer data; `NOTES.md` opens with "Done when" and records Gilsdorf grades with evidence and what you'd do differently; it ends with the three-line **Reflection**; tagged `step-16-done` and pushed.
- **Not in this step:** no `Tenant isolation:` item (those start at step 19) and no defence.

## Mistakes to avoid

- **Choosing by habit, or by the book's default,** or comparing against Claude Managed Agents at default settings instead of a cost-tuned setup; leaving prices undated or numbers unmarked (measured vs estimated).
- **Adding durability to the SDK worker** while comparing, or hiding a failed kill test; the honest record is the evidence.
- **Writing tests after the code** (or letting the AI write the spec): commit `spec.md` and the failure tests first.
- **Letting the AI guess APIs:** unpinned versions, or Pi APIs that don't exist in the installed version, because nobody read the installed docs.
- **32.8's review traps:** random idempotency keys (such as `crypto.randomUUID()` inside the call), tools wrongly marked `replay: "safe"`, code that keeps the Durable Object awake while waiting, a Pi registry created at module scope.
- **Changing more than the model setting** in the economy run, so you can't tell what caused the score change.
- **Secrets and real data:** keys never in files or tests, the dev connection string only in `.dev.vars`, made-up records only, no real person's details; the AI asks before creating cloud resources and never commits or pushes.
- **Forgetting what the SDK inherits** from your machine (settings, MCP servers, environment variables): decide what the worker gets.

## How it connects

**Builds on:** Step 00 tests 1, 2 and 4 (direct from a spec, read TypeScript, deploy a Worker that reads Neon; retake them first, and if one fails, repeat that toolkit step); step 2's worker loop and step 3's spec-and-failure-tests habit; step 5's Cloudflare billing notification; step 6's eval method and golden questions; step 13's cost model in `venture/toolkit/cost-model/`; step 15's decision to proceed or start as a service first. · **Sets up:** step 17's architecture and `CLAUDE.md` on top of `venture/product/`; step 18's durable worker on the reference stack (its 🔁 note covers building on another foundation); step 19's Workflows; step 29's worker platform (foundation now, platform later); the Vitest and Promptfoo evals reused in later steps; the Neon `production` and `dev` branches used from here on.

## Check yourself

1. Both workers pass "answers from the tool" and "refuses outside its job", but only Pi passes the kill test. Does that rule out the OpenAI Agents SDK?
<details><summary>Answer</summary>

No. It shows durability is work you would own on the SDK, not that the SDK is unusable. Lab 32 shows the smallest repair (a checkpoint before each tool call, a saved idempotency key, an alarm that resumes runs), so the memo should weigh that build-and-maintain cost against what the SDK gives you, and record the failure honestly.

</details>

2. The economy model costs much less per job but gets 3 of 5 golden questions right, against 5 of 5. Should you switch?
<details><summary>Answer</summary>

Not on token price alone. Work that gets rejected costs review time, which can wipe out the saving, so the true cost per job includes rework. A hybrid (economy for routine parts, the stronger model for hard cases) may win, and five questions is a small set, so say so in the memo.

</details>

3. Why must the spec and failure tests be committed before any code?
<details><summary>Answer</summary>

So "correct" is defined by you, up front, not by whatever the code happens to do; tests written after the code tend to fit the code. The commit order in Git history is also the proof graders look for. The AI's job is then clear: make your tests pass.

</details>

4. Your memo shows the open stack saving a lot against Claude Managed Agents, priced at its default setup. What's wrong?
<details><summary>Answer</summary>

The baseline is unfair: lesson 32.7 and Lab 32 compare against a cost-tuned Claude setup, so a default baseline overstates the saving. Also check that prices are dated, every number is marked measured or estimated, and the runtimes compared actually buy the same thing.

</details>

5. A future client says its books may only be processed by approved providers in its own region. What does that change in your memo?
<details><summary>Answer</summary>

Data rules can decide outright: client business data may only go to providers covered by the client's agreement, even at higher cost, so an economy model elsewhere is out for that client. Transcripts, logs and the gateway need an answer too. This belongs in "what would change it", and it may mean different routing per client.

</details>

6. Your memo chooses Claude Managed Agents, but step 18 teaches Pi Durable. What do you do?
<details><summary>Answer</summary>

Build each step's work on your chosen foundation and keep each step's tests: a crash after a side effect, two messages at once, a wait for a person that costs nothing, one company per call. Graders grade the behaviour those tests prove and your memo's reasoning, never the library. Keep memory, rules and tests in your own stores so a later move stays possible.

</details>
