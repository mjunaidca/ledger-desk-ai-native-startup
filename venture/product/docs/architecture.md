# Ledger Desk: architecture (version 3)

*Version 3, drafted by Claude on 12 December 2026 from my sketch below, for the product chosen at the Idea gate and the slice chosen on 12 December 2026 (`venture/docs/decision-log.md`). The sketch lines were agreed with me one at a time; everything under the sketch was drafted by Claude and confirmed by me on 26 December 2026. Sources: the step 17 README, the "What you will build" sections of steps 18 to 24, `docs/universal-ai-application.md`, the expert's Rulebook v1 in `venture/ksor/`, the step 16 code and two experiments in `step-17-architecture-scope-and-claude-md/evidence/`. Version 2 (10 December 2026, one shop as the customer) is kept in that folder's `drafts-v2/`; version 1 in `drafts-v1/`.*

## My sketch (worked out together from 12 December 2026, one line at a time; each line says whose it is)

Five lines or boxes and arrows: my channels, what each face does, the core, where trust is checked, and which accounts hold the data. Where Claude's draft below differs from my sketch, my sketch wins and the difference goes in `venture/docs/decision-log.md`.

```text
1. Channels (Claude's table, accepted by me: "Use your table", 12 December 2026)
   firm's reviewer  -> connector in Claude; approvals by signed link   [slice]
   firm's preparer  -> the same connector                              [slice]
   the worker alone -> a scheduled monthly run, no chat needed         [slice]
   client's owner   -> a read-only page through the firm               [later]
   WhatsApp         -> later, or dropped

2. Faces (Claude's table, accepted by me: "Use your table", 12 December 2026)
   standalone worker    -> runs the month on a schedule: pulls from QuickBooks,
                           prepares the entries, proves the twelve balances,
                           writes the workpapers, stops at the approval
   connector in Claude  -> preparer and reviewer start a month, see its status,
                           read breaks and workpapers, ask about them, open the approval
   one screen in Claude -> the approval list: the batch of routine entries,
                           then each exception with its evidence
   skill over Intuit's  -> the same method in a firm's own Claude before they
   connector               sign up; the result is labelled a draft
   No face decides anything: both call the same tools in the core.

3. The core (my choice of option C, on Claude's suggestion, 12 December 2026)
   shared by both faces: sign-in, the firm's members and roles, the database
   with row-level security, the monthly workflow, the tools, the three records
   company, two levels:  the firm  = the company for sign-in and billing
                         a client  = walled inside the firm by a second database
                                     rule; staff are assigned to clients
   in the slice:         one firm, one client, every member assigned
   rules     -> my rulebook, approved by the expert
   case file -> one per client per month: read, proposed, approved, posted
   door      -> the only way to the client's QuickBooks

4. Where trust is checked (Claude's five checkpoints, accepted by me:
   "Yes, all five", 12 December 2026)
   1 sign-in    who this is and which firm            at the edge, before any tool
   2 two walls  the firm, then the assigned client    in the database, every query
   3 the role   a preparer proposes; only a reviewer  in the tool's code
                approves; nobody approves their own work
   4 the door   the approval exists and matches this  in the door, every write
                exact entry; a repeat does not post twice
   5 the label  a workpaper built on a reported       in the case file's code
                figure cannot be signed

5. Which accounts hold the data (Claude's table, accepted by me:
   "Yes, use it", 12 December 2026)
   the client's books                 QuickBooks        the client's account; the client owns them
   QuickBooks sign-in, per client     our secret store  ours; the client can revoke it
   firms, members, roles, assignments Neon              ours
   case files, approvals, audit trail Neon              ours; the firm can export them
   figures as read, with fingerprints Neon              ours; a copy of the client's data
   source documents (statements)      Cloudflare R2     ours; a copy of the client's data
   the rules                          the rulebook      ours; the expert approves
   added later the same day: a client's spreadsheet export        Cloudflare R2     ours; a copy; read and prove only
   Because we hold copies: the permission request says what we keep, for how
   long and how it is deleted. Whether the client must consent as well as the
   firm is a question for a qualified local adviser.
```

## The slice this serves

*27 December 2026 (Claude): the paragraph below is the choice of 12 December and says QuickBooks. As built, the books are our own ledger or an export; the QuickBooks adapter exists since step 45 and is switched off. `../AGENTS.md`, "The slice", has today's version.*

