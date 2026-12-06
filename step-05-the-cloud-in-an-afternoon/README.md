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

## Practice questions

> 📝 **Practice in the PCSF-F style.** Ten questions written like the exam's: most are short scenarios about another startup at a moment of decision, and some show an exhibit, ask for a calculation or ask for the right order. Each says how many answers to choose. Answer on your own, without AI, in under two minutes each, then check all ten against the answers at the end. They were written for this academy, not taken from the exam, and they aren't graded. Record your score and the domains of your misses in `NOTES.md` ([step 51](../step-51-know-the-exam/) brings the scores together), and for every miss re-read the section the answer names. The [PCSF-F exam guide](../docs/pcsf-f-exam-guide.md) explains the domains.

**1.** A startup keeps two shops' sales in one Postgres table with a shop_id column. Its code adds WHERE shop_id = ? to every query. Which change adds the strongest protection against one shop seeing another's rows? *Choose one.*

- **A.** Turn on row-level security, forced even for the table owner, with the shop set once per transaction from the sign-in
- **B.** Add a code review rule that every new query must include the WHERE clause before it is ever merged
- **C.** Give each shop a separate table in the same database, created automatically whenever a new shop signs up
- **D.** Name each shop's rows with a random prefix, so that nobody can guess another shop's row IDs and request them directly

**2.** A founder names each customer conversation's Durable Object from a "workspace" value the browser sends with the request. Why is this a problem? *Choose one.*

- **A.** Each Durable Object can only be used by one request in its whole lifetime, so the object will fail when it is reused
- **B.** Durable Object names must be numeric, so a text value from the browser will fail to create an object
- **C.** The name decides whose state the object holds, so anyone can send another company's value and reach its state
- **D.** The browser can't send custom values in a request, so the workspace value will always arrive empty

**3.** A founder creates a cloud account for the academy's first deploy. Which should be done first? *Choose one.*

- **A.** Create a database with sample data, so that later steps have something to query
- **B.** Set a billing notification, so an unexpected cost is noticed early
- **C.** Invite the co-founder as an administrator, so that both partners can deploy
- **D.** Deploy a test Worker, so that the account has something running to check

**4.** A founder's Worker needs a database connection string. Which TWO practices keep it safe? *Choose two.*

- **A.** Put it in the code as a constant, but split it across two lines so that a secret scanner won't find it
- **B.** Put it in the Worker's configuration file, since that file is only read by the host during each deploy
- **C.** Keep it in a local secrets file that Git ignores, and commit only an example file with a placeholder
- **D.** Store the deployed value with the host's secret command, so it never appears in configuration files

**5.** A founder's test queries the sales table as Shop A and gets only Shop A's rows. Is that enough to prove isolation? *Choose one.*

- **A.** No: the test must also try to read and write Shop B's rows as Shop A and confirm that both attempts fail
- **B.** No: the test must be run in production, because isolation can't be tested against a development database
- **C.** Yes: if Shop A sees only its own rows, then the database must be filtering correctly for every shop
- **D.** Yes, provided the test is run for every shop in the table, one by one, each seeing only its own rows

**6.** A founder learns that a Cloudflare Worker keeps nothing in memory between requests. A counter kept in a module-level variable keeps resetting. Where should the counter live? *Choose one.*

- **A.** In a longer-lived Worker, configured to stay in memory for as long as possible between requests
- **B.** In a Durable Object or a database, which keep state between requests, not in the Worker's memory
- **C.** In the Worker's code, as a constant that is updated by a fresh deploy each time the count changes
- **D.** In a cookie in the customer's browser, which the Worker reads and increments on every single request

**7.** A startup's database has row-level security turned on, but the migration tool connects as the table's owner, and a test shows the owner can read every company's rows. What is missing? *Choose one.*

- **A.** A separate database for the migration tool, so that it never touches the production tables at all
- **B.** An index on the company column, so that queries filtered by company return faster than before
- **C.** A longer password for the owner, so that it is much harder for anyone to connect as the owner
- **D.** Forcing row-level security, so that the rules apply to the table's owner too

**8.** Exhibit: a request handler.

```
const shop = request.headers.get("x-shop-id");
await sql`select set_config('app.shop', ${shop}, true)`;
```

What is wrong with this code? *Choose one.*

- **A.** The setting is local to the transaction, so it should be made global for the whole session to work
- **B.** The shop comes from a header the caller controls, so a caller can set any shop; it must come from the verified sign-in
- **C.** Postgres can't store text settings with set_config, so the shop must first be converted to a number before calling set_config
- **D.** The shop should be set after the query rather than before it, so that the query runs with less overhead

**9.** A founder finishes learning the cloud tools and wants to tidy up the practice resources. What is the main reason to delete everything they made? *Choose one.*

- **A.** Because practice resources slow down the account, so new deploys take longer while the old ones remain
- **B.** Because the host deletes unused resources after a day, so they will disappear anyway if not deleted
- **C.** To know how to clean up fully, and to stop paying for or exposing resources nobody uses
- **D.** Because the academy grades the number of resources in the account, and fewer resources mean a better grade

**10.** A founder argues that a separate database for each customer is safer than shared tables, so the startup should start that way with its three pilot customers. What is the best response? *Choose one.*

- **A.** Shared tables with forced row-level security now; a dedicated database later for customers who need one
- **B.** A separate database per customer can't be backed up, so shared tables are the only safe choice in practice
- **C.** Separate databases from day one, because the law requires them for business data held about other companies
- **D.** Shared tables without row-level security, because filtering in the code is faster and is enough for three customers

### Answers

