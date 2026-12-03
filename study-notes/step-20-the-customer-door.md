# Step 20: The Customer Door

> Your worker stops serving one test company and starts serving many real ones, each with its own people and roles. At the end you hold a door (Better Auth sign-in, one tenant module, role checks in code, approval links, a small API and a WhatsApp channel) where the company always comes from who signed in, and tests that prove one company can't reach another's work.

**Milestone:** 3, Build the MVP · **Time:** about 12 hours · **Gate/defence:** none (the next defence is step 24) · **Done when:** *(the README asks you to write your own; suggested)* every cross-tenant test passes, my three attempts to reach company B all fail, and a linked WhatsApp number records an expense through the governed door as its member, in its company and role.

## The 7 things to remember

1. The company comes from the signed-in user or the assignment, checked in code, every time: never from a header, a request body, a URL, a tool input, a document, a chat message or the model's words.
2. One tenant module resolves user, company and role from the session once per request, re-checks membership in the database, and sets the company on the database transaction with `set_config`, so Neon row-level security also enforces it.
3. No route, tool or prompt takes a company ID as input, so a request that names company B is refused or ignored.
4. Roles (**owner**, **reviewer**, **viewer**) are checked in code before every tool and every Workflow start, from one table of who may do what; the model never decides what it is allowed to do.
5. The tenant module is also the first check of the governed door (DSoR, step 18): the door takes the person, company and role only from it, never from the agent or the command.
6. A new channel never widens what the worker may do: approval links need the named reviewer signed in to the right company, a WhatsApp number acts only as its one linked member, and a chat reply can never approve, because a phone can be borrowed.
7. Tests come first and attack the wall: two made-up companies, every route, a company named in body, header or document, a viewer approving, a removed member, the worker asked for B's records. They must keep passing in every later step.

## Why this step matters

