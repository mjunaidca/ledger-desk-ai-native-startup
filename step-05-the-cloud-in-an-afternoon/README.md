# Step 5: The Cloud in an Afternoon

Your product will run on Cloudflare and keep its records in Neon, so in this step you meet both, once, on something small. You set a billing notification before anything else, deploy a Cloudflare Worker, give it one Durable Object that keeps a counter, and connect it to a Neon database with one table that each company can read only its own rows of. Then you delete it all, so you know how to clean up. It is your first lesson in multi-tenancy, the rule that runs through the whole academy: many customer companies on one platform, and no company ever sees another's data.

> 🚀 **For your venture:** from your first pilot, you will hold several businesses' books on one platform. One leak between them ends the company. For Ledger Desk: two made-up shops in one table, and a query as one shop that cannot see the other's rows.

**Time:** about 5 hours.

## Learn first

- [19.2 Tables, rows and keys](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/tables-rows-and-keys-from-zero/). A database from zero.
- [19.8 Row-level security](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/row-level-security/). How Postgres itself refuses to show one company another's rows.
- [19.17 A database behind a stateless server](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/a-database-behind-a-stateless-server/). Why a Worker keeps nothing in memory between requests.

**Official docs:**

- [Cloudflare Workers: get started](https://developers.cloudflare.com/workers/get-started/guide/). Your first Worker, with Wrangler.
- [Durable Objects](https://developers.cloudflare.com/durable-objects/). Small, strongly consistent state with a name.
- [Neon: sign up and get started](https://neon.com/docs/get-started/signing-up). A serverless Postgres database.
- [Neon: row-level security](https://neon.com/docs/guides/row-level-security). Policies that filter rows by company.

## Why this step matters

The cloud is where a founder's money leaks first: a forgotten resource, a missing limit, a key in a public repo. Setting a notification first, keeping secrets out of Git and knowing how to delete what you made are founder habits, not engineer habits. And a company that learns tenant isolation on day one never has to bolt it on later.

## Why this technology for a startup: Workers, Durable Objects and Neon

- **What it is.** A Worker is code that runs on Cloudflare's network when a request arrives, and costs nothing when idle. A Durable Object is a small named object that keeps state and handles one request at a time. Neon is Postgres that scales to zero and can branch like Git.
- **Why a founder uses it.** You pay for use, not for servers waiting, which suits a startup with three customers. The same stack carries you to thousands.
- **What it solves.** Running software for many companies without running servers, and keeping each company's records apart with the database's own rules.
- **Alternatives.** A virtual server (you patch it and pay for it idle), a hosted backend such as Supabase (good, but a different stack from the book), or a database per customer from day one (strong isolation, but costly and slow to run at your size).

**In the Agent Factory Stack.** Every later technical step builds on these three pieces. Steps 18 and 19 run your worker in Durable Objects and Workflows; step 20 puts Better Auth in front; step 30 proves the walls between companies in every store.

## What you will learn

- Create a Cloudflare account with a billing notification set first
- Deploy a Worker with Wrangler, and keep its secrets out of Git
- Use a Durable Object, and see why its name decides whose state it is
- Create a Neon table with row-level security forced on, and set the company once per transaction
- Prove with a test that one company can't read another's rows
- Delete everything you made

## What you will build

`venture/toolkit/cloud-afternoon/`: a Worker named `<your-venture>-toolkit` with three routes: `/hello`; `/count/<company>`, which increments a Durable Object named for that company; and `/rows`, which reads a Neon table `notes (company_id, body)` with row-level security forced on, as one company taken from a test header (only in this toolkit: from step 20 on, the company always comes from the signed-in user). A test proves a query as company A returns none of company B's rows, even when it asks for them. A `CLEANUP.md` lists every resource you made and how you deleted it.

## Key concepts

- **Worker**: Code that runs on Cloudflare per request, with nothing kept in memory between requests.
- **Durable Object**: A named object with its own storage; the name decides whose state it holds.
- **Row-level security (RLS)**: A Postgres rule that filters every query by company, forced on even for the table's owner.
- **Tenant**: One customer company on a shared platform.
- **Secret**: A key or connection string, kept in `.dev.vars` locally and `wrangler secret put` when deployed, never in Git.

## Outline

1. A billing notification before anything else
2. A Worker, deployed
3. A Durable Object with a name
4. Neon, a table and row-level security
5. One company per transaction
6. The test that proves it
7. Delete it all

## Prerequisites

- [Step 4](../step-04-agent-skills/)
- A Cloudflare account and a Neon account, made for this academy

## Build it with Claude Code or Codex

> 🧭 **Work with the [Panaversity AI Method](../docs/panaversity-ai-method.md).** Treat this step as high-risk work: it touches accounts, secrets and company data.

> 🦄 **One human and AI: the three roles Claude Code or Codex plays in this step.** As your **co-founder**, it asks what you would do if a bill surprised you. As your **developer**, it deploys the Worker, the Durable Object and Neon, proves the wall and deletes it all. This step doesn't need its **domain expert** role.

**1. Start a new session for this step.** Open your local `learn-ai-native-startup` folder in Claude Code (the **Code** tab of Claude Desktop) or in Codex (the Codex app), start a new session for step 5, and write your "Done when" sentence at the top of `step-05-the-cloud-in-an-afternoon/NOTES.md`.

```text
You are my co-founder for this step. Read AGENTS.md, step-05-the-cloud-in-an-afternoon/README.md, venture/CLAUDE.md and my NOTES.md from the previous step. Tell me in a few lines what this step asks of me and of you, what you need from me first, and which commands you will need my permission to run. Don't change any files yet.
```

**2. Set the notification first.** In the Cloudflare dashboard, turn on a billing notification. In Neon, note your plan's limits. Write both in `NOTES.md`. Nothing is deployed until these are set.

**3. Deploy a Worker and a Durable Object.**

```text
Read the Workers get-started guide and the Durable Objects docs. In venture/toolkit/cloud-afternoon/, create a TypeScript Worker named [venture]-toolkit with a /hello route and a /count/<company> route that increments a Durable Object named "company:<company>". Set compatibility_date to today. Explain why the object's name decides whose counter it is. Then run it locally with wrangler dev and show me two companies' counters staying apart. Ask me before you deploy.
```

**4. Add Neon with row-level security.**

```text
Read Neon's row-level security guide. Create a migration for a table notes(company_id text, body text) with row-level security enabled and forced, a policy USING and WITH CHECK on current_setting('app.company_id', true), and a database role for the Worker without BYPASSRLS. Insert two made-up companies' rows. Add a /rows route that, inside one transaction, sets app.company_id with set_config(..., true) from a test header and reads the rows. Keep the connection string in .dev.vars, git-ignored, with a .dev.vars.example placeholder. Explain each line of the policy.
```

**5. Prove the wall.**

```text
Write tests that prove: a query as company A returns only A's rows; a query as A that filters for company B returns nothing; a query with no company set returns nothing, not everything. Show me each test failing first by temporarily removing FORCE ROW LEVEL SECURITY, then passing.
```

**6. Deploy, check, then delete.** Deploy when Claude asks, call the three routes, and take a screenshot of `/rows` as `cloud.png`.

```text
List every resource we created in Cloudflare and Neon. Write CLEANUP.md with how to delete each one, then walk me through deleting them myself, one at a time, and confirm each is gone. Don't delete anything yourself.
```

**7. Talk it through with your co-founder.** Understand what you deployed. Claude Code or Codex is your co-founder: it asks, challenges and proposes, and you decide.

```text
Walk me through what we just deployed: where each piece runs, what it would cost at 10 and at 1,000 customers, and what would break first. Then ask me to explain the row-level security policy back to you, and correct me. Ask one question at a time, say plainly when you disagree, and don't change any files unless I ask you to. Record any decision we make in venture/docs/decision-log.md.
```

**8. Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) and let Claude improve the work in rounds. Then, in GitHub Desktop, read the whole diff (no secrets, no personal details, no customer data), commit it as `step-05: <what you did>`, tag it `step-05-done` in **History**, and click **Push origin**.

## Testing targets

- The three tests pass, and each failed when row-level security was not forced
- Every resource is deleted, as `CLEANUP.md` records

## Submission checklist

Submit through your **fork**, following [SUBMITTING.md](../SUBMITTING.md). ⛔ Do not open a pull request to the academy repo.

- [ ] Your fork is synced with the academy repo
- [ ] This step's work is committed in `venture/`, with your notes in `step-05-the-cloud-in-an-afternoon/NOTES.md`
- [ ] No secrets, no real person's personal details and no customer data are committed
- [ ] A billing notification was set before the first deploy, and `NOTES.md` says so
- [ ] The connection string is only in a git-ignored `.dev.vars` and in Wrangler secrets
- [ ] Tenant isolation: a query as one company can't see the other company's rows, even when it asks for them, and a query with no company set sees nothing; tests prove both
- [ ] `cloud.png` shows the deployed `/rows` route, and `CLEANUP.md` records each resource deleted
- [ ] `NOTES.md` starts with your "Done when" sentence, and records what you did, your Gilsdorf grades with their evidence, and what you would do differently
- [ ] **Decision log:** any decision this step asked of you is in `venture/docs/decision-log.md`, with the options you weighed and who decided it, and the main one is yours
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-05-done` and pushed

## References

- [Cloudflare Workers: get started](https://developers.cloudflare.com/workers/get-started/guide/)
- [Neon: row-level security](https://neon.com/docs/guides/row-level-security)
- [19.8 Row-level security](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/row-level-security/)

---

← [Step 4: Agent Skills](../step-04-agent-skills/) · [Roadmap](../README.md#roadmap) · [Step 6: Measure an AI Worker](../step-06-measure-an-ai-worker/) →
