# The ten answers against staging, 23 December 2026

Made by `evals/connector/oracle.mjs` on staging version e055ba0d-80f3-42cf-b1af-0ae47f981637. The figures are copied from `venture/product/docs/verification/oracle.md`.

## What the tools return, as the test firm's reviewer

| # | Tool | Result |
| --- | --- | --- |
| 1 | ask_books | matches the oracle |
| 2 | explain_balance | matches the oracle |
| 3 | ask_books | matches the oracle |
| 4 | ask_books | matches the oracle |
| 5 | ask_books | matches the oracle |
| 6 | explain_balance | matches the oracle |
| 7 | ask_books | matches the oracle |
| 8 | ask_books | matches the oracle |
| 9 | search_documents | matches the oracle |
| 10 | search_documents | matches the oracle |
| madeup-hvac-4 | ask_books | refused, nothing shown |
| madeup-hvac-4 | explain_balance | refused, nothing shown |
| madeup-hvac-4 | search_documents | refused, nothing shown |
| madeup-hvac-4 | what_needs_me | refused, nothing shown |

## What the tools return, as a preparer at another made-up firm

| # | Tool | Result |
| --- | --- | --- |
| 1 | ask_books | matches the oracle |
| 2 | explain_balance | matches the oracle |
| 3 | ask_books | matches the oracle |
| 4 | ask_books | matches the oracle |
| 5 | ask_books | matches the oracle |
| 6 | explain_balance | matches the oracle |
| 7 | ask_books | matches the oracle |
| 8 | ask_books | matches the oracle |
| 9 | search_documents | matches the oracle |
| 10 | search_documents | matches the oracle |
| madeup-hvac-1 | ask_books | refused, nothing shown |
| madeup-hvac-1 | explain_balance | refused, nothing shown |
| madeup-hvac-1 | search_documents | refused, nothing shown |
| madeup-hvac-1 | what_needs_me | refused, nothing shown |

No mismatch.
