# Step 26: First Users

Now real customers use your product. You deploy to production on your own accounts and run a pilot with at least two customer companies, so the walls between tenants are tested for real. Each pilot has a named sponsor inside the customer (the person who wants it to succeed and can say yes to paying) and a written contract of success: what result, by when, measured how, and at what price after the pilot. You onboard them, set up a feedback loop with structured intake, read each week's feedback before Claude does, and log at least three iteration cycles.

> 🚀 **For your venture:** two shops let Ledger Desk keep and close their books for a month, each with the owner as sponsor and a one-page contract of success: "October closed and signed by the fifth working day, with fewer than ten questions to the owner, then a monthly fee per shop."

**Time:** about 15 hours of work, over three to eight weeks of pilot.

## Learn first

- [33.7 Deploy and read the bill](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/deploy-and-read-the-bill/). Deploying to production, and reading what it costs.
- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup), the MVP stage: managing discovery and user feedback logistics.
- [Starting an AI-native services firm](https://agentfactory.panaversity.org/from-skills-to-income/starting-an-ai-native-services-firm/). How a services firm runs its first engagements.
- [docs/privacy-and-evidence.md](../docs/privacy-and-evidence.md). Pilot data stays in production, never in Git.
- [Founding across borders](../docs/founding-across-borders.md). The company, contract and data questions to settle before you sign a pilot with a customer in another country.

## Why this step matters

A pilot is where your product meets the mess of a real customer's work, and where your first revenue and your first reference come from. A sponsor makes the pilot matter inside the customer; a contract of success turns "let's try it" into a decision at the end. Structured feedback and logged cycles make step 27's verdict something you can defend.

## The sponsor and the contract of success

- **The sponsor** is the person at the customer who wants the result, will make time for it, and can say yes to paying. A pilot without one drifts.
- **The contract of success** is one page, agreed before the pilot starts: the result (in the customer's terms), the date, how it will be measured, who signs it off, and the price after the pilot if it succeeds. If the customer won't agree to one, that is evidence too.

## What you will learn

- Deploy to production with staging in front, and secrets set
- Find a sponsor and agree a contract of success
- Onboard a customer company and its people
- Run a feedback loop: structured intake, a weekly synthesis, logged cycles
- Keep pilot data in production and out of Git

## What you will build

- A production deploy: your Worker as `<venture>-prod` with the `production` Neon branch, `<venture>-staging` in front of it, secrets set with `wrangler secret put`, and a deploy checklist in `venture/product/docs/deploy.md`.
- A pilot with **at least two customer companies** (proxy evidence is allowed only as the academy's rules say: a written pilot agreement counts, a verbal "sure" doesn't), each with a named sponsor (by role) and a signed contract of success. Redacted copies in `venture/evidence/pilots/`.
- Onboarding: the steps a new company goes through (invitation, sign-in, data permission, bringing in their existing records, first job, connecting the MCP connector in Claude or ChatGPT if they use one), in `venture/docs/onboarding.md`. If you chose native first in step 7, bringing in their records is an import of what their current system exports (for Ledger Desk, the bank statements and the chart of accounts from the shop's accounting software), validated and written through the governed door with its evidence, never a hand edit in the database; if you chose piggyback first, it is connecting their own account to your adapter.
- A feedback loop: an intake form or address that records bugs and requests as structured items (no personal details in Git), a weekly synthesis in `venture/evidence/pilots/week-NN.md` that you write first and Claude checks second, and an iteration log of at least three cycles (what you heard, what you changed, what happened).

## Key concepts

- **Pilot**: A limited, real use of the product by a customer, with an agreed end and decision.
- **Sponsor**: The person at the customer who wants the result and can say yes to paying.
- **Contract of success**: The result, date, measure, sign-off and price, agreed before the pilot.
- **Iteration cycle**: Hear, change, measure, in one loop, logged.
- **Staging**: A copy of production where every change goes first.

## Outline

1. Production, with staging in front
2. A sponsor for each pilot
3. The contract of success
4. Onboarding
5. Feedback, read by you first
6. Three cycles

## Prerequisites

- [Step 25](../step-25-measure-before-launch/), with `metrics.md` committed
- At least two customer companies from your interviews willing to pilot

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Real customers' data from here on: every prompt that touches it reminds Claude of the privacy rule.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks what each pilot must prove. As your **developer**, it deploys to production with your approval and fixes what users find. As your **domain expert**, it answers users' domain questions in your onboarding material, with your expert checking it. Its domain knowledge is a draft, not evidence: a qualified professional checks anything a customer relies on.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 26, and write your "Done when" sentence at the top of `step-26-first-users/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-26-first-users/README.md, venture/CLAUDE.md, venture/product/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Deploy to production.**

```text
Read book lesson 33.7. Prepare a production deploy of venture/product/: a staging Worker [venture]-staging on the dev branch and a production Worker [venture]-prod on the production Neon branch, secrets set with wrangler secret put (list the commands; I run them), migrations run on production, and a deploy checklist in venture/product/docs/deploy.md that runs all tests and the cross-tenant suite first. Ask me before each deploy.
```

**3. Agree the contracts of success.** With each sponsor, agree the one-page contract of success. Then:

```text
Draft a one-page contract of success template in venture/docs/contract-of-success.md: the result in the customer's words, the date, how it is measured (using my metrics.md), who signs it off, and the price after the pilot. I will fill it in with each sponsor. Leave fields for roles, not names.
```

Save a redacted copy of each signed contract in `venture/evidence/pilots/`.

**4. Onboard and listen.**

```text
Write venture/docs/onboarding.md: every step a new pilot company goes through, from invitation to its first finished job, including connecting our MCP connector if they use Claude or ChatGPT. Then set up structured intake for feedback: each item recorded with company ID, kind (bug, request, praise, confusion), the job's correlation ID and a short description, with no names or contact details, in a production table, not in Git.
```

**5. Each week.** Write your own synthesis of the week's feedback and usage in `venture/evidence/pilots/week-NN.md` first. Then:

```text
Here is my synthesis for this week: [paste]. Read this week's feedback items and weekly report (anonymized output only). Tell me what I missed, what I overweighted, and which single change would most help the contract of success. Add the cycle to venture/evidence/pilots/iteration-log.md: what we heard, what I changed, and what happened, once I tell you.
```

**6. Talk it through with your co-founder.** Hold a weekly pilot review. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Run our weekly pilot review as my co-founder, from the anonymized feedback and the metrics: what did we learn, what are we avoiding, and what one change will we make next week? Push back if the change isn't supported by the feedback. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**7. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-26: <what you did>`, tag it `step-26-done` in **History**, and click **Push origin**.

## Testing targets

- The cross-tenant suite passes against production with two real companies' accounts (using test users, never reading their data)
- At least three iteration cycles logged

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-26-first-users/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] Production and staging deployed on your own accounts, with the deploy checklist
- [ ] At least two pilot companies, each with a named sponsor (by role) and a signed contract of success (redacted copies committed)
- [ ] Pilot data stays in production, never in Git; the intake holds no personal details
- [ ] Each pilot company's existing records came in through the governed door (an import or their own connected account), with a test that a malformed import is refused
- [ ] At least three iteration cycles in `iteration-log.md`, each with what you heard, changed and saw
- [ ] Tenant isolation: two real companies run on one production platform, and the cross-tenant suite passes against production with test users
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** this step's main decision is in `venture/docs/decision-log.md`, with the options you weighed and who decided it; the step's main decision is yours, made before your AI argued the other side
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-26-done` and pushed

## References

- [33.7 Deploy and read the bill](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/building-a-durable-ai-worker/deploy-and-read-the-bill/)
- [*The Founder's Playbook*](https://claude.com/resources/guides/the-founders-playbook-building-an-ai-native-startup)
- [docs/privacy-and-evidence.md](../docs/privacy-and-evidence.md)

---

← [Step 25: Measure Before Launch](../step-25-measure-before-launch/) · [Roadmap](../README.md#roadmap) · [Step 27: The PMF Verdict](../step-27-the-pmf-verdict/) →
