# Ledger Desk: architecture (version 2)

*Drafted by Claude on 10 December 2026 (version 1 from 15:15 UTC, this redesign from 15:41 to 15:51 UTC) from the step 17 README, the "What you will build" sections of steps 18 to 24, `docs/universal-ai-application.md`, the expert's Rulebook v1 in `venture/ksor/`, the step 16 code, and two experiments in `step-17-architecture-scope-and-claude-md/evidence/`. Not confirmed by me yet. Version 1 is kept unchanged in `step-17-architecture-scope-and-claude-md/evidence/drafts-v1/`; what changed and why is in that folder's `research-and-unknowns.md`, section "Challenge of version 1". The README asks me to sketch this first; my sketch is the next section, and the rest completes it.*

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
   Because we hold copies: the permission request says what we keep, for how
   long and how it is deleted. Whether the client must consent as well as the
   firm is a question for a qualified local adviser.
```

## The slice this serves

The academy's Ledger Desk slice, used as the placeholder until I choose mine (`NOTES.md`, "My three candidate slices"): **one month closed for one heating and air company** from its bank and card lines, sorted under Rulebook v1 with each rule cited, reconciled, close journals proposed with evidence, reviewed and approved by a named person who did not prepare it, then locked with a close report; plus its two conversations, **telling** it an expense with a receipt and **asking** it a question answered from the books. All data is made up until a pilot customer gives written permission (`venture/docs/data-permission.md`). "If I choose a different slice" says what changes.

## The design in five sentences

1. Every set of books is its own company, and a person can belong to many companies with one role in each: owner, reviewer or viewer. A firm's accountant is simply a reviewer in each client company.
2. Every tool is defined once and both faces (the standalone worker and the MCP server) call it; tools never touch the books, only the door does.
3. The door (`LedgerPort`) runs the same pipeline for every command, and the guards that must never fail live in the database itself, so a bug in our code still can't break them.
4. Long work (the month's close) is a Workflow; one coordinator per company makes sure two writers never change the same month at once.
5. Rules come only from the expert's KSoR, every step leaves a record in the case file (SSoR), and the company's settings say which rule set, which books and which currency apply, which is how Ledger Desk grows to other standards and other ledgers without a rewrite.

## The four layers

Everything below the ownership line is ours. "Slice" means built in the MVP (steps 18 to 24); otherwise the step that builds it.

| Layer | Part | What it does for Ledger Desk | Slice or later | Step |
| --- | --- | --- | --- | --- |
| Channels (host-owned) | Claude, ChatGPT, other MCP apps | The owner or the firm's accountant asks the books, answers questions and approves on a screen inside the AI app they already use | Slice | 21, 22, 23, 34 |
| Channels (ours) | WhatsApp | The owner tells an expense with a receipt photo, asks a question, gets questions back. The number is linked to one verified member by a one-time code; WhatsApp never approves anything | Slice | 20 |
| Channels (ours) | Signed links, email | The reviewer approves or rejects the close from a link that names the company, the month and the review pack's hash, and expires | Slice | 18, 20 |
| Channels (ours) | Schedules | Month start, the owner's deadline (S37), the accountant's deadline (S38), the close target (S26) | Slice | 19 |
| **Ownership line** | | Above: the hosts own the chat and their model. Below: we own everything | | |
| 1. Faces | Standalone worker (Pi Durable) | One Durable Object per conversation, `company:<companyId>:conversation:<conversationId>`; runs the tools; survives a crash mid-run (step 16: one answer, tool ran once) | Slice | 18 |
| 1. Faces | MCP server (`createMcpHandler` at `/mcp`) | The same tools for Claude and ChatGPT; stateless; Better Auth OAuth | Slice | 21 |
| 1. Faces | MCP App screen | `review_open_questions`: the month's questions, proposed journals and evidence; its draft kept in `org:<orgId>:user:<userId>` | Slice | 22 |
| 1. Faces | Long work in the chat | `start_close` as an MCP Task; progress events through a Queue; `approve_close` confirmed by a sealed confirmation | Slice | 23 |
| 1. Faces | Skills over MCP, plugin, directories | The rulebook's "how to" packaged for the host's model | Later | 39, 40 |
| 2. Core | One tool layer (`src/tools/`) | Each tool once: description, Zod schema, role, annotation, code | Slice | 18, 21 |
| 2. Core | KSoR | Rulebook v1 (143 rules, 20 worked examples) admitted by `ksor build`, loaded at build time; answers cite rule and version | Slice | 8, 18 |
| 2. Core | SSoR | One append-only case file per matter | Slice | 19 |
| 2. Core | DSoR door (`src/dsor/`, `LedgerPort`) | The only way to the books; section 21 pipeline; adapters behind one port | Slice: `native-neon`, `fake` | 17 defines, 18 builds |
| 2. Core | Role contract and approvals | Who may call which tool and which command needs whose approval (below) | Slice | 18, 20 |
| 2. Core | Workflows and the coordinator | `MonthlyClose` Workflow per company and month; a coordinator Durable Object per company holds the month's lock, the budget and the stop switch | Slice | 19 |
| 2. Core | Outbox | Every change that must be announced (a WhatsApp reply, an event to the chat) is written in the same transaction as the change; a sender delivers it after | Slice | 19 |
| 2. Core | Memory | Preferences and past answers; never decides, never overrides a rule | Later | 29, 43 |
| 2. Core | Search by meaning | Rule passages and receipts by meaning (`knowledge_passages`, pgvector) | Later | 32 |
| 2. Core | Model router (AI Gateway) | One route in the slice; per activity and data class later | Slice: one route | 18, 35 |
| 2. Core | Paid check | Is this company's plan paid? | Later | 37 |
| 3. Trust | Sign-in (Better Auth, organization plugin) | Roles `owner`, `reviewer`, `viewer`; the session's active organization is the company | Slice | 20 |
| 3. Trust | Tenant module + forced RLS | The company set per transaction from the session; every company table walled; the Worker's database role owns nothing and can't bypass | Slice | 20, 30 |
| 3. Trust | Guards in the database | Balance, intent before entry, one key once, open month only, append-only case file, reviewer who posted can't approve (tested below) | Slice | 17 tested, 18 builds |
| 3. Trust | Audit, evals, security review | Decision records (refusals too), golden cases from the 20 worked examples, cross-tenant suite, red team | Slice | 18, 24, 25, 30 |
| 4. Data and infra | Neon `ledger-desk` | `production` and `dev` branches; our records, case files, audit and the `native-neon` books | Slice | 16, 18 |
| 4. Data and infra | Workers, Durable Objects, Workflows, Queues, Cron | `ledger-desk-staging`, `ledger-desk-prod` | Slice | 18, 19 |
| 4. Data and infra | R2 | Receipts and bank files as evidence, keyed by company | Slice | 18, 20 |
| 4. Data and infra | Stripe | Payments | Later | 37 |

## In the book's six layers

| Book layer (verb) | Ledger Desk | Slice? |
| --- | --- | --- |
| Channels connect | WhatsApp, signed links, email, Claude and ChatGPT through the MCP server | Slice |
| Runtime executes | Pi Durable, one object per conversation; the `MonthlyClose` Workflow; a coordinator per company | Slice |
| Memory remembers | Preferences and past answers; never a source of rules or figures | Later (29, 43) |
| KSoR knows | `venture/ksor/`, Rulebook v1; only admitted documents reach the worker | Slice |
| SSoR tracks | `matters` and append-only `case_records` in Neon | Slice |
| DSoR acts | `LedgerPort` in `src/dsor/`, `native-neon` adapter for the slice | Slice |

## People, roles and the AI

The product has three human roles, the ones step 20 builds, and the AI acts under a service identity that is never a person.

| Rulebook role (0.3) | In the product | May | May never |
| --- | --- | --- | --- |
| Owner | `owner` member of the company | Tell expenses, answer questions, ask the books, invite people | Approve the close, unless also named reviewer and posted nothing in the month |
| Human reviewer (S08) | `reviewer` member; for a firm customer, the firm's own accountant | Approve or reject the close, instruct corrections, post a correcting entry (then another reviewer approves that month) | Approve a month they posted in (0.3.1); approve through WhatsApp |
| Owner's accountant | `viewer` member who answers the questions sent to them (S38) by a signed question link | Read, answer questions | Post or approve |
| AI preparer | Service identity `preparer:<companyId>`, used only inside that company's Workflow or conversation | Propose entries; post an ordinary line that passes every control (below) | Approve, close, lock, change a rule, act in another company |
| Rulebook approver (the expert) | Not a product role: works in `venture/ksor/` | Approve rules | Anything in a customer's books |
| Ledger Desk (us) | Not a member by default; support access is a later, logged feature (step 47) | Run the service | Read a company's books without being invited |

**A firm with many clients** needs no extra table: the firm's accountant is a `reviewer` member of each client company, and picks the active company in the session. Rulebook S08 says the reviewer is "a named Ledger Desk person"; for a firm customer the firm's own accountant is the reviewer instead. That is a change to the rulebook, and question A for the expert.

## The three records

### KSoR: the rules the slice uses

Every answer and every proposed entry names the rule ID and the rulebook version (the build lock's hash). Each company's settings name its rule set (`framework`, today only `us-gaap-hvac-v1`).

| Part | Rules | Used for |
| --- | --- | --- |
| 0 | 0.2 basis, 0.3 roles, 0.4 tax boundary, 0.5 settings register, 0.6 standing instructions, 0.8 conventions | Who may do what; settings S02, S08, S15, S18, S26, S37, S38, S42 |
| A | A1 equation, A2 categorization, A3 classification, A4 flags and evidence | Sorting a line, the posting test, the confidence test (A2.6), flags |
| B | B2 chart of accounts, B4 extensions; B1.2 jobs | The account a line goes to; the job it belongs to |
| C | C1 to C5 as the month's lines need them | Each line's entry |
| D | D1 timing and late inputs, D2 reconciliations, D3 close journals, D4 review and close record, D5.2 confidence, D5.3 segregation, D5.7 period lock | The close |

61 of the 143 rule documents mention QuickBooks (counted 10 December 2026). The native ledger therefore keeps the QuickBooks concepts those rules lean on: a numbered chart of accounts, a **job** on each job-cost line (B1.2 uses a QuickBooks Project per contract, plus a "Job not identified" holding job), an audit record of every change, and a period lock only the reviewer can lift. B1.3 (classes and locations off) and D5.7.2 (the closing-date password) have no meaning on our ledger. Whether the expert accepts this mapping is question B.

### SSoR: what one case file holds

A matter is one piece of work with a beginning and an end:

- **Month close** (`close:<companyId>:<YYYY-MM>`, the same ID as its Workflow).
- **Expense told by message** (`expense:<companyId>:<messageId>`).

Each holds episodes, claims and decisions. A claim's origin is assigned by the server, never the caller: *observed* (from a bank file or receipt), *reported* (the owner said so), *confirmed* (the reviewer checked), *inferred* (the AI). Each record has two times: when it happened and when we learned it. A correction is a new record that supersedes the old one; the database refuses any change or delete (guard G6). Decisions are recorded before the action, with the rule IDs and rulebook version relied on and the door's decision ID. The case file never authorizes a door action; it explains why one was asked for.

### DSoR: the governed door to the books

`LedgerPort` in `src/dsor/port.ts`, the operations step 18 names, with adapters behind it chosen per company from its `ledger_adapter` setting and held to one contract test suite in `test/contract/`.

| Operation | Kind | Controls before it runs | Approval |
| --- | --- | --- | --- |
| `listAccounts`, `listTransactions` | query | Identity, company, role (any member) | None |
| `importLines` | command | Role reviewer or the preparer; the file's hash not seen before for this company | None: changes no balance |
| `postEntries` (with an idempotency key) | command | Full pipeline; balanced; open month; posting test (A1.3); not a D5.2.3 item | Posts without a person only if confidence ≥ S18 **and** the amount is under S15 **and** not D5.2.3; otherwise `REQUIRE_APPROVAL` by the reviewer |
| `attachDocument` | command | The document's company is the entry's company | None |
| `submitForReview` | command | D4.01 checklist done; open questions listed | None |
| `closePeriod` (approve or reject) | command | Caller is a reviewer, re-checked in the database; posted nothing in the month | Is itself the approval; signed link or the review screen, with a sealed confirmation in the chat |

Every command, in this order (section 21): identity; company from the session; authority re-checked in the database; permission denied by default; idempotency claim; fresh state; controls compiled from the KSoR; **the decision recorded before any answer, refusals included** (DSOR-EXE-02); **an intent record before any side effect** (DSOR-EXE-03a); the outcome and the outbox row in the same transaction as the change (DSOR-EXE-04a); an intent with no outcome reads `OUTCOME_UNKNOWN` and is settled by reconciliation, never by the AI (DSOR-EXE-04b). Money is whole cents with a currency code. Door tests are named after these IDs; that is not a claim of full conformance, and we depend on no DSoR package (its implementation has not started).

| Adapter | What it is | Slice or later |
| --- | --- | --- |
| `native-neon` | Our own double-entry ledger in Neon (accounts, jobs, entries, lines, documents, periods) | Slice (18) |
| `fake` | In memory, for tests; can crash after the side effect on purpose | Slice (18) |
| `import-files` | Bank and card files (CSV, OFX) feeding `importLines` | Slice (18) |
| `quickbooks-online` | A customer's QuickBooks Online company, Intuit's sandbox first | Later (45) |
| `xero` and others | Where a firm's clients keep other books | Later, only on evidence (`scope.md`) |

Our own records (companies, roles, approvals, audit, usage, case files) always stay in Neon, whichever adapter serves the books.

## Guards in the database, and the proof

The rails that must never fail are enforced by Postgres, not only by our code, so a bug in a tool, a prompt or the door still can't break them. Tested on 10 December 2026 (plain PostgreSQL 16.15, made-up data; files in `step-17-architecture-scope-and-claude-md/evidence/core-guards-*`):

| Guard | What the database does | Held? | Broken on purpose |
| --- | --- | --- | --- |
| G1 Same call twice | `UNIQUE (company_id, idempotency_key)` on intents; a repeat returns the first result | Yes: 1 entry | Without the unique key: 2 intents for one message |
| G2 Balanced entries | A deferred trigger refuses an entry whose lines don't sum to zero at commit | Yes | Without it: 1 unbalanced entry committed |
| G3 Intent before side effect | An entry can't exist without an intent (`intent_id NOT NULL UNIQUE`) | Yes | Not broken separately (structural) |
| G4 and G10 Open month only | A trigger reads the month's status with a share lock; locked or in review refuses | Yes | Without it: an expense landed in locked October |
| G5 Roles and walls | Forced RLS: read needs membership of the session's company; writes need owner or reviewer; the firm's accountant in B sees 0 of A's entries | Yes | (version 1's tenant spike broke the wall four ways; all leaked) |
| G6 Append-only case file | The Worker's role has no UPDATE or DELETE right; a trigger stops even a superuser | Yes | Without the trigger: a superuser rewrote 2 records; with an UPDATE right: the app rewrote 2 |
| G7 Unknown outcome | An intent with no outcome reads `OUTCOME_UNKNOWN`; a replay doesn't post again | Yes | Not broken separately |
| G8 Outbox with the change | The entry and its outbox row commit or roll back together | Yes | Not broken separately |
| G9 Segregation | `approve_close` refuses the owner and a reviewer who posted in the month, records every refusal; the Worker can't change a month's status directly | Yes: DENY, DENY, then ALLOW for the other reviewer | Without the "posted" check: the reviewer who posted approved |
| G11 Two writers at once | A late expense and the close's "start review" on the same month: the second waited about 2 seconds for the first, then saw its entry | Yes | Not broken separately |

Not tested yet: Neon's HTTP driver and pooler (step 18), Better Auth's real tables (step 20), speed with many rows (step 30). The spike gave the AI preparer an `owner` membership to post; step 18 gives it its own service identity that may post but never approve.

## Two writers, and what happens after the save

- **Who else can write this at the same moment?** In one conversation, Pi Durable runs turns one at a time. Across conversations and the close, the coordinator Durable Object for the company holds a lock per month (step 19), and the database's share lock on the month's row is the last line (G11). A late expense for a month in review goes to the open month with a question, never into the month under review (D1.3).
- **What if the next step fails after the save?** The reply to WhatsApp or the event to the chat is an outbox row committed with the change (G8); a sender retries delivery, and the reader ignores a repeat by the row's ID.
- **What if the same call arrives twice?** Each command carries an idempotency key (WhatsApp message ID, the MCP request's key, the Workflow step's `api.memo()` key); the second gets the first's result (G1, G7).
- **Is each error message true?** The door returns one of `ALLOW`, `DENY` with the rule or control that refused, `REQUIRE_APPROVAL` naming who must approve, or `OUTCOME_UNKNOWN`; it never says "failed" for an outcome it doesn't know.

## Follow one request

**Telling (WhatsApp).** An owner sends "Supply house $412.50, Smith job" with a photo. The channel checks the number is linked to a verified member and takes the company from that link, not the message. The conversation's Durable Object runs `record_expense`: the receipt goes to R2 under the company's key; the AI suggests 51100 Job materials and equipment installed on the Smith job, citing C2.01 and its confidence; `postEntries` runs the pipeline with the message ID as the key. At 0.97 and under S15 it posts; otherwise the owner gets one question back, or the reviewer an approval request. The case file records the message (reported), the receipt (observed), the AI's sorting (inferred). The reply goes out through the outbox.

**Asking (Claude).** The owner asks in Claude "What did we spend on parts in November?" The MCP server's `ask_books` gets the company from the OAuth session, runs a typed query through the door, adds up in code in whole cents, and answers with the figure, the month, the line count, "as of" the last import and the accounts used, or says it can't answer.

**Closing.** On working day 1 the `MonthlyClose` Workflow (`company:<companyId>:close:<YYYY-MM>`) takes the month's lock from the coordinator, imports, sorts, reconciles, proposes journals, sends questions with S37 and S38 deadlines and waits for answers (`waitForEvent`), then submits for review. The reviewer opens the review screen in Claude or a signed link, approves or rejects with reasons. A rejection reopens the listed items; an approval locks the month (G9, G10).

## Boundaries the code must keep

Checked by `npm run check:architecture`; each checked boundary has a test that breaks it on purpose (`scripts/check-architecture-breaks.mjs`).

| ID | Boundary | Checked by |
| --- | --- | --- |
| B1 | Tools reach the books only through `LedgerPort`, never a database, an adapter or stored data directly | The script (one known exception: step 16's `get_spend`, until step 18) |
| B2 | No tool or connector input names a company, tenant or organization | The script |
| B3 | Only `src/db/` and `src/dsor/adapters/` open a database; only adapters call a vendor's books API | The script |
| B4 | No key or password in source | The script |
| B5 | A rule lives only in the KSoR | Review (Gilsdorf round and Codex) |
| B6 | Memory never decides | Review |
| B7 | Every figure the chat shows comes from the door | Review; `ask_books` tests (21) |
| B8 | The AI never approves, closes or locks; the approver posted nothing in the month | The database (G9) and the door's tests (18) |

## Growing without a rewrite

My requirement (9 December 2026, `NOTES.md`): the product must grow towards a full accountant's role, including statements under other standards, and work with any books. The hinge is four company settings, read by the door and the KSoR, never by a face:

| Setting | Today | Later |
| --- | --- | --- |
| `framework` | `us-gaap-hvac-v1` | Other approved rule sets (IFRS for SMEs, a local framework), each written and approved by a qualified person first |
| `ledger_adapter` | `native-neon` | `quickbooks-online` (45), others on evidence |
| `currency` | `USD` | A company's home currency; foreign-currency lines need an approved rule first (spec case 4) |
| `rulebook_version` | The admitted build's hash | Pinned per company, so a new version is adopted on purpose |

The expensive part of growing is approved rules and golden cases, not code.

## If I choose a different slice

| If my slice is | What changes here | What stays |
| --- | --- | --- |
| Month-end review and adjusting entries for a firm's accountant, on books kept elsewhere | The door reads those books (an import, or QuickBooks later) and only proposes close journals; ordinary postings leave the slice | Core, roles, guards, KSoR Part D, SSoR, the review screen |
| Statements from bank statements, for a local firm's clients outside QuickBooks | `native-neon` holds the whole ledger; a statements report; a `framework` other than US GAAP, which needs its own approved rules | Core, roles, guards, the door, tenants |
| The weekly cash note for owners | A forecast tool and a weekly schedule; reads the books, posts nothing; the close leaves the slice | Core, trust, the door's read side |

## Open questions

1. My sketch, and where it differs from this draft (mine).
2. My slice (mine; step 17's main decision).
3. When a firm is the customer, does the client's owner sign in? (mine)
4. The expert: may the firm's own accountant be the S08 reviewer; may our ledger stand in for QuickBooks; is "≥ S18 and under S15" the right line for posting without a person? (`expert-check-failure-cases.md`)
5. Neon's HTTP driver and pooler with the company set first, measured in step 18.

## Assumed by Claude

- The README's slice stands in until I choose mine; nothing here is my choice yet.
- Using S15 (materiality, $1,000) as the line above which a posting waits for the reviewer is Claude's mapping of step 18's "approval threshold" onto the rulebook; the expert has not said so.
- A firm's accountant as a `reviewer` member of each client company replaces the rulebook's "named Ledger Desk person" for S08 in the firm case; the rulebook says otherwise today.
- The owner's accountant as a `viewer` who answers questions by a signed link is Claude's mapping; step 20 names only three roles.
- Plain Postgres 16 behaves like Neon for these guards; Neon's driver was not tested.
- Better Auth 1.7.30 (docs opened 10 December 2026) lets one user belong to many organizations, with the active one set per session.
- Step numbers are the academy's December 2026 numbering.