<details>
<summary>Open the answers only after you have answered all ten</summary>

**1. A.** The database itself filters every query by shop, so a forgotten WHERE clause can't leak another shop's rows. (B) a review rule helps, but one missed query still leaks; the database enforcing it doesn't depend on people; (C) separate tables are possible, but they multiply schema work; forced row-level security is the shared-table defence; (D) hiding IDs doesn't stop a query without a filter from returning every shop's rows. *Domain 4, Building Universal AI Applications (4.7 Multi-Tenant Data on Neon and Better Auth).* Re-read: [Key concepts](#key-concepts)

**2. C.** A Durable Object's name decides whose state it is; it must come from the verified sign-in, never from what a caller sends. (A) objects handle many requests; the issue is that the caller picks which object; (B) names can be text; the problem is who controls the name; (D) browsers send whatever the page sends; that is exactly why it can't be trusted. *Domain 4, Building Universal AI Applications (4.7 Multi-Tenant Data on Neon and Better Auth).* Re-read: [Key concepts](#key-concepts)

**3. B.** Setting a billing alert first means a runaway cost from a mistake is noticed before it grows. (A) the data can wait; the alert protects against everything that follows; (C) sharing admin access isn't the first safeguard; the cost alert is; (D) deploying first means anything that goes wrong is already costing money unseen. *Domain 1, The AI-Native Founder's Toolkit (1.1 Working with an AI Teammate Under Human Control).* Re-read: [Key concepts](#key-concepts)

**4. C, D.** The real value stays on the founder's machine; the committed example shows what is needed without the secret. The host's secret store keeps the deployed value out of the repository and out of config. (A) splitting a secret hides it from a scanner, not from anyone who reads the code; (B) configuration files are committed, so the secret would be in the history. *Domain 1, The AI-Native Founder's Toolkit (1.1 Working with an AI Teammate Under Human Control).* Re-read: [Key concepts](#key-concepts)

**5. A.** A cross-tenant test tries to cross the wall; seeing your own rows proves nothing about whether the wall holds. (B) isolation is tested in development first; production tests add risk; (C) a query can return its own rows for other reasons, such as a WHERE clause; the attempt to cross is the proof; (D) every shop seeing its own rows still never tries to reach another's. *Domain 4, Building Universal AI Applications (4.7 Multi-Tenant Data on Neon and Better Auth).* Re-read: [Key concepts](#key-concepts)

**6. B.** Workers are stateless between requests, so state belongs in a Durable Object or a database. (A) there is no guarantee any copy stays alive; state in memory is lost; (C) deploying to change a number is not state; it is a misuse of deployment; (D) the browser can change a cookie, so it can't hold a trustworthy count. *Domain 4, Building Universal AI Applications (4.4 Durable Workers on Pi Durable and Durable Objects).* Re-read: [Key concepts](#key-concepts)

**7. D.** Without forcing it, the owner bypasses the policies; forced row-level security applies them to everyone. (A) migrations must run on the real tables; the fix is to force the policies; (B) an index changes speed, not who can read which rows; (C) the issue is what the owner can see when connected, not how hard it is to connect. *Domain 4, Building Universal AI Applications (4.7 Multi-Tenant Data on Neon and Better Auth).* Re-read: [Key concepts](#key-concepts)

**8. B.** Setting the tenant per transaction is right, but its value must come from the verified identity, not a header. (A) per-transaction is correct; it stops one request's shop leaking into the next; (C) set_config stores text; the problem is where the value comes from; (D) the tenant must be set before the query, or the query runs unfiltered. *Domain 4, Building Universal AI Applications (4.7 Multi-Tenant Data on Neon and Better Auth).* Re-read: [Key concepts](#key-concepts)

**9. C.** Deleting what you made proves you can clean up, and stops idle resources costing money or leaking data. (A) unused resources don't slow new deploys; cost and exposure are the reasons; (B) hosts don't reliably delete your resources; idle ones keep costing and keep data; (D) grading isn't about resource counts; knowing how to clean up is the skill. *Domain 4, Building Universal AI Applications (4.7 Multi-Tenant Data on Neon and Better Auth).* Re-read: [Key concepts](#key-concepts)

**10. A.** Shared tables with forced RLS isolate tenants well and cheaply; a dedicated database is an option for a later enterprise tier. (B) separate databases can be backed up; their cost is running many of them; (C) no general law requires a database per customer; it is a design choice; (D) isolation matters from the first pilot; speed isn't the deciding reason. *Domain 4, Building Universal AI Applications (4.7 Multi-Tenant Data on Neon and Better Auth).* Re-read: [Key concepts](#key-concepts)

</details>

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
- [ ] **Practice questions:** your score out of ten and the domains of any misses are in `NOTES.md`, from answering the ten questions on your own before opening the answers
- [ ] **Decision log:** any decision this step asked of you is in `venture/docs/decision-log.md`, with the options you weighed and who decided it, and the main one is yours
- [ ] **[Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect):** `NOTES.md` ends with three lines in your own words: what you learned, what was hard and how you got past it, and what you will learn next on your own
- [ ] Tagged `step-05-done` and pushed

## References

- [Cloudflare Workers: get started](https://developers.cloudflare.com/workers/get-started/guide/)
- [Neon: row-level security](https://neon.com/docs/guides/row-level-security)
- [19.8 Row-level security](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/row-level-security/)

---

← [Step 4: Agent Skills](../step-04-agent-skills/) · [Roadmap](../README.md#roadmap) · [Step 6: Measure an AI Worker](../step-06-measure-an-ai-worker/) →
