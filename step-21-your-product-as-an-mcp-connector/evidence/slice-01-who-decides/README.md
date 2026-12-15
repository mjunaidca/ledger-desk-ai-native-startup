# Who decides "what is it" today: the list

Drafted by Claude, 14 December 2026, from the code at `d0f61fe` and the live Telegram records of step 20. Nothing was changed. The rule being tested is the one from 14 December: code decides "may it" (who, which firm, approval, post once); the worker decides "what is it".

## What the live test shows

Four entries came from Telegram on 14 December (`step-20-the-customer-door/evidence/stage-08n-telegram-live/storage-check.txt`).

- The worker never saw inside any photo or PDF. It read the caption, or the voice note's words. `prop_162`, a 120.00 supplier bill, rests on a file named `sell-like-crazy.pdf`. Nothing in the product could notice if that file is not a bill. (Claude has the file's name only and did not open it.)
- All four entries credit account 20000, accounts payable, because the code always does. One of them was told as "paid $30 in cash".
- All four cite rule C2.1, "Job costs bought for a named job", because the code always does. No caption or voice note recorded in step 20's notes names a job.

## Where code makes the choice today

| # | The choice | What the code does | Where |
| --- | --- | --- | --- |
| 1 | What does the document say? | Never opened. The model gets a file name, type and fingerprint, plus the caption or the voice note's words | `src/channels/handle.ts:147` |
| 2 | How was it paid: cash, card, bank or still owed? | Always "still owed" (20000) | `src/expense/expense.ts:60` |
| 3 | Which rule does it follow? | Always C2.1 | `src/expense/expense.ts:86` |
| 4 | One cost or several on this bill? | Always one line of cost; a bill cannot be split | `src/expense/expense.ts:82` |
| 5 | Which month does it belong to? | The calendar month the message arrived in; another date only gets a question back | `src/channels/handle.ts:106`, `src/expense/expense.ts:51` |
| 6 | Which balance does this statement prove? | Whoever loads the statement labels it; the worker cannot be given an unlabelled one | `src/prove/prove.ts:44` |
| 7 | Why does a balance not agree? | Nobody looks. The difference is computed, and explaining items must already be in the statement's data | `src/prove/prove.ts:58` |
| 8 | Is a line filed in the wrong account? | Only lines in accounts the firm marked as holding accounts are found | `src/prepare/reclassify.ts:37` |
| 9 | Is this a vendor we know? | The name must match letter for letter, so another spelling is a "new vendor" | `src/dsor/door.ts:357` |
| 10 | Did the worker finish, or is it asking something? | It asked if its answer ends in "?". The month then stops instead of waiting for the answer | `src/month/prepare.ts:18`, `src/month/work.ts:178` |
| 11 | Is this message an approval? | A list of opening words ("approve", "signed", "ok to post") | `src/channels/handle.ts:50` |

## What the worker is not given

- **The rulebook's words.** The product carries rule numbers and fingerprints only; no tool returns a rule's text.
- **The rule on categorizing.** A2, approved by the expert, is in the rulebook's build, but our sync script keeps only rules numbered like C2.1 and skips A2 and A4 (`scripts/sync-rules.mjs:9`).
- **The month's lines and documents.** Its tools show balances, workpapers and entries. None lists the ledger's lines or opens a document, though the month's own instruction says to read "the books and the documents" (`src/month/prepare.ts:12`).

## What the rulebook already says about the split

- A2.3: the AI preparer runs the decision order on each event and assigns its class.
- A2.1.3: a document with more than one kind of item is split into lines.
- A2.6: the AI states its confidence for each entry; below 0.95 (setting S18) it asks instead of proposing. Nothing in `src/` records a confidence today.
- A4.4.4 and D3.16: the AI never clears a flag or moves a filed line on its own reasoning. It needs a person's answer or a document.

So giving the worker choices 2 to 5 follows the expert's rulebook. Letting it move an already filed line by itself (8) would break it.

## Keep in code

Firm, client and role checks; the passkey approval; post once; the exact match between approval and entry; money arithmetic; the account must exist on the client's chart; the evidence must be a file we received; the duplicate check as a flag for the reviewer. Number 11 also stays: it only refuses, so its worst error is an unnecessary refusal.

## Assumed by Claude

- "What is it" covers reading, classing, matching and explaining; the list is from reading the code, not from a tool that proves it complete.
- The rule numbers on the four live entries are taken from the code's default, since the storage check did not print them.
