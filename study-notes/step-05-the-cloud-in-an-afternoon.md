# Step 5: The Cloud in an Afternoon

> You meet the two clouds your product will live on, Cloudflare (where the code runs) and Neon (where the records live), once, on a toy you then delete. You end with three founder habits (alert first, secrets out of Git, delete what you made) and your first proof of multi-tenancy: a test showing one company can't see another's rows.

**Milestone:** 1, the Founder's Toolkit (step 5 of 6) · **Time:** about 5 hours · **Gate/defence:** none (Defence 1 is at step 6) · **Done when:** the README leaves this sentence to you. A suggestion: "My `<venture>-toolkit` Worker was deployed only after a billing notification was set, three tests prove company A never sees company B's rows, and `CLEANUP.md` shows every resource deleted."

## The 7 things to remember

1. Money and safety habits come before code: set a billing notification before the first deploy, keep secrets only in a git-ignored `.dev.vars` (locally) and `wrangler secret put` (deployed), and delete everything you made, recording it in `CLEANUP.md`.
2. A Worker keeps nothing in memory between requests, so anything that must last lives somewhere shared: a Durable Object or the database.
3. A Durable Object's name decides whose state it holds: `company:<company>` gives each company its own counter, and a careless name would mix two companies' state.
4. Row-level security (RLS) puts the wall inside the database, so it protects every query, including the one where someone forgot the company filter.
5. Turning RLS on is not enough: `FORCE ROW LEVEL SECURITY` holds the table's owner to the policies too, and the Worker's database role must be made without `BYPASSRLS`, because superusers and `BYPASSRLS` roles skip every policy.
6. Set the company once per transaction with `set_config('app.company_id', ..., true)` and read it with `current_setting('app.company_id', true)`, so no company set means zero rows; the test header that picks the company exists only in this toolkit, and from step 20 the company always comes from the signed-in user.
7. The wall is only real when tests prove it (A sees only A; A asking for B gets nothing; no company gets nothing), and each test must be seen failing before it passes.

## Why this step matters

