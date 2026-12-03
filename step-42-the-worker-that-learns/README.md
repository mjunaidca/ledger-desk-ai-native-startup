# Step 42: The Worker That Learns

The Scale stage begins with a worker that gets better every month without you rewriting it. In this step you build the first half of Part IV's self-improvement platform: an experience record for every finished assignment; memory in Neon with pgvector, with provenance and permission checks, kept on your platform and outside any model provider, so it survives a change of model; dreaming as a Workflow on the cheapest model that qualifies, which reads past evidence and writes only candidate lessons; and an evaluation gate on held-out cases, code checks first, then a judge that is not the lesson's author.

> 🚀 **For your venture:** after six months, Ledger Desk has seen hundreds of closes. Dreaming notices that one supplier's invoices always arrive split in two, and that owners in one segment always answer "personal" for fuel. Each becomes a candidate lesson, tested on held-out closes before any customer's worker uses it, and a lesson from one shop never reaches another.

**Time:** about 12 hours.

## Learn first

- [Chapter 36. The Self-Improvement Platform](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/overview/), sections [36.1 Recall, and what changes on the open stack](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/recall-and-what-changes/), [36.2 Memory that survives a change of model](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/memory-that-survives-a-change-of-model/), [36.3 Dreaming as a Workflow](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/dreaming-as-a-workflow/) and [36.4 Evaluation the author cannot game](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/evaluation-the-author-cannot-game/).
- [Lab 36: A worker that learns, on any model](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/lab/).
- [Chapter 31. Self-improving AI Workers](https://agentfactory.panaversity.org/building-ai-workers/self-improving-ai-workers/overview/). The two loops, memory and dreaming, from zero.
- [19.13 Search by meaning](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/retrieval-from-zero/) and [24.5 Calibrating the judge](https://agentfactory.panaversity.org/building-ai-workers/evaluating-ai-workers/calibrating-the-judge/).

**Official docs:**

- [Neon: pgvector](https://neon.com/docs/extensions/pgvector). Vectors in Postgres, under the same row-level security; memory reuses the passages, embeddings and question-set pattern from step 31.
- [Cloudflare Workflows](https://developers.cloudflare.com/workflows/). Dreaming runs as one.

## Why this step matters

A worker that learns from its own work is how an AI-native company's margin and quality improve together: fewer corrections, less review, lower cost per job. It is also how a worker teaches itself something false, or carries one customer's secret into another's work. The gate between "the worker noticed something" and "every job now relies on it" is the whole point of this step.

## Why this technology for a startup: memory on your platform, and a gate

- **What it is.** An experience record of every assignment (what it did, what a person changed). Memory: approved lessons in Neon, searchable by meaning with pgvector, each with where it came from and who may see it. Dreaming: a scheduled Workflow that reads experience and proposes candidate lessons. An evaluation gate that tests each candidate on cases it never saw.
- **Why a founder uses it.** Your memory is a company asset: it stays yours when you change model or provider, and it improves the product every month.
- **What it solves.** A worker that repeats the same mistakes; lessons locked inside one provider's product; learning nobody checked.
- **Alternatives.** A provider's hosted memory (simple, tied to that provider), or no learning (your product is as good on day 300 as on day 30).

## What you will learn

- Record every finished assignment as experience
- Keep memory in Neon with pgvector, with provenance and permissions, outside any model provider
- Run dreaming as a Workflow on the cheapest qualifying model, writing only candidates
- Gate candidates on held-out cases, with code checks first and a judge that isn't the author
- Keep every lesson inside the company it came from, unless it is approved as shared

## What you will build

In `venture/product/`:

- An `experience` table: per finished assignment, the inputs, the worker's output, what a person accepted or corrected, cost and correlation ID, under row-level security.
- A `memory` table with pgvector: each lesson with its text, embedding, scope (one company, or shared across companies only after explicit approval), provenance (the experience it came from), version and status; search that filters by company before similarity, always.
- A `Dream` Workflow, scheduled weekly per company, on the cheapest model that passes a qualifying eval, that reads that company's recent experience and writes candidate lessons, each with its evidence, to a candidates table. It never writes memory.
- A way of working that recurs across case files (step 19) may be proposed as a **draft** document in your KSoR (`venture/ksor/`), with the matters it came from as evidence. Only the expert's approval admits it; the worker never approves its own procedure.
- An evaluation gate in Promptfoo: each candidate run on held-out cases from that company's golden set, code checks first, then a model-graded check by a judge model different from the one that proposed it, with a pass bar written in advance.
- Tests, including that a lesson from company A never reaches company B's memory or search results.

## Key concepts

- **Experience record**: What happened in one assignment, including what a person corrected.
- **Memory**: Approved lessons the worker reads, kept on your platform.
- **Provenance**: Where a lesson came from, so it can be checked and removed.
- **Dreaming**: A second loop that reads many past assignments and proposes lessons.
- **Candidate**: A proposed lesson, not yet trusted.
- **Evaluation gate**: The test a candidate must pass on cases it never saw.

## Outline

1. Experience from every assignment
2. Memory that outlives the model
3. Search that respects the walls
4. Dreaming as a Workflow
5. Only candidates
6. A gate the author can't game

## Prerequisites

- [Step 41](../step-41-the-founder-operating-system/), with a decision to go on to Scale

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Write the gate's pass bar before the first dream, and don't change it after seeing a candidate.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks what the worker should never learn on its own. As your **developer**, it builds experience, memory and the gate, tests first. As your **domain expert**, it decides which lessons are safe to learn, for your expert to approve. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 42, and write your "Done when" sentence at the top of `step-42-the-worker-that-learns/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-42-the-worker-that-learns/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Write the rules first.** In `venture/product/docs/learning-rules.md`, write yourself: what counts as evidence for a lesson, the minimum number of independent assignments, which sources may never become a lesson alone (customer documents, supplier text), the scopes a lesson can have, and the gate's pass bar. Date it and commit it before step 4.

**3. Tests first.**

```text
Read Chapter 36, sections 36.1 to 36.4, Lab 36 and my learning-rules.md. Write failing tests: every finished assignment writes one experience row; a memory search for company A never returns company B's lesson, even with an identical query; a dream writes only to candidates and leaves memory byte-for-byte unchanged; a candidate from customer document text alone is rejected; the gate uses held-out cases only and a judge model different from the proposer. Show me them failing.
```

**4. Build experience, memory and dreaming.**

```text
Build, running the tests after each: the experience table written by the worker and Workflows; the memory table with pgvector in Neon under forced row-level security, with scope, provenance, version and status, and search that filters by company before similarity; and a Dream Workflow scheduled weekly per company that reads that company's recent experience and writes candidates with evidence. Run a small qualifying eval of the dream's candidate models and show me the results; I choose, and you record my choice and why in venture/docs/decision-log.md. Read the installed docs before using any API.
```

**5. Build the gate and run it.**

```text
Build the evaluation gate from book lesson 36.4 and my learning-rules.md as a Promptfoo run the Workflow starts: each candidate run on held-out cases from that company's golden set, code checks first, then a judge different from the proposer, against the pass bar. Run a dream and the gate on two made-up companies with a month of made-up experience, and show me each candidate, its evidence and its gate result.
```

**6. Talk it through with your co-founder.** Judge what the worker learned. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Show me three lessons the worker proposed this week, and for each ask whether I would accept it, and why. Then tell me which one could carry one company's knowledge to another or quietly make the worker worse, and how our gate would catch it. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-42: <what you did>`, tag it `step-42-done` in **History**, and click **Push origin**.

## Testing targets

- The learning tests pass, including memory unchanged after a dream
- One dream and gate run per made-up company, with results in `NOTES.md`

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-42-the-worker-that-learns/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] Experience is recorded for every finished assignment
- [ ] Memory lives in Neon with pgvector, with provenance and scope, outside any model provider
- [ ] Dreaming runs as a Workflow and writes only candidates; a test proves memory is unchanged by a dream
- [ ] `learning-rules.md` was committed before the first dream; the gate uses held-out cases, code checks first and a judge that isn't the author
- [ ] Tenant isolation: a lesson learned from one customer never reaches another's memory or search results, with a test
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-42-done` and pushed

## References

- [Chapter 36](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/overview/)
- [Lab 36](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/lab/)
- [Neon: pgvector](https://neon.com/docs/extensions/pgvector)

---

← [Step 41: The Founder Operating System](../step-41-the-founder-operating-system/) · [Roadmap](../README.md#roadmap) · [Step 43: Releases and Typed Tools](../step-43-releases-and-typed-tools/) →
