# Ledger Desk: architecture

*Drafted by Claude on 10 December 2026 (15:15 to 15:45 UTC) from the step 17 README, `docs/universal-ai-application.md`, the expert's rulebook in `venture/ksor/`, the step 16 code and the research and experiments in `step-17-architecture-scope-and-claude-md/research-and-unknowns.md`. Not confirmed by me yet. The README asks me to sketch this first; my sketch is the next section, and the rest completes it.*

## My sketch (mine to draw; not drawn yet)

Five lines or boxes and arrows: my channels, what each face does, the core, where trust is checked, and which accounts hold the data. Where Claude's draft below differs from my sketch, my sketch wins and the difference is logged in `venture/docs/decision-log.md`.

```text
(mine)
```

## The slice this serves

The academy's Ledger Desk slice, used here as the placeholder until I choose mine in step 17 (`NOTES.md`, "My three candidate slices"): **one month closed for one heating and air company**, from its bank and card lines, sorted under Rulebook v1, reconciled, with close journals proposed and evidenced, reviewed and approved by a named human reviewer through a signed link, and a close report out; plus its two conversations: **telling** it an expense with a receipt, and **asking** it a question answered from the books. All data is made up until a pilot customer gives written permission (`venture/docs/data-permission.md`). The section "If I choose a different slice" says what changes.

## The four layers

Everything below the ownership line is ours. "Slice" means built in the MVP (steps 18 to 24); "later" names the step that builds it.

| Layer | Part | What it does for Ledger Desk | Slice or later | Step |
| --- | --- | --- | --- | --- |
| Channels (host-owned) | Claude, ChatGPT, other MCP apps | The owner or the firm's staff ask the books and approve on a screen inside the AI app they already use | Slice: Claude and ChatGPT | 21, 22, 34 |
| Channels (ours) | WhatsApp | The owner tells an expense with a receipt photo, asks a question, gets questions back. Number linked to one verified member by a one-time code; never approves anything | Slice | 20 |
| Channels (ours) | Signed approval links, email | The reviewer approves or rejects the close from a link that names the month, the pack's hash and expires | Slice | 18, 20 |
| Channels (ours) | Schedules | Month-end start (working day 1), owner deadline S37, accountant deadline S38, close target S26 | Slice | 19 |
| **Ownership line** | | Above: the hosts own the chat and the model. Below: we own everything | | |
| 1. Faces | Standalone worker (Pi Durable) | One Durable Object per conversation, named `company:<companyId>:conversation:<conversationId>`; runs the tools; survives a crash mid-run (step 16: 1 answer, tool ran once) | Slice | 18 |
| 1. Faces | MCP server (`createMcpHandler` at `/mcp`) | The same tools for Claude and ChatGPT; stateless; Better Auth OAuth | Slice | 21 |
| 1. Faces | MCP App screens | Close review screen (proposed journals, evidence, flags) and expense confirmation | Slice: one screen | 22 |
| 1. Faces | Long work in the chat (Tasks, Events, confirmations) | The close runs for hours or days; the chat shows progress and asks for confirmations | Slice | 23 |
| 1. Faces | Skills over MCP, plugin, directories | The rulebook's "how to" packaged for the host's model | Later | 39, 40 |
| 2. Core | One tool layer (`src/tools/`) | Each tool defined once: description, Zod schema, role, annotation, code. Both faces call these | Slice | 18, 21 |
| 2. Core | KSoR | Rulebook v1 (143 rules, 20 worked examples) admitted by `ksor build`; the worker cites document and version | Slice | 8, 18 |
| 2. Core | SSoR | One case file per matter (below) | Slice | 19 |
| 2. Core | DSoR door (`src/dsor/`) | The only way to the books; section 21 pipeline; adapters behind one port | Slice: `native-neon` and `fake` | 17 (defined), 18 (built) |
| 2. Core | Role contract and approvals | Preparer (the AI), reviewer, owner, owner's accountant, firm staff; who may do what, from rulebook 0.3 and D5.3 | Slice | 18, 20 |
| 2. Core | Workflows | One per business process: month-end close; expense intake (receipt to entry) | Slice | 19 |
| 2. Core | Memory | Remembers preferences and past answers; never decides and never overrides a rule | Later | 29, 43 |
| 2. Core | Search by meaning | Rule passages and receipts found by meaning (`knowledge_passages`, pgvector) | Later | 32 |
| 2. Core | Model router (AI Gateway) | Sonnet 5.5 for judgement, Haiku 5.5 for simple sorting, chosen per activity and data class | Slice: one route | 18, 35 |
| 2. Core | Paid check | Is this company's plan paid? | Later | 37 |
| 3. Trust | Sign-in (Better Auth, organization plugin) | A user belongs to one or many organizations; the session's active organization is the company | Slice | 20 |
| 3. Trust | Tenant module + forced RLS | Company set per transaction from the session; every table walled; the app role is not the owner and can't bypass | Slice | 20, 30 |
| 3. Trust | Audit, evals, security review | Decision records (refusals too), Promptfoo golden cases from the 20 worked examples, cross-tenant suite | Slice | 18, 24, 25, 30 |
| 4. Data and infra | Neon `ledger-desk` | `production` and `dev` branches; our records, the case files, audit, and the `native-neon` books | Slice | 16 (made), 18 |
| 4. Data and infra | Durable Objects, Workflows, Queues, Cron, Workers | One Worker per environment: `ledger-desk-staging`, `ledger-desk-prod` | Slice | 18, 19 |
| 4. Data and infra | R2 | Receipt images and bank files as evidence, keyed by company | Slice | 18, 20 |
| 4. Data and infra | AI Gateway | Every model call goes through it; spend cap | Slice | 18 |
| 4. Data and infra | Stripe | Payments | Later | 37 |

