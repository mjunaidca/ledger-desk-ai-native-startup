# Step 31: Search by Meaning: Answers That Cite or Abstain

Your customers' questions are often about their documents, not their tables: "can the van's fuel go to the business?", "what did we decide about refunds last spring?", "is this supplier on our approved list?". A search for the same words misses most of them, because people don't use the document's exact words. In this step your product searches by **meaning** with **pgvector**, the Postgres add-on for embeddings, inside the same Neon database, the same tables and the same row-level security as everything else. The search tool, used by your worker and by customers through your connector in Claude and ChatGPT, cites the document and line it relied on, or says plainly that the documents don't answer. A fixed question set in CI keeps it honest.

> 🚀 **For your venture:** each shop uploads its expense policy and its accountant's past rulings. When the owner asks Claude "can I put my phone bill through the business?", Ledger Desk answers from that shop's policy, quotes the line, and links it. When the policy is silent, it says so and asks the accountant, instead of guessing.

> ✨ **Your Universal AI Application:** one search serves both channels: your standalone AI Worker uses it while it works, and customers use it through your MCP connector and apps inside Claude and ChatGPT. See [where this fits in the architecture](../docs/universal-ai-application.md#the-architecture).

**Time:** about 10 hours.

## Learn first

- [19.13 How does a search find a rule by its meaning?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/retrieval-from-zero/). Passages, embeddings, vectors, similarity search and an index, with every search kept inside one company.
- [19.14 Where does a search by meaning go wrong?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/embeddings-and-pgvector-in-depth/). Cosine distance, what embeddings miss, search by words beside search by meaning, and what a vector costs.
- [19.15 What if the policies do not answer the question?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/answers-that-cite-or-abstain/). Citations, a threshold, and saying plainly when the documents don't answer.
- [19.16 How do you know the search still works?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/measuring-retrieval/). A fixed question set that fails the build before a customer sees a wrong citation.
- [Field guide F4, Embeddings and vectors from zero](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/field-guide-business-data-and-retrieval/#f4-embeddings-and-vectors-from-zero). The book's model (`bge-m3` on Workers AI, 1,024 dimensions), its free allowance, and a test embedder for CI.
- *Refresh:* [19.8 What if a query forgets its company filter?](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/row-level-security/). Passages and embeddings live under the same rules as every other row.

**Official docs:**

- [Neon: the pgvector extension](https://neon.com/docs/extensions/pgvector). Enabling pgvector, the `vector` type, distance operators and indexes on Neon.
- [Cloudflare Workers AI: bge-m3](https://developers.cloudflare.com/workers-ai/models/bge-m3/). The embeddings model the book uses, called from the Worker.
- [Cloudflare Workers AI: pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/). The daily free allowance and what embedding costs beyond it.
- [PostgreSQL: full-text search](https://www.postgresql.org/docs/current/textsearch.html). Search by words, for codes and names that embeddings miss.

## Why this step matters

A wrong answer with a confident tone is the fastest way to lose a professional customer. An answer that quotes the customer's own document, and says "the policy doesn't cover this" when it doesn't, is one they can rely on and check. This step also tests your tenant walls (step 30) in a new place: a search that finds the closest passage in the whole database, instead of in one company's documents, leaks one customer's policy to another.

## Why this technology for a startup: pgvector in Neon

- **What it is.** An embedding turns a passage into a list of numbers that places similar meanings close together. pgvector stores those lists in Postgres and finds the closest ones.
- **Why a founder uses it.** Search by meaning in the database you already run, under the row-level security you already prove, with no second system to secure, pay for and keep in step.
- **What it solves.** Questions phrased differently from the documents; answers that can't be traced to a source.
- **Alternatives.** A separate vector database (another store to secure and pay for), search by words only (misses paraphrases), or pasting whole documents into the prompt (expensive, and no citation).

**In the Agent Factory Stack.** Passages and embeddings live in Neon tables with `org_id` and forced row-level security, set per transaction like every other business row. Embeddings come from `bge-m3` on Workers AI through the `AI` binding (1,024 dimensions), with a test embedder in CI.

## What you will learn

- Split documents into passages and embed them with `bge-m3` on Workers AI
- Store and search vectors with pgvector in Neon, under row-level security
- Combine search by meaning with search by words
- Cite the document and line, and abstain below a threshold
- Measure retrieval with a fixed question set that fails the build

## What you will build

In `venture/product/`:

- A migration adding pgvector, a `documents` table and a `passages` table (with `org_id`, document, line range, text and a 1,024-dimension `embedding`), under forced row-level security, with an index.
- An **ingest** path: a customer uploads a document (for Ledger Desk, an expense policy or an accountant's ruling), it is split into passages and embedded in the background through your step 19 Workflow, idempotently.
- A **`search_documents` tool** on your connector and in your worker: search by meaning and by words, results above a threshold only, each with document, line and a short quote; below the threshold, a plain "the documents don't answer this" with an offer to ask the reviewer.
- `evals/retrieval.jsonl`: at least twenty questions with the passage that should be found (including five the documents don't answer), and a Vitest check, run in CI, that fails the build if recall or abstention falls below your target (retrieval is checked by code, so no judge is needed).
- Your own approved knowledge searched the same way: a publish job that takes only the documents `ksor build` admitted in `venture/ksor/` and indexes them in a read-only `knowledge_passages` table, the same for every company, which no tool can write. A result says whose words it quotes: your expert's rule (document and version) or the customer's own policy. Where the two conflict, the worker tells the reviewer instead of choosing.
- The cost of embedding a typical customer's documents, added to your step 35 numbers later.

## Key concepts

- **Embedding**: A list of numbers that places a passage near others with a similar meaning.
- **Passage**: A short piece of a document, the unit that is embedded, searched and cited.
- **Similarity search**: Finding the passages whose embeddings are closest to the question's.
- **Hybrid search**: Search by meaning combined with search by words, for names and codes embeddings miss.
- **Abstain**: Saying the documents don't answer, instead of guessing.
- **Retrieval question set**: A fixed list of questions with the right passages, run on every change.

## Outline

1. Why search by words misses
2. Passages and embeddings
3. pgvector under row-level security
4. Hybrid search
5. Cite or abstain
6. Ingest in the background
7. The retrieval question set
8. Claude and ChatGPT

## Prerequisites

- [Step 30](../step-30-tenant-walls-and-deletion/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Write the question set before the search: it is the spec.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks which questions customers really ask that your tables can't answer. As your **developer**, it builds the passages, the search and the CI check. As your **domain expert**, it drafts realistic questions and the passages that should answer them, including the trick ones. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 31, and write your "Done when" sentence at the top of `step-31-search-by-meaning/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-31-search-by-meaning/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Write the question set first.** With made-up documents for two made-up companies, write `venture/product/evals/retrieval.jsonl` yourself: at least twenty questions, each with the document and line that should answer it, five the documents don't answer, and two that only the other company's documents answer. Then:

```text
Read book lessons 19.13 to 19.16 and my evals/retrieval.jsonl. Which questions are too easy, which are phrased too close to the document, and which real customer questions are missing? Suggest additions as a table; don't edit the file.
```

**3. Tests first.**

```text
Write failing tests in venture/product/test/search/: passages carry org_id and are under forced row-level security; a search by a user of company A never returns company B's passages, even when B's passage is the closest; results below the threshold return the abstain answer; every result cites document and line; re-ingesting the same document creates no duplicates. Use the test embedder from the book's field guide F4 in CI. Show me them failing.
```

**4. Build it.**

```text
Read the Neon pgvector docs and the Workers AI bge-m3 docs. Add the migration, the ingest path through my step 19 Workflow (idempotent), and the search_documents tool on my MCP server and in my worker, combining pgvector search with Postgres full-text search, under the same per-transaction tenant helper as every other query. Add the publish job that indexes only the documents ksor build admitted from venture/ksor/ into a read-only knowledge_passages table, citing document and version. Add the retrieval CI check with my targets. Run the tests and the question set after each part, and show me the scores.
```

**5. Try it in Claude and ChatGPT.** Deploy to staging, upload a made-up company's documents, and ask three questions through your connector in Claude and ChatGPT: one the documents answer, one phrased in different words, and one they don't answer. Save `claude.png` and `chatgpt.png` showing a cited answer and an abstention.

**6. Talk it through with your co-founder.** Try to break the search. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Play a customer trying to get a confident answer the documents don't support. Ask me five tricky questions through our search, and after each tell me whether the answer cited, abstained, or overreached. Then challenge my threshold: what would a professional prefer, more abstentions or more answers? Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-31: <what you did>`, tag it `step-31-done` in **History**, and click **Push origin**.

## Testing targets

- The search tests pass, including the cross-tenant test where the other company's passage is closest
- The retrieval question set meets your recall and abstention targets in CI
- A draft added to `venture/ksor/` is never found by search, with a test

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-31-search-by-meaning/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] Passages and embeddings in Neon with pgvector, under forced row-level security
- [ ] A `search_documents` tool that cites document and line, and abstains below a threshold, working in Claude and ChatGPT (`claude.png`, `chatgpt.png`)
- [ ] A retrieval question set of at least twenty questions runs in CI and fails the build below your targets, with the scores in `NOTES.md`
- [ ] Tenant isolation: a search never returns another company's passage, even the closest one, with a test
- [ ] Your expert's approved rules are searched from what ksor admitted, cited with document and version, and a draft is never found
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-31-done` and pushed

## References

- [Chapter 19. Business data and retrieval](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/retrieval-from-zero/)
- [Neon: pgvector](https://neon.com/docs/extensions/pgvector)
- [Cloudflare Workers AI: bge-m3](https://developers.cloudflare.com/workers-ai/models/bge-m3/)

---

← [Step 30: Tenant Walls and Deletion](../step-30-tenant-walls-and-deletion/) · [Roadmap](../README.md#roadmap) · [Step 32: Security and Compliance as Product Work](../step-32-security-and-compliance-as-product/) →
