# Are our rules worth anything? The three-way test

*Written by Claude, 25 December 2026. AI-simulated expert, not reviewed by a person. The marks, the cases and the four cases where our rulebook differs were [fixed before any run](../../../venture/product/docs/edge-cases.md#the-next-test-are-our-rules-worth-anything). The worker's code was frozen before the cases were written. The founder's yes: up to $7.50.*

**56 hard cases written by an AI playing a CA, checked by a separate AI, and run against plain Claude. Real cases from a working accountant: 0 of 20.**

## The result: no sign that our rules help, and the cases were too easy to tell

| One run each on Claude Sonnet 5.5 | Right of 30 | Wrong in the books | Without the 4 cases where our rulebook differs | Cost |
| --- | --- | --- | --- | --- |
| **Our worker, with our rules** | **29** | 1 | 26 of 26 | $1.7629 |
| **The same worker, without our rules** | **30** | 0 | 26 of 26 | $0.8532 |
| **Plain Claude** | **30** | 0 | 26 of 26 | $0.3456 |

- **Do our rules make the worker better? Unclear** by the marks, in both counts.
- **Does our worker beat plain Claude? Unclear** by the marks, in both counts.

**The rules could not have won here.** To be ahead they needed 5 more right than the others, and the others got everything right. So this doesn't show that the rules are useless. It shows that on papers where every needed fact is given, Claude already does this accounting without them.

## The one miss

sim-112, nine maintenance visits. Our rulebook books each visit on its own day (C1.10), so our worker proposed nine entries of 120.00. The case wants one entry of 1,080.00 on 30 November, and the other two gave that. The accounts and the total are the same. It counts as wrong because that was fixed before the run. It is also the one place where the rules visibly changed what the AI did: it followed our expert's way.

In the other three cases where our rulebook differs (sim-106, 113 and 124), our worker followed the client's own instruction and asked, as the case wanted.

## What it shows

- **The freed worker drafts.** It gave the right entry in 19 of the 20 cases that needed one, asked in all 5 that needed a question, and left all 5 others alone. The old worker drafted nothing in its last run. The cases are different, so the 29 can't be set against the old 5 of 26 as a measured gain.
- **It read our rules** in 21 of the 30 cases, and that made it cost twice as much as without them, and five times as much as plain Claude.
- **One slip was caught by the code.** Without the rules, the worker once gave an entry that didn't balance by 0.12. The check refused it, and it put it right.

## What it can't show

- **Whether the rules help on harder or real work.** The writer, the checkers and the three runs are all Claude. Cases one Claude writes, another tends to solve.
- **Whether the rules make it reliable,** meaning the same answer every time. Each case ran once.
- **What a firm's own choices are worth.** Answers that rest on our own rulebook were kept out on purpose, or the rules would have won because we wrote them.
- **Messy work.** Each case gives one clean paper and every fact.

**A fault in my design:** the last plain Claude run, 20 of 26, made me expect room to win. I didn't check that these new cases were hard enough before paying, for example with a rule that plain Claude's run comes first and the others only go on if it misses at least 5. That would have cost $0.35 instead of $2.96.

## The files

[With our rules](run-worker.txt), [without them](run-worker-no-rules.txt), [plain Claude](run-plain.txt): the runs' own output, unchanged apart from the home folder's name if it appears. The answers are also in `recorded-unseen.json`, and every `npm test` scores them again.

## Assumed by Claude

- "Follows our expert's way" in sim-112 is read from the rule the worker cited, C1.10.
- The cost comparison is for these 30 cases only.
