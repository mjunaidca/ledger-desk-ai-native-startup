# Golden set

`cases.jsonl`: 20 made-up bank lines for the made-up Sunrise Bakery (no real business or person). 15 common, 3 awkward, 2 costly to get wrong.

- Bank lines drafted by Claude; every `expected` code set by the founder on 3 December 2026 (c03 and c08 changed by the founder after Claude questioned them).
- Held out: 5 cases drawn at random by code, not chosen by anyone: 3 of the common, 1 awkward, 1 costly, with Python's `random.Random(20261203)`. Never tune the worker on them; their score is reported separately.
- Gate: if x19 (ATM WITHDRAWAL, the owner's cash) is wrong, the run fails whatever the score (founder's choice).

## Hard set

`hard.jsonl`: 10 harder made-up lines (refunds, loan and tax payments, a chargeback, an equipment purchase, a cash deposit), added on 3 December 2026 after both models scored 15 of 15 on the tuning cases. Lines drafted by Claude; every `expected` code set by the founder. Reported separately; not part of the 20.

Answer key changed after a run (3-4 December 2026): after the first hard-set run, Sonnet 5.5 answered 6090 Ask the Owner on h05 (chargeback) and h09 (cash deposit) where the founder had 4000. The founder agreed with its reasoning (a chargeback can't be tied to bread or catering; a cash deposit may be the owner's own money) and changed both to 6090. The report re-scores the saved answers against the current key and marks these two cases.

## Known limits

- **c01 is not fully unseen.** Held-out c01 (`METRO FLOUR SUPPLY 1,180.00 DR`) is close to step 2's demo line (`METRO FLOUR SUPPLY 4,250.00 DR`), which the worker was built and tested on. Its held-out result says less than the other four.
- **The hard-set ranking is exploratory.** The first hard-set run had Haiku 9/10 and Sonnet 7/10. After the founder changed h05 and h09 to 6090 because of Sonnet's reasoning, the ranking flipped. Because Sonnet's answers prompted the change, the hard set is exploratory evidence, not independent confirmation that Sonnet is better.
- **No independent expert yet.** Every answer was set by the founder; no qualified bookkeeper has reviewed the key.
- **The judge is the same model as the main worker.** The reason grade comes from Sonnet 5.5, which also wrote half the answers it grades, so it may favour its own style. The judge only grades the reason; the category score and the gate are code checks and don't depend on it.
- **Two runs, not many.** The full set ran twice on 4 Dec 2026 (eval/results/ and eval/results/repeat-2026-12-04/). Sonnet scored 29/30 both times (h08 format slip both times); Haiku 25/30 then 26/30 (h03, h08 and h10 changed). Two runs show variance exists; they don't measure it.
- **The judge isn't under the $1 cap.** The worker cap covers the worker only; the judge's cost is limited only by the $5 Console workspace cap.
