# Does reading the whole name help, with a real judge? The plan, written before the run

25 December 2026. **Not run yet.** The founder said yes to at most $0.50 at 07:23 UTC, after these marks were pushed.

## Why

The first AI sometimes gives one ordinary word of a supplier's name. Our code now reads the rest of the name off that supplier's lines (`src/learning/whole-name.ts`). On saved answers that took away both wrong suggestions and lost no right one, but the judge never saw 31 of the longer lessons. They were counted as a yes, so that result is a best case ([the measurement](PLAN-NAMES.md)). The rule was also written after looking at those answers.

## What runs

- **12 new made-up clients** (seeds 55000 on), half tidy and half messy, made as in the names test. Nobody has looked at them.
- **The first AI is asked twice for each client:** with today's instructions, and with the old ones, which nearly always bring one word. The old ones are there only to give the rule enough work.
- **Three ways are scored:** today's answer without the rule, the same answer with it, and the old instructions' answer with it.
- **The same checks and models as the product:** Haiku 5.5 proposes, our evidence check, one test case for each supplier, and Sonnet 5.5 judges. The same lesson for the same client is judged once.
- **Scored on a later month's lines,** and on six strangers a client that share a word with a known supplier.
- **It runs once.** It isn't repeated for a better score.

## The marks

**Keep the rule** needs all of these:

1. With the rule, no more strangers get a wrong suggestion than without it.
2. No fewer ordinary-named suppliers get the right suggestion than without it.
3. At most one invented-name supplier fewer gets the right suggestion.
4. The judge says yes to at least 90% of the lessons that the rule made longer.
5. When the AI gives one word nearly everywhere (the old instructions), at least 70% of the ordinary-named suppliers still get the right suggestion. On the saved answers it was 107 of 126 (85%) at best.

**Unclear:** a failed call, fewer than 12 finished clients, or fewer than 20 longer lessons judged. Anything else is **drop the rule**, and it comes out of the code before a release.

## The money

At most **$0.50**. Claude expects about $0.30: 24 answers of the first AI at $0.0010, and about 120 judgements at $0.0024, the averages of the second names test. The script stops before a call that could pass the limit, and keeps about $0.08 free for that.

## What it can't show

The names and the books are made up, and simpler than real ones. A town or another word that a bank prints on every line would join the name, and these clients have few such lines. With only 12 clients, today's instructions may bring few single words, so marks 1 to 3 may show no difference either way.

## Assumed by Claude

- The marks are Claude's. The founder may change them before the run, not after.
