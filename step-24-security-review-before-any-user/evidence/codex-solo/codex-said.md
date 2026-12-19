The self-confirmed mark can disappear from a committed approval or signature. I also found gaps in reporter attribution and multi-role client setup.

| Severity | Location | Defect and reproduction |
|---|---|---|
| Medium | `src/month/work.ts:239–258, 532–550` | **Workflow recovery drops the self-confirmed mark.** The door commits the decision before `follow` appends the marked case record. In a test, fail the case-file append immediately after a self-confirmed approval or signature commits, then resume the Workflow. `decisionOn` reconstructs the record without `PressMarks`. The first record for the idempotency key stands, and the handover at line 449 derives its wording from that record, so a recovered signature can also lose the disclosure on every face. |
| Medium | `src/approval/page.ts:80–90`, `src/auth/reviewer-check.ts:125–126` | **The approval gate can verify a self-confirmed credential and record an unmarked decision.** It reads the eligible keys and the confirmation type separately. In a concurrency test, let an approval finish verifying its touch while a second valid self-confirmation is refreshing the same record. Pause the refresh between its delete and insert. The mark lookup returns false during that gap, even though the approval used a key from the self-confirmation. |
| Medium | `src/tools/index.ts:647–668` | **A document-backed reclassification can lose its reporter.** `draft_entry` looks up the recorded sender when the monthly worker has no speaker. `reclassify_line` only uses `ctx.speaker`. In a test, attach a receipt as a human member, then let the monthly worker propose a valid reclassification against that receipt. The resulting proposal has no `reportedBy`, so the approval page omits the sender. |
| Low | `src/db/dev-client.ts:98–111` | **Client setup inserts the same assignment twice for a dual-role member.** Supply the same person as reviewer and preparer when they hold both roles. Both lookups succeed and return the same ID. The second assignment insert violates the primary key. |
| Low | `scripts/check-architecture.mjs:100–113` | **B5 skips the MCP App screen sources.** It scans `src/` and `web/src/`, while the MCP month screen lives in `web/screens/`. A regression from `hasRole(m.roles, "reviewer")` to a scalar `m.role` check in that screen would pass B5. |

- **Reviewer enrollment:** F-31 already documents the first-passkey exception for an owner with no enrolled key. I found no additional route around the firm-bound touch for an owner with an existing passkey.
- **Client roles and tenant scope:** I found no path that grants staff rights by combining `client` with another role, or that lets the reviewed changes take a firm or unchecked client from input.
- **Reporter integrity and rule 0.3.1:** I found no path that writes a supplied `reportedBy` ID directly, accepts a reporter outside the firm, or lets a reviewer approve a month in which they were recorded as a preparer.
- **Migration:** I found no role loss or schema mismatch by inspection. The migration test uses a local superuser, so it does not verify the requested non-superuser owner case under forced RLS.

The read-only architecture checker passed. I did not run the full suite or apply the migration. No files changed.

Files read: 43 unique, 0 referenced from prior-session memory.