## In the book's six layers

| Book layer (verb) | Ledger Desk | Slice? |
| --- | --- | --- |
| Channels connect | WhatsApp, signed links, email, Claude and ChatGPT through the MCP server | Slice |
| Runtime executes | Pi Durable in a Durable Object per conversation; Workflows for the close and the expense intake | Slice |
| Memory remembers | Preferences and past answers in Neon (pgvector later); never a source of rules or figures | Later (29, 43) |
| KSoR knows | `venture/ksor/`, Rulebook v1, approved by the expert's role; only admitted documents reach the worker | Slice |
| SSoR tracks | One append-only case file per matter in Neon (`matters`, `case_records`) | Slice |
| DSoR acts | The governed door in `src/dsor/`, `native-neon` adapter for the slice | Slice |

The role contract ties them together: it says which role may call which tool, and the door re-checks it in the database on every command.

## The three records

### KSoR: the rules the slice uses

Only these admitted documents are cited by the slice's tools. Every answer and every proposed entry names the rule ID and the rulebook version (the build lock's hash).

| Part | Rules | Used for |
| --- | --- | --- |
| 0 | 0.2 accounting basis, 0.3 roles, 0.5 client settings register, 0.6 standing instructions, 0.8 conventions | Who may do what; the settings S02, S08, S15, S18, S26, S37, S38, S42 |
| A | A1 equation, A2 categorization, A3 classification, A4 flags and evidence | Sorting a line, the posting test, the confidence test (A2.6), flags |
| B | B2 chart of accounts (5-digit accounts), B4 extensions | The account a line goes to |
| C | C1 to C5 as the month's lines need them; in the made-up month: C1.02, C1.13, C2.01, C2.06, C2.08, C3.02, C3.03, C4.05, C4.10, C4.11, C4.12 | Each line's entry |
| D | D1 timing and late inputs, D2 reconciliations, D3.00 to D3.21 close journals as the month needs them, D4.01 preparer checklist, D4.02 human review, D4.05 close record, D4.06 lock, D5.02 confidence, D5.03 segregation, D5.07 period lock | The close |

Not used by the slice: B1 and B3 (QuickBooks plan, items and system accounts), D5.6 (access to QuickBooks) and D5.7.2 (the closing-date password), because the slice's books are our own ledger. Whether the expert accepts our ledger standing in for QuickBooks for those rules is an open question (below).

### SSoR: what one case file holds

A matter is one piece of work with a beginning and an end. The slice has two kinds:

- **Month close** (`close:<company>:<YYYY-MM>`): episodes (lines imported, sorted, reconciliation run, journal proposed, question sent, answer received, review started, review decision, lock); claims, each with an origin the server assigns (*observed* from a bank file or receipt, *reported* by the owner, *confirmed* by the reviewer, *inferred* by the AI) and two times (when it happened, when we learned it); decisions, recorded before the action, with the rule IDs and rulebook version relied on and the DSoR command ID; corrections supersede, never overwrite.
- **Expense told by message** (`expense:<company>:<message-id>`): the message, the receipt in R2, what the AI inferred, what the owner confirmed, the resulting DSoR command.

The case file never authorizes a DSoR action. It explains why one was asked for.

### DSoR: the governed door to the books

One port in `src/dsor/port.ts`; adapters behind it, chosen per company from its settings, all held to one contract test suite.

