# Codex's answer (fixes, the release up to step 46), 26 December 2026, unchanged except that links to this Mac's folders became plain file names

**Yes after fixes. Hold the merge.** Deletion can report success while a client file remains, an upload retry can put an older policy back into search, and two of the new permission checks can still act on a role that was just revoked.

## Findings, worst first

1. **High · High confidence. Deletion can finish with a client document still in storage.** An upload can pass the firm’s checks and wait just before writing its file. If deletion clears the bucket during that wait, the upload can then write the original document and its receipt marker. The final deletion check waits for open Postgres transactions and trusts the earlier bucket clearance. The new test holds a Postgres save open, so it misses this case. Upload write (`src/search/upload.ts:65`) · Bucket clearance (`src/deletion/cloud.ts:89`) · Final check (`src/deletion/delete-firm.ts:249`)

2. **High · High confidence. Following the retry instructions can make an older policy current.** Policy A was accepted before deployment but never indexed. Policy B is now current. The API tells the caller to retry A with a new upload ID, which gives A a fresh receipt time and lets it replace B. I confirmed this with the upload and indexing code using local stand-ins. The replay test covers an upload that already had a database receipt, where the stable ID does protect B. Retry instructions (`src/search/upload.ts:60`) · Version selection (`src/search/ingest.ts:45`) · Replay test (`test/search/search.node.ts:55`)

3. **High · High confidence. A demoted reviewer can still have a policy indexed or a month tool run.** Both checks read the person’s role, then read their client assignment separately. If a reviewer is demoted to viewer between those reads and stays assigned to the client, both checks can use the old role. Upload indexing then masks and embeds the document and saves it without checking permission again. The tests cover a demotion visible before the role read and a pause during the month check. Upload permission (`src/search/upload.ts:123`) · Month permission (`src/month/work.ts:137`) · Indexing and save (`src/search/ingest.ts:28`)

4. **Medium · High confidence. Ordinary uploads can also put an older policy back into search.** The timestamp is taken after the file is stored. If A arrives first but its file write stalls, B can finish first and A can then get the later timestamp. I confirmed that A becomes current in this order. The test checks that retries share a timestamp once it exists. Receipt timestamp (`src/search/upload.ts:65`) · Receipt test (`test/document-upload.test.ts:99`)

5. **Medium · High confidence. Two reviewers can use the AI budget twice for one upload.** Each sender gets a separate job. If both jobs reach indexing before either saves, both embed the same text. The database lock keeps one document, but it comes after the model calls. I confirmed two separately metered calls and one stored document with local stand-ins. The retry test allows only one sender to index. Separate jobs (`src/search/upload.ts:76`) · Embedding before the lock (`src/search/ingest.ts:37`) · Usage recording (`src/search/embed-spend.ts:19`)

6. **Medium · High confidence. One webhook event can still leave after access is revoked.** The single query fixes the earlier mixed read of roles, policy and assignments. If a reviewer is demoted after that query takes its snapshot but before the POST starts, the event can still disclose the client ID and month. The tests cover revocation between posts. Permission query (`src/mcp/deliver-in.ts:21`) · Webhook send (`src/mcp/webhooks.ts:190`) · Delivery tests (`test/long-work/events.test.ts:197`)

## The three checks

| Check | Result |
|---|---|
| Repairs and regression tests | **Broken overall.** The earlier cross-firm draft, stale skills-page role, dropped connector choice and pause-during-lookup cases hold in the code reviewed. I also verified the indexed upload replay and the refusal of legacy jobs before they read a shared file. By inspection, the phone, signing, month pause and database deletion timeout tests would fail with their respective guards removed. I couldn’t verify whether Cloudflare restarts a completed, refused job. |
| What the AI is told or what the customer is charged | **Broken.** I found no prompt or invoice-price edit. Search can give the AI a superseded policy, and duplicate embedding calls can spend the firm’s AI budget twice. Customer invoices are based on signed client months and transaction counts. |
| Client data access | **Broken.** The skills-page fixes close the reported cross-firm draft and stale-role cases. The late file write, stale worker permissions and final webhook send window remain. |

## Three fixes before merge

1. Stop admitting writes for a leaving firm, drain writes already admitted, then verify both Postgres and the evidence bucket before recording `finished`.
2. Preserve the original upload ID and receipt time through retries and deployment. Keep each sender’s permission check, and let only one job embed a given upload.
3. Read role and client assignment together for uploads and month tools. Recheck permission before publishing a document, and define and test when a webhook send becomes authorized relative to revocation.

**The deletion, policy-ordering and worker-permission faults are merge blockers.** I reviewed the two specified revisions and ran local, in-memory checks. The full Vitest suite was unavailable without installing dependencies. No files were changed and no outside services were called.

Files read: 77 unique, 60 referenced from memory.
