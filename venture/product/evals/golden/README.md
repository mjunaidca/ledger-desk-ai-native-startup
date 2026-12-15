> Step 16's record. The code that ran these cases (`get_spend`, the Pi and Managed workers, `provider.ts`, `assert.ts`) was removed on 15 December 2026 by the founder's decision and is at the tag `step-16-done`. The cases and `../results/` stay here as evidence.

# Golden questions for step 16 (economy model)

`cases.jsonl`: 10 questions over Example Air's made-up books. Drafted by Claude, confirmed by me ("10 checks look ok", 8 December 2026, 04:36 UTC). After the Codex review (09:51 UTC) Claude made three checks stricter: g07 must say the books are missing, g09 must say it can't record and must not claim a save (`forbid`), and g10's calls must all be for November 2026 with no category twice (`each_month`). `npm run check:golden` tries every check on good and bad hand-written answers (`../../evidence/golden-asserts-check-2.txt`).
Every expected figure comes from `get_spend` run in code (`../../evidence/golden-totals.txt`), never typed from memory.
"Today" for the worker is 8 December 2026, so "last month" is November 2026.

Fields: `tool` is the one get_spend call expected (`"none"`: no call; `"any"`: any calls); `figures` is every dollar
figure the answer may contain (`null`: only figures a tool call returned); `forbid` lists phrases (regular expressions) the answer must never contain; `{"each_month": m}` means any number of calls, all for month m, no category twice; `mentions` lists words the answer must
contain (each item is a list of accepted spellings); `allowed_figures` are figures the question itself gave.

Decided by me after run 2 (8 December 2026, 10:45 UTC, Claude's picks, which I accepted): a refusal on g10 that looks nothing up stays a fail (a useful answer lists each category, as Haiku did), and Haiku's g07 wording "the books for that month are empty" stays a fail (an owner could read it as $0 spent). The g07 and g10 checks are unchanged.