| Operation | Kind | What passes before it runs | Approval |
| --- | --- | --- | --- |
| `books.lines.import` | command | Identity, company, role (preparer or reviewer), file hash new (idempotency), file belongs to this company's account | None beyond the role: importing changes no balance |
| `books.lines.list`, `books.report.read` | query | Identity, company, role; read-side classification | None |
| `entry.propose` | command | Pipeline steps 1 to 11; posting test (A1.3); confidence vs S18; period not locked | Proposals need none |
| `entry.post` | command | Full pipeline; idempotency claim; fresh state; controls from KSoR: confidence ≥ S18 and posting test pass, open month, not a D5.2.3 item | Below S18 or a D5.2.3 item: REQUIRE_APPROVAL by the named role |
| `close_journal.post` | command | As `entry.post`; rule D3.xx cited | D3 rules that need an owner or accountant figure wait for it (D1.3) |
| `close.submit_for_review` | command | All D4.01 checklist items done; open flags listed | None |
| `close.approve`, `close.reject` | command | Caller is the S08 reviewer, re-checked in the database; reviewer posted nothing in the month (0.3.1, D5.3) | Is itself the approval; through a signed link or an MCP App screen |
| `period.lock` | command | Close approved; only the reviewer | The reviewer's approval |

Every command: the decision is recorded before any answer, refusals included (DSOR-EXE-02); an intent record is written before any side effect (DSOR-EXE-03a); an intent with no outcome is `OUTCOME_UNKNOWN` and is settled by reconciliation, never by the AI (DSOR-EXE-04b); money is an exact decimal with a currency. Door tests are named after DSoR requirement IDs; this is not a claim of full conformance (the DSoR reference implementation has not been started, so we depend on no DSoR package).

| Adapter | What it is | Slice or later |
| --- | --- | --- |
| `native-neon` | Our own double-entry ledger in Neon: accounts (rulebook Part B), entries, lines, documents, periods | Slice (step 18) |
| `fake` | In-memory, for tests; also used to inject a crash after the side effect | Slice (step 18) |
| `import-files` | Bank and card files (CSV, OFX) into `books.lines.import` | Slice (step 18) |
| `quickbooks-online` | The customer's QuickBooks Online company, in Intuit's sandbox first | Later (step 45) |
| `xero` and others | Where a firm's clients keep other books | Later, only on evidence (scope.md) |

Our own records (companies, roles, approvals, audit, usage, case files) always stay in Neon, whichever adapter serves the books.

## Tenants: an owner's business and a firm with many clients

- Every set of books is its own company (a Better Auth organization). A firm is also an organization. A firm is **assigned** to a client company, and only named firm staff work on it (`firm_assignments`).
- The company comes from the session's active organization, set when the user picks a company. No tool and no connector takes a company ID as input (boundary B2).
- Every table has forced row-level security. The policy checks two things: the row's company equals the company set for this transaction, **and** the signed-in user may act in it (a member of it, or firm staff assigned to it). So a bug that sets the wrong company still sees nothing.
- The company is set with `set_config(..., true)`, local to one transaction. Over Neon's HTTP driver that is the first query of a `transaction([...])` batch; the door's pipeline, which needs to read, decide and write inside one transaction, uses a `Pool` opened and closed inside the request.
- The Worker connects as an app role that does not own the tables and has no `BYPASSRLS`; Neon's docs warn the owner role bypasses RLS.

**Tested on 10 December 2026** (plain Postgres 16, made-up data, `step-17-architecture-scope-and-claude-md/evidence/`): 8 of 8 checks held (owner sees only their company; firm staff see A, then B, never both; an unassigned company returns nothing and refuses an insert; no company set returns nothing; a row naming another company is refused; the setting does not carry into the next transaction; a withdrawn assignment takes effect on the next transaction; the table owner is bound too). Each guard broken on purpose leaked: without FORCE the owner saw all 4 rows; a session-wide setting carried company A into the next transaction; a policy without the authority check let firm staff read an unassigned company; a BYPASSRLS role saw all 4 rows. Not tested yet: Neon's HTTP driver itself, Better Auth's real tables, speed with many rows.

## Follow one request

**Telling (WhatsApp).** An owner sends "Supply house $412.50, Smith job" with a photo. The channel adapter checks the number is linked to a verified member and reads the company from that link (not from the message). The worker's Durable Object for that conversation starts the expense-intake Workflow. The receipt goes to R2 under the company's key. `suggest_category` cites C2.01 and returns a proposal with confidence. `entry.propose` runs the door's pipeline. If confidence is at or above S18 and the posting test passes, `entry.post` runs (intent record, post, outcome); otherwise the owner gets one question back. The case file records the message (reported), the receipt (observed), the AI's sorting (inferred) and the owner's answer (confirmed). The owner never approves the close from WhatsApp.

**Asking (Claude).** The owner asks in Claude "What did we spend on parts in November?" The MCP server's `ask_books` tool gets the company from the OAuth session, calls `books.report.read` through the door, adds up in code in whole cents, and answers with the figure, the month, the line count, "as of" the last import and the rule used, or says it can't answer.