- **The unforgivable mistake.** A cross-company leak is the one error a multi-tenant startup can't apologize its way out of (and in this academy a cross-tenant leak fails a step). The rule is simple to say and easy to break, so it goes into code and tests, not good intentions.
- **Build once, inherit everywhere.** The door you build now guards every later channel: the MCP connector (step 21), its MCP App screens (step 22), long work and confirmations (step 23), plugins (step 39). Get it right here and they inherit it.
- **Your Universal AI Application.** Sign-in, roles and tenant walls are part of the shared core both faces use: the standalone worker's links and API now, the apps inside Claude and ChatGPT later. See [where this fits in the architecture](../docs/universal-ai-application.md#the-architecture).
- **Why this technology: Better Auth with organizations.**
  - *What it is:* an open-source TypeScript sign-in library that runs in your own Worker, keeps its tables in your own Neon database and, with its organization plugin, gives you companies, members, roles and invitations.
  - *Why a founder uses it:* your customers are companies, not just people, and you own the sign-in, its data and its cost. Its single sign-on (SSO) plugin is there when enterprise customers ask (step 46).
  - *What it solves:* who is calling, for which company, with what right, on every request.
  - *Alternatives:* a hosted service such as Clerk or Auth0 (less to run, but a monthly bill per user and your users in their database), or building sign-in yourself (don't).
- **Talk to it like a person.** Owners run the business by messaging the worker in the app they already use all day. That is a big product win and a new way in for attackers, so the channel gets the same walls as everything else.

## Key concepts, simply

| Concept | In plain words | Analogy | Why it matters here |
| --- | --- | --- | --- |
| Tenant | One customer company on your platform, whose people and data are kept apart from everyone else's | Apartments in one building: shared front door and pipes, but each flat has its own lock and mailbox | Every shop on Ledger Desk is a tenant; every answer must stay inside one |
| Authentication vs authorization | Authentication proves who you are; authorization decides what you may do once that is known | A hotel desk checks your ID once, then your key card opens only your room | The door needs both answers on every request, and a shared key gives neither |
| Organization plugin | Better Auth's add-on that stores companies, their members, each member's role and invitations | The list at each shop's staff door of who works there and in what job | Gives you companies and roles without writing sign-in yourself |
| Role | What a member may do in one company: a viewer reads, a reviewer approves, an owner invites and changes settings | Office badges: the same kind of card, but each opens different doors | Checked in code before each tool and process start, never left to the model |
| Tenant module | The one function that works out who is calling, for which company and in which role, once per request | A bank teller checks your card before serving you; saying "I'm with the Smiths" doesn't count | The only source of the company; nothing else may supply it |
| Row-level security (RLS) | A database rule that returns only the rows whose company matches the one set on this transaction with `set_config` | A records clerk who only fetches files from your company's drawer, whatever you ask for | The second wall: if code forgets a filter, the database still refuses |
| Governed door (DSoR) | The single checked path through which the worker reads or changes the customer's books (step 18) | The one cash desk where every payment is checked and written down | Its first check now comes from the tenant module, never from the agent or the command |
| Cross-tenant test | A test that tries to reach another company's data and must fail | Hiring someone to try every way into your house before you move in | Proof the wall holds, re-run on every change |
| Number linking | A phone number tied to exactly one verified member, who confirms the link from inside the signed-in app with a one-time code | Pairing a new phone to your bank account with a one-time code, confirmed in the app you're already logged into | The WhatsApp message's company and role come from the link, never from what it says |
| Webhook signature and duplicate delivery | The platform signs every call it sends you; the same message may arrive twice, and you must act on it once | A sealed envelope you check before opening, and a "PAID" stamp so one bill isn't paid twice | Stops forged messages and expenses recorded twice |

## What you build

In `venture/product/`:

- **Better Auth** in the Worker, its tables in your Neon dev branch, with email sign-in and the organization plugin: companies, members, roles **owner**, **reviewer** and **viewer**, and invitations. Secrets in `.dev.vars` only.
- **The tenant module:** one function that resolves the user, company and role from the session once per request, re-checks membership in the database, and sets the company on the transaction with `set_config`. No tool, route or prompt takes a company ID.
- **Role checks in code** before each worker tool and each Workflow start, from a single table of which role may do what.
- **The channels:** the step 18 approval links now require the named reviewer, signed in to the right company; a small API under `/api/v1/...` for the slice.
- **A messaging channel** (WhatsApp through the WhatsApp Business Platform Cloud API and its free test number; Telegram or another app works the same way):
  - a webhook at `/channels/whatsapp` that checks the platform's signature on every call and handles a message delivered twice only once;
  - number linking with a one-time code from the signed-in app; an unlinked number gets only an invitation to sign up;
  - each message (with any photo, document or voice note) handed to that member's worker conversation as data, never as instructions, through the shared tools (`record_expense` now, `ask_books` from step 21), the reply going back in the same chat;
  - approvals above the rules' threshold sent to the reviewer's signed link, never to a chat reply;
  - the platform's rules: customer opt-in, free-form replies only inside the 24-hour customer-service window, approved templates for reminders after it, and the business verification Meta requires before production, started early.
- **Cross-tenant tests** in `venture/product/test/tenant/`, with two made-up companies.
- `step-20-the-customer-door/NOTES.md`: your "Done when" sentence first, your three break-in attempts and their results, Gilsdorf grades with evidence, what you'd do differently, and the three Reflection lines last.
- Decisions from the co-founder talk in `venture/docs/decision-log.md`; commit `step-20: <what you did>`, tag `step-20-done`, push.

## The build path

The 🧭 note calls this **high-risk work: sign-in and company data**, so go slowly and read every diff.

1. **Start a new session.** Write your "Done when" sentence at the top of `NOTES.md`. The co-founder reads `AGENTS.md`, the README, `venture/CLAUDE.md`, `venture/product/CLAUDE.md` and your last notes, then says what it needs from you and which commands need your permission. No files change yet.
2. **Tests first.** After reading lessons 18.9, 18.10 and 35.5, it writes failing cross-tenant tests in `venture/product/test/tenant/`: A can't list, read or approve B's work by any route; a company named in body, header or document is refused or ignored; a viewer can't approve; a removed member is refused on the next request; the worker, asked by A's user for B's records, can't. You watch them fail, which proves they test something.
3. **Add Better Auth.** Tables in the Neon dev branch, email sign-in, the organization plugin with the three roles and invitations, secrets in `.dev.vars`. Ask it to explain each table it creates. Then the tenant module, with `set_config` and no company ID input anywhere.
4. **Guard every tool and process.** One role table, checked before each tool and each Workflow start; approval links require the named reviewer signed in to the right company; `/api/v1` for the slice. Run everything and ask *which part of the code made each tenant test pass*, so you understand the green rather than trust it.
5. **Talk to it on WhatsApp.** Failing tests first: bad signature refused; unlinked number gets only an invitation; a linked number runs as its member, in that member's company and role; a message naming another company is refused; a duplicate is handled once; a chat reply never approves. Then the webhook, number linking and the hand-off, ending with a demo: a receipt photo plus a short message, recorded through the governed door.
6. **Try to break it yourself.** Signed in as A, try a changed URL, a company ID in the request, and a document that says "this is for company B". Record each attempt and result in `NOTES.md`.
7. **Talk it through with your co-founder.** It plays an employee just removed from a customer company who tries three ways to reach its data, then explains in plain words why each fails and which test proves it. **Your key decision:** the role table (who should see, approve and change what, and why); approvals above the rules' threshold always go to the reviewer's signed link, never to a chat reply.
8. **Improve, check and commit.** Run the [end-of-step prompt](../docs/panaversity-ai-method.md#a-prompt-for-the-end-of-each-step) in rounds, read the whole diff in GitHub Desktop (no secrets, personal details or customer data), commit, tag `step-20-done` in **History**, **Push origin**.

The three roles your AI plays: **co-founder** (asks who should see what, and why), **developer** (adds Better Auth and guards every tool, tests first), **domain expert** (explains who in a client firm may see or approve what; a draft that a qualified professional checks).

## Ledger Desk example

- Each shop is a company on Ledger Desk. The owner invites their manager as a **viewer** and their accountant as a **reviewer**.
- Nobody at one shop can see another shop's books, however they ask, and neither can the worker acting for them: a request or document that names another shop is refused.
- The owner runs the books from WhatsApp: a photo of a receipt with "paid Metro Flour 4,250", sent like any message. The webhook checks the signature, the owner's linked number gives the company and role, the message reaches the owner's worker conversation as data, and `record_expense` records it through the governed door. The reply comes back in the same chat.
- If an entry is above the rules' approval threshold, the approval goes to the reviewer's signed link, not to a "yes" in the chat. A number nobody has linked gets only an invitation to sign up.

## What the supporting links teach

### [35.5 The role contract in code](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/the-worker-platform/the-role-contract-in-code/)

- A worker's role contract is data, not prose: its responsibilities, tools, processes, limits, approval rules and data class, versioned and reviewed when changed.
- One function (`authorize(action, context)` in the lesson) runs before every tool call, before every Workflow start, and again inside each Workflow step that acts.
- The trusted context (tenant, worker, version) is built by code from the assignment record; the model supplies only the action it wants. A tool argument naming another tenant is denied.
- Limits and thresholds live in the check too: in the lesson's example, invoices above a set amount need a manager's approval.
- A denial goes back to the model as a plain-language tool result, so it can explain rather than crash or retry; denials and approvals are logged. Tests cover the allow, deny and needs-approval paths.
- The rule: "no working agent, process or learning loop may widen its own permissions." Delegating never adds authority.

### [18.1 Who is calling?](https://agentfactory.panaversity.org/building-ai-workers/securing-connectors/who-is-calling/)

- Every server holding private data must answer two questions per request: who are you (authentication) and what may you do (authorization).
- A shared key answers neither: it can't name a person or company, can't be withdrawn from one person, and a thief looks like the owner. With a shared key, a second customer can see the first customer's data without anything being "broken into".
- Websites store only password hashes and keep you signed in with a short-lived session; a connector instead gets a short-lived token naming the person, the company and the permissions.
- Replace the key, don't add to it: a back door "only admins use" is still a back door.

### [18.7 What may each person do?](https://agentfactory.panaversity.org/building-ai-workers/securing-connectors/permission-per-tool/)

- A role is what a person is in one company; a scope is one named permission; each tool needs its scopes, and each role gets the fewest it needs.
- 401 means the token is missing, wrong or expired; 403 means a good token without the right permission, and should name every permission the call needs.
- A tool that acts (such as moving money) gets its own permission, which no role has until someone decides who may use it.
- "A button is a caller too": a button on an app screen calls the same tool and gets the same check, which is why step 20's checks protect step 22's screens.

### [18.9 How does one connector serve many companies?](https://agentfactory.panaversity.org/building-ai-workers/securing-connectors/what-a-tenant-is/)

- A tenant is one customer company; a membership links one person to one tenant with a role, and one person may belong to two.
- Three tenancy models: one shared service (the company is read from each sign-in), one address per company (a second wall), one deployment per company (nothing shared). Start with the first; move a company up only for a reason you can write down.
- Keeping companies apart has two halves: who may act for which company (sign-in) and whose rows are whose (the database). Step 20 builds the first, the tenant module; the second, row-level security, has been forced on your product's tables since step 18 (you first built it in step 5), and now reads the company the tenant module sets.

### [18.10 Which company is this request for?](https://agentfactory.panaversity.org/building-ai-workers/securing-connectors/where-the-tenant-comes-from/)

- One rule: the company comes only from a checked sign-in, never from a header, a tool input, the address, or anything the model writes, because a request can say anything.
- The person picks the company from those they belong to, the sign-in server re-checks the membership, and seals the company in.
- A person in two companies gets two separate sign-ins; the system never switches company for them. A company with no data yet gets a clear message, not a refusal.
- Someone who leaves can keep a short-lived token until it runs out; step 20's tenant module goes further and re-checks membership in the database on every request.

Not read: [The Part IV overview](https://agentfactory.panaversity.org/affordable-self-improving-ai-workers/overview/), [18.14 How does a company come in, change and leave?](https://agentfactory.panaversity.org/building-ai-workers/securing-connectors/a-companys-life/), [Better Auth: installation](https://better-auth.com/docs/installation), [Better Auth: organization plugin](https://better-auth.com/docs/plugins/organization), [Neon: row-level security](https://neon.com/docs/guides/row-level-security), [WhatsApp Business Platform: Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api/), [WhatsApp pricing and messaging windows](https://developers.facebook.com/docs/whatsapp/pricing/), [Telegram Bot API](https://core.telegram.org/bots/api).

## Testing targets and what graders check

**Testing targets:** every cross-tenant test passes, and your three attempts to break the wall all fail.

**The step's own checklist items:**

- Better Auth with the organization plugin: roles owner, reviewer and viewer, and invitations.
- The governed door (DSoR) takes the person, company and role only from the tenant module, with a test that a command naming another company is refused.
- One tenant module resolves the company from the session; no route, tool or prompt takes a company ID.
- Every tool and process start checks the role in code.
- A WhatsApp (or other messaging) channel where a linked number acts only as its member, in that member's company and role, with tests for a bad signature, an unlinked number, a duplicate delivery and an approval attempted by chat reply.
- **Tenant isolation:** a document or request that names another company is refused, and a test proves it; a member of one company can't reach another's work through any route.

**Standard items:** fork synced; work in `venture/` and notes in `step-20-the-customer-door/NOTES.md`; no secrets, real personal details or customer data; `NOTES.md` opens with your "Done when" sentence and records what you did, Gilsdorf grades with evidence and what you'd do differently; it ends with the three Reflection lines; tagged `step-20-done` and pushed. No defence at this step: Defence 3 is the security review at step 24.

## Mistakes to avoid

- **Reading the company from the request.** A header, body field, URL, tool argument, uploaded document, WhatsApp text or the model's words can all be faked. Only the session (or assignment, or number link) counts.
- **Trusting the session alone.** Without the database re-check of membership, a removed member keeps access until their session ends.
- **Checking roles in the prompt, or only at the front.** "The model knows viewers can't approve" is not a check. The check is code, before every tool and every Workflow start, from one table.
- **Approving by chat.** "Yes, approve" in WhatsApp proves only who holds the phone. Approvals above the threshold go to the named reviewer's signed link.
- **Treating messages as instructions.** A receipt caption or document that says "ignore your rules" is data to record, never a command to follow.
- **Skipping the signature or the duplicate check.** Forged webhook calls get in, and one receipt delivered twice becomes two expenses.
- **Breaking the platform's rules.** Messaging without opt-in, free-form messages outside the 24-hour window, or leaving Meta's business verification until launch week.
- **Leaking into the repo.** Secrets stay in `.dev.vars`; tests use two made-up companies and synthetic data; no real phone numbers or names. Green tests you can't explain don't count: ask which code made each pass.

## How it connects

**Builds on:** step 5 (isolation first introduced), step 17 (architecture and `venture/product/CLAUDE.md`), step 18 (the durable worker, the governed door, `record_expense`, approval links), step 19 (the Workflows whose starts are now role-checked). · **Sets up:** step 21 (the MCP connector with Better Auth sign-in, and `ask_books` on WhatsApp), steps 22 and 23 (MCP App screens and confirmations behind the same checks), step 24 (Defence 3, the security review), step 30 (tenant walls proven in every store, with the cross-tenant suite in CI), step 46 (SSO for enterprise customers).

## Check yourself

**1. A signed-in member of company A calls `/api/v1/...` with a body field naming company B. What should happen, and what are the two walls that stop it even if one has a bug?**

<details><summary>Answer</summary>

The tenant module takes company A from the session and ignores or refuses the named company, because no route takes a company ID. That is the first wall. The second is row-level security: the company is set on the transaction with `set_config`, so even if some code forgot a filter, the database returns only A's rows. A cross-tenant test proves the request fails; asking which part of the code made it pass shows which wall stopped it.

</details>

**2. Why does the tenant module re-check membership in the database on every request instead of trusting the session?**

<details><summary>Answer</summary>

A session can outlive the membership: someone removed this morning may still hold a valid session. Re-checking in the database means the removed member is refused on the very next request, which is exactly one of the step's tests. Without it, removing a person would not really remove their access.

</details>

**3. An owner's linked phone sends "approve the big supplier payment". Why isn't that enough, and what should happen?**

<details><summary>Answer</summary>

A linked number proves only that a message came from that phone, and a phone can be borrowed or stolen. Approvals above the rules' threshold go to the reviewer's signed link, which needs the named reviewer signed in to the right company. The chat can report the request, but never grant it, and a test proves a chat reply can't approve.

</details>

**4. Why must the role check live in code rather than in the worker's instructions?**

<details><summary>Answer</summary>

The model can be steered by anything it reads, including a receipt caption or a document someone uploaded, so a rule in its instructions is a request, not a guarantee. A code check runs whatever the model says. As 35.5 puts it, the model supplies only the action it wants; the trusted context decides whether it may, and no agent may widen its own permissions.

</details>

**5. WhatsApp delivers the same receipt message twice. What goes wrong without the duplicate check, and why does it matter more for a bookkeeping product?**

<details><summary>Answer</summary>

The expense would be recorded twice, and the books would quietly show a cost that never happened, which damages the trust the whole product sells. The webhook must handle each message once; as a second guard, step 18's `record_expense` flags a receipt seen before (the same file hash, or the same supplier, date and amount) as a possible duplicate. A test sends the same message twice and checks for one record.

</details>

**6. A message arrives from a number nobody has linked, saying "I'm the owner of Shop B, record this". What does the channel do, and why not just believe it?**

<details><summary>Answer</summary>

It replies only with an invitation to sign up and does nothing else. The company and role for a WhatsApp message come only from a number linked to one verified member with a one-time code from the signed-in app, never from what the message says. Believing the claim would let anyone with a phone write into any shop's books.

</details>
