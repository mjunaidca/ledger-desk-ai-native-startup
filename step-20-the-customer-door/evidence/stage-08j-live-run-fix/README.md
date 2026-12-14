# Stage 8j: the first live month's two bugs, fixed test-first (14 December 2026)

## What the first live month on staging showed (08:35 UTC)
Firm MJS (dev database), client madeup-hvac-1, November 2026. 12 of 12 balances proved, 0 differences. Live Claude answered:
"I need two details before I can start. Which client ID is this for, and which month (YYYY-MM)?"
The month still moved on to waiting_signature with 0 proposals.

Two bugs:
1. The Workflow asked Claude to prepare "the month" without naming the client or the month (a fixed sentence in src/month/monthly-close.ts).
2. A question from Claude was recorded as finished preparation.

## Fixes
- src/month/prepare.ts: prepareFor(key) names the client and the month; askedInstead(said) is true when the answer ends with a question mark.
- src/month/monthly-close.ts uses prepareFor(key).
- src/month/work.ts notePreparation stops the month ("stopped") with Claude's question in the records when it asked instead of preparing. No batch, no signature link.
- test/month/prepare.test.ts: 3 tests. Red first: red-before-prepare.txt (2 failed, 1 passed). Breaks: broken-on-purpose-prepare.txt (dropping the month, disabling the question check: each caught).

## A second made-up client with one real break
October 2026 is closed for madeup-hvac-1 and its November is already used, so a fresh month needs a new made-up client.
- src/db/dev-client.ts: clientId option (madeup-hvac-1 to madeup-hvac-999 only, else refused, nothing changed); its own AI preparer ai-<client ID>; oneCardBreak(): the card statement says 990.10 where the books say 940.10 (one 50.00 break on R03).
- scripts/dev-add-client-run.ts and .sh: --client madeup-hvac-<n> and --card-break.
- test/native/dev-client.node.ts: 3 new tests. Red: red-second-client.txt (3 failed). Green: green-second-client.txt (7/7). Breaks: broken-on-purpose.txt (3 breaks, each caught).

## Cloud runs (14 December 2026)
Workers 772 pass (08:50 UTC), native 281 pass (native-after.txt, 08:56 UTC), typecheck clean, architecture check passed (1 known exception).

## What to expect from the live month on madeup-hvac-2
The 50.00 card break has no receipt in the records. record_expense and reclassify_line both need a document from a person, so Claude cannot honestly draft an entry for it. It can report the break or ask about it. If it asks, the month now stops and shows the question. Approving with a passkey needs a proposal, and a proposal needs a document from a person (channels or an upload, not live on staging). That gap stays a leftover.

## Assumed by Claude
- A question is an answer whose last character is a question mark; a question in the middle of a report does not stop the month.
- One AI member per made-up client, named ai-<client ID>.
- November 2026 for madeup-hvac-1 stays unsigned (his "a is fine", 08:56 UTC).