**Closing (signed link).** On working day 1 the close Workflow imports the month, sorts, reconciles, proposes journals, sends owner and accountant questions with S37 and S38 deadlines, then submits for review. The reviewer gets a signed link to the review screen, approves or rejects with reasons. A rejection reopens the listed items; an approval locks the period.

## Boundaries the code must keep

Checked by `npm run check:architecture` (`scripts/check-architecture.mjs`); each boundary has a test that breaks it on purpose (`scripts/check-architecture-breaks.mjs`).

| ID | Boundary | Checked by |
| --- | --- | --- |
| B1 | Tools reach a customer's books only through the door (`src/dsor/`), never a database, an adapter or stored data directly | The script (one known exception: step 16's `get_spend`, until step 18) |
| B2 | No tool or connector input names a company, tenant or organization; the company comes from the sign-in | The script |
| B3 | Only `src/db/` (our records) and `src/dsor/adapters/` open a database; only adapters call a vendor's books API | The script |
| B4 | No key or password in source | The script |
| B5 | A rule lives only in the KSoR; no face carries its own copy of a rule | Review (the Gilsdorf round and Codex) |
| B6 | Memory never decides: no posting, approval or rule comes from memory | Review |
| B7 | No customer record lives only inside a chat; every figure the chat shows comes from the door | Review |
| B8 | The AI never approves, closes or locks; the reviewer is a person who posted nothing in the month | The door's tests (step 18) |

## Decisions and their reasons (drafted by Claude; mine to confirm or change)

- **One Durable Object per conversation** (academy default): a conversation's turns run one at a time and survive a crash; a company with many people talking at once is not one queue. Kept from step 16 (5 of 5 tests).
- **One Workflow per business process**: the close runs for days with waits for people; a Workflow keeps each step's result and retries one step, not the whole close.
- **The door is ours, not a library**: no DSoR package exists yet; we follow section 21 of the specification and name tests after its requirement IDs.
- **Our own ledger first, QuickBooks later**: the slice must run without Intuit's app review; QuickBooks in Claude (8 December 2026) already does routine sorting inside QuickBooks, so our first adapter is not a QuickBooks one.
- **Company checked twice** (session and RLS policy with the authority check): a wrong company in code still sees nothing; costs one function call per row, measured in step 30.
- **Money in whole cents with a currency code**; a line in another currency is not converted by the AI (spec failure case 4).

## If I choose a different slice

| If my slice is | What changes here | What stays |
| --- | --- | --- |
| Month-end review and adjusting entries only, for a firm's accountant, on books kept elsewhere | DSoR reads the books (QuickBooks or an import) and only proposes close journals; `entry.post` for ordinary lines leaves the slice; the firm-with-many-clients tenant shape is used from day one | Core, trust, KSoR Part D, SSoR, the review screen |
| Statements from bank statements, for a local firm's clients outside QuickBooks | `native-neon` holds the whole ledger; a statements report and a reporting framework setting are added; KSoR needs rules for that framework (Rulebook v1 is US GAAP, heating and air) | Core, trust, the door, tenants |
| The weekly cash note for owners | A forecast tool and a weekly schedule; reads the books, posts nothing; the close leaves the slice | Core, trust, the door's read side |

## Open questions

1. My sketch, and where it differs from this draft (mine).
2. My slice (mine; step 17's main decision).
3. Does a client's owner sign in, when a firm is the customer? (mine)
4. Will the expert accept our own ledger in place of QuickBooks for the rules written for QuickBooks (B1, B3, D5.6, D5.7.2), and is a posting at or above S18 without a person's approval acceptable for the slice? (the expert)
5. Who is the S08 reviewer for a made-up company? No month can close without one (rulebook 0.3.1). For the slice: a made-up reviewer user in tests; for a pilot: the firm's own accountant or a named person (step 26).
6. Neon HTTP transactions with the company set first, measured on the real driver (step 18).

## Assumed by Claude

- The README's Ledger Desk slice stands in until I choose mine; nothing here is my choice yet.
- The rulebook's QuickBooks-specific rules can be mapped onto our own ledger without changing their meaning; the expert has not said so.
- The rulebook's automatic posting at or above S18 counts as an approved side effect, because the expert's approved rule is the approval and the month is reviewed before it reaches the owner; the academy's rail may need more, and this is question 4.
- Better Auth 1.7.30 (docs opened 10 December 2026) lets one user belong to many organizations; the active organization is set per session.
- The spike's plain Postgres behaves like Neon for row-level security; Neon's HTTP driver was not tested.
- Step numbers in the tables are the academy's current numbering (December 2026).