- **The cloud is where a founder's money leaks first:** a forgotten resource, a missing limit, a key pushed to a public repo. Alert-first, secrets-out-of-Git and delete-what-you-made are founder habits, not engineer habits. The README calls this high-risk work: it touches accounts, secrets and company data.
- **One leak ends the company.** From its first pilot, Ledger Desk holds several businesses' books on one platform. A company that learns tenant isolation on day one never has to bolt it on later.
- **What it is.** A *Worker* is code that runs on Cloudflare's network when a request arrives and costs nothing while idle. A *Durable Object* is a small named object that keeps state and handles one request at a time. *Neon* is Postgres (a widely used relational database) that scales to zero and can branch like Git.
- **Why a founder uses it, and what it solves.** You pay for use, not for servers waiting, which suits a startup with three customers, and the same stack carries you to thousands. It lets you serve many companies without running servers, and keeps each company's records apart with the database's own rules.
- **Alternatives.** A virtual server (you patch it and pay for it while idle); a hosted backend such as Supabase (good, but not the book's stack); one database per customer (strong isolation, but costly and slow to run at your size).
- **Everything later stands on these three pieces:** steps 18 and 19 run your worker in Durable Objects and Workflows, step 20 puts Better Auth (sign-in) in front, and step 30 proves the walls between companies in every store.

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| **Worker** | Your code, run by Cloudflare each time a request arrives; nothing stays in its memory afterwards | A temp cashier who forgets each customer once they leave; the shop's ledger does the remembering | Your three routes must get any lasting state from a Durable Object or Neon |
| **Wrangler** | Cloudflare's command-line tool: `wrangler dev` runs the Worker on your laptop, `wrangler deploy` puts it online, `wrangler secret put` stores a secret | A remote control for your Cloudflare account | Claude runs it, but must ask you before it deploys |
| **Durable Object** | A small object with a name and its own storage, handling one request at a time | A named locker: the name on the door decides whose things are inside | `/count/<company>` uses the object named `company:<company>`, so counters stay apart |
| **Tenant** | One customer company sharing your platform | One family in an apartment block: shared building, private flat | Two made-up tenants share one `notes` table |
| **Row-level security (RLS)** | A Postgres rule that filters every query on a table by company, whatever the query says | Hotel room keys: the lock refuses the wrong guest, not a sign asking politely | The wall holds even when code forgets to filter |
| **Policy: `USING` and `WITH CHECK`** | A policy is a yes-or-no test on each row. `USING` decides which existing rows you may see, change or delete; `WITH CHECK` decides which new or changed rows you may write | A post room: `USING` is which pigeonholes you can open, `WITH CHECK` is which ones you may put letters into | The `notes` policy has both, comparing `company_id` with `current_setting('app.company_id', true)` |
| **`FORCE` and `BYPASSRLS`** | The table's owner skips RLS unless the table is forced; a superuser or a role with `BYPASSRLS` always skips it | Forcing makes the building's owner use a normal room key; `BYPASSRLS` is a master key no lock refuses | `notes` is forced, and the Worker's role has no `BYPASSRLS` |
| **Per-transaction setting** | A named value (`app.company_id`) that lasts for one transaction: one all-or-nothing batch of database work | A visitor badge printed for one visit that expires at the exit | The company can't stick to a reused connection; no badge, no rows |
| **Secret** | A key or connection string (the address plus password your code uses to reach Neon) | A safe's combination: you and the bank's vault know it; it never goes on the shop window | `.dev.vars` (git-ignored) locally, Wrangler secrets when deployed, a `.dev.vars.example` placeholder in Git |
| **Billing notification** | An alert Cloudflare sends you about your spending | A smoke alarm for your bill: it warns you, it doesn't put out the fire | Set before the first deploy, and written in `NOTES.md` |

## What you build

- **`venture/toolkit/cloud-afternoon/`**: a TypeScript Worker named `<your-venture>-toolkit` with three routes:
  - `/hello`;
  - `/count/<company>`, which increments the Durable Object named `company:<company>`;
  - `/rows`, which, inside one transaction, sets `app.company_id` from a test header and reads the Neon table `notes (company_id, body)`.
- **A migration** (a SQL file that changes the database's structure, kept in the repo): table `notes(company_id text, body text)`, RLS enabled **and** forced, one policy with `USING` and `WITH CHECK` on `current_setting('app.company_id', true)`, a database role for the Worker without `BYPASSRLS`, and rows for two made-up companies.
- **Secrets:** the connection string in `.dev.vars` (git-ignored, never committed) and in Wrangler secrets once deployed; a `.dev.vars.example` placeholder is what Git sees.
- **Three tests:** A sees only A's rows; A filtering for B gets nothing; no company set gets nothing.
- **`cloud.png`**: a screenshot of the deployed `/rows` route.
- **`CLEANUP.md`**: every Cloudflare and Neon resource you made, and how you deleted it.
- **`step-05-the-cloud-in-an-afternoon/NOTES.md`**: your "Done when" sentence at the top; the billing notification and Neon's plan limits; what you did; your Gilsdorf grades with evidence; what you'd do differently; three Reflection lines at the end.
- **`venture/docs/decision-log.md`**: any decision from the co-founder talk.
- **Git:** commit `step-05: <what you did>`, tag `step-05-done`, push.

## The build path

Claude Code or Codex plays two of its three roles here: **co-founder** (it asks what you would do if a bill surprised you) and **developer** (it deploys, proves the wall and lists what to delete). No domain expert role this step.

1. **Start a session.** New session for step 5; write your "Done when" sentence at the top of `NOTES.md`. The opening prompt has your co-founder read `AGENTS.md`, the step README, `venture/CLAUDE.md` and your step 4 `NOTES.md`, then say what the step asks of each of you, what it needs from you first and which commands need your permission. No file changes yet.
2. **Alert first.** *You* turn on a billing notification in the Cloudflare dashboard and note your Neon plan's limits, both in `NOTES.md`. Nothing deploys until both are set.
3. **Worker and Durable Object.** Claude reads the Workers guide and the Durable Objects docs, builds `/hello` and `/count/<company>`, sets `compatibility_date` (which version of the Workers runtime's behaviour your code gets) to today, explains why the object's name decides whose counter it is, and shows two companies' counters staying apart under `wrangler dev`. It asks before deploying.
4. **Neon with RLS.** Claude writes the migration (table, enable and force, the policy, the role without `BYPASSRLS`, two made-up companies), adds `/rows` with `set_config(..., true)` inside one transaction, keeps the connection string in `.dev.vars`, and explains each line of the policy. Your job is to understand every line.
5. **Prove the wall.** Three tests, each shown failing first with `FORCE ROW LEVEL SECURITY` temporarily removed, then passing. Seeing a test fail proves it can catch a leak. Removing `FORCE` only makes them fail if they run as the table's owner and that owner has no `BYPASSRLS` (see Mistakes to avoid).
6. **Deploy, check, delete.** You approve the deploy, call the three routes and screenshot `/rows` as `cloud.png`. Claude lists every resource and writes `CLEANUP.md`, then walks you through deleting each one **yourself**, one at a time, confirming each is gone. It deletes nothing itself.
7. **Talk it through with your co-founder.** Topic: where each piece runs, what it would cost at 10 and at 1,000 customers, and what would break first; then you explain the RLS policy back and get corrected. One question at a time, disagreement stated plainly, no file changes unless you ask; decisions go in `venture/docs/decision-log.md`.
8. **Improve, check and commit.** Paste the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) for improvement rounds. In GitHub Desktop, read the whole diff (no secrets, personal details or customer data), commit `step-05: <what you did>`, tag `step-05-done` in **History**, then **Push origin**.

**Your decisions:** when to be alerted, approving the deploy, and confirming each deletion. The AI never commits or pushes.

## Ledger Desk example

- From the first pilot, Ledger Desk will hold several small businesses' books on one platform. One leak between them ends the company.
- In the toolkit, the two made-up companies are two made-up shops in one `notes` table (call them `shop-a` and `shop-b`; the names are illustrative). With the test header set to `shop-a`, `/rows` returns only shop-a's notes; a query as `shop-a` that asks for `shop-b`'s rows returns nothing; with no header, nothing.
- `/count/shop-a` and `/count/shop-b` increment two different Durable Objects, `company:shop-a` and `company:shop-b`.
- The same wall later guards real books: from step 20 the shop comes from the signed-in user (never from tool input, a document or the model), and step 30 proves the wall in every store with a cross-tenant suite in CI.

## What the supporting links teach

### [19.2 Tables, rows and keys](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/tables-rows-and-keys-from-zero/)
- A relational database keeps records in **tables**: one row per thing, one column per fact, each column with a type (text, number, date). Many programs can read and change it at once, safely.
- A **primary key** names exactly one row; a **foreign key** holds another table's primary key, so rows point at each other (one vendor, many invoices). The database refuses a foreign key that points at nothing.
- In tables that hold several companies, the key becomes the company plus the number together, which is why `notes` carries `company_id`.
- Learn to read three query shapes: choose rows (`SELECT ... WHERE`), join two tables (`JOIN ... ON`), count in piles (`COUNT(*) ... GROUP BY`). `INSERT`, `UPDATE`, `DELETE`, `CREATE TABLE` and `DROP TABLE` change data; "read-only" means `SELECT` only.
- Agents write the queries; you read each one before it runs. In the product, the model never writes SQL: tested code does.

### [19.8 Row-level security](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/row-level-security/)
- A filter in code protects only the queries that remember it; a database rule protects every query. The lesson's one-line summary: "The query never decided. The database did."
- Rows a policy refuses are invisible: reads skip them, updates and deletes change zero rows with no error, and inserting one is refused with an error. RLS on with no policy at all means nothing is allowed (default deny).
- Two different `true`s: in `current_setting(..., true)` it means "give a null, not an error, if it's missing" (so no company means no rows); in `set_config(..., true)` it means "for this transaction only".
- Policies on one table join with OR, and a policy without `TO` covers every role. One extra "report" policy with `USING (true)` showed a reader every company's rows while the original policies looked unchanged. Always ask what each role sees with all policies together.
- Who skips RLS: the table's owner unless the table is forced; a superuser or `BYPASSRLS` role always, forced or not. The book warns that the hosting service's owner role, and roles made in its dashboard, can carry `BYPASSRLS`, so it makes working roles in SQL in a migration and checks every role's rights on every build; forcing holds the owner only where the owner has no `BYPASSRLS`.
- The lab's three roles: an owner (migrations only, never serves a request), a loader (read and write, one company at a time), a reader (read only, one company at a time).

### [19.17 A database behind a stateless server](https://agentfactory.panaversity.org/building-ai-workers/business-data-and-retrieval/a-database-behind-a-stateless-server/)
- Stateless copies of a server keep nothing between requests; the database is the shared state they all read.
- A free serverless database sleeps after a few idle minutes, so the first call is slower; measure it rather than guess.
- A **connection pool** lends a few open connections to one call at a time, with a limit. Online there are many copies, so a connection service (Hyperdrive, in the book's field guide) keeps one shared pool.
- Put a time limit on connecting and on every query (the lab sets the query limit with `set_config('statement_timeout', ...)` beside the company), and turn every failure into a structured error: what happened, the likely cause, what to do next.
- Write down the limits that matter (queries, storage, compute hours, connections). Business data never goes in logs, traces or error text.
- A real bug: one copy opened a new connection per call and blew past the database's limit. It failed safely, with errors, never another company's rows.

### [Cloudflare Workers: get started](https://developers.cloudflare.com/workers/get-started/guide/)
- Create a project with `npm create cloudflare@latest` (the "Hello World", "Worker only" template); it makes `wrangler.jsonc`, a source file and `package.json`. The guide's template is JavaScript; the step asks for TypeScript.
- A Worker is a default-exported object with a `fetch(request, env, ctx)` handler that returns a `Response`.
- `npx wrangler dev` serves it at `http://localhost:8787` (the first run asks you to log in through the browser); `npx wrangler deploy` publishes it at `<worker>.<subdomain>.workers.dev`. A brand-new subdomain can return errors for about a minute.
- The guide doesn't cover secrets, `compatibility_date` or prices; it links to limits, pricing and spend settings. The `.dev.vars` and `wrangler secret put` rules come from the step README.

### [Neon: row-level security](https://neon.com/docs/guides/row-level-security)
- Neon's example is also a `notes` table, filtered per user through its Data API, which reads the user from a signed login token via `auth.user_id()`. Your Worker connects directly and sets `app.company_id` per transaction instead: take the ideas, not those functions.
- Enable RLS **and** grant the role its table privileges: RLS filters rows, it doesn't replace `GRANT`.
- A `FOR ALL` policy with only `USING` applies the same condition to new and changed rows; the step writes `WITH CHECK` explicitly anyway.
- Turn RLS on for every table you expose; without it, any signed-in user can read every row.
- It doesn't cover `FORCE`, `BYPASSRLS` or `set_config`; for those, rely on 19.8 and the README's prompt.

Not read: [Durable Objects](https://developers.cloudflare.com/durable-objects/), [Neon: sign up and get started](https://neon.com/docs/get-started/signing-up).

## Testing targets and what graders check

- **Testing targets:** the three tests pass, and each failed when row-level security was not forced; every resource is deleted, as `CLEANUP.md` records.
- **The step's own checklist items:** a billing notification was set before the first deploy, and `NOTES.md` says so; the connection string is only in a git-ignored `.dev.vars` and in Wrangler secrets; `cloud.png` shows the deployed `/rows` route; `CLEANUP.md` records each resource deleted.
- **Tenant isolation:** a query as one company can't see the other company's rows, even when it asks for them, and a query with no company set sees nothing; tests prove both. A cross-tenant leak fails a step.
- **Standard items:** fork synced; work committed in `venture/` with notes in the step's `NOTES.md`; no secrets, personal details or customer data; `NOTES.md` starts with your "Done when" sentence and records what you did, your Gilsdorf grades with evidence and what you'd do differently; it ends with three [Reflection](../docs/take-charge-of-your-own-learning.md#after-each-step-reflect) lines; tagged `step-05-done` and pushed. Submit through your fork ([SUBMITTING.md](../SUBMITTING.md)); never open a pull request to the academy repo.
- **Defence:** none here. Defence 1 comes at step 6.

## Mistakes to avoid

- **Deploying before the alert, or treating it as a brake.** A notification only warns you; the deletions recorded in `CLEANUP.md` are what leave nothing running.
- **A secret in Git:** a connection string in config, code, a test or a screenshot. Only `.dev.vars` and Wrangler secrets hold it; commit only `.dev.vars.example`, and read the whole diff before committing.
- **Serving requests as the owner role, or as a role made in the dashboard.** Either may carry `BYPASSRLS` and see every company. The Worker's role is made in SQL, in the migration, and you check its rights.
- **Expect a surprise in instruction 5.** `FORCE` changes only how the table's owner is treated. A role that doesn't own `notes` and has no `BYPASSRLS`, like the Worker's, is held by the policy either way, so if your tests run as it, removing `FORCE` changes nothing and they keep passing. The fail-then-pass the README asks for shows only when the tests run as the owner, and only if the owner has no `BYPASSRLS`. If the migration ran as Neon's default role (such as `neondb_owner`), that role owns `notes`, and Neon's docs say it gets `BYPASSRLS` through `neon_superuser`, so tests run as it fail even with `FORCE`. Don't fake a failure: ask your co-founder which role owns the table and which role each test runs as, and write down in `NOTES.md` what you found.
- **Setting the company for the whole connection** instead of with `set_config(..., true)` inside one transaction: a reused connection can carry one company's setting into the next request.
- **Adding a policy "just for a report."** Policies join with OR, so a new permissive policy can quietly open every company's rows.
- **Letting the test header outlive the toolkit,** or taking the company from tool input, a document or the model. From step 20 it comes only from the signed-in user.
- **Letting the AI delete resources, or commit and push.** You delete each resource yourself and confirm it's gone. Use only made-up companies, never a real customer's data.

## How it connects

**Builds on:** steps 1 to 4 (your fork and `venture/` folder, GitHub Desktop, writing failure tests before code, skills), `venture/CLAUDE.md`, and your step 4 `NOTES.md`. · **Sets up:** step 6 (Measure an AI Worker, Defence 1, which closes the toolkit); steps 18 and 19 (your worker in Durable Objects and Workflows); step 20 (Better Auth: the company comes from the signed-in user); step 30 (the cross-tenant suite in CI across every store); and every later `Tenant isolation:` checklist item.

## Check yourself

**1. The toolkit is tiny and you'll delete it the same afternoon. Why set the billing notification before deploying anyway?**

<details><summary>Answer</summary>

Because the habit matters more than this bill. The cloud leaks money through forgotten resources, missing limits and keys in public repos, and later steps deploy a real product. The notification warns you early but removes nothing, which is why the step also ends with `CLEANUP.md` and you deleting every resource yourself.

</details>

**2. You name the Durable Object `"counter"` for every request instead of `company:<company>`. What breaks, and why does it matter later?**

<details><summary>Answer</summary>

Every company now increments one shared counter, so state crosses between tenants: the name decides whose state an object holds. A counter is harmless, but later steps keep each conversation's work in Durable Objects, one object per conversation, where a careless name would mix customers' data.

</details>

**3. Your `/rows` code already filters `WHERE company_id = $1`. Why do you still need row-level security?**

<details><summary>Answer</summary>

A filter in code protects only the queries that remember it, and the next query, written by you or an agent months later, may forget. RLS makes Postgres apply the policy to every query on `notes`, whatever it says. That's why the test "A asks for B gets nothing" must pass even when the query explicitly asks for B.

</details>

**4. You remove `FORCE ROW LEVEL SECURITY` and your three tests still pass. Are the tests broken?**

<details><summary>Answer</summary>

Not necessarily. `FORCE` changes only how the table's owner is treated. If the tests run as a role that doesn't own `notes` and has no `BYPASSRLS`, like the Worker's, the policy holds them with or without `FORCE`, so they keep passing; removing `FORCE` makes them fail only when they run as an owner without `BYPASSRLS`. (Run as a role with `BYPASSRLS`, they would fail even with `FORCE`; for the Worker's role, it takes turning RLS off, or a policy that lets every row through as in question 6, to expose B's rows.) Find out which role owns the table and which role each test runs as, and record honestly in `NOTES.md` what you saw, rather than faking a failure.

</details>

**5. Why set the company with `set_config('app.company_id', x, true)` inside one transaction, not once when the connection opens?**

<details><summary>Answer</summary>

Connections are reused: a pool lends the same connection to call after call, so a company set for the whole connection could still be there when another company's request borrows it. With `true`, the setting ends with the transaction. If nothing is set, `current_setting('app.company_id', true)` gives a null (or an empty string, on a connection that set it in an earlier transaction), and neither matches any company's rows: default deny, not "show everything".

</details>

**6. A teammate adds `CREATE POLICY notes_report ON notes FOR SELECT USING (true)` for a quick dashboard. What happens, and what catches it?**

<details><summary>Answer</summary>

Postgres joins policies with OR, and a policy with no `TO` applies to every role, so now every role, the Worker's included, sees every company's notes, while your original policy looks untouched. Your test "a query as A that filters for B returns nothing" starts failing. That's why, from step 30, the cross-tenant suite runs in CI on every change.

</details>
