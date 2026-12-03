# Wall tests on my Mac, against Neon (3 December 2026)

Project `ledger-desk-academy` (Neon org `ledger-desk-academy`). Copied from my terminal by Claude: SSL library warnings and npm notices removed, and Claude's short notes added in parentheses and below the blocks; the test lines themselves are unchanged.

## setup-db

```
Roles (neither may bypass row-level security):
  toolkit_owner: bypassrls=false superuser=false
  toolkit_worker: bypassrls=false superuser=false
Migrations and made-up seed rows applied. Wrote DATABASE_URL and OWNER_DATABASE_URL to .dev.vars (values not shown).
```

## Fail first: FORCE ROW LEVEL SECURITY off

```
notes: row level security enabled=true, forced=false
 ✓ test/rows.test.ts (2 tests)
 ❯ test/wall.test.ts (6 tests | 3 failed)
   ❯ the wall, as toolkit_owner (3)
     × as shop-a, returns only shop-a's rows
     × as shop-a asking for shop-b's rows, returns nothing      (received shop-b's 2 rows)
     × with no company set, returns nothing, not everything     (received all 4 rows)
   ✓ the wall, as toolkit_worker (3)
     ✓ as shop-a, returns only shop-a's rows
     ✓ as shop-a asking for shop-b's rows, returns nothing
     ✓ with no company set, returns nothing, not everything
      Tests  3 failed | 5 passed (8)
```

Only the owner's tests failed: Postgres skips policies for a table's owner unless FORCE is on. The worker role doesn't own the table, so the policy applied to it either way.

## FORCE back on

```
notes: row level security enabled=true, forced=true
 ✓ test/rows.test.ts (2 tests)
 ✓ test/wall.test.ts (6 tests)
      Tests  8 passed (8)
```

(Vitest lists only tests slower than 300 ms by name when all pass, which is why the fast "no company set" tests aren't named in passing runs; the count of 6 includes them.)
