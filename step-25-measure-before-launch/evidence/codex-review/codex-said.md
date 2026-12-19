Codex (codex-cli 0.175.0, read-only), 19 December 2026, from brief.md. Its final answer, unchanged apart from home-folder paths shortened to ~.

## Step 25 review

### 1. Firm and client isolation

I found no path in the reviewed request handlers for one firm or client to access another’s usage rows, and no grant that lets the Worker assume `usage_reporter`. Client isolation depends on the caller using a transaction that sets `app.client_id`. The firm-wide transaction deliberately sees all clients in that firm. [Usage policies](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/usage/schema.sql:155) · [Transaction scopes](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/db/records-connection.ts:96)

### 2. Budget and delivery

- **High — A paid call can be lost before it reaches the firm coordinator.** If the conversation stops after Pi saves the paid reply, or the coordinator RPC fails, usage is retried only when that conversation handles another request. If the user leaves, the charge and its row can both be missing indefinitely. The daily check only drains rows the coordinator already has. Persist pending usage in the conversation and schedule a durable retry independent of user activity. [Conversation delivery](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/worker/close-worker.ts:293) · [Daily check](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/month/coordinator.ts:519)
- **High — One invalid row can block a firm’s entire outbox.** If an outcome contains review minutes beyond the database column’s range, Postgres rejects the whole batch, including valid calls already charged to the budget and any signed months in the batch. The next attempt selects the same unsent rows. Validate against the database constraints before enqueueing, and isolate and alert on rows with permanent delivery failures so valid rows can continue. [Batch selection and retry](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/month/coordinator.ts:323) · [Outcome column](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/usage/schema.sql:98)
- **Medium — A failed local write can leave a charge without its call row.** `recordUsage` updates spending before it inserts the rows, with no explicit SQLite transaction around the writes. If a later insert fails, the earlier writes can survive. Retrying a call whose row did not land can charge it again. Put deduplication, the spending update, and all outbox inserts inside one `transactionSync`. I found no duplicate-row path when replaying a successfully committed Postgres batch. [Local writes](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/month/coordinator.ts:300) · [Postgres inserts](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/usage/postgres-usage.ts:8)

### 3. Activation

- **High — A reviewer can sign and the firm can still go uncounted.** The door commits the signature before hand-over. If the workflow stops between those steps, activation returns null. Even after hand-over, if both attempts to read the usage facts fail, the coordinator logs the failure and leaves no durable activation work to retry. Record activation from the committed reviewer signature and reconcile missing usage rows from that evidence, including pre-Step-25 signatures if the metric covers historical first signatures. I found no normal workflow path that counts an unsigned month. [Signature write](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/month/work.ts:548) · [Activation gate](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/usage/outcome.ts:87) · [Failure handling](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/month/coordinator.ts:382)

### 4. Weekly figures

- **Medium — A delayed entry link can put an approval on the wrong job.** If an MCP proposal succeeds and its usage write fails, the connector returns the tool result and only logs the usage failure. At month end that unlinked proposal is assigned to the month-close job. An accepted MCP job can disappear from the denominator while a rejected MCP proposal can mark the month-close job corrected. Persist the originating job ID with the proposal and derive attribution from that durable record. [Connector write](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/mcp/server.ts:207) · [Attribution fallback](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/usage/outcome.ts:46)
- **Medium — Outcomes delivered together can be ranked in the wrong order.** Postgres gives rows inserted in one transaction the same default `written_at`. The report then breaks ties using `outcome_key`, which contains outcome text and counts. After a backlog, that can select an older outcome and put it in the wrong week. Store a monotonic revision per job and select the latest revision. I found no error in the Monday-to-Monday UTC boundaries or the SQL money arithmetic. [Outcome key](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/usage/outcome.ts:72) · [Report ordering](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/usage/weekly-report.sql:37)

### 5. Migration

- **Medium — A second database owner can fail to install the migration.** Roles are cluster-wide. If one database owner already created `usage_reporter`, a different non-superuser owner can reach the grant without holding `ADMIN OPTION` on that role. The migration then rolls back. Provision the shared role and its memberships through a cluster administrator, and test installation as a second database owner. The normal setup runner skips an already-installed part in the same database. [Role creation and grant](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/usage/schema.sql:22) · [Setup runner](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/src/db/dev-setup.ts:49)

### 6. Tests

- **Low — The report test can pass without its read-only transaction guard.** Removing `READ ONLY` still leaves the reporter’s lack of `INSERT` permission, and the assertion accepts that denial. Assert `transaction_read_only` inside the report transaction and keep the separate reporter privilege test. [Report test](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/test/native/weekly-report.node.ts:133) · [Privilege test](~/Documents/code/mjunaidca/learn-ai-native-startup/venture/product/test/native/usage-rows.node.ts:208)

This was a static, read-only review. I made no changes and did not run the test suites.

Files read: 32 unique, 0 referenced from memory
