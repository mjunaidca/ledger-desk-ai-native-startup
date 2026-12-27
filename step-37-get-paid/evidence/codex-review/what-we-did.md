# What was done about each finding

Written by Claude, 23 December 2026. Codex reviewed twice: [first review](review-1.md), then [second review](review-2.md). After the second, a run on Stripe, the notes and the founder's reasons were still missing. Fixes made after the second review have not been reviewed by Codex.

## First review

| # | Finding | Done |
| --- | --- | --- |
| 1 | The owner agreed only to the base price | The page sends every part of the offer and the server compares each one. Tested and broken on purpose |
| 2 | Two first starts at once could both be free | One row per firm holds the free start. Tested and broken on purpose |
| 3 | A late signature could put two months on one bill | The bill is made first and each line is put on it by name. Tested and broken on purpose |
| 4 | A credit on a partly paid bill failed | It is split between what is owed and what was paid. Tested against a stand-in for Stripe. The part-paid case has not run on Stripe itself; crediting a fully paid bill has |
| 5 | A mistyped or missing setting quietly turned billing off | A mistyped one is an error, and "on" without a key starts nothing. After the second review the setting is also written out in the staging and production settings |
| 6 | The page and the script promised an email and a credit too early | Both now say what has happened, not what should |
| 7 | Tests stayed green if a way in lost its check | Only one file may create a month's Workflow, and each file's calls to the shared start are counted |

## Second review

| Finding | Done |
| --- | --- |
| The payment rules showed only after the owner agreed | They now show before |
| The script promised a credit at the next run | It now says the credit is not made yet |
| The check on the ways in counted files, not calls | It counts calls. It still does not press every door with an unpaid firm: **a gap** |
| Months signed while billing is off are billed later, but the page said "Nothing is charged" | The page and the runbook now say they go on a later bill |
| A signature recovered late can take the free place from the first one | Not changed in code. `pricing.md` now says the first one recorded is free |
| A bill voided in Stripe writes off its months | Not changed in code. The runbook says never to void one |
| The founder could not see why a firm disputed, or tell it why the charge stands | The script shows the reason, a refusal needs an answer, and the page shows it |
| A wrong but well-formed Stripe key lets months start while no bill can be made | Not fixed. The daily run fails and logs it, and the months are billed once the key is right |

## Assumed by Claude

- A late signature and a voided bill are rare enough to handle in words until there is a real firm.
