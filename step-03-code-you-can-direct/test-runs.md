# Step 3: test runs on my Mac

Copied from my terminal, 3 December 2026 (times are PKT). Paths and prompt shortened; nothing else changed.

## 1. Before any code (spec and tests only; committed as 8081fff)

```
$ cd venture/toolkit/match-bank-line && npm install && npm test
added 38 packages, and audited 39 packages in 13s
found 0 vulnerabilities

 ❯ match.test.ts (0 test)
 FAIL  match.test.ts [ match.test.ts ]
Error: Cannot find module './match.ts' imported from .../match-bank-line/match.test.ts
 Test Files  1 failed (1)
      Tests  no tests
   Start at  16:15:17
```

## 2. After Claude wrote match.ts

```
$ npm test
 ✓ match.test.ts (12 tests) 5ms
 Test Files  1 passed (1)
      Tests  12 passed (12)
   Start at  16:19:38
```

## 3. After test 13 (impossible date) and its fix

Test 13 first failed in Claude's workspace, before the fix:
`AssertionError: expected { status: 'matched', …(1) } to deeply equal { status: 'no_match', …(1) }` (Tests 1 failed | 12 passed (13)).

```
$ npm test
     ✓ 13. impossible bank date (30 Feb) never matches: no match, note invalid_date 0ms
 Test Files  1 passed (1)
      Tests  13 passed (13)
   Start at  16:33:28
```

## Tests unchanged

`git diff 8081fff -- venture/toolkit/match-bank-line/match.test.ts` shows tests 13 to 17 added and the header comment (line 2) corrected; tests 1 to 12 are unchanged.

## 4. Tests 14 to 17 added, before the rule 7 fix

Expected answers decided on cards after the second review. Test 14 failed on my Mac; 15 to 17 passed at once (they guard edges the code already handled).

```
$ npm test
     × 14. a single with a different reference doesn't block a valid split (rule 7) 6ms
     ✓ 15. exactly 3 days apart still matches 0ms
     ✓ 16. a recorded transaction in EUR never matches a USD bank line 0ms
     ✓ 17. a recorded transaction with an impossible date is skipped 0ms
 FAIL  match.test.ts > matchBankLine > 14. a single with a different reference doesn't block a valid split (rule 7)
AssertionError: expected { status: 'no_match', …(2) } to deeply equal { status: 'matched', …(2) }
-   "note": "split", "status": "matched", "transactionIds": ["P", "Q"]
+   "candidateIds": ["X"], "note": "reference_differs", "status": "no_match"
      Tests  1 failed | 16 passed (17)
   Start at  16:56:39
```

## 5. After the rule 7 fix

```
$ npm test
     ✓ 14. a single with a different reference doesn't block a valid split (rule 7) 0ms
 Test Files  1 passed (1)
      Tests  17 passed (17)
   Start at  16:57:20
```
