# Step 44: Your Moat

If a well-funded rival copied your product today, would your users stay? That is the Scale stage's hardest question, and this step answers it with evidence. You build an edge-case suite from real scenarios your expert has seen, each one a case a generic competitor would get wrong, and it grows every time a new one appears: it is a map of your moat. You put the expert's knowledge into the product as Agent Skills and approved procedures, feed users' accept and reject signals into the learning loop, audit what your customers have built on you, add one deep integration they can build on, and write a one-page moat narrative.

> 🚀 **For your venture:** a generic AI bookkeeper can categorize a coffee. Ledger Desk knows that a supplier's credit note in one format reverses last month's invoice, that a market stall's cash takings need a different close, and that one bank's feed duplicates refunds. Two hundred such cases, each from a real close, are what a copycat doesn't have.

**Time:** about 14 hours.

## Learn first

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the Scale stage: turning domain expertise and institutional knowledge into AI context, compounding the data users generate, and creating workflow lock-in.
- [36.6 From reasoning to code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/from-reasoning-to-code/). Expertise that becomes code is expertise a rival must rebuild.
- [16.3 Writing a skill with the expert](https://agentfactory.panaversity.org/building-ai-workers/skills-and-plugins/writing-a-skill-with-the-expert/). Growing the skills of steps 4 and 38.

**Official docs:**

- [QuickBooks Online: get started](https://developer.intuit.com/app/developer/qbo/docs/get-started) and [sandbox companies](https://developer.intuit.com/app/developer/qbo/docs/develop/sandboxes). The API and test companies for your first external adapter.
- [Xero: getting started](https://developer.xero.com/documentation/getting-started-guide/). A second accounting system to adapt to, with its own demo company.

## Why this step matters

Building is cheap now for everyone, including your competitors. What isn't cheap is what you learned doing the work: the edge cases, the expert's judgment, the corrections thousands of jobs produced, and the places your customers have woven you into their own work. A moat you can test is one you can defend to customers and investors, and one you know how to deepen every week.

## The trap to avoid

Mistaking features for a moat. Anything you can describe in a feature list, a funded rival can build in weeks with the same AI tools you use. A moat is what they can't copy quickly: your expert's judgment on the hard cases, the corrections thousands of real jobs produced, and the work your customers have built on top of you. If your moat page names features rather than evidence, the answer to the copycat question is "no".

## What you will learn

- Build an edge-case suite as a map of your moat
- Put the expert's knowledge into the product as skills and approved procedures
- Feed users' accept and reject signals into learning
- Audit your customers' integrations and switching cost
- Serve your governed door (DSoR) from a customer's own system, such as QuickBooks, with an adapter that passes the contract tests
- Build one integration customers build on
- Write a moat narrative that answers the copycat question

## What you will build

- `venture/product/test/edge-cases/`: an edge-case suite from real scenarios your expert has seen (anonymized, with synthetic data), each with why a generic competitor would get it wrong, run like the golden set, growing with every new case. At least twenty to start, with a process in `docs/edge-cases.md` for adding each new one.
- The expert's knowledge in the product: each edge case the worker got wrong becomes an approved document in your KSoR (`venture/ksor/`), and the skills of steps 4 and 38 grow with it, each naming the KSoR document and version it encodes, so a changed rule shows which skills are now stale.
- Accept and reject signals: every correction a reviewer makes recorded with its reason, feeding the experience records of step 42.
- `venture/docs/integration-audit.md`: what each customer has built on you (reports they rely on, processes that start from your events, people trained on your screens), what they depend on, and their switching cost, from your usage data and conversations.
- **Your first external adapter**: the governed door (DSoR) from step 18 served by the system your customers already use (for Ledger Desk, QuickBooks Online first, then Xero), built against the vendor's sandbox. Each company connects its own account with OAuth (tokens encrypted and refreshed, never in tool input); the adapter declares what the vendor can't do, respects its rate limits, never posts twice, and re-reads before acting, because the accountant may change records there directly. A timeout is `OUTCOME_UNKNOWN`, as [DSoR section 25](https://github.com/panaversity/dsor/blob/main/specs/dsor/03-execution.md#25-in-flight-exclusivity-unknown-outcomes-and-reconciliation) requires: it is never retried blindly, a reconciliation looks the entry up by its idempotency key (QuickBooks accepts one per request), and whatever it can't settle goes to a person, never the agent. The adapter declares, as a [DSoR connector](https://github.com/panaversity/dsor/blob/main/specs/dsor/05-bindings.md#35-connector-contract), whether the vendor supports a downstream idempotency key and an outcome lookup. It passes the same contract tests as `native-neon`, and a company's adapter is switched in its settings with no tool changed. Customers keep their books where they are; your worker does the work in them.
  - **Isolation without row-level security.** Row-level security protects only your Neon adapter. Here isolation rests on the OAuth tokens: each company's token is stored under its own key (`org:<orgId>:...`), looked up only from the verified company, and the external account it points to is checked on every call, so a mix-up can't post into another company's books. The cross-tenant suite runs against this adapter too.
  - **What you mirror, and what you read live.** Write down the rule in `docs/architecture.md`: the vendor's records are the truth and are read live before any write; you keep in Neon only what your product needs to work and prove itself (your audit log of every action, the embeddings that step 31's search by meaning uses, with a source ID and a "last synced" time, and the golden-set fixtures). Refresh the mirror from the vendor's change notifications (webhooks or a change feed) plus a nightly check, and mark anything older than your limit as stale rather than answer from it.
  - **Going live takes more than a sandbox.** Intuit and Xero review an app before it gets production access or a marketplace listing, and the review can take weeks, so start it as soon as the adapter passes in the sandbox. Run the contract tests against the vendor's sandbox nightly or by hand, not on every push, because they need the network and count against its rate limits; the fake adapter keeps CI fast.
- One deep integration on your step 29 public API: a webhook, export or endpoint that customers build on (for Ledger Desk, a webhook that tells a customer's accountant when a month is ready to sign), with documentation and tests.
- `venture/docs/moat.md`: one page answering, with evidence, "if a well-funded rival copied the product today, would your users stay?", ending with your **pivot triggers** from the [Piggyback Protocol Pivot](../docs/piggyback-protocol-pivot.md#when-to-pivot-and-whether-to): the evidence (validation across vendors, domain coverage, scale, incumbent pressure) that would move you from depending on a vendor's platform to your own channel and records, each as a measure with a threshold you set (for example direct-channel CAC against marketplace CAC, the share of revenue that depends on one incumbent, the cost of each adapter), where each stands today, and whether you pivot at all: staying the expert-in-the-middle is a valid answer.

## Key concepts

- **Moat**: What makes your customers stay, and rivals struggle, even if your product is copied.
- **Edge case**: A real situation that generic software gets wrong and your expert gets right.
- **Workflow lock-in**: Customers' own work built around yours, so switching costs them.
- **Switching cost**: What a customer would lose, redo or retrain to leave you.

## Outline

1. What a copycat can't copy
2. The edge-case suite
3. The expert's knowledge, in the product
4. Signals from every review
5. What customers build on you
6. Your first external adapter
7. One integration to build on
8. The moat narrative

## Prerequisites

- [Step 43](../step-43-releases-and-typed-tools/)

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** The edge cases come from your expert's experience, not from Claude's imagination.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it argues that your moat is weaker than you think. As your **developer**, it builds the edge-case suite and the integrations. As your **domain expert**, it writes the hard edge cases a professional in the field meets, for your expert to confirm. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 44, and write your "Done when" sentence at the top of `step-44-your-moat/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-44-your-moat/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. The edge-case suite.** In sessions with your expert, collect real situations a generic competitor would get wrong. Write rough notes outside the repo.

```text
Here are anonymized notes on edge cases from our expert: [paste]. For each, write a test case in venture/product/test/edge-cases/ with synthetic data shaped like the real situation, the right answer as the expert gives it, and one line on why a generic competitor would get it wrong. Don't invent cases or answers. Then run the suite on our worker and on a plain model with no skills or memory, and show me where each fails.
```

**3. Knowledge in the product, and signals.**

```text
For every edge case the worker failed, propose the smallest addition to our skills or approved procedures that would fix it, with its source from the expert. I and the expert approve each. Then make sure every reviewer correction is recorded with its reason in the experience records, and that the edge-case suite runs in CI.
```

**4. Integrations.**

```text
From usage data and my notes on customer conversations (anonymized), draft venture/docs/integration-audit.md: what each customer segment has built on us, what they depend on, and their switching cost. Then help me spec one integration customers would build on, and build it with tests first: documented, versioned, signed where it sends events, and scoped to the customer's company.
```

Then build your first external adapter:

```text
Read the vendor's developer docs for [QuickBooks Online, or the system most of my customers use] and my port in src/dsor/ and test/contract/. In the vendor's sandbox, build an adapter for the port: OAuth per company (tokens encrypted, refreshed, never logged), its rate limits, a timeout treated as OUTCOME_UNKNOWN and reconciled by looking the entry up by its idempotency key (never retried blindly, and settled by a person if the lookup can't), a declared list of what it can't do, and a re-read before every write. Store each company's tokens under its own key, look them up only from the verified company, check the connected account on every call, and run the cross-tenant suite against this adapter. Write the mirror rule in docs/architecture.md: what we keep in Neon (audit log, search embeddings with source ID and last-synced time, golden-set fixtures), how webhooks and a nightly check refresh it, and when data counts as stale. Run the contract tests against it, and list every test it fails and why. Don't touch any tool. Then switch one made-up company to it in its settings and run a close end to end.
```

**5. The narrative.**

```text
Read the edge-case results, integration-audit.md, learning-report.md and my unit economics. Help me write venture/docs/moat.md: one page that answers "if a well-funded rival copied the product today, would our users stay?" with evidence for and against. Then argue as the rival: how would you beat us, and what would it cost you? Add my answer.
```

**6. Talk it through with your co-founder.** Let a rival copy you. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Be the well-funded rival who has just copied our product. Tell me your plan to win our customers within six months. Then step out of the role and tell me which part of our moat that plan can't touch, and which part it beats. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-44: <what you did>`, tag it `step-44-done` in **History**, and click **Push origin**.

## Testing targets

- The external adapter passes the same contract tests as `native-neon` in the vendor's sandbox, with any gaps declared, in a nightly or manual job
- The cross-tenant suite passes against the external adapter: one company's token never reaches another company's books
- Search and audit still work for a company on the external adapter, from the mirror, with stale entries marked

- At least twenty edge cases in CI, with the worker's and a plain model's results compared
- The integration's tests pass

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-44-your-moat/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] An edge-case suite of at least twenty real scenarios, synthetic data only, run in CI, with a process for adding new ones
- [ ] The expert's knowledge added as skills or procedures for each failed case, approved by the expert
- [ ] `integration-audit.md` and one integration customers build on, documented and tested
- [ ] `moat.md` answers the playbook's question with evidence: if a well-funded rival copied the product today, would your users stay? It ends with your pivot triggers as measures with your own thresholds, where each stands, and your decision whether to pivot at all
- [ ] Tenant isolation: the integration sends each company only its own events, signed, with a test
- [ ] An external DSoR adapter (for Ledger Desk, QuickBooks Online) passing the contract tests in the vendor's sandbox, switched per company with no tool changed
- [ ] Tenant isolation: each company's vendor tokens stored under its own key and the cross-tenant suite passing against the external adapter
- [ ] The mirror rule written in `docs/architecture.md`, and the vendor's production review and, where it runs one, its marketplace listing started (or a date set to start them)
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-44-done` and pushed

## References

- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [36.6 From reasoning to code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-self-improvement-platform/from-reasoning-to-code/)

---

← [Step 43: Releases and Typed Tools](../step-43-releases-and-typed-tools/) · [Roadmap](../README.md#roadmap) · [Step 45: The Company Runs on Workers](../step-45-the-company-runs-on-workers/) →
