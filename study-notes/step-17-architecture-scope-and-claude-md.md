# Step 17: Architecture, Scope and CLAUDE.md

> Before Claude Code or Codex writes a line of product code, you decide what the product is: one complete slice, the architecture rules every session must follow, a scope that lets you say no, and a one-page spec with its failure cases. At the end you hold the briefs that every later build step (18 onward) works from, plus written data permission from your pilot customers.

**Milestone:** 3, Build the MVP · **Time:** about 7 hours · **Gate/defence:** none (the next one is Defence 3 at step 24) · **Done when:** the README gives no sentence, so write your own. Suggested: "Done when `venture/product/CLAUDE.md`, `docs/architecture.md` and `spec.md` (8+ expert-checked failure cases), `venture/docs/scope.md` and `data-permission.md` are committed, one feature has been refused by the evidence rule in the decision log, and `step-17-done` is pushed."

## The 7 things to remember

1. A **complete slice** is one outcome a customer pays for, covered end to end, never many outcomes built halfway.
2. Decisions live in files, not in a chat: `venture/product/CLAUDE.md` (under 120 lines, a one-line reason per decision) is read by every session, so the product doesn't drift.
3. **One core, two faces:** the standalone worker (step 18) and the MCP connector and apps (steps 21 and 37) run in the same Worker, call the same core and never duplicate a rule.
4. The three records: the **KSoR** knows (the only source of the expert's rules, `venture/ksor/`), the **SSoR** tracks (one case file per matter), the **DSoR** acts (the governed door: one port in `src/dsor/`, swappable adapters, and no tool touches customer records except through it).
5. The company always comes from the signed-in user, never from tool input, a document or the model.
6. `scope.md` says what the MVP does, what it deliberately doesn't, and an **evidence rule**; you prove it works by refusing one real feature idea and logging why.
7. You write `spec.md` and its 8+ failure cases yourself, with your expert, before any product code; Claude only reviews it, because a rule the spec doesn't state is a rule no test checks.

## Why this step matters

- Claude Code or Codex builds whatever you ask, as fast as you ask. Without written architecture, each session makes its own choices and the product drifts.
- Without a written scope, every good idea gets built and the MVP never ships. A complete slice held to a scope puts a real product in front of real users in weeks, not months.
- **Trap 1, agentic technical debt:** code written fast by sessions that each made sensible local choices that don't fit together. Defence: the architecture in `CLAUDE.md`.
- **Trap 2, zero-friction scope creep:** when building costs nothing, everything gets built. Defence: `scope.md` with an evidence rule for anything new.
- This step writes the briefs every later build step uses. Writing both faces into the architecture now means a rule is written once, in the core, and a new AI app later is a new door, not a rewrite.

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| Complete slice | One job a customer would pay for, done from start to finish | A new restaurant opening with one dish it cooks perfectly, start to plate, instead of a menu of half-cooked ones | It is the only thing the MVP builds; everything else waits for evidence |
| Architecture decision | A choice about how the product is built, written down with its reason | A building code: every builder who arrives on site follows the same written rules | Stops each AI session from inventing its own patterns (agentic debt) |
| Evidence rule | What users must show before something joins the scope | A shop that stocks a new item only after three customers ask for it unprompted | Turns "no" from an opinion into a rule you can apply and log |
| Spec and failure case | One page that says what "correct" means, plus the situations that must be handled right, written before code | The signed kitchen drawing before the builders start (the book's image): changes after the walls are up cost far more | Claude builds to the spec and tests, so anything left out is never checked |
| One core, two faces | The same product reached two ways, with the same rules behind both | One kitchen serving a dining room and a delivery window: same recipes, two hatches | The worker (face 1) and the MCP connector (face 2) can never disagree |
| KSoR, SSoR, DSoR | Approved knowledge (knows), case files (tracks), governed door (acts) | The book's restaurant: the recipe book, the order tickets on the rail, the cashier who checks every slip before opening the till and keeps a copy | You must name all three for your slice in `architecture.md` |
| Port and adapters | One fixed interface in your code, with a swappable translator behind it for each system that holds the customer's records, your own Neon store included | A travel plug adapter: your charger keeps one plug; the adapter fits each country's socket | The same tools serve a customer on your Neon store, QuickBooks or Xero |
| Ownership line | The boundary between what the host AI apps own (the chat, the model) and what you own (everything from the faces down) | A shop inside a shopping mall: the mall owns the corridors and foot traffic; you own your shelves, till and customer list | Rules, records and customers must sit on your side of the line |
| Workflow or agent | A step whose order code decides, versus a step where the model decides what happens next | A train on rails versus a taxi driver choosing the route | Decide per step which parts of the slice need judgment and which are fixed |
| Session log | A record of each AI session: its goal, what changed, what was decided | A ship's logbook, so the next watch doesn't rely on anyone's memory | Every session starts from files, not from a long, drifting chat |

## What you build

In `venture/product/`:

- `CLAUDE.md`, grown from step 16: the slice; the architecture as one core with two faces (shared core: the tenant module, Neon for records, one Workflow per business process, the role contract and replay-safe side effects; the three records: KSoR in `venture/ksor/` from step 8, SSoR one case file per matter, DSoR one interface for the customer's own records; face 1, the standalone worker, one Durable Object per conversation; face 2, the MCP connector and its apps from step 21, same Worker, same core); the company always from the signed-in user; dependencies to avoid; trade-offs accepted; the commands to run; a "never" list.
- `spec.md`: one page for the slice: the job, inputs, tools, approvals (by signed link, and on a screen in Claude or ChatGPT), outputs, and at least eight failure cases.
- `docs/architecture.md`: the product on the four layers of the Universal AI Application, plus a table onto the book's six (channels, runtime, memory, KSoR, SSoR, DSoR). It covers the channels customers use, what each face does, the tools, skills and rules in the core, how trust is checked on every call, and which accounts hold the data. Every part is marked "slice" or "later" with the step that builds it. It names the KSoR rules the slice uses, what one SSoR case file holds, and the DSoR door's operations, checks, slice adapter (your own Neon store) and the customer systems that may come later.
- `docs/sessions/template.md` (what each session reads first, its goal, its "done when", what it records) and an empty `docs/sessions/log.md`.

In `venture/docs/`:

- `scope.md`: what the MVP does, what it deliberately doesn't (at least five tempting features, each with why it waits), and the evidence rule.
- `data-permission.md`: the data the slice touches, why, where it is stored, who can see it, how long it is kept, a short permission request, and redacted copies of pilot customers' written permission (or the requests still pending).
- `decision-log.md`: the refused feature and its reason, plus decisions from the co-founder talk.

Also: `step-17-architecture-scope-and-claude-md/NOTES.md` (your "Done when" sentence first, then what you did, Gilsdorf grades with evidence, what you'd do differently, and the three Reflection lines last). Commit `step-17: <what you did>`, tag `step-17-done`, push.

## The build path

1. **Start a new session.** Write your "Done when" at the top of `NOTES.md`. The opening prompt has the co-founder read `AGENTS.md`, the step README, `venture/CLAUDE.md`, `venture/product/CLAUDE.md` and last step's notes, then say what the step asks of each of you and which commands need your permission. No file changes yet.
2. **Choose the slice (the step's key decision).** Claude reads `idea-gate.md`, `solution-concept.md`, `review-contract.md` and the expert's approved rules in `venture/ksor/`, then offers three candidate slices: what each includes, leaves out, and whether a pilot customer would pay for it alone. You choose.
3. **Write the architecture.** Claude grows `venture/product/CLAUDE.md` with the patterns (one Durable Object per conversation, one Workflow per business process, Neon with forced row-level security, company from the signed-in user, side effects saved with `api.memo` before any outside call, the three records, the DSoR port in `src/dsor/`), dependencies to avoid, trade-offs, commands and a "never" list, each with a one-line reason, under 120 lines. Then it drafts `docs/architecture.md` from `docs/universal-ai-application.md` and flags four smells: a rule in only one face, a rule anywhere but the KSoR, memory deciding anything, a customer record only inside a chat. It shows you the draft first.
4. **Write the scope.** Claude drafts `scope.md`, then applies the evidence rule to one of your own feature ideas and logs the decision in `venture/docs/decision-log.md`.
5. **Write the spec yourself.** By hand, with your expert for the rules, at least eight failure cases. Claude only reviews it against lesson 33.2 and `venture/ksor/knowledge/rules/`: missed failure cases a real bookkeeper would meet, and any spec rule that contradicts an approved rule or relies on a draft. It doesn't edit the spec.
6. **Sessions and permission.** Claude creates the session template and empty log, and drafts `data-permission.md` with a permission request for pilots, leaving space for redacted replies and never writing a customer's name.
7. **Talk it through with your co-founder: defend the scope.** Claude plays the co-founder who wants more features and proposes three tempting additions; you argue each out with interview evidence. Anything you can't argue out becomes a question for the pilot. One question at a time, disagreement stated plainly, decisions logged.
8. **Improve, check and commit.** Run the end-of-step prompt in rounds; in GitHub Desktop read the whole diff (no secrets, personal details or customer data), commit, tag `step-17-done` in **History**, **Push origin**.

The three roles: as **co-founder** it asks what you're leaving out and why; as **developer** it writes the architecture, scope and session settings; as **domain expert** it checks the slice is one real piece of work a professional would recognize (a draft, not evidence). Building with Codex? The README links a table mapping each Claude Code setting to its Codex equivalent.

## Ledger Desk example

- **The slice:** one month of books kept and closed for one small shop: transactions in, categorized, matched to the bank, exceptions chased, reports out, signed by the accountant. Not payroll, not tax returns, not a second country: those wait for evidence.
- **The spec** covers the monthly close plus two conversations: **telling** it (an expense in a message with a receipt, which the worker records) and **asking** it (a financial question answered from the books).
- **Eight failure cases:** a duplicate bank line, a refund, a missing receipt, a transaction in another currency, an owner who never answers, the accountant rejecting the close, a crash after posting, two messages at once.
- **The DSoR door** is one interface for the books (accounts, transactions, entries, documents, periods). The slice uses your own Neon store; a customer on QuickBooks or Xero is served later by the same tools through another adapter.
- **The SSoR case file:** one matter is one month's close for one shop (per the guide).
- **Evidence rule example:** three pilot customers asking for a feature unprompted before it is added.

## What the supporting links teach

### [33.2 Write the spec](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/write-the-spec/)

- The spec is where you decide what "correct" means. Claude Code builds to the spec and its tests, so an unwritten rule is never checked.
- The example spec has: Job, Model (set only through the model setting, no model name in tool code), a Tools table (name, changes the outside?, replay behaviour, notes), Approval (a named reviewer's signed, single-use link; a time limit, then flag; a rejection is a normal result the model reads, not an error), Budget (turns and spend per item), Storage, and Failure tests written first.
- Its failure tests mirror yours: killed right after posting means posted exactly once; restarted while waiting means still waiting; approved twice or a forged link means posted at most once and the forgery refused; no answer means no post and a flag; two messages at once are handled one after the other; all tests run from recorded answers with no API key.
- "Changes the outside?" decides which tools need retry protection: "A tool marked safe that is not safe is the most expensive mistake."
- You write the spec; Claude Code writes the failure tests from it with no worker code, so the first run fails because the worker doesn't exist yet. When reviewing the crash test, check that it counts the ledger's posts, not the worker's final message.

### [32.8 Set up once, and build with Claude Code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/set-up-once-with-claude-code/)

- `CLAUDE.md` is read before every task. The example holds pinned versions (changed only by a task that says so), guidance to read the installed Pi Durable docs and never guess an API from memory, and rules.
- Example rules: one Durable Object per conversation; a side-effecting tool is replay-safe only if it saves its idempotency key with `api.memo()` before the outside call; tests use recorded answers and never an API key; not done until `npm test` passes.
- Every build has four steps: spec (you), failure tests first (you), build (Claude Code; you describe what's wrong rather than editing its code), review (you, with a checklist, because passing tests aren't enough).
- Review "never" items: a new random key per run for an outside action, a tool marked replay-safe that isn't, a Pi API missing from the installed version, keeping the Durable Object awake while it waits.

### [27.1 Workflow or agent](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-or-agent/)

- In a workflow, your code holds the plan; in an agent, the model directs its own steps. Decide per step, not per job: split mixed steps until each has one owner (code, the model, or a person).
- Three tests: is the step known before the run (code)? What does a wrong choice cost, and what catches it (cheap or checked: the model; costly and unchecked: a person)? Must the path be identical every time for audit (code)?
- A model-owned step still gets a **stop** (turn limit), a **boundary** (only the tools it needs) and a **check** (code tests what comes back). "Never" is enforced by a boundary: a step with no payment tool can't pay.
- Workflows are predictable but handle only what you planned; agents are flexible but costlier, and early mistakes compound.

### [26.1 Why long sessions drift and bloat](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/why-long-sessions-drift-and-bloat/)

- **Bloat:** the window fills with text the work no longer needs (mostly tool results), and cost grows because each turn re-sends the history.
- **Drift** has two causes: attention (the rule is still there but fades as context grows) and removal (a summary or clean-up dropped it). Rules typed mid-run are history and can be lost; instructions sent whole with every request survive.
- A bigger context window cures neither. Fresh sessions between tasks give better answers at lower cost, which is why step 17 puts decisions in `CLAUDE.md` and a session template.
- Symptoms: forgetting an early rule, repeating a corrected mistake, acting on stale state, longer and vaguer answers. First check whether the rule was still in the request.

### [4.1 Six layers, six verbs](https://agentfactory.panaversity.org/ai-worker-paradigm/the-architecture-in-one-picture/five-layers/)

- Every AI Worker has six layers: channels connect, runtime executes, memory remembers, KSoR knows, SSoR tracks, DSoR acts.
- Channels and runtime are rented, memory sits on the line, and the three records are owned. (That is the book's rented/owned line. The README's ownership line is drawn for your product: you build the runtime as your two faces, so they sit on your side of it; the model they call stays rented.) The human principal sits above (owning the first and final 10 percent); the company's own systems sit below the door and stay the authority on their data.
- Memory points to where to look and never decides; the KSoR wins over memory.
- The worker isn't one box: it is the role contract plus the records it names. Of any product or technique, ask first: which layer is this?

### [The architecture (repo guide)](../docs/universal-ai-application.md#the-architecture)

- Everything below the ownership line is yours, lives in `venture/product/` and deploys as one Cloudflare Worker. The book's runtime is your two faces; the three records sit in your core.
- KSoR: drafts never reach the worker, and answers cite document and version or abstain. SSoR: append-only case files. DSoR: checks who asks and under whose authority, applies the rules, waits for approval, never blindly retries, keeps the evidence.
- Faces are thin: they turn a channel's way of talking into calls to the core.

Not read: [the SSoR tracks](https://agentfactory.panaversity.org/ai-worker-paradigm/the-architecture-in-one-picture/ssor-tracks/), [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), [DSoR, the Data System of Record](https://github.com/panaversity/dsor), [Hexagonal architecture (ports and adapters)](https://alistair.cockburn.us/hexagonal-architecture/).

## Testing targets and what graders check

- **Testing targets:** the spec has at least eight failure cases, checked by your expert; one feature refused by the evidence rule, logged with the reason.
- `venture/product/CLAUDE.md` records the architecture decisions with their reasons.
- `docs/architecture.md` maps the product onto the four layers and the book's six, with both faces calling one core and each part marked slice or later.
- The architecture names the three records: the KSoR rules the slice uses, what an SSoR case file holds, and the DSoR door's operations, checks, slice adapter and the customer systems that could replace it later.
- `scope.md` says what the MVP does and doesn't, with an evidence rule; one idea refused, reason in the decision log.
- `spec.md` has 8+ failure cases, written before any product code.
- `data-permission.md` lists the data, with pilots' written permission (redacted) or the pending requests.
- Standard items: fork synced; work in `venture/`; no secrets, personal details or customer data; `NOTES.md` with "Done when", Gilsdorf grades and the Reflection lines; tagged `step-17-done` and pushed. No pull request to the academy repo. There is no `Tenant isolation:` item and no defence at this step.

## Mistakes to avoid

- Choosing a slice that is several outcomes built halfway, or one no pilot would pay for on its own.
- Letting Claude write the spec. You write it by hand with your expert; Claude only reviews. No product code before the spec.
- The four architecture smells: a rule in only one face, a rule anywhere but the KSoR, memory deciding anything, a customer record only inside a chat.
- Letting a tool call the database or a vendor API directly instead of the DSoR door, or taking the company from tool input or the model. Don't depend on a DSoR package: only the specification exists.
- A bloated `CLAUDE.md` (keep it under 120 lines and link to longer docs), or decisions left in chat, where drift loses them.
- An evidence rule you never apply. Cheap building is no reason to add a feature.
- Privacy and evidence: never a customer's name in `data-permission.md`, only redacted replies, and never invented permission. If it's pending, show the request you sent. Fabricated evidence fails a step outright.
- Treating Claude's domain knowledge as evidence. A qualified professional checks anything a customer relies on.

## How it connects

**Builds on:** step 16 (the foundation choice and the first `venture/product/CLAUDE.md`); step 8 (the expert's approved rules in `venture/ksor/`); the idea-gate files (`idea-gate.md`, `solution-concept.md`, `review-contract.md`); your interviews (evidence for defending the scope); `venture/docs/decision-log.md`.

**Sets up:** step 18 builds face 1 and the DSoR door (native and fake adapters) from this spec and its failure cases; step 19 builds the SSoR case files and Workflows; step 20 builds the customer door and tenant isolation; step 21 builds face 2, the MCP connector; steps 22 and 37 add the MCP Apps and step 23 long work in the chat; step 24's security review (Defence 3) reads this architecture; step 26 relies on the data permission; step 44 builds the first external adapter (QuickBooks or Xero). Every later session starts from the session template.

## Check yourself

**1.** Your three candidate slices are "categorize transactions for many shops", "the full monthly close for one shop" and "answer any finance question". Which is a complete slice, and why?

<details><summary>Answer</summary>

The full monthly close for one shop: it is one professional outcome a customer pays for, carried end to end and signed by the accountant. Categorizing alone is half a job that nobody pays for by itself, and "any question" has no boundary, so it can never be covered completely or tested against failure cases.

</details>

**2.** One pilot customer asks for payroll. Your evidence rule needs three pilot customers asking unprompted. What do you do, and where does it show?

<details><summary>Answer</summary>

Refuse it for now. The rule isn't met, so you log the decision and the reason in `venture/docs/decision-log.md`. That logged refusal is exactly the testing target, and it shows the scope is a rule rather than a mood.

</details>

**3.** Why must the WhatsApp worker and the MCP connector answer "who may see the books" from the same core instead of each keeping its own check?

<details><summary>Answer</summary>

Two copies of a rule drift apart, and then the same question gets different answers depending on the door used. That is the first smell the architecture prompt flags. With one core, you fix and test the rule once, and a new AI app becomes a new door, not a rewrite.

</details>

**4.** What goes wrong if a tool writes a journal entry straight into Neon instead of going through the DSoR door?

<details><summary>Answer</summary>

It skips the checks every action must pass (identity, authority, rules, approval) and leaves no evidence of what was checked and done. It also ties the tool to one store, so a customer on QuickBooks or Xero would need different tool code. The door exists so tools never touch a database or vendor API directly.

</details>

**5.** Take the failure case "a crash after posting". What should the spec say, and why must you write it rather than leave it to Claude?

<details><summary>Answer</summary>

The spec should say the entry is posted exactly once in your own Neon store after a restart: the posting tool changes the outside world, so it saves its idempotency key with `api.memo` before the outside call. The test must count the ledger's posts, not the worker's final message. Claude builds to whatever the spec says, so if you never state this rule, no test checks it and no review catches it.

</details>

**6.** Midway through a long session you told Claude "always take the company from the signed-in user". Why isn't that enough?

<details><summary>Answer</summary>

Rules typed mid-chat are just history. Compaction can remove them, or they get less attention as the context grows, which is drift. They also vanish when the next session starts fresh. In `venture/product/CLAUDE.md` the rule is loaded whole in every session, and a cross-tenant leak fails a step, so this rule needs a permanent home.

</details>
