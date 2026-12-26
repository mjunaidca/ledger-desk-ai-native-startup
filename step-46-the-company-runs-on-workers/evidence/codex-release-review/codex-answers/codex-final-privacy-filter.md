# Codex's answer (filter, the release up to step 46), 26 December 2026, unchanged except that links to this Mac's folders became plain file names

**Yes after fixes. Block this merge.** The pinned version exposes some details the old filter hid, removes bookkeeping information, and can invalidate an approved lesson.

## Findings, worst first

1. **An invoice heading can override a clear bank-account label. High confidence, reproduced.** For `Bank account on this invoice: 12345678`, when the model marks the synthetic number as an account number, the old cleaner hides it and the new cleaner returns it in full. The repair checks for account wording *after* the number. It misses the account wording already on the same line before `invoice:`. places.ts (`src/privacy/places.ts:106`)

2. **A broader model mark can still reveal a person’s name. High confidence, reproduced.** In `ACH MIRA HOLLIS INSURANCE -120.00`, the new cleaner hides the synthetic name when the model marks just the name. When the mark also includes `INSURANCE`, it gives the whole mark back. The old cleaner hid it with either mark. The disclosed `CARD PURCHASE DANA STEEL` regression also reproduces. Separately, a single name mark over a child’s name and 2019 birth date leaves the date visible because the rule treats dates from 2015 onward as book dates. names.ts (`src/privacy/names.ts:132`) · rules.ts (`src/privacy/rules.ts:58`)

3. **An approved Step 44 lesson can fail a fresh check. High confidence.** I reproduced a generated lesson using the valid chart code `PIN:62100` changing from a clean read-back to `account: secret`, with zero model marks. The gate can still reuse an old pass because its freshness check ignores the privacy-rule version. The earlier claim that an old *release* pass can swallow a new failure is superseded by `release-fixes.sql`. That migration records both results and lets the fresh failure block the release. places.ts (`src/privacy/places.ts:158`) · read-back.ts (`src/learning/read-back.ts:14`) · gate.ts (`src/learning/gate.ts:64`) · release-fixes.sql (`src/learning/release-fixes.sql:22`)

4. **The rules still erase amounts, supplier words, and document headings. High confidence, reproduced without model marks.** `Lockbox is 1200 in cash` loses `1200`. `CARD PURCHASE NORTHSTAR 142 CEDAR LANE` loses `142 CEDAR LANE` before the line can become learning evidence. `PAYROLL BLUE ORCHID` loses the synthetic supplier name, and `Employee Health Benefits` above `2026 Edition` loses `Health Benefits` before indexing. The named payroll companies, the original street-name example, and the unnumbered headings pass their regression checks. places.ts (`src/privacy/places.ts:51`) · names.ts (`src/privacy/names.ts:84`) · experience.ts (`src/learning/experience.ts:78`)

## Look-hardest checks

| Check | Result |
|---|---|
| Keep what the books need | **Broken.** The earlier plain amount, invoice reference, and next-line chart-code examples pass. Amounts, supplier words, and other valid chart codes still disappear. |
| Step 44 lesson read-back | **Broken.** `PIN-62100` passes. `PIN:62100` fails on a fresh read-back, and the gate can reuse a pass from before the change. |
| Giving back business names | **Broken.** Both the card-purchase surname and the broader ACH name mark expose synthetic names the old cleaner hid. |
| Long lines | **Held in local checks.** All 49 timing cases passed. The earlier malformed birth-date and street-unit cases took 1–3 ms at 20,000 characters. My slowest extra case took 208 ms in Node. |
| Evaluation reporting | **Held for the saved runs.** The six recall rows and the bookkeeping-loss table match the saved results. The report discloses that the 176-text author knew the old misses, that the 295-text set informed later repairs, and that two typed sets measure addresses alone. The scorer still credits any overlap as a correct mark, so the separate loss counts matter. Report (`docs/privacy-filter-eval.md:9`) · Scorer (`evals/privacy/score.ts:29`) |

## Three fixes before merging

1. Preserve model-marked names, account numbers, and possible birth dates when a business or document clue is ambiguous. Test short and broad marks over the same text.
2. Protect amounts, chart codes, document references, and supplier words where their meaning is known. Test free text, imported lines, and the evidence saved for learning.
3. Tie lesson checks to the privacy-rule version and recheck existing approvals against it before use. Verify both a newly failing release check and a valid chart code that should pass.

I compared both pinned versions with synthetic model marks and ran the checked-in privacy assertions in a read-only Node harness. Live model and database behavior remain unverified. No files were changed.

Files read: 55 unique, 0 referenced from prior-session memory.
