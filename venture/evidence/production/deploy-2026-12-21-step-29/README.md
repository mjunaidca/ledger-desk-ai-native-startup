# Step 29 on production, 21 December 2026

Released with the founder's yes ("do it", then "you do all"). Code: the merged commit `7d1f9df` (tag `step-29-done`). Made-up firms only.

| Step of docs/deploy.md | Result | File |
| --- | --- | --- |
| AI Gateway `ledger-desk-prod` | Made with staging's settings: sign-in required, no cache | `gateways.txt` |
| Dry run | Passed | `prod-dry-run.txt` |
| 2. Database | First try stopped at the restore test, before any change: the shell had no language setting. Second try: 61 tables and 2,331 rows backed up and matched in a restored copy; the two parts tried and rolled back, then added | `prod-db-parts-first-try.txt`, `prod-db-parts.txt` |
| 5. Deploy | Version `4c2e33f3-1a25-4fc8-99d6-2154598c0b11` (before it: `6493bb53-c1c3-4a2d-9e18-39b6e29065a9`) | `prod-deploy.txt` |
| Pages | As expected | `prod-smoke.txt` |
| Cross-tenant suite | 84 checks, 0 not as they should be | `../cross-tenant-2026-12-21-step-29.txt` |
| A company key and one live chat, in a made-up rehearsal firm | All passed; the key was cancelled at the end | `prod-key-and-chat.txt` |
| What the gateway kept | Two model calls for $0.019, with no question or answer | `prod-gateway-log.txt` |
| Logs | 574 entries, all from the new version, no warning or error | `prod-logs.txt` |

Claude copied the database owner's connection string from Neon in the founder's Chrome with the password hidden on the page. The script emptied the clipboard after reading it.

**Rollback:** put `6493bb53-c1c3-4a2d-9e18-39b6e29065a9` back with the command in `docs/deploy.md`. The database additions stay and do no harm to the older version.

**Not done:** no full month was run on production with this version; one ran on staging. The privacy notice does not yet name Cloudflare's text models or AI Gateway, which it must before a real client's data arrives.

## Assumed by Claude

- "Do it" and "you do all" cover the gateway, the two database parts, the deploy and these checks.
