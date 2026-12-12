# Step 18: research, a spike, and what we don't know yet

*Written by Claude on 10 December 2026, 15:42 to 15:51 UTC, while I was away, as preparation only. Nothing in `venture/` or in step 17's folder was changed. Every source below was opened on 10 December 2026.*

## Re-checked against step 17's version 3 (12 December 2026, 05:30 to 05:40 UTC)

Step 17 closed on 12 December (commit 4dcd8c3) with architecture version 3: an accounting firm is the customer, each of its clients is walled inside it, the client's books stay in QuickBooks through our adapter (Intuit's sandbox first), spreadsheets are read and proved only, and nothing posts until the firm's reviewer approves by exception. I re-read `venture/product/spec.md`, `docs/architecture.md`, `venture/docs/scope.md` and `step-17-architecture-scope-and-claude-md/expert-check-failure-cases.md` against this file.

| What this file said on 10 December | Still true? | Now |
| --- | --- | --- |
| Stay on Pi 1.8 with `agents` 0.35 | Yes | Unchanged |
| The approval spike (signed link, park with nothing running, crash after the post) | Yes, as a mechanism | The link must carry firm, client, month and the fingerprint of what was read, and the reviewer must be re-checked in the database (architecture open question 0, guard G9), not only named in the link |
| "Never twice" holds because the outside books honour our key | Yes, and it now decides the main choice | The outside books are QuickBooks. Intuit's `requestid` query parameter is described as making a write repeat-safe (an [Intuit developer blog post from 2015](https://blogs.a.intuit.com/2015/04/06/15346/) and [third-party docs](https://kestra.io/plugins/plugin-quickbooks/invoice/io.kestra.plugin.quickbooks.invoices.create), found 12 December 05:31 UTC). [Intuit's current documentation page](https://developer.intuit.com/app/developer/qbo/docs/learn/learn-basic-field-definitions) did not load without a browser, so how long it remembers a request is unverified. Step 17 had also not found a repeat-safe create |
| Adapters `native-neon` and `fake` | **No** | `quickbooks-online` (sandbox), `spreadsheet-export` (post refused) and `fake`; one contract suite, the same made-up client giving the same twelve results through both real adapters |
| Tools such as `post_entries` and `record_expense` | **No** | `start_month`, `month_status`, `list_breaks`, `get_workpaper`, `ask_month`, `open_approval`, `approve_batch`, `decide_exception`, `sign_workpaper` (spec version 3). No receipts by message: a deviation from the README to explain |
| Main decision: what waits for approval (A to D) | **Settled by step 17** | New main decision in `decisions-for-you.md`: how a timed-out QuickBooks post is settled |
| A fixed test company until step 20 | Changed | A fixed made-up firm with one QuickBooks client and one spreadsheet client, and an unassigned client to prove the second wall |
| The boundary check (B1 to B4) | Needs work | B2 must cover the client level: no tool input names a firm, and a client ID is always checked against the caller's assignments (architecture, "Boundaries"); B9 (nothing posts without a matching approval) is new |
| The KSoR lock is `dirty: true` | Still true | Same lock (source b4f4b70, built 10 December 09:23 UTC), re-read 05:30 UTC |
| R2 for receipts | Changed | R2 for copies of the source documents we pull, each with its fingerprint |

**New for step 18 from version 3:** a QuickBooks sandbox company and Intuit developer keys (your sign-up); the expert's answers on cases 2, 8, 10, 11 and 13 and questions A to G (the sheet is not sent); a test run against both the sandbox and Neon's dev branch; the twelve workpapers' rows as named in the architecture; Neon's HTTP driver or pooler with the firm set first (architecture open question 7).

## What step 18 asks, in one paragraph (README; our slice changes the tools and adapters, above)

Build the real worker on Pi Durable: one Durable Object per conversation, named `company:<companyId>:conversation:<conversationId>`; the tools from my spec, each defined once in `src/tools/` so step 21's MCP server reuses them; the governed door (DSoR) in `src/dsor/` with a port, a `native-neon` and a `fake` adapter and one contract test suite; `record_expense` from a message with a receipt kept in R2; only rules `ksor build` admitted, cited by document and version; the worker's record in Neon's dev branch under forced row-level security; an approval through a signed, expiring link that waits with nothing running; the hard tests (crash after posting, two messages at once, rejection, expiry); fifty made-up jobs priced against step 13. About 18 hours in the README.

## Versions, checked 10 December 2026

| Package | On my Mac | Newest on npm today | What it means |
| --- | --- | --- | --- |
| `@earendil-works/pi-durable`, `pi-ai` | 1.8.0 | 1.9.0 (9 December 2026) | **Stay on 1.8.** `agents` 0.35.1 still requires Pi `~1.8.0`, and AGENTS.md pins Pi 1.8 with `agents` 0.35. 1.9 changes code mode and how prompt sections are sent; nothing step 18 needs |
| `agents` | 0.35.0 | 0.35.1 (8 December 2026) | A patch; optional |
| `cf` | 1.0.0 | 1.0.0 | The academy's CLI since 8 December; the agent runs it, I set secrets in my own terminal |
| `wrangler` | 4.171.1 | 4.173.0 | Still a dev dependency beside `cf` |
| `@cloudflare/vitest-plugin` | 1.10.4 | 1.11.2 | Not needed for step 18 |
| `better-auth` | not installed | 1.7.30 | Step 20 |
| `@neondatabase/serverless` | not installed | 1.2.2 | Step 18 needs it (the worker's record and `native-neon`) |
| `@panaversity/ksor` | 0.0.61 (in `venture/ksor`) | 0.0.61 | Same |

Source: `npm view <package> version` and each package's `package.json` on my Mac, 15:43 UTC.

## The mechanism Pi 1.8 gives us (read in the installed docs)

From `node_modules/@earendil-works/pi-durable/README.md` ("Signals", "Tools that park", "Gates before a tool runs") and `node_modules/agents/docs/harnesses/pi.md` ("Tools that wait", "How recovery works"):

- **Waiting for a person:** a `beforeTool` hook can park a tool call with `{ sleep: { signals, until } }`. While parked, the call holds no process and Pi's wake is not active, so the object can hibernate. The answer arrives with `harness.signal()`.
- **Nothing in Pi checks who sends a signal.** "Authenticate senders in your host." So the signed link, and a check of the reviewer's authority in the database, are entirely ours.
- **An approval binds to the arguments it saw.** The key is derived from the arguments, so a different posting needs a different approval.
- **Never twice:** `api.memo()` keeps the idempotency key across a crash; the tool must be replay-safe, which it is only if the outside system honours the key.
- **Crash loops end:** after 5 restarts in a row (`restartLimit`) Pi ends the call with an error result instead of running it again.

## The spike: does it actually work on Pi 1.8?

A throwaway worker in a cloud copy (not my repo's product code): one `post_entries` tool behind an approval gate, a stand-in for the books that keeps postings by idempotency key, and a signed link (HMAC-SHA256, expiry, named reviewer, a hash of what is approved). Recorded model answers only; no key, no network. Files: `evidence/approval-spike/` in this folder.

| Test | Result |
| --- | --- |
| A. While waiting: nothing posted, Pi's wake not active, the object's alarm set only at the deadline | Pass (`wake.active` false; alarm = deadline) |
| B. Approve: posts once, then answers | Pass |
| C. Reject: nothing posted; the model is told "Rejected by …; nothing was posted." | Pass |
| D. Expiry: after the deadline the call is blocked, the model is told it expired, the old link is refused | Pass |
| E. A changed link (bad signature), the wrong reviewer, or the same link used twice changes nothing | Pass; the second use returns `closed`, so the first decision stands |
| F. Crash right after the posting and before the reply: one posting in the books | Pass: the tool ran twice (`posted`, then `already_posted`), one key, one row |

**Each guard broken on purpose** (`evidence/approval-spike/evidence/broken-guards.txt`, 15:46 to 15:48 UTC):

1. Key not memoized: F fails (a second posting).
2. Gate removed: all six fail.
3. Link expiry not checked: D fails.
4. Named reviewer not checked: E fails.
5. Gate ignores an expired wait: **at first all tests still passed.** The hook threw on the missing value and Pi treats a throw as a block, so it was safe by accident and the test couldn't tell. I made test D check what the model is told; with that, the break fails D. Lesson for the real tests: assert the reason, not only that nothing happened.

What the spike does **not** prove: a real Durable Object eviction on Cloudflare (the test kills every object in the local runtime), the door's rules deciding when approval is needed, the reviewer's authority re-checked in Neon, a real email, or anything about cost.

## What step 16 left, and what step 18 adds

| Already in `venture/product/` (step 16) | Step 18 adds |
| --- | --- |
| Pi worker in a Durable Object, recorded-model test harness, kill test, same-request test, two-at-once test | The object named from company and conversation; the spec's real tools |
| `get_spend` (its Pi registration lives inside `pi-worker.ts`) | Each tool defined once in `src/tools/` with description, schema, role, read-only or destructive mark, and code |
| Live mode behind `LIVE_RUNS=on`; prices; Promptfoo evals; the architecture check (step 17) | The door `src/dsor/` (port, `native-neon`, `fake`, contract tests); `src/db/` for our records |
| The OpenAI Agents SDK and Managed Agents workers, kept for comparison | Retire them from the product so `npm test` can be fully green (their kill test fails by design) |
| Nothing in Neon yet but the empty `ledger-desk` project (dev and production branches) | Tables, forced row-level security, an app role that is not the owner, an audit table the app can't change |
| No R2, no signed links, no receipts | R2 for receipts, `record_expense`, the signed link (secret set by me in my terminal) |
| KSoR build lock from 10 December 09:23 UTC, **marked `dirty: true`** (built from uncommitted files; source commit b4f4b70) | The worker loads only admitted documents at build time and cites document and version; a clean `ksor build` from a commit first, so the version it cites is real |

## Unknowns, who settles each, and when

| Unknown | Who | When |
| --- | --- | --- |
| My step 17 slice | Me | **Settled 12 December** (version 3) |
| What must wait for a person before the books change | Me | **Settled by step 17**: nothing posts until the firm's reviewer approves, by exception |
| How a timed-out QuickBooks post is settled (step 18's main decision now) | Me | Step 18 start |
| Does the door decide when approval is needed, with Pi's gate only parking the call? (Claude's reading: yes, the rules live in the door, B5) | Claude proposes, I confirm | Step 18 build |
| The reviewer's authority re-checked in Neon at the moment of the decision, not only the name in the link | Claude builds and tests | Step 18 |
| Neon over HTTP: the door needs read, decide and write in one transaction; HTTP transactions are non-interactive, so the door may need a `Pool` opened and closed inside the request (step 17's finding) | Claude measures | Step 18 |
| A real eviction on Cloudflare during a parked approval, not only the local test runtime's kill | Claude, on the dev Worker, with my OK | Step 18, after the local tests pass |
| What fifty jobs cost with receipts as images (image tokens, rules context) | Claude measures, cap set by me | Step 18, step 5 of its build |
| Whether the outside books honour our key: QuickBooks through `requestid` (unverified) or our key in the entry | Claude, in the sandbox | Step 18 |
| Who is the named reviewer for a made-up company (rulebook 0.3.1: no month closes without one) | Me | Step 18 tests use a made-up reviewer; a real one by step 26 |
| How long Intuit remembers a `requestid`, and whether its sandbox behaves the same | Claude reads Intuit's docs in a browser, then tests in the sandbox | Step 18, before the QuickBooks adapter's post |
| The expert's answers on cases 2, 8, 10, 11 and 13 and questions A to G | The expert, after I send the sheet | Before those cases' tests count |

## Handed to the step 19 thread

Step 19's prep thread found today that Workflow instance IDs allow only letters, digits, `-` and `_` (no colons, at most 100 characters), so a process ID like `company:<id>:close:<yyyy-mm>` is refused; the Durable Object name keeps its colons (object names have no such rule). Step 19's own thread owns that.

## Assumed by Claude

- The local test runtime's "kill every object" behaves like a real eviction for what Pi stores; not tested on Cloudflare yet.
- My Mac's `node_modules` match what `package-lock.json` says (versions read from the installed packages).
- (10 December) The step 17 slice would still change the books: true; version 3 posts approved entries to QuickBooks.
- (12 December) The re-check covers the four step 17 files named above; I did not re-read step 17's NOTES or decision log line by line.
- The KSoR build lock's `dirty: true` means it was built from files not yet committed at that time; I did not rebuild it.

## Intuit's plugin and connectors, read on 12 December 2026 (after the pivot)

Read in my Chrome by Claude, at my request. Pages opened: the repository `github.com/intuit/intuit-plugins-official` (README, file list, and in `plugins/quickbooks-labs/`: `README.md`, `SETUP.md`, `.mcp.json`, `.claude-plugin/plugin.json`, `skills/reconcile/SKILL.md`, `skills/onboard/references/statement-import.md`, `skills/create-reports/references/live-artifact.md`), and the directory pages `claude.com/marketplace/connectors/intuit-accountant-suite` and `claude.com/marketplace/connectors/quickbooks`. Not opened: the plugin's page inside claude.ai (the browser tool does not open Claude's own plugin pages), the other skills, and anything behind a sign-in. Nothing was installed or run.

**How the plugin is put together**

- It is a "skills plugin": nine skills, their reference files and two report page templates. It bundles no server and no credentials. Every tool comes from one hosted connector the plugin declares (`mcp.quickbooks.intuit.com/mcp/smb`).
- The connector alone gives the tools; the guided workflows come only with the plugin (SETUP.md).
- Screens are cards the connector serves (the reconciliation worksheet, the bank feed, the company picker). Reports are Artifacts that rerun through each viewer's own connector and hold no figures themselves.
- Licence Apache-2.0. Version 5.0.0. Skills "tested on Sonnet".

**How its reconcile skill keeps control**

- A write needs a yes "in a later turn" to a message that lists the exact figures.
- While the worksheet card is open, the card does the ticking and posts any adjusting entry; chat may not.
- "Never retry a write after an unclear result"; read the state first.
- Finishing with an adjusting entry passes the difference the user agreed to, and the server answers `conflict` if it moved.
- A difference of 0.00 is not taken as proof: every statement line is paired with a book line before finishing.
- It covers bank and credit-card accounts only.

**The accountant connector (directory page)**

- "Categorize, reconcile, close and report on QuickBooks client books, built for accounting and bookkeeping firms." Beta. 90 tools. Its own address (`/mcp/accountant`).
- Switch between clients in one conversation with role-based access; choose which actions need approval; "a full audit log of completed work"; adjusting journal entries; trial balance, general ledger and aging reports.
- An Accountant Suite account can be created free, by the page's own words.
- The older QuickBooks connector retires in January 2027.

**What this means for us (Claude's reading, for me to judge)**

- The overlap with our slice is large: several clients, roles, approvals, an audit log, reconciling and closing are all claimed.
- Not seen in what was read: the ten balances beyond bank and card, a workpaper signed by a reviewer who is not the preparer, a firm's own approved rules, a record across months, or books outside QuickBooks. The accountant plugin's own skills were not read, so this list may be too generous to us.
- A plugin can declare a connector it does not own. Ours could declare Intuit's accountant connector for the books and our own for rules, the case file, workpapers and sign-off.

**My idea, 12 December 2026 (not decided, for step 45):** because Intuit's server is a public MCP server, our own server could connect to it as a client, behind the door, as one more adapter. Our code would then read the figures itself and fingerprint them, so they would be observed, not reported. Not checked: whether Intuit lets a server that is not Claude or ChatGPT sign in to it (the plugin file carries a client ID of its own), and what its terms say. If it does, step 45 has two ways to build the QuickBooks adapter: Intuit's API through our own developer app, or Intuit's MCP server.

**Seen running, 12 December 2026 (my screenshot: `evidence/intuit-plugin/01-onboarding-card-2026-12-12.webp`):** I installed Intuit's plugin in claude.ai and ran `/configure`. Claude loaded the skill, then the connector served a card inside the chat titled "How will you use Intuit QuickBooks?" with three choices: a new small business, an existing business on QuickBooks, and "As an accountant managing client books: pick which clients to manage here". The status line above it read "Wait for the onboarding card". So the order is: skill loads, skill calls a tool, the tool's card appears, and the person chooses on the card, not in text.

**For later:** a worked example to study at step 22 (our first MCP App screen), step 38 (generative UI) and steps 39 and 40 (skills over MCP, the plugin). Worth trying the accountant choice then, with a made-up client, to see the client picker, the approvals setting and the audit log.

**Not available to Claude in this Code session:** the QuickBooks connector I added in claude.ai does not show up among this session's tools (searched 12 December 2026), so Claude has not called it.

**Second screenshot, 12 December 2026 (`evidence/intuit-plugin/02-accountant-choice-sign-in-2026-12-12.webp`):** I chose "As an accountant managing client books" on the card. The card showed "Choice saved" with a "Continue in chat" button, one tool call was marked failed, and Claude asked me to sign in with "the Intuit account that holds your firm's client books" through an "Authorization required" prompt. I have not signed in. So the card's click is saved by the connector, and the client list sits behind an Intuit accountant sign-in.

**My thought, same day (not checked, not decided):** QuickBooks is free only for a trial, so some small businesses may stay on spreadsheets or would use our own ledger. Claude's notes on it: QuickBooks' current prices and trial terms were not looked up; my buyer since the Idea gate is the firm, and the owner side is parked; what share of a firm's clients are on spreadsheets or on no system is a question for the firm talks.

**The whole flow, seen running on 12 December 2026 (my screenshots 03 to 08 in `evidence/intuit-plugin/`):**

1. **The skill file (03).** `/configure` is a short skill with "Disable model invocation: true", so only a person typing it starts it. It does one thing: load the right setup skill ("onboard-accountant" in the accounting-firm plugin, "onboard" otherwise) and "add nothing of your own".
2. **A card with steps (04).** After sign-in the connector served a card: step 1 "Connect a bank", with "Connect in your browser" and "Skip for now"; step 2 greyed out. The bank link itself happens in QuickBooks in the browser, not in the chat.
3. **The card updates in place (05).** After Skip, the same card showed step 1 as "Skipped", said a statement or export can be attached in chat instead (PDF, CSV or Excel), and offered one suggested next task with a Start button.
4. **Claude asks, with choices.** Starting the task made Claude ask one question with two options, Live or Snapshot, before building anything.
5. **Claude builds a page.** It loaded the reports skill, read its reference file, ran two reports through the connector, and published an Artifact, private to me.
6. **The page asks for its own access.** On opening, the page asked "Give this artifact access?", listing the connector as "Read only, 2 tools". Only after Allow did it fetch.
7. **The page checks itself.** It showed the period, basis, currency and the time fetched, a line stating that total assets equal total liabilities and equity, and data-quality notes. Claude's chat summary flagged figures that looked like test entries and said to check them before trusting the report.

**What to copy when we build ours (Claude's reading):** a card whose clicks are saved by the server; one suggested next step, not a menu; a page that holds no figures and refetches through the viewer's own access; least access named on the consent prompt; every figure shown with its period, basis and fetch time; a tie-out line on the page itself.

**Screenshots 06 to 08** show a QuickBooks company by name, with its company ID and balance sheet. It is a mock company with made-up figures (my statement, 12 December 2026), so they are in the repo: 06 Claude's question with two choices, 07 the page asking for access, 08 the live report page.


## Open-source ledgers, searched on 12 December 2026 (unknown U7)

Read by Claude from each project's README and GitHub's repository facts that day. Nothing was installed or run. Star counts and dates are as GitHub showed them.

| Project | What it is | Licence, stars, last push | What it has that we need | What it lacks for us |
|---|---|---|---|---|
| [pgledger](https://github.com/pgr0ss/pgledger) | A ledger written as Postgres tables and functions, one SQL file | MIT, 515, 11 Dec 2026 | Idempotency keys that refuse a replay with different contents; balance and version kept on every entry | A transfer is between two accounts, not a journal of many lines; no firm or client column; no periods |
| [pg_ledger](https://github.com/slaurmagan/pg_ledger) | A Ruby on Rails gem on Postgres | MIT, 1, 10 Sep 2026 | Entries refuse UPDATE and DELETE in the database; reversals can never exceed the original; period close; separate ledgers in one database | Ruby; one star, so little outside use |
| [ledger-pg](https://docs.rs/ledger-pg) | A Rust crate on Postgres | licence not read, stars not read | Every table keyed by tenant first; posting for one tenant queues on one row; period close; a second reversal of the same entry is refused | Rust |
| [cala](https://github.com/GaloyMoney/cala) | A Rust ledger engine on Postgres | Apache 2.0, 47, 12 Dec 2026 | Multi-line journals | Rust; README says little about periods or tenants |
| [DoubleEntryLedger](https://hexdocs.pm/double_entry_ledger/readme.html) | An Elixir library on Postgres | not read | Multi-tenant, event-sourced | Elixir |
| [tillbooks](https://github.com/tillbooks/tillbooks) | An "agent-first" books system for Swiss small firms, run over MCP | MIT, 2, 9 Dec 2026 | The closest to an AI-native ledger: the agent drafts and a person approves; append-only entries; corrections are reversing entries; period locks | SQLite on one computer, not Postgres; Swiss rules; pre-alpha by its own listing |

**What the search says.** No TypeScript library on Postgres covers a firm and client wall, many-line journals, periods and reversals together. Open-source ledgers built for AI agents exist, but the ones found are new and small (tillbooks; others appeared only in directory listings and were not read). The same four ideas appear in every serious one: entries are never changed, a correction is a reversing entry, a key makes a post safe to repeat, and a closed period refuses posts.

Sources: the links in the table, and web searches run that day.
