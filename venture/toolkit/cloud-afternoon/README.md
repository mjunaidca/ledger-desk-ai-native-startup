# cloud-afternoon (step 5 toolkit)

A throwaway Worker for learning Cloudflare and Neon. Deleted at the end of step 5 (see `CLEANUP.md` in the step folder).

- `/hello`: a plain answer.
- `/count/<company>`: a counter kept in a Durable Object named `company:<company>`.
- `/rows`: reads `notes` from Neon as the company in the `x-test-company` header (test header, this toolkit only), with row-level security forced on. No header: 400 before any query.

Run it:

1. `npm install`
2. Copy the Neon `neondb_owner` connection string (Neon console > project > Connect), then, without pasting it anywhere: `printf 'ADMIN_DATABASE_URL="%s"\n' "$(pbpaste)" > .dev.vars`.
3. `npm run setup-db`: creates `toolkit_owner` and `toolkit_worker` with new passwords, runs `migrations/`, and writes their connection strings into `.dev.vars`. Prints no secrets.
4. `npm test`: the wall tests, as both roles, against the real database.
5. Fail first: `npm run force -- off`, `npm test` (the three owner tests fail), `npm run force -- on`, `npm test` (all pass).
6. `npx cf dev`, then `curl -H "x-test-company: shop-a" localhost:8787/rows`. (`cf` is Cloudflare's CLI; the config is `cloudflare.config.ts`. Ported from Wrangler on 10 December 2026.)
