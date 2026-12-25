# Step 44 on staging, 25 December 2026

Commit `1c0c186c`. Everything here is made up: firms, people, suppliers, months.

| What | Result |
| --- | --- |
| Before | version `147eb6f4-71c7-48c0-9371-5300d8f93610`, stamp `f41c571be7c4b47ae82eafa68531889c` |
| Backup | 98 tables, 25,634 rows; restored locally, every table matches |
| Database part | rehearsed and rolled back, then `releases.sql` added, and only that one |
| After | version `ccedde68-509a-4b26-9cea-04ef23fcbd2d`, stamp `8112556986e2929f0d6a6b7b06c9890b`, live by 06:20 UTC |
| Learning run, Firm 1 | failed on its first line: `cf` sent the parameters as text. No step ran, no model was asked |
| Firm 2 | outside the trial, not used |
| Learning run, Firm 3 | finished. Two lessons proposed, both refused by the gate. $0.002304 |
| Approve, release, trial, suggestion | **not shown on staging**: no lesson passed, so there was nothing to approve |
| One whole month on a separate firm | all passed, $0.030678 |
| Other clients through every tool | 44 checks, 0 not as they should be |
| Logs | no exceptions, warnings or errors logged. Three 429s from the sign-in limit; two 403s, which fit the month check's own refusal tests |

## Why the two lessons were refused

- "fuel" to 62100: right on the one test case, nothing made worse. The second AI said no: the word is too general to name one supplier.
- "supply" to 51100: no test case is about it, so nothing proves it.

A refusal is final, so this lesson can't pass later for this firm. The run was not repeated.

## Changed from the written steps

- `cf workflows instances create --params` delivers text, and the Workflow needs an object. `npx wrangler workflows trigger dream-staging '<JSON>' --id <ID>` works.
- The full `npm test` was not run on the Mac. Run here: typecheck, architecture check, and 132 learning, 19 wall and database-part, and 140 Workers tests.

## Assumed by Claude

- *Added in step 44's thread:* "a refusal is final" holds for that candidate only. A fourth agreeing month would make a new one. With the same single word, another no is likely.
- A fresh firm after the failed command is not a repeat for a nicer result, because the failed run asked no model.
- The test numbers for Firms 1 and 3 are stored as `set_by: founder`, because the script always writes that. Claude ran it.
- The other-clients check ran as the made-up preparer in the firm "MJS", not in Test Firm 44.
