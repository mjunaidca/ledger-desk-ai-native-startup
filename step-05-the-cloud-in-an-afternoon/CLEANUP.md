# Step 5 cleanup

Every resource this step created, how to delete it, and proof it's gone. Drafted by Claude; Muhammad deletes each one himself and fills in the last column.

| # | Where | Resource | How to delete | How to check it's gone | Deleted (date, by me) |
| --- | --- | --- | --- | --- | --- |
| 1 | Cloudflare | Worker `ledger-desk-toolkit`, with its `DATABASE_URL` secret, its workers.dev address and preview URLs | `npx wrangler delete` in `venture/toolkit/cloud-afternoon` | `curl https://ledger-desk-toolkit.mr-junaid-ca.workers.dev/hello` no longer answers; Workers & Pages list doesn't show it | 3 Dec 2026: `wrangler delete` said "Successfully deleted ledger-desk-toolkit"; `/hello` now returns Cloudflare `error code: 1042` (no Worker at that address). Its warning about Container apps doesn't apply: this Worker had none (see `wrangler.jsonc`). |
| 2 | Cloudflare | Durable Object class `CompanyCounter` and its stored counters (shop-a, shop-b) | Deleted together with the Worker in row 1 | Dashboard > Durable Objects shows no `CompanyCounter` namespace | 3 Dec 2026: Durable Objects page shows only the empty "get started" page, no namespaces (`evidence/cleanup-durable-objects-empty.png`). |
| 3 | Neon (org `ledger-desk-academy`) | Table `notes` and its policy `company_isolation` | Removed with the project in row 5 | Row 5 | 3 Dec 2026: removed with the project (row 5). |
| 4 | Neon (org `ledger-desk-academy`) | Roles `toolkit_owner` and `toolkit_worker` (their passwords are in `.dev.vars` and the Worker secret) | Removed with the project in row 5 | Row 5 | 3 Dec 2026: removed with the project (row 5). |
| 5 | Neon (org `ledger-desk-academy`) | Project `ledger-desk-academy` (id `cold-wave-26537996`) | Neon console > project > Settings > Delete project | The org's project list is empty | 3 Dec 2026, 20:24 UTC: deleted in the Neon console. Claude checked through Neon's API (`evidence/neon-deleted-check.md`): the org lists no projects; Neon keeps the deleted project recoverable until 10 Dec 2026, then removes it for good. |
| 6 | Neon (my personal org) | Project `ledger-desk-academy` (id `hidden-pine-38726134`), my first try, never used | Neon console > that project > Settings > Delete project | My personal org's list no longer shows it | 3 Dec 2026, 20:24 UTC: deleted in the Neon console. Claude checked through Neon's API (`evidence/neon-deleted-check.md`): no project named ledger-desk-academy is listed; recoverable until 10 Dec 2026. |
| 7 | My Mac | `.dev.vars` (three connection strings) | `rm venture/toolkit/cloud-afternoon/.dev.vars` | `ls -a` doesn't show it; Git never tracked it | 3 Dec 2026, 20:25 UTC: `rm .dev.vars`; `ls -a` no longer shows it. |
| 8 | My Mac | `.wrangler/` and `node_modules/` build folders | `rm -rf .wrangler node_modules` | `ls -a` doesn't show them | 3 Dec 2026, 20:25 UTC: removed; `ls -a` shows only the committed files. |

Kept on purpose (not toolkit resources):

- The Cloudflare $5 budget alert and the Neon org `ledger-desk-academy`: they guard and hold later steps' work.
- The code in `venture/toolkit/cloud-afternoon/`: it is the graded work; with the resources gone it can be rebuilt with `npm run setup-db` and `npx wrangler deploy`.

*Added 28 December 2026, Pakistan time: the commands above are the ones used on 3 December. Since the port of 10 December the toolkit's settings are in `cloudflare.config.ts` and its command line is `cf`, so a rebuild today is `npm run setup-db` and then `npx cf deploy`. The Worker is still gone: its address answered 404 on 28 December.*

## Assumed by Claude

- `npx cf deploy` was not run for this note; the product's own Worker was put online with it in step 16.
