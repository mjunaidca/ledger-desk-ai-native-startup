# Step 18 spike: approval through a signed link, and never twice after a crash

*Written by Claude on 10 December 2026, 15:44 to 15:50 UTC, in a cloud copy, while I was away. Research only: none of this is product code, and nothing in `venture/product/` uses it.*

**Question:** on Pi Durable 1.8 in a Durable Object, can a posting wait days for a named reviewer with nothing running, handle approve, reject and expiry through a signed link, and never post twice after a crash right after the posting?

**Answer from the tests:** yes, locally. 6 of 6 pass (`evidence/passing-run.txt`). Each guard broken on purpose makes its test fail (`evidence/broken-guards.txt`), after one test was strengthened: ignoring an expired wait passed at first, because the hook threw and Pi treats a throw as a block.

| File | What it is |
| --- | --- |
| `src/index.ts` | The spike worker: `post_entries` behind a `beforeTool` approval gate; `OutsideBooks`, a stand-in for the books that keeps postings by idempotency key |
| `src/link.ts` | The signed link: HMAC-SHA256 over conversation, task, key, reviewer, a hash of what is approved, and expiry |
| `test/approval-spike.test.ts` | Tests A to F, recorded model answers only |
| `package.json`, `wrangler.jsonc`, `vitest.config.ts` | Pi 1.8.0, `agents` 0.35.0, `@cloudflare/vitest-plugin` 1.10.4; `LINK_SECRET` is a test-only value, not a secret |

To run it again: install with npm 11 in this folder, approve the `workerd` and `esbuild` install scripts, then run the tests. I'll ask Claude to do it rather than type the commands.

## Assumed by Claude

- The local runtime's kill behaves like a real eviction for what Pi stores; not tested on Cloudflare.
- The link's secret will come from a Worker secret I set in my own terminal; the test value here is public on purpose.
