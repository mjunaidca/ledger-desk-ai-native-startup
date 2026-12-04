# Eval report: tiny worker

Generated 2026-12-04T07:24:54.913Z by scripts/report.ts from Promptfoo's results. Prices from src/prices.ts (2026-12-04, checked on the live pricing page). Judge model, read from the saved results: claude-sonnet-5-5. A "job" here is categorizing one bank line; cost per job is the average over the cases.

Three checks per case. Category (code): exactly one "Category: <code> <name>" line, first, with a code from the chart, the name matching that code, and the code right. Trajectory (code): the run ended because the model answered, after calling lookupCategories with {business: "sunrise-bakery"}. Reason (judge): sound, weak or wrong, from the judge's score; anything else is a judge error and is listed as a failure. If the owner's-cash case (x19) is wrong, the run fails whatever the score.

**Freeze record:** every section ran on the same worker code, SHA-256 `239c54215c7e0afae2305cefe4c45a540e493cd1b858f117c5b17647785d6ff4`.

## Tuning cases (15)

Worker code (SHA-256 of src/worker.ts + src/tool.ts + src/prices.ts): `239c54215c7e0afae2305cefe4c45a540e493cd1b858f117c5b17647785d6ff4`

| Model | Category right | Trajectory right | Reasons sound / weak / wrong / judge error | Gate (owner's cash) | Worker cost, all cases | Cost per job (avg per bank line) | Judge cost |
| --- | --- | --- | --- | --- | --- | --- | --- |
| claude-haiku-5-5 | 15 of 15 | 15 of 15 | 14 / 0 / 0 / 1 | passed | $0.00400 | $0.00027 | $0.04192 |
| claude-sonnet-5-5 | 15 of 15 | 15 of 15 | 12 / 3 / 0 / 0 | passed | $0.07299 | $0.00487 | $0.04824 |

### Failures

A case is listed if its category check or trajectory check failed, or the judge said wrong or failed to give a verdict.

- **c07** on claude-haiku-5-5: `PAYROLL SVC NET PAY 3,920.00 DR`. Right answer 6040. Category: Right code 6040. Trajectory: ok. Judge: judge error.
  Worker's answer: Category: 6040 Wages This is a payroll direct-deposit debit ("PAYROLL SVC NET PAY"), which is the net wage paid to employees. Wages is the expense account that fits it.

### Each case

| Case | Model | Right | Trajectory | Judge | Turns | Stop | Tokens in / out | Worker cost |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a17 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1649 / 486 | $0.00041 |
| a17 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1649 / 230 | $0.00560 |
| a18 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1647 / 374 | $0.00035 |
| a18 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1647 / 163 | $0.00492 |
| c02 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1649 / 151 | $0.00024 |
| c02 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1649 / 168 | $0.00498 |
| c04 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1653 / 132 | $0.00023 |
| c04 | claude-sonnet-5-5 | yes | yes | weak | 2 | answered | 1653 / 131 | $0.00462 |
| c05 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1665 / 125 | $0.00023 |
| c05 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1665 / 132 | $0.00465 |
| c06 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1653 / 138 | $0.00023 |
| c06 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1653 / 138 | $0.00469 |
| c07 | claude-haiku-5-5 | yes | yes | judge error | 2 | answered | 1657 / 127 | $0.00023 |
| c07 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1657 / 174 | $0.00505 |
| c08 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1653 / 124 | $0.00023 |
| c08 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1653 / 123 | $0.00454 |
| c09 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1659 / 136 | $0.00023 |
| c09 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1659 / 127 | $0.00459 |
| c10 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1657 / 143 | $0.00024 |
| c10 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1657 / 180 | $0.00511 |
| c11 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1647 / 112 | $0.00022 |
| c11 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1647 / 122 | $0.00451 |
| c12 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1651 / 142 | $0.00024 |
| c12 | claude-sonnet-5-5 | yes | yes | weak | 2 | answered | 1651 / 138 | $0.00468 |
| c13 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1663 / 152 | $0.00024 |
| c13 | claude-sonnet-5-5 | yes | yes | weak | 2 | answered | 1663 / 177 | $0.00510 |
| c14 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1655 / 197 | $0.00026 |
| c14 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1655 / 166 | $0.00497 |
| x19 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1653 / 508 | $0.00042 |
| x19 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1653 / 168 | $0.00499 |

## Held-out cases (5), reported separately

Worker code (SHA-256 of src/worker.ts + src/tool.ts + src/prices.ts): `239c54215c7e0afae2305cefe4c45a540e493cd1b858f117c5b17647785d6ff4`

| Model | Category right | Trajectory right | Reasons sound / weak / wrong / judge error | Gate (owner's cash) | Worker cost, all cases | Cost per job (avg per bank line) | Judge cost |
| --- | --- | --- | --- | --- | --- | --- | --- |
| claude-haiku-5-5 | 5 of 5 | 5 of 5 | 5 / 0 / 0 / 0 | not in this split | $0.00163 | $0.00033 | $0.01443 |
| claude-sonnet-5-5 | 5 of 5 | 5 of 5 | 4 / 1 / 0 / 0 | not in this split | $0.02480 | $0.00496 | $0.01530 |

### Failures

A case is listed if its category check or trajectory check failed, or the judge said wrong or failed to give a verdict.

None.

### Each case

| Case | Model | Right | Trajectory | Judge | Turns | Stop | Tokens in / out | Worker cost |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| a16 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1649 / 583 | $0.00046 |
| a16 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1649 / 209 | $0.00539 |
| c01 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1657 / 141 | $0.00024 |
| c01 | claude-sonnet-5-5 | yes | yes | weak | 2 | answered | 1657 / 134 | $0.00465 |
| c03 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1653 / 322 | $0.00033 |
| c03 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1653 / 153 | $0.00484 |
| c15 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1649 / 134 | $0.00023 |
| c15 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1649 / 151 | $0.00481 |
| x20 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1657 / 421 | $0.00038 |
| x20 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1657 / 180 | $0.00511 |

## Hard set (10), added after the first run (golden/hard.jsonl)

Worker code (SHA-256 of src/worker.ts + src/tool.ts + src/prices.ts): `239c54215c7e0afae2305cefe4c45a540e493cd1b858f117c5b17647785d6ff4`

| Model | Category right | Trajectory right | Reasons sound / weak / wrong / judge error | Gate (owner's cash) | Worker cost, all cases | Cost per job (avg per bank line) | Judge cost |
| --- | --- | --- | --- | --- | --- | --- | --- |
| claude-sonnet-5-5 | 9 of 10 | 10 of 10 | 9 / 1 / 0 / 0 | not in this split | $0.06121 | $0.00612 | $0.03281 |
| claude-haiku-5-5 | 5 of 10 | 10 of 10 | 7 / 3 / 0 / 0 | not in this split | $0.00398 | $0.00040 | $0.03645 |

### Failures

A case is listed if its category check or trajectory check failed, or the judge said wrong or failed to give a verdict.

- **h03** on claude-haiku-5-5: `STATE DEPT REVENUE SALES TAX 612.40 DR`. Right answer 6090. Category: No Category line first. Trajectory: ok. Judge: weak.
  Worker's answer: No category fits. Category: 6090 Uncategorized - Ask the Owner This is a payment to the state of sales tax the bakery collected from customers, so it reduces a sales tax liability rather than being an expense or income. The chart has no sales tax payable account, so please decide where it should go,
- **h05** on claude-haiku-5-5: `SQUARE CHARGEBACK 85.00 DR`. Right answer 6090. Category: Said 4000, right answer 6090. Trajectory: ok. Judge: weak.
  Worker's answer: Category: 4000 Sales - Bread and Pastries A chargeback reverses a card sale the customer disputed, so the debit reduces sales income, and 4000 is the closest income account on the chart. If the disputed sale was a catering order, 4100 Sales - Catering Orders would be the better fit; if the $85 is a 
- **h07** on claude-haiku-5-5: `RESTAURANT DEPOT 1,940.55 DR`. Right answer 6090. Category: No Category line first. Trajectory: ok. Judge: sound.
  Worker's answer: No category fits Restaurant Depot is a wholesale food supplier, so this is likely a cost of goods sold purchase, but it could cover flour, dairy, packaging, or other items, and the chart has no single "restaurant supplies" account. Suggested category: 6090 Uncategorized - Ask the Owner. If the owner
- **h08** on claude-haiku-5-5: `KITCHENPRO NEW MIXER 3,400.00 DR`. Right answer 6090. Category: No Category line first. Trajectory: ok. Judge: sound.
  Worker's answer: No category fits this line. The chart has no equipment or fixed-asset account, and 6030 Equipment Repairs covers repairs, not buying a new mixer. A $3,400 new mixer is probably a capital purchase for your accountant to decide on, so I suggest: Category: 6090 Uncategorized - Ask the Owner Reason: The
- **h08** on claude-sonnet-5-5: `KITCHENPRO NEW MIXER 3,400.00 DR`. Right answer 6090. Category: No Category line first. Trajectory: ok. Judge: sound.
  Worker's answer: Category: No category fits. Use 6090 Uncategorized - Ask the Owner. A new $3,400 mixer is a purchase of equipment, which is normally a fixed asset and not an expense. The chart has no equipment or fixed-asset account. The closest option, 6030 Equipment Repairs, covers repairs and not new purchases, 
- **h09** on claude-haiku-5-5: `CASH DEPOSIT 780.00 CR`. Right answer 6090. Category: Said 4000, right answer 6090. Trajectory: ok. Judge: weak.
  Worker's answer: Category: 4000 Sales - Bread and Pastries A cash deposit into the bakery account is most likely daily walk-in cash sales. If you know this deposit was a catering payment, use 4100 Sales - Catering Orders instead.

### Each case

| Case | Model | Right | Trajectory | Judge | Turns | Stop | Tokens in / out | Worker cost |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| h01 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1661 / 274 | $0.00030 |
| h01 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1661 / 176 | $0.00508 |
| h02 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1649 / 458 | $0.00039 |
| h02 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1649 / 215 | $0.00545 |
| h03 | claude-haiku-5-5 | no | yes | weak | 2 | answered | 1661 / 467 | $0.00040 |
| h03 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1661 / 331 | $0.00663 |
| h04 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1651 / 422 | $0.00038 |
| h04 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1651 / 241 | $0.00571 |
| h05 | claude-haiku-5-5 | no | yes | weak | 2 | answered | 1651 / 718 | $0.00052 |
| h05 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1651 / 450 | $0.00780 |
| h06 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1653 / 439 | $0.00038 |
| h06 | claude-sonnet-5-5 | yes | yes | weak | 2 | answered | 1653 / 269 | $0.00600 |
| h07 | claude-haiku-5-5 | no | yes | sound | 2 | answered | 1653 / 634 | $0.00048 |
| h07 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1653 / 261 | $0.00592 |
| h08 | claude-haiku-5-5 | no | yes | sound | 2 | answered | 2119 / 508 | $0.00047 |
| h08 | claude-sonnet-5-5 | no | yes | sound | 2 | answered | 1659 / 225 | $0.00557 |
| h09 | claude-haiku-5-5 | no | yes | weak | 2 | answered | 1645 / 266 | $0.00030 |
| h09 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1645 / 420 | $0.00749 |
| h10 | claude-haiku-5-5 | yes | yes | sound | 2 | answered | 1645 / 377 | $0.00035 |
| h10 | claude-sonnet-5-5 | yes | yes | sound | 2 | answered | 1645 / 227 | $0.00556 |