**For an accounting firm, one client company and one month.** The worker prepares the month in the client's QuickBooks, proves twelve balances and hands over the workpapers and the breaks. Nothing posts until the firm's reviewer approves, by exception. The reviewer signs. For a client whose books are a spreadsheet, it reads an export, prepares and proves only, and returns the approved entries as a file; it never writes to the spreadsheet. All data is made up (Intuit's sandbox and a made-up client) until a firm gives written permission and the deletion path of step 30 is built and tested (`venture/docs/data-permission.md`).

The slice is the first rungs of a longer ladder. The architecture is drawn for the whole ladder; only the first three rungs are built in the MVP.

| Rung | What the worker does | Slice or later |
| --- | --- | --- |
| 1 | Reads the client's books | Slice |
| 2 | Prepares the month: sorts and records the month's lines, as proposals | Slice |
| 3 | Proves twelve balances and lists the breaks, one workpaper each | Slice |
| 4 | Proves the other fifteen balances, which need registers and workpapers kept every month | Later, on evidence |
| 5 | Financial statements | Later; refused for now by the evidence rule (`venture/docs/scope.md`) |
| 6 | Other standards and tax rules | Later; each needs rules written and approved by a qualified person |

## The design in five sentences

1. The firm is the company for sign-in and billing, and each of its clients is walled inside it by a second database rule; staff see only the clients they are assigned to.
2. Every tool is defined once and both faces call it; tools never touch a client's books, only the door does.
3. The door runs the same checks for every command, and the guards that must never fail live in the database itself, so a bug in our code still cannot break them.
4. The month is one long piece of work (a Workflow) per client and month; it stops at the approval and waits for a person.
5. Rules come only from the expert's approved rulebook, every step leaves a record in the month's case file, and every figure carries a label saying how we got it.

## The four layers

Everything below the ownership line is ours. "Slice" means its first version is built in the MVP (steps 18 to 24). Where a slice row also lists a later step (25, 30, 34, 35, 39), that step hardens or extends it; it does not ship first there.

| Layer | Part | What it does here | Slice or later | Step |
| --- | --- | --- | --- | --- |
| Channels (host-owned) | Claude, ChatGPT, other MCP apps | The firm's preparer and reviewer start a month, read breaks and workpapers, ask about them and open the approval | Slice | 21, 22, 23, 34 |
| Channels (ours) | Signed links | The reviewer approves or rejects from a link that names the firm, the client, the month and the fingerprint of what is being approved, and that expires | Slice | 18, 20 |
| Channels (ours) | Schedules | The monthly run starts on its own; no chat is needed | Slice | 19 |
| Channels (ours) | A read-only page for the client's owner, through the firm | Books health for the owner | Later | not set |
| Channels (ours) | WhatsApp | Was the old product's channel for shop owners | Later, or dropped | 20 |
| **Ownership line** | | Above: the hosts own the chat and their model. Below: we own everything | | |
| 1. Faces | Standalone worker (Pi Durable) | Runs the month: pulls from QuickBooks, prepares the entries, proves the twelve balances, writes the workpapers, stops at the approval | Slice | 18, 19 |
| 1. Faces | MCP server (`createMcpHandler` at `/mcp`) | The same tools for Claude and ChatGPT; stateless; Better Auth OAuth | Slice | 21 |
| 1. Faces | One screen inside Claude | The approval list: the batch of routine entries, then each exception with its evidence | Slice | 22 |
| 1. Faces | Long work in the chat | Starting a month as an MCP Task, progress events, the approval confirmed outside the chat text | Slice | 23 |
| 1. Faces | A skill over Intuit's connector | The same method in a firm's own Claude before it signs up. Its figures are *reported*, so its output is a draft that cannot be signed | Slice (the skill only) | 4, 39 |
| 1. Faces | Skills over MCP, plugin, directories | The rulebook's "how to" packaged for the host's model | Later | 39, 40 |
| 2. Core | One tool layer (`src/tools/`) | Each tool once: description, Zod schema, role, code | Slice | 18, 21 |
| 2. Core | KSoR (the rules) | Rulebook v1, admitted by `ksor build`; answers and entries cite rule and version | Slice | 8, 18 |
| 2. Core | SSoR (the case file) | One append-only case file per client per month | Slice | 19 |
| 2. Core | DSoR (the door, `src/dsor/`) | The only way to a client's books: QuickBooks, or a spreadsheet export it only reads | Slice | 17 defines, 18 builds |
| 2. Core | Role contract and approval by exception | Who may call which tool; which entries ride in the batch and which need their own approval | Slice | 18, 20 |
| 2. Core | The monthly Workflow and a coordinator | One Workflow per client and month; one coordinator per firm, with a lock for each client's month, so two starts never work on the same month at once | Slice | 19 |
| 2. Core | Outbox | Anything that must be announced is written in the same transaction as the change and delivered after | Slice | 19 |
| 2. Core | Memory | What a client's own reviewer answered three months or more, as a suggestion; never decides, never overrides a rule | Built in step 43, on production since 25 December 2026, no lesson in use | 29, 43 |
| 2. Core | Releases of lessons | An approved lesson reaches a job only inside a numbered release of that firm: checked on today's test cases, tried on a share of jobs, compared, then promoted by a reviewer with a passkey touch or taken back by a stop rule. Learning has a monthly budget | Built in step 44, on staging since 25 December 2026 and not on production | 44 |
| 2. Core | Search by meaning | Rule passages by meaning | Later | 32 |
| 2. Core | Model router (AI Gateway) | One route in the slice | Slice: one route | 18, 35 |
| 2. Core | Paid check | Is this firm's plan paid? | Later | 37 |
| 3. Trust | Sign-in (Better Auth, organization plugin) | The session's active organization is the firm. Built once per copy of the Worker (step 26, `src/auth/shared-auth.ts`), holding no connection: each query goes to the pool of the request it runs in, and outside a request it refuses | Slice | 20, 26 |
| 3. Trust | The two walls (forced RLS) | The firm set per transaction from the session; the client checked against the person's assignments in the database; the Worker's database role owns nothing and cannot bypass | Slice | 20, 30 |
| 3. Trust | Guards in the database | See "Guards in the database" below | Slice | 17 tested in part, 18 builds |
| 3. Trust | Audit, evals, security review | Decision records (refusals too), golden cases, the cross-tenant suite for both walls, red team | Slice | 18, 24, 25, 30 |
| 4. Data and infra | Neon | Firms, members, assignments, case files, approvals, audit, figures as read with fingerprints | Slice | 16, 18 |
| 4. Data and infra | Workers, Durable Objects, Workflows, Queues, Cron | Where it runs | Slice | 18, 19 |
| 4. Data and infra | R2 | Source documents such as statements, and spreadsheet exports, keyed by firm and client | Slice | 18 |
| 4. Data and infra | The Worker's secret store | One QuickBooks sign-in per client; the client can revoke it | Slice | 18 |
| 4. Data and infra | Stripe | Payments | Later | 37 |

## In the book's six layers

| Book layer (verb) | Here | Slice? |
| --- | --- | --- |
| Channels connect | Claude and ChatGPT through the MCP server, signed links, schedules | Slice |
| Runtime executes | Pi Durable; the monthly Workflow; a coordinator per firm | Slice |
| Memory remembers | Approved lessons of one client; never a source of rules or figures | `src/learning/` (43), no lesson in use yet |
| KSoR knows | `venture/ksor/`, Rulebook v1; only admitted documents reach the worker | Slice |
| SSoR tracks | One append-only case file per client per month, in Neon | Slice |
| DSoR acts | The door in `src/dsor/`, with the QuickBooks adapter and the read-only spreadsheet adapter | Slice |

## People, roles and the AI

| Who | In the product | May | May never |
| --- | --- | --- | --- |
| The firm's admin | `admin` member of the firm | Invite people, assign staff to clients, connect a client's QuickBooks | Approve a month by being admin alone |
| The firm's reviewer | `reviewer` member, assigned to the client | Approve or reject the batch and each exception; sign the workpapers | Review a month in which they prepared any entry; approve by typing in a chat |
| The firm's preparer | `preparer` member, assigned to the client | Start a month, answer the worker's questions, propose a correction | Approve |
| The AI preparer | A service identity for one client, used only inside that client's Workflow or conversation | Read the books, propose entries, build workpapers | Approve, sign, post without a recorded approval, post a balancing amount (D2.1.2), act for another client |
| The client's owner | Not a member in the slice | Nothing yet | |
| The expert | Not a product role; works in `venture/ksor/` | Approve rules | Anything in a client's books |
| Us | Not a member by default | Run the service | Read a client's books without being invited |

**One person, several roles.** Step 24 (founder's decision, 18 December 2026): roles are a list. One membership may hold several roles, such as owner and reviewer, and a person may do what any of their roles may. Sign-in keeps them as one text value with commas; `rolesOf` (`src/auth/roles.ts`) is the only reader, and the database's trigger copies them into `door_members.roles` (text[]), where checks refuse an unknown or empty role, and a client combined with any other role. The AI is only ever `preparer`. Holding two roles changes nothing in rule 0.3.1: a reviewer who prepared an entry in a month still cannot approve that month.

**Nobody approves their own work.** The worker is always the preparer of what it proposes, so a person is always the second pair of eyes. The rulebook is stricter than my sketch and it wins: the person who reviews a month must not be the preparer of any entry in that month, and if only one human is available the month cannot close until a second human reviews (0.3.1). The rulebook also names the reviewer as a Ledger Desk person (S08); whether a firm's own reviewer may take that role is question A for the expert, and is not settled.

## The three records

### KSoR: the rules the slice uses

Every proposed entry and every workpaper names the rule ID and the rulebook version. The rulebook was written for a US contractor on QuickBooks, and 61 of its 143 rule documents name QuickBooks, almost always as "QBO" (recounted on 12 December 2026 with a search for either word; the same result as on 10 December), so it fits books that stay in QuickBooks.

| Part | Used for |
| --- | --- |
| 0 (basis, roles, settings, conventions) | Who may do what; the firm's limits |
| A to C (sorting, the chart of accounts, each event's entry) | Rung 2: preparing the month |
| D2.1 (rules for every reconciliation) | What every workpaper shows; "The AI never posts a balancing amount" |
| D2.2 (the reconciliation list), twelve of its 27 rows | Rung 3: R01, R03, R04, R05, R06, R08 and R09 against a third party's statement; R07, R10, R11, R18 and R27 against the books' own lists |
| D4 (review) | What the reviewer checks |

**How the rules reach the worker (built in step 18, 12 December 2026).** `npm run rules:sync` reads `venture/ksor/build.lock.json` and writes `src/rules/admitted.generated.ts`: every rule document the build marks stable and admitted, with its fingerprint (126 today), and the build's ID. A Worker cannot read a file at run time, so the list is generated into the source, and a test fails when the two differ. The door refuses an entry that cites a rule outside the list or another build. A numbered sub-rule (D2.1.2) is admitted when its document (D2.1) is. The list of rules whose entries may ride in the batch approval is still in code, from the spec, because the rulebook has no document on it. These three choices are Claude's and I have not confirmed them (decision log). The build file says `dirty: true`: the rulebook had uncommitted changes when it was built.

Two additions I proposed on 12 December 2026 are **not rules yet**: a workpaper shows the open items carried from last month, and it has a preparer field and a reviewer field. They go to the expert as proposed changes to D2.1. Claude never records an approval.

### SSoR: what one case file holds

One matter per client per month: `close:<firmId>:<clientId>:<YYYY-MM>`. Its Workflow's ID is made from the same three parts, `close-<firmId>-<clientId>-<YYYY-MM>-<length of firmId>`, because Cloudflare refuses colons. It holds:

- **What was read, as it was read.** The exact figures pulled from QuickBooks and each source document, with the time pulled and a fingerprint, so a workpaper can be reproduced after the books change. If the books change after the pull, the workpaper still shows what was read and the change is flagged.
- **Every claim with its origin, assigned by the server, never the caller.** *Observed*: we read it ourselves through the door. *Reported*: someone relayed it, for example through Intuit's connector. *Confirmed*: the reviewer checked it. *Inferred*: the AI worked it out. A workpaper built on a reported figure cannot be signed.
- **Two times on each record:** when it happened and when we learned it.
- **The proposals, the approvals and what was posted,** each decision recorded before the action, with the rule IDs and rulebook version relied on.
- **For spreadsheet books, the export itself,** with its fingerprint and the time the firm supplied it. Its figures are labelled *reported*, because we read a copy the firm supplied and cannot see the books change. The reviewer may confirm that the export is the client's books as of its date; that makes the figures *confirmed* and the workpaper signable against that fingerprint (my choice of 12 December 2026, on Claude's suggestion; the expert is asked in question G).
- **Open items carried to next month,** which is the memory a chat session does not have.

A correction is a new record that supersedes the old one; the database refuses any change or delete. The case file never authorizes a door action; it explains why one was asked for.

### DSoR: the governed door to the client's books

| Operation | Kind | Checks before it runs | Approval |
| --- | --- | --- | --- |
| Read accounts, balances, lines and lists | query | Identity, firm, assigned client, role | None |
| Pull a source document | query | The same; the copy goes to R2 with its fingerprint | None |
| Propose entries | command | Writes nothing to QuickBooks; records the proposal in the case file | None |
| Post approved entries | command | Full pipeline; the approval exists and matches this exact entry; an idempotency key so a repeat does not post twice | The batch approval, or the entry's own approval if it is an exception |
| Approve or reject | command | Caller is a reviewer assigned to the client, re-checked in the database, and prepared no entry in that month (0.3.1) | Is itself the approval; by signed link or the approval screen |
| Sign a workpaper | command | Every figure in it is observed or confirmed; no open exception | The reviewer's signature |

**Approval by exception.** One batch approval covers entries that follow an approved rule and tie out. Each break, each new vendor and each entry above a limit the firm sets needs its own approval. The limit, and which rules count as approved for the batch, need the expert.

Every command, in this order (DSoR specification, section 21): identity; firm from the session; the client from the person's assignments, re-checked in the database; permission denied by default; idempotency claim; fresh state; controls compiled from the rules; the decision recorded before any answer, refusals included; an intent record before any side effect; an intent with no outcome reads `OUTCOME_UNKNOWN` and is settled by reconciliation, never by the AI. Money is an exact decimal with a currency. Door tests are named after the specification's requirement IDs; that is not a claim of full conformance, and we depend on no DSoR package.

| Adapter | What it is | Slice or later |
| --- | --- | --- |
| `quickbooks-online` | A client's QuickBooks company through our own developer app, signed in per client; Intuit's sandbox first | Written in step 45 (24 December 2026) and tested against our own fake. **In Intuit's sandbox all 17 shared checks passed (the last 4 on 26 December 2026, before one later check was added). It is switched off** in production. Since 27 December 2026 staging can switch it on for one deploy, with a page where the owner connects one of Intuit's practice companies ([deploy.md](deploy.md)). Until then a client on QuickBooks comes in through Intuit's own connector in Claude or an export file, read by `spreadsheet-export`, and the reviewer confirms the source |
| `fake` | In memory, for tests; can fail after the side effect on purpose | Slice |
| `spreadsheet-export` | Reads an export of a client's spreadsheet books. Read and prove only: `post` is refused, and the approved entries are returned as a file for the firm to enter. Added on 12 December 2026 as a deliberate exception to my evidence rule (`decision-log.md`); it replaces the tests-only CSV loader, and tests load the made-up client through it | Slice |
| `native-postgres` | Our own ledger in Postgres (Neon in production), for a client with no books system. Back in the slice by my step 18 Done when (12 December 2026). For these clients we hold the master copy of the books | Slice |
| Other ledgers | Where a firm's clients keep other books | Later, only on evidence (`scope.md`) |

**Who chooses the adapter:** the door reads the name from the client's settings on every call and opens those books. No tool, message or model can name one. Books that are not connected are refused, and no others are opened in their place.

One contract test suite holds every adapter to the same behaviour: the same made-up client loaded through `fake`, `spreadsheet-export` and `native-postgres` must give the same figures. The contract differs in one place on purpose: the spreadsheet adapter refuses to post.

**Back on the academy's order (my decision, 12 December 2026):** the native and fake adapters are built in step 18, with the export reader beside them, and our own QuickBooks adapter is the first external adapter in step 45. Until then a client on QuickBooks comes in through Intuit's own connector or an export file, and those figures are reported until the reviewer confirms the source.

## Guards in the database, and the proof

The rails that must never fail are enforced by Postgres, not only by our code. These were tested on 10 December 2026 for version 2 (plain PostgreSQL 16.15, made-up data; files in `step-17-architecture-scope-and-claude-md/evidence/core-guards-*` and the tenant spike beside them). They tested one wall, with each set of books as its own company.

| Guard | What the database does | Held on 10 December? | Still needed in version 3? |
| --- | --- | --- | --- |
| G1 Same call twice | A unique key per company and idempotency key; a repeat returns the first result | Yes | Yes, for every post to QuickBooks |
| G2 Balanced entries | Refuses an entry whose lines do not sum to zero | Yes | Yes, on proposals before they are sent |
| G3 Intent before side effect | An entry cannot exist without an intent | Yes | Yes |
| G4 and G10 Open month only | Refuses a write to a locked month | Yes | Yes, on our side; QuickBooks has its own closing date |
| G5 Roles and walls | Forced RLS between companies; 8 of 8 tenant guards held | Yes, for one wall | Yes, and the second wall is new |
| G6 Append-only case file | No update or delete, even for a superuser | Yes | Yes |
| G7 Unknown outcome | An intent with no outcome reads `OUTCOME_UNKNOWN`; a replay does not post again | Yes | Yes; it matters more with an outside system |
| G8 Outbox with the change | The change and its announcement commit together | Yes | Yes |
| G9 Segregation | The approver prepared no entry in the month; every refusal recorded | Yes | Yes |
| G11 Two writers at once | The second writer waits for the first | Yes | Yes |

### The version 3 guards, tested on 12 December 2026

Plain PostgreSQL 17.7 on a throwaway local server, made-up data (two firms; one firm with two QuickBooks clients and one spreadsheet client). Files in `step-17-architecture-scope-and-claude-md/evidence/v3-guards-*`. **20 of 20 checks held; 7 guards were broken on purpose and each let the bad write through.**

| What was tried | Held? | Broken on purpose |
| --- | --- | --- |
| A reviewer of firm B reads firm A's entries | Yes: 0 rows | |
| A preparer assigned to one client reads, or even sees, another client of the same firm | Yes: 0 rows | Without the client clause in the policy: 1 row read, the client seen |
| A write to an unassigned client named in the input | Yes: refused by the policy | Without the client clause: row written |
| No firm set in the session | Yes: 0 rows | |
| A person assigns themselves to a client | Yes: no permission | With an insert right: assignment written |
| A post with no approval, or with another entry's approval | Yes: refused | With the post guard off: posted |
| A post whose entry differs from what was approved | Yes: refused | With the post guard off: posted |
| The same post request twice; the same entry under a new key | Yes: 1 post | Without the one-post-per-entry key: posted twice |
| A recorded post edited afterwards | Yes: no permission | With an update right: edited |
| The AI approves; a reviewer who prepared an entry that month approves (0.3.1); an approval recorded in someone else's name | Yes: all three refused | With the approval guard off: all three approved |
| A post to spreadsheet books | Yes: refused | With the post guard off: posted |
| Signing a workpaper built on a reported figure; signing with an exception open; the AI signing | Yes: all three refused | With the signing guard off: all three signed |
| The honest path: a reviewer who prepared nothing approves, the entry posts once, a clean workpaper is signed | Yes: works | |

**Not tested yet:** anything against QuickBooks itself (a timed-out post, a revoked sign-in, books changed by another writer); Neon's HTTP driver and pooler (step 18); Better Auth's real tables (step 20); speed with many rows (step 30). The spike binds one approval to one entry; a batch approval is many such rows in one transaction, which is not tested as a batch.

### The door's records in Postgres (built in step 18, 12 December 2026)

The door's own records (decisions, proposals, approvals, intents, documents, workpapers) have a Postgres store (`src/dsor/records/`) beside the stand-in kept in a conversation's own storage. The Worker uses Postgres when it has the `RECORDS_DB` binding and the stand-in when it does not.

- **Insert-only.** No table is ever updated or deleted. An entry's state is its last transition row; an outcome, a document's use and a signature are rows written once. The app's role has SELECT and INSERT only, and a trigger refuses a change even by the owner.
- **The first wall is a database rule:** forced row-level security on every table, the firm set for each transaction.
- **The second wall for these records is in the door's code,** checked on every call against an assignments table the app's role cannot write. For the ledger's own tables it is a database rule. Not yet a database rule here.
- **The Worker's login** (`src/db/records-connection.ts`) is `ledger_worker`: not the owner, owns no table, cannot pass row-level security, and can read nothing on its own. Each transaction steps into the app's role and sets one firm, for that transaction only. A firm's set-up (members, clients, assignments) can be written only by the owner, outside the Worker.
- **Through Hyperdrive, by my choice.** So far only the local binding has run, which connects straight to the database. The pooled service is made in the Cloudflare account before the first deploy, and whether a transaction's role and firm setting hold through it is not tested yet.
- **Tested:** the door's and the cross-client suites run unchanged over this store on plain Postgres 17, and the fifty live jobs ran with their records on Neon, on the production branch by mistake (`step-18-build-the-durable-worker/evidence/worker-on-postgres-2026-12-12/`).

### What Intuit's documentation shows (read 12 December 2026, not run)

| The door needs | Intuit's Accounting API documents | Checked? |
| --- | --- | --- |
| Balances at a month end | A TrialBalance report with start and end dates | Read |
| The month's lines per account, with a cleared flag | A GeneralLedger report with dates, an account filter and an `is_cleared` column | Read |
| Receivables and payables aging | AgedReceivables and AgedPayables reports with a report date | Read |
| Post an entry | Create a JournalEntry with debit and credit lines; each object carries a `SyncToken` that makes a stale update fail | Read |
| One company per sign-in | Every call is addressed to one company's `realmID` | Read |
| A repeat-safe create | Yes: the `requestid` parameter, at most 50 characters. The same one again returns the first answer (read 24 December 2026) | [Basic field definitions](https://developer.intuit.com/app/developer/qbo/docs/learn/learn-basic-field-definitions) |
| Mark items reconciled, read the closing date, the sales tax liability report | Not looked up | Not checked |

Intuit's own QuickBooks Online MCP server (open source, runs locally) lists 142 tools, including the trial balance, general ledger and aging reports and creating a journal entry, with switches that turn off writes, updates and deletes. That is what the draft-only skill would lean on if the connector inside Claude exposes the same tools, which is not checked.

## Two writers, and what happens after the save

- **Who else can write this at the same moment?** The firm's coordinator holds a lock on each client's month while it starts. But QuickBooks has other writers we do not control: the client and the firm's staff can change the books at any time. So the door looks in the books for the same cost (same amount and vendor within the client's window, rulebook A2.3) when an entry is drafted and again just before it posts; what came in since goes back to the reviewer. Between that last look and the post someone can still enter it. Our own ledger closes that: it takes one client's posts one at a time and looks again in the transaction that writes (`SAME_COST`). QuickBooks has no such lock, so its adapter (step 45) cannot promise this. An entry with no vendor is not checked. An entry also keeps the name of the books it was drafted for: if the client's settings name others by the time it goes out, nothing is sent and the reviewer decides again. The fingerprint of what was read shows when the books moved under us.
- **What if a post to QuickBooks fails halfway?** The intent is recorded first. If we do not know the outcome, it reads `OUTCOME_UNKNOWN`, and a reconciliation read settles it before anything is tried again. The door never blindly retries. Turning a Workflow step's retries off is not enough by itself: Cloudflare may run a step again when its engine restarts in the middle of it (its Rules of Workflows page, read 13 December 2026). So each entry's post has one fixed attempt name, and an attempt that comes back is settled by reading the books, never posted again. "Not found" settles nothing while a post may still land: settling waits for a post under way, every adapter states how long after it was asked a post may land (`landsWithinMs`), and the read goes to the books named on the intent. When code settles one, the record names `system:reconciliation`, a name that can do nothing else and that no member can have. If it stays unknown for an hour the month ends as `outcome_unknown`, for a person. An entry that turns out not to have landed stops the month until a stop on record names it; it must be proposed and approved again, and the hand-over lists it.
- **What if an answer from the reviewer is lost, or comes just as the wait ends?** The event that wakes the Workflow carries no decision. After every wake and every timeout the Workflow reads the decision from the door's own records. Only the link's own deadline ends a wait: if the engine ends one early, the month waits on, and after twenty wakes with no decision it stops for a person.
- **What if a scheduled run is missed, or runs twice?** A run remembers nothing. It asks each firm which clients' day has come and whose month has not started, so the next run makes up for a missed one, and the month's row stops a second start. It also queues every month that was asked for and has not started, for example one whose event came while the firm was stopped. The list of firms comes from one database function that returns IDs only; every other read stays inside one firm.
- **What if a web event is lost, repeated or forged?** The firm's own signature over the exact text is checked before anything is believed. The event's ID is claimed once, then the event goes on a queue. If the queue does not answer, the sender is told to send again; a repeat is queued again until its month has started. An event whose IDs could not name a month is refused.
- **What if an announcement is lost?** It is a row written with the change itself. Every end of a month has one, not only a finished one. A queue message says only that a firm has something waiting; the consumer delivers each unsent row and then marks it. A crash between the two delivers it again, and the receiver knows the row's ID. A row left unsent is found by the next scheduled run. Marking is the one change the outbox allows, once, through one database function.
- **What if an entry arrives from a chat while the month is under way?** The chat's worker drafts it through the door and tells the month. The month asks the reviewer about it before it goes on, also when it was already waiting for the signature. If the message is lost, the signature is refused while any entry waits that nobody was asked about. After the signature nothing more is taken in.
- **What if the case file and the Workflows disagree?** Once a day a check compares them for every client. It also finds a month whose day has passed and that was never opened. Each mismatch is recorded once, for a person, and announced through the outbox. It repairs nothing. An engine that cannot be reached is a check that failed, never a mismatch.
- **What if the same call arrives twice?** Each command carries an idempotency key; the second gets the first's result.
- **Is each error message true?** The door returns `ALLOW`, `DENY` with the rule or control that refused, `REQUIRE_APPROVAL` naming who must approve, or `OUTCOME_UNKNOWN`. It never says "failed" for an outcome it does not know.

## Follow one request

**The month.** On the scheduled day the Workflow for one client and month takes the month's lock, reads the books and pulls the statements through the door, and stores each as read with its fingerprint. The worker sorts the month's lines under the rulebook and records each as a proposal with its rule. It builds the twelve workpapers and lists the breaks. It sorts the proposals: those that follow an approved rule and tie out go in the batch; each break, new vendor and entry above the firm's limit becomes an exception. Then it stops and waits.

**The approval.** The reviewer opens the approval screen in Claude or a signed link. They approve the batch once and decide each exception with its evidence. Each approval is recorded before anything posts. The door then posts exactly the approved entries to QuickBooks, and settles any unknown outcome by reading the books. Every balance is read again, and one that the posts moved is proved again. The reviewer then gets a second link, for signing the workpapers that agree. What does not agree is handed over as open, with its difference. A reviewer who does not answer within the link's seven days ends the month as expired.

**A question.** The preparer asks in Claude why a balance does not agree. The tool gets the firm from the session and checks the client against the preparer's assignments. It answers from the workpaper and the case file with the figures, their labels and the time they were read, or says it cannot answer.

**The front door.** A firm that has not signed up runs the skill in its own Claude with Intuit's connector. The skill follows the same method, but every figure is reported, so the output is marked a draft and cannot be signed.

## The connector, as built in step 21 (15 December 2026, used on staging from Claude and ChatGPT)

- **One set of nine tools** for our own chat and for an AI app: `what_needs_me`, `open_document`, `draft_entry`, `answer_question`, `explain_balance`, `ask_books`, `start_month`, `send_feedback` (step 26: a bug, request, praise or confusion kept with the signed-in person's own firm, never a name or contact), and `search_documents` (step 32: the lines of the client's own documents and of our approved rules that answer a question, each with document, version and line, or that they don't answer). They are defined once in `src/tools/`. None approves, posts or signs.
- **Since step 45 our own chat has three more,** and no `draft_entry`: `month_entries`, `read_rules` and `propose_entries`, which takes any entry that balances. The code checks safety only and a person approves each entry ([what it refuses](../../../step-45-your-moat/evidence/freed-worker/README.md)). An AI app's tools are unchanged.
- **Signing in.** The AI app names itself with a public document; nobody can register one with us. The person signs in on our own page and allows one app for one firm. Sign-in refuses the answer when the firm on the screen is not the firm of the session.
- **On every call** the token gives the person and the firm; the membership, the role and the client assignment are read again from our records. Nothing is kept between calls.
- **What comes back is data.** Words from documents and people sit inside a fence with a random name. Links go only to our own approval page.
- **Totals only for a viewer.** One rule in `src/books/pay.ts` is used by every tool, so pay cannot be read through another one.
- **One document, one entry.** The entry carries its document's fingerprint as its subject, and the door lets only one live entry hold it.
- **Renewal.** A token lasts 15 minutes; a connection renews with a refresh token until it is removed or left unused for 30 days (the founder's decision, 15 December 2026). Our sign-in adds `offline_access` itself when an app asks for `ledger`, because ChatGPT asks only for what our resource metadata lists, and `offline_access` is kept out of that metadata as the MCP guidance says.
- **Known limits.** A client kept as a spreadsheet export is not read from an AI app. A photo attached inside Claude or ChatGPT does not reach us. The "recorded twice" check needs a supplier on both lines; two lines without one are reported as "two lines fit", not as a duplicate. An answer given through an AI app is that app's record of what the person said, and is marked so.

## The worker platform, as built in step 29 (21 December 2026, on staging and production since 21 December 2026, made-up data only)

The rules are in `platform-policy.md`; this says where each lives.

| Part | Where | What it does |
| --- | --- | --- |
| Worker definition and contract | `src/platform/definitions.ts`, `contract.ts` | One versioned worker, two places (chat, month). Every tool call is checked against the place's list, client and month |
| Control plane | `src/platform/control-plane.ts`, kept in the firm's coordinator | Gives out each piece of work, and pauses month work or chats. Asked again before each tool call |
| Model register and router | `src/platform/models.ts`, `router.ts` | A model gets a job only if it may see the data and has passed that job's tests; then the cheapest first |
| The door to models | `src/platform/gateway.ts` | Every call goes through Cloudflare AI Gateway and asks it to keep no question or answer |
| Company keys | `src/platform/api-keys.ts`, `api-keys.sql` | Made by the owner with a passkey touch, stored as a hash, for named clients. The database refuses a key made by anyone else, or widened later |
| Public API | `src/api/public.ts`, `docs/openapi.json` | The same tools as the chat and the connector, with a key in place of a person |
| `close.ready` | `src/platform/webhook.ts` | Signed, retried with the same ID, looks back ten minutes for a change saved late |
| `month.ready_to_sign` (step 45) | The same file | Tells one client's accountant that a month waits for a signature. Only the clients its owner named. Kept under a key of its own, so going back a release sends it nothing |
| A stopped month is told | `src/month/stopped.ts`, `GET /api/v1/stopped` | The home page names it to the staff assigned to that client; a viewer is not given the reason |
| Routing report | `src/usage/routing-report.ts` | `scripts/weekly-report.sh --routing` |
| Our own company's workers (step 46, two registered, on in production since 26 December 2026) | `src/operations/`, `src/api/operations.ts` | A role contract checked in code, each action at most once, and cases that reach a person by role in a stated time ([internal-workers.md](internal-workers.md)) |

**Order of a deploy:** the two database parts (`src/usage/routing.sql`, `src/platform/api-keys.sql`) and the gateway first, then the Worker. Without the gateway a real firm's worker says no model is available.

**When an event may be sent (the rule, 26 December 2026):** the person's role and clients are read directly before each post, and that check is what allows it. Someone who loses access after the check can still get that one event, because no check covers the time until it arrives. It holds the client's ID, the month and one sentence, and its link asks for sign-in again. The next event is not sent. `test/long-work/events.test.ts` takes a person away in the middle of a round to show it.

**Known and left alone:** step 23's webhooks for AI apps read changes by position in the same way `close.ready` first did, so a month change saved late can be missed there.

## The QuickBooks adapter, and what we keep of a client's books (step 45)

*24 December 2026. Written by Claude. Every Intuit fact here was read on Intuit's own pages that day; none has been tried on Intuit's servers. The only QuickBooks it has met is our own fake (`test/quickbooks/fake-quickbooks.ts`).*

### What we read live, and what we keep

**The rule: QuickBooks is the truth. We read it when we need it, and again just before every post, because the client's accountant works there directly.**

| Kept by us | Where it came from | How old it may be |
| --- | --- | --- |
| The log of every decision, approval, intent and post | Us | Never stale: it says what we did |
| A figure a workpaper was built on, with the time it was read and a fingerprint | QuickBooks | Evidence of that moment. Never used as today's figure; proving again reads again |
| Documents the firm uploaded, and their search passages | The firm | Not a copy of QuickBooks |
| The sealed sign-in to the client's company | Intuit | Refreshed before it runs out |

**We mirror nothing of QuickBooks today.** Search covers uploaded documents and the rulebook, never ledger lines. So there is no copy to go stale, and no webhook receiver or nightly check was built. When QuickBooks can't be reached, the answer is "not now", never an old figure.

**If we ever copy records** (for search, say), these come first, before the copy is used:

1. Each row carries QuickBooks' ID and a "last synced" time.
2. Intuit's [webhooks](https://developer.intuit.com/app/developer/qbo/docs/develop/webhooks/best-practices) refresh it. They can come late, twice or out of order, so they only say "read this again".
3. A nightly run of its [change feed](https://developer.intuit.com/app/developer/qbo/docs/api/accounting/all-entities/changedatacapture) catches what they missed, deletions too. The feed goes back 30 days.
4. A row not checked for 24 hours is marked stale and is not used in an answer.

### Whose company it is

Row-level security can't guard books that are not in our database. These do:

| Guard | Where |
| --- | --- |
| Each client's sign-in is sealed for that firm and client, and found from the books the door named, never from input | `src/dsor/connections.ts` |
| Every call first asks which company answers, and stops unless it is the one the owner confirmed | `quickbooks/api.ts` |
| One company serves one client of one firm at a time, also when two firms connect at the same moment (the founder's decision, 25 December 2026). The key of `door_company_claims` holds it, across firms | `src/dsor/one-firm.sql`, `quickbooks/connection.ts` |
| A client that changes firms disconnects the old one first. Its sign-in here is deleted, and no new token is asked for without holding the company | `quickbooks/connection.ts` |
| The cross-tenant suite runs against it | `test/cross-tenant/quickbooks.test.ts` |

### Never twice

The entry's key becomes Intuit's `requestid` and the entry's number. If no answer comes, the outcome is unknown. Nothing is sent again; after three minutes a person or the schedule looks the entry up by its number, and checks the whole key in its note. If it is there as approved, it is recorded as posted. **If it isn't found, it stays unknown**, because someone may have renumbered it. A reviewer then looks in QuickBooks and says which entry it is, or that it isn't there (`settleByHand` in the door), on the page `/unsettled` with their passkey. The AI can't settle it. A month that ended because of it is then carried on by a reviewer; it reads the books again first and never sends that entry again.

The company is part of the approval. Which QuickBooks company answered is kept with the draft and with the record made before sending, and every call checks it. If the owner connects another company in between, nothing is read from it or sent to it for that entry, and the entry must be proposed again. An unknown outcome waits for the first company to be connected again.

The approval, its end date and the reviewer's standing are checked twice: before the books are read, and again after the last read, right before the entry is sent.

### How a client is connected (27 December 2026)

The firm's owner opens `/connect/quickbooks`, signs in at Intuit and comes back to `/connect/quickbooks/back`. **Coming back connects nothing.** The company Intuit names is kept sealed, on hold for ten minutes. The owner sees its name, and says yes with a passkey for that client and that sign-in.

| What could go wrong | What happens |
| --- | --- |
| Someone who isn't the owner opens it | Refused. An admin too: this hands us the client's whole books |
| The return arrives twice, also at the same moment | It counts once. The second is told so, and Intuit is asked once |
| The return is for another firm or person, was changed, or is older than ten minutes | Refused before anything is asked of Intuit |
| The owner says no at Intuit, or the code has run out | The page says which. Nothing is kept |
| The database fails half-way through the yes | Everything is as it was before, and the same yes works again |
| Another firm has the company | Refused, without naming that firm |
| Entries are approved and not posted, or lost from sight | Disconnecting, or connecting another company, stops and says how many. A second press goes on |
| Another company replaces the first | The page names both. Our access to the old one is ended at Intuit, or the page says that Intuit didn't confirm it |

Only a client whose own settings say `quickbooks-online` can be connected, so no page moves a client between two sets of books.

### What it can't do

Declared in code (`quickbooks/declared.ts`) and held by tests. The two that matter most:

- **Someone typing the same cost in QuickBooks in the second before our post is not stopped.** We look just before; QuickBooks has no way to look and post in one step.
- **A deleted or renumbered entry looks like one that never landed.** So a miss is never recorded as "not posted" without a person.

It also needs numbered accounts, one currency, and a vendor that already exists for a bill. It can't post to receivables.

**Known cost:** each proposed entry looks for duplicates over the client's whole window, up to 13 monthly reports. Each is read with the company and its accounts, so about 40 calls to draft an entry with the longest window, and more to post it. That is fine for one client's month and slow for many at once. Measure it in the sandbox.

### Before a real client

| Left | Who |
| --- | --- |
| Both pages tried on staging with Intuit's practice companies. Built and tested on 27 December 2026 against our own fake only | The founder, with Claude |
| The open list in step 45's notes, "Before QuickBooks is switched on" | Claude |
| The 17 shared checks at Intuit once more, with the adapter's newest version. They passed on 26 December 2026, before one later check was added. By hand: `QUICKBOOKS_SANDBOX_STEP=setup` once, then `QUICKBOOKS_SANDBOX_STEP=whole npx vitest run --config vitest.sandbox.config.ts` | Claude, with the founder |
| Intuit's app assessment, which production keys need | The founder. Ask Intuit by 5 January 2027 whether a founder in this country may apply; if yes, start by 30 January 2027 |

## Boundaries the code must keep

Checked by `npm run check:architecture`; each checked boundary has a test that breaks it on purpose (`scripts/check-architecture-breaks.mjs`). The script was written for version 2 and is updated in step 18 for B2's two levels.

| ID | Boundary | Checked by |
| --- | --- | --- |
| B1 | Tools reach a client's books only through the door, never a database, an adapter or a vendor API directly | The script (no exceptions: step 16's spend tool and its two comparison workers were removed on 15 December 2026, code at the tag step-16-done) |
| B2 | No tool or connector input names a firm. A client is named only by an ID that the door checks against the person's assignments | The script, and the door's tests (18) |
| B3 | Only `src/db/` and `src/dsor/adapters/` open a database; only adapters call a vendor's API | The script |
| B4 | No key or password in source | The script |
| B5 | A member's roles are a list, read from a stored value only by `rolesOf` in `src/auth/roles.ts`; in SQL only `auth_copy_member` reads Better Auth's member role (step 24, founder's decision, 18 December 2026: roles are a list) | The script |
| B6 | A rule lives only in the KSoR | Review |
| B7 | Memory never decides | Review |
| B8 | Every figure the chat shows comes from the door or the case file, with its label | Review; tests (21) |
| B9 | The AI never approves or signs; the approver prepared no entry in the month | The database (G9) and the door's tests (18) |
| B10 | Nothing posts without a recorded approval that matches the exact entry | The door's tests (18) |

## Growing without a rewrite

My requirement (9 December 2026, `NOTES.md`): the product must grow towards a full accountant's role and work with any books. The hinge is a few settings per client, read by the door and the rules, never by a face:

| Setting | In the slice | Later |
| --- | --- | --- |
| Rule set | Rulebook v1 (a US contractor on QuickBooks) | Other approved rule sets, each written and approved by a qualified person first |
| Ledger adapter | `native-postgres` or `spreadsheet-export` | `quickbooks-online` (step 45: all 17 shared checks passed in the sandbox; off in production); others on evidence |
| Currency | `USD` | A client's home currency; foreign-currency lines need an approved rule first |
| Rulebook version | The admitted build | Pinned per client, so a new version is adopted on purpose |
| The firm's limit for exceptions | One figure per firm | Per client |

The expensive part of growing is approved rules and golden cases, not code.

## Open questions

0. *Closed on 27 December 2026:* where authority comes from at each entry point is written in the spec, for all seven doors, each with the test that shows it (`../spec.md`, "Where authority comes from"). Step 18 began on 12 December without that page; steps 18 to 29 built the entry points first.
1. Does Intuit let one firm sign-in cover many client companies, or must each client connect its own? Not found on 12 December 2026.
2. Intuit's terms for real writes: its app assessment questionnaire, to start early.
3. Do the firms I can reach have clients on QuickBooks? Unverified; my interviews ask.
4. The expert: the limit and the rules that count as approved for the batch; the two proposed additions to D2.1; whether the firm's own reviewer may be the rulebook's reviewer.
5. Must the client consent as well as the firm before we hold copies of its data? A question for a qualified local adviser.
6. When does the client's owner get a page, and do they sign in?
7. Neon's HTTP driver and pooler with the firm set first, measured in step 18. *25 December 2026 (Claude): answered in step 18: both walls hold on Neon for the role the Worker uses ([step 18 NOTES](../../../step-18-build-the-durable-worker/NOTES.md), row U3).*

## Assumed by Claude

- "Twelve balances" means the seven statement tie-outs and five own-list tie-outs named above; I agreed the number, and Claude chose which rows from D2.2.
- The firm roles `admin`, `reviewer` and `preparer` are Claude's naming; step 20 names three roles for a different product.
- The second wall can be built with row-level security on an assignments table. Tested in plain Postgres on 12 December 2026. On 13 December 2026 one month ran under it on Neon's dev branch; the cross-client tests were not run there.
- QuickBooks' API can do what the door's operations need. Intuit's documentation was read on 12 December 2026 for five of them (table above). On 25 December 2026 the reads, a post and its reversal worked in Intuit's sandbox, on Intuit's sample books.
- The skill over Intuit's connector can run the method with what that connector exposes. Not tried.
- Plain Postgres 16 behaves like Neon for the guards; Neon's driver was not tested.
- Step numbers are the academy's December 2026 numbering.
- 25 December 2026: the two dated notes under "Open questions" (0 and 7) are read from the spec and from step 18's notes; nothing was run again.
- Step 45: 24 hours as the limit for a stale copy, and three minutes before a missing entry is believed missing, are Claude's figures.
