# Step 17: Architecture, Scope and CLAUDE.md

Before Claude Code or Codex writes your product, you decide what it is. In this step you define the first complete slice: one professional outcome a customer pays for, covered completely, end to end. You write down the architecture decisions (patterns, dependencies to avoid, trade-offs you accept) in `venture/product/CLAUDE.md`, so every session follows them. You write a scope document that says what the MVP does, what it deliberately doesn't, and what user evidence would justify adding something. You write the one-page spec and its failure cases. And you get written permission from your pilot customers for the data the slice will touch.

> 🚀 **For your venture:** Ledger Desk's first slice is one month of books kept and closed for one small shop: transactions in, categorized, matched to the bank, exceptions chased, reports out, signed by the accountant. Not payroll, not tax returns, not a second country. Those wait for evidence.

> ✨ **Your Universal AI Application:** write both channels into your architecture now: the standalone AI Worker that does the work (step 18) and the MCP connector and apps that bring it inside Claude and ChatGPT (steps 21 and 37). One worker, one set of rules, two doors. See [where this fits in the architecture](../docs/universal-ai-application.md#the-architecture).

**Time:** about 7 hours.

## Learn first

- [33.2 Write the spec](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/write-the-spec/). The one-page spec and its failure cases, as Part IV writes them.
- [32.8 Set up once, and build with Claude Code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/choosing-the-foundation/set-up-once-with-claude-code/). What goes in `CLAUDE.md`, and why.
- [27.1 Workflow or agent](https://agentfactory.panaversity.org/building-ai-workers/agent-architecture/workflow-or-agent/). Which parts of your slice need a model's judgment, and which are fixed steps.
- [26.1 Why long sessions drift and bloat](https://agentfactory.panaversity.org/building-ai-workers/context-engineering/why-long-sessions-drift-and-bloat/). Why decisions live in files, not in a long chat.
- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the MVP stage: defining your architecture before you build, and defining and enforcing your MVP scope.

- [4.1 Six layers, six verbs](https://agentfactory.panaversity.org/ai-worker-paradigm/the-architecture-in-one-picture/five-layers/). The book's architecture of every AI Worker: channels, runtime, memory, and the three governed records you map your product onto. Then [the SSoR tracks](https://agentfactory.panaversity.org/ai-worker-paradigm/the-architecture-in-one-picture/ssor-tracks/) for case files.

**Official docs:**

- [DSoR, the Data System of Record](https://github.com/panaversity/dsor). The specification for the governed door: one fixed pipeline of identity, authority, rules, approval and evidence for every action. Its reference code is not written yet, so you follow the specification, not a library.
- [Hexagonal architecture (ports and adapters)](https://alistair.cockburn.us/hexagonal-architecture/). Alistair Cockburn's original description of the pattern behind the door's port and adapters.

## Why this step matters

Claude Code or Codex builds whatever you ask, as fast as you ask. Without written architecture, each session makes its own choices and the product drifts. Without a written scope, every good idea gets built, and the MVP never ships. A complete slice, held to a scope, is what lets you put a real product in front of real users in weeks, not months.

## The trap to avoid

Two traps, both named in the playbook. **Agentic technical debt**: code written fast, by sessions that each made sensible local choices that don't fit together. **Zero-friction scope creep**: when building costs nothing, everything gets built. Your defence against both is in files: `CLAUDE.md` for the architecture, and a scope document with an evidence rule for anything new.

## What you will learn

- Choose the first complete slice: one outcome, covered completely
- Write architecture decisions that Claude Code or Codex follows in every session
- Write a scope with a rule for what gets added, and use it to say no
- Write a one-page spec and its failure cases, Part IV's way
- Get written permission for the data your pilot will touch

## What you will build

In `venture/product/`:

- `CLAUDE.md`, grown from step 16: the slice; the architecture as **one core with two faces** (the shared core: the tenant module, Neon for records, one Workflow per business process, the role contract and replay-safe side effects; the book's **three records**: the KSoR (your expert's approved rules in `venture/ksor/`, from step 8), the SSoR (one case file per matter) and the DSoR, the **governed door**, one interface in the core for the customer's own records (for Ledger Desk, the books: accounts, transactions, entries, documents, periods), so the tools never talk to a database or a vendor API directly and a customer on QuickBooks, Xero or your own ledger is served by the same tools; face 1, the standalone worker with one Durable Object per conversation; face 2, the MCP connector and its apps from step 21, in the same Worker, calling the same core and never duplicating a rule); the company always from the signed-in user; dependencies to avoid; trade-offs accepted; the commands to run; and a "never" list.
- `spec.md`, one page for the slice (for Ledger Desk, the monthly close plus its two conversations: **telling** it, an expense in a message with a receipt that the worker records, and **asking** it, a financial question answered from the books): the job, the inputs, the tools, the approvals (by signed link and on a screen in Claude or ChatGPT), the outputs, and at least eight failure cases (for Ledger Desk: a duplicate bank line, a refund, a missing receipt, a transaction in another currency, an owner who never answers, the accountant rejecting the close, a crash after posting, two messages at once).
- `docs/architecture.md`: your product mapped onto the four layers of the [Universal AI Application architecture](../docs/universal-ai-application.md#the-architecture), with a table that maps it onto the book's [six layers](../docs/universal-ai-application.md#in-the-books-words-six-layers-three-records): which channels your customers use, what each face does, which tools, skills and rules form the core, how trust is checked on every call, and which accounts hold the data. Mark each part "slice" (built in the MVP) or "later", and name the step that builds it. Name the three records: the KSoR (which of the expert's rules the slice uses), the SSoR (what one case file holds) and the DSoR door (its operations, the checks each passes, which adapter serves the slice, your own Neon store, and which customer systems may come later).
- `docs/sessions/template.md` and `docs/sessions/log.md`: what each AI session starts with and records.

In `venture/docs/`:

- `scope.md`: what the MVP does, what it deliberately does not, and the **evidence rule**: what a user must show (for example, three pilot customers asking unprompted) before something is added.
- `data-permission.md`: what data the slice touches, and a redacted copy of each pilot customer's written permission to use it (or the request you sent, if it is pending).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/diagram-two-faces-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="../assets/diagram-two-faces-light.png">
  <img src="../assets/diagram-two-faces-light.png" alt="Customers reach one product from Claude, ChatGPT and other AI apps through MCP connectors and apps (face 2), or through the standalone AI Worker's WhatsApp and other messaging apps, signed links, email and your own site (face 1). Both faces call one shared core the founder owns: the book's three records (KSoR, the expert's approved rules; SSoR, one case file per matter; DSoR, the governed door to the customer's records), one tool layer, sign-in and tenant module, role contract, Neon with row-level security, Durable Objects, skills, search by meaning, evals and the paid check." width="100%">
</picture>

The two faces sit on four layers you own. Your `architecture.md` fills in this diagram for your own product:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/diagram-universal-ai-app-architecture-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="../assets/diagram-universal-ai-app-architecture-light.png">
  <img src="../assets/diagram-universal-ai-app-architecture-light.png" alt="The architecture of a Universal AI Application in four layers below the channels. At the top are the channels: Claude, ChatGPT, other MCP apps and plugins, which the host AI apps own, and your own channels: WhatsApp and other messaging apps, signed approval links, email, your site and API, and schedules. Below the ownership line everything is yours. Layer 1, the two faces: the MCP server with tools, resources, MCP App screens, long work and skills over MCP (steps 21 to 23 and 37 to 39), and the standalone AI Worker on Pi Durable with Workflows, Queues and schedules (steps 18, 19 and 29). Layer 2, the product core: one tool layer, skills, the role contract and approvals, memory that remembers but never decides, the screens, the paid check and the model router, and the book's three records: KSoR knows, the expert's approved knowledge in a ksor record, searched with citations or abstention; SSoR tracks, one append-only case file per matter in Neon, with an origin on every claim and each decision recorded before acting; and DSoR acts, the governed door with one port and swappable adapters, such as your own store, QuickBooks or Xero, that checks authority, rules and approval, never blindly retries and keeps the evidence. Layer 3, trust: Better Auth sign-in and roles, the tenant module, row-level security, the audit log, the security review and evals. Layer 4, data and infrastructure: Neon Postgres with pgvector, Durable Objects, Workflows and Queues, Cloudflare Workers, AI Gateway to any model, and Stripe, plus the customer's own systems, such as QuickBooks or Xero, reached only through the DSoR door." width="100%">
</picture>

## Key concepts

- **Complete slice**: One outcome a customer pays for, built end to end, rather than many outcomes built halfway.
- **Architecture decision**: A choice about how the product is built, written down with its reason.
- **Evidence rule**: The user evidence required before something is added to the scope.
- **Failure case**: A situation the product must handle correctly, written before the code.
- **KSoR, SSoR and DSoR**: The book's three governed records: the approved knowledge (knows), the case files (tracks) and the governed door (acts).
- **Governed door (DSoR)**: The only way to the customer's own records. Every action passes identity, authority, rules, approval and evidence, through one port with swappable adapters behind it (your own database, QuickBooks, Xero, a CRM; the DSoR specification calls them connectors), chosen per company.
- **Ownership line**: The boundary in the architecture between what the host AI apps own (the chat, the model) and what you own (everything from the faces down).
- **Session log**: A record of each AI session: the goal, what changed, what was decided.

## Outline

1. One outcome, covered completely
2. The architecture, written down
3. Scope, and the evidence rule
4. The spec and its failure cases
5. Sessions that start from files
6. Permission for the data

## Prerequisites

- [Step 16](../step-16-choose-the-foundation/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** This step writes the briefs every later build step uses.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks what you are leaving out, and why. As your **developer**, it completes and checks the architecture you sketched, and writes the scope and the session settings. As your **domain expert**, it checks that the slice is one real piece of work a professional would recognize. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

> 🔁 **Building with Codex?** This step's book lessons are written for Claude Code. [This table](../docs/panaversity-ai-method.md#if-you-build-with-codex) maps each Claude Code setting they use to its Codex equivalent.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 17, and write your "Done when" sentence at the top of `step-17-architecture-scope-and-claude-md/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-17-architecture-scope-and-claude-md/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Choose the slice.** Write three candidate slices yourself first in `NOTES.md`: for each, the outcome a customer pays for and what it leaves out.

```text
Read venture/docs/idea-gate.md, solution-concept.md, review-contract.md and the expert's approved rules in venture/ksor/. Read the three candidate slices in my NOTES.md: each should be one outcome a customer pays for, covered end to end. Don't replace them. For each, tell me what it really includes, what it leaves out, and whether a pilot customer would pay for it alone, and name a fourth candidate only if mine all fail that test. I'll choose, and you log it in venture/docs/decision-log.md with who decided. Don't write files yet.
```

**3. Write the architecture.** Be the architect: before your AI writes anything, sketch `venture/product/docs/architecture.md` yourself from the diagram above, in boxes and arrows: your channels, what each face does, the core, where trust is checked and which accounts hold the data. The patterns in the first prompt are the academy's rails and defaults; the sketch is yours.

```text
Grow venture/product/CLAUDE.md with the architecture for the slice I chose: the patterns (one Durable Object per conversation, one Workflow per business process, Neon with forced row-level security for records, the company always from the signed-in user, side effects saved with api.memo before any outside call, and the book's three records: the KSoR in venture/ksor/ as the only source of the expert's rules, an SSoR case file per matter, and a DSoR governed door: one port in src/dsor/ for the customer's own records, with adapters behind it, through which every action passes identity, authority, rules, approval and evidence, so no tool reads or writes that data except through the door), the dependencies to avoid and why, the trade-offs I accept, the commands, and a "never" list. For each decision, give the reason in one line. Keep it under 120 lines; link to longer docs rather than growing it.
```

Then map it onto the four layers and the book's six:

```text
Read docs/universal-ai-application.md. Read my sketch in venture/product/docs/architecture.md. Don't redraw it: complete it, following the guide's four layers, with a table mapping my product onto the book's six layers (channels, runtime, memory, KSoR, SSoR, DSoR): the channels my customers use (which AI apps, which of my own channels), what each face does, the tools, skills and rules in the core, how trust is checked on every call, and which accounts hold the data. Mark each part "slice" or "later" and name the step that builds it. Flag anything that would put a rule only in one face, a rule anywhere but the KSoR, memory deciding anything, or a customer record only inside a chat. Where you would draw something differently, say why and ask me; I decide. Show me the changes before you write them.
```

**4. Write the scope.**

```text
Draft venture/docs/scope.md: what the MVP does, what it deliberately does not (list at least five tempting features and why each waits), and an evidence rule for adding anything. Then apply the rule to a feature idea of mine: [your idea]. Log the decision in venture/docs/decision-log.md.
```

**5. Write the spec yourself.** Write `venture/product/spec.md` for the slice, with at least eight failure cases, by hand, with your expert for the rules. Then ask Claude only to review it:

```text
Review venture/product/spec.md against book lesson 33.2 and the expert's rules in venture/ksor/knowledge/rules/. List failure cases a real [bookkeeper] would meet that I've missed, and any rule in the spec that contradicts an approved rule or relies on a draft. Don't edit the spec.
```

**6. Sessions and permission.**

```text
Create venture/product/docs/sessions/template.md (what each session reads first, its goal, its "done when", and what it records) and an empty log.md. Then draft venture/docs/data-permission.md: what data the slice touches, why, where it is stored, who can see it and how long it is kept, and a short permission request I can send to pilot customers. Leave space for redacted copies of their replies, and never write a customer's name.
```

**7. Talk it through with your co-founder.** Defend the scope. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Act as the co-founder who wants more features. Propose three tempting additions to the MVP, and let me defend the scope against each with evidence from our interviews. List any addition I couldn't argue out, as a question for the pilot. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**8. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-17: <what you did>`, tag it `step-17-done` in **History**, and click **Push origin**.

## Testing targets

- The spec has at least eight failure cases, checked by your expert
- One feature refused by the evidence rule, logged with the reason

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-17-architecture-scope-and-claude-md/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] `venture/product/CLAUDE.md` records the architecture decisions with their reasons
- [ ] `docs/architecture.md` maps the product onto the four layers and the book's six, with both faces calling one core and each part marked slice or later
- [ ] The architecture names the three records: the KSoR rules the slice uses, what a case file (SSoR) holds, and the DSoR door's operations, checks, adapter for the slice and the customer systems that could replace it later
- [ ] `scope.md` says what the MVP does and doesn't, with an evidence rule
- [ ] One feature idea was refused because the scope's evidence rule was not met, with the reason in the decision log
- [ ] `spec.md` has at least eight failure cases, written before any product code
- [ ] `data-permission.md` lists the data the slice touches, with pilot customers' written permission (redacted) or the pending requests
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-17-done` and pushed

## References

- [33.2 Write the spec](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/write-the-spec/)
- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)

---

← [Step 16: Choose the Foundation](../step-16-choose-the-foundation/) · [Roadmap](../README.md#roadmap) · [Step 18: Build the Durable Worker](../step-18-build-the-durable-worker/) →
