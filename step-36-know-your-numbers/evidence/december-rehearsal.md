# December's rehearsal month on production: totals only

**Rehearsal firms, played by AI. Not a pilot, and nobody paid.** Run on 23 December 2026 at 17:23 UTC with `scripts/contribution.sh --month 2026-12 --rehearsals`, for 1 to 23 December. Claude ran it, and the production database step before it, after the founder copied the connection string and said "now you run these". Only totals are kept here; the full report is not in Git.

| | December so far |
| --- | --- |
| Client months signed | 5 |
| Model calls | 54, costing $0.2305 |
| Model cost of one signed month | $0.0328 to $0.0459 |
| Runtime, privacy filter, database | $0.00 beyond the monthly plans |
| Monthly plans | $5.00 (Cloudflare) |
| Our support time, learning, the firm's checking time | Not measured |
| Contribution I and II | Not shown, because our support time is not measured |

| Provider | Our rows | Billed | Difference |
| --- | --- | --- | --- |
| Anthropic, production's key | $0.2305 | $0.23 | 0.2 percent |
| Cloudflare | $5.00 (entered by hand) | $5.00 | None |
| Neon | $0.00 (entered by hand) | $0.00 | None |

**What it also showed:** 46 of the 54 calls have no worker recorded, because the worker's name is only kept since step 29. So the split by worker can't be trusted for December. *(27 December 2026: that reason holds for 14 of the 46. The other 32 are search calls, saved without a name until the release that follows this note: [December by worker](december-by-worker.md).)*

**Before it ran:** production was backed up and the backup restored and compared (75 of 75 tables), the new table was tried and rolled back, then added.

## Assumed by Claude

- Only the key named "prod-ledgerdesk" serves production.
