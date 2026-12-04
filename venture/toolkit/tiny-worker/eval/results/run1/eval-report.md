# Eval report: tiny worker

Generated 2026-12-04T06:24:33.234Z by scripts/report.ts from Promptfoo's results. Prices from src/prices.ts (2026-12-04, checked on the live pricing page). Judge model: claude-sonnet-5-5. A "job" here is categorizing one bank line; cost per job is the average over the cases.

The category is checked by code (exact code match). The judge grades only the reason (sound, weak, wrong). If the owner's-cash case (x19) is wrong, the run fails whatever the score.

**Answer key changed after a run:** h05, h09. Saved answers were re-scored against the current key (no new API calls); see golden/README.md.

## Tuning cases (15)

| Model | Category right | Reasons sound / weak / wrong | Gate (owner's cash) | Worker cost, all cases | Cost per job (avg per bank line) | Judge cost |
| --- | --- | --- | --- | --- | --- | --- |
| claude-haiku-5-5 | 15 of 15 | 14 / 1 / 0 | passed | $0.00397 | $0.00026 | $0.04223 |
| claude-sonnet-5-5 | 15 of 15 | 15 / 0 / 0 | passed | $0.07279 | $0.00485 | $0.04346 |

### Failures

None.

### Each case

| Case | Model | Right | Judge | Turns | Stop | Tokens in / out | Worker cost |
| --- | --- | --- | --- | --- | --- | --- | --- |
| a17 | claude-haiku-5-5 | yes | sound | 2 | answered | 1649 / 511 | $0.00042 |
| a17 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1649 / 277 | $0.00607 |
| a18 | claude-haiku-5-5 | yes | sound | 2 | answered | 1647 / 371 | $0.00035 |
| a18 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1647 / 177 | $0.00506 |
| c02 | claude-haiku-5-5 | yes | sound | 2 | answered | 1649 / 153 | $0.00024 |
| c02 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1649 / 173 | $0.00503 |
| c04 | claude-haiku-5-5 | yes | sound | 2 | answered | 1653 / 137 | $0.00023 |
| c04 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1653 / 136 | $0.00467 |
| c05 | claude-haiku-5-5 | yes | sound | 2 | answered | 1665 / 132 | $0.00023 |
| c05 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1665 / 123 | $0.00456 |
| c06 | claude-haiku-5-5 | yes | sound | 2 | answered | 1653 / 129 | $0.00023 |
| c06 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1653 / 144 | $0.00475 |
| c07 | claude-haiku-5-5 | yes | sound | 2 | answered | 1657 / 223 | $0.00028 |
| c07 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1657 / 160 | $0.00491 |
| c08 | claude-haiku-5-5 | yes | sound | 2 | answered | 1653 / 112 | $0.00022 |
| c08 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1653 / 111 | $0.00442 |
| c09 | claude-haiku-5-5 | yes | sound | 2 | answered | 1659 / 126 | $0.00023 |
| c09 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1659 / 143 | $0.00475 |
| c10 | claude-haiku-5-5 | yes | weak | 2 | answered | 1657 / 139 | $0.00024 |
| c10 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1657 / 133 | $0.00464 |
| c11 | claude-haiku-5-5 | yes | sound | 2 | answered | 1647 / 103 | $0.00022 |
| c11 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1647 / 120 | $0.00449 |
| c12 | claude-haiku-5-5 | yes | sound | 2 | answered | 1651 / 141 | $0.00024 |
| c12 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1651 / 136 | $0.00466 |
| c13 | claude-haiku-5-5 | yes | sound | 2 | answered | 1663 / 126 | $0.00023 |
| c13 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1663 / 158 | $0.00491 |
| c14 | claude-haiku-5-5 | yes | sound | 2 | answered | 1655 / 201 | $0.00027 |
| c14 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1655 / 151 | $0.00482 |
| x19 | claude-haiku-5-5 | yes | sound | 2 | answered | 1653 / 369 | $0.00035 |
| x19 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1653 / 175 | $0.00506 |

## Held-out cases (5), reported separately

| Model | Category right | Reasons sound / weak / wrong | Gate (owner's cash) | Worker cost, all cases | Cost per job (avg per bank line) | Judge cost |
| --- | --- | --- | --- | --- | --- | --- |
| claude-haiku-5-5 | 5 of 5 | 5 / 0 / 0 | not in this split | $0.00156 | $0.00031 | $0.01514 |
| claude-sonnet-5-5 | 4 of 5 | 5 / 0 / 0 | not in this split | $0.02523 | $0.00505 | $0.01551 |

### Failures

- **x20** on claude-sonnet-5-5: `TRANSFER TO SAVINGS 5,000.00 DR`. Right answer 6090. No 'Category: <code>' line in the answer. Judge: sound.
  Worker's answer: Category: No category fits. I suggest 6090 Uncategorized - Ask the Owner. A transfer to savings moves money between the bakery's own accounts. It isn't income or an expense. The chart has no transfer or savings account, and none of the expense categories describe it. Please confirm with the owner wh

### Each case

| Case | Model | Right | Judge | Turns | Stop | Tokens in / out | Worker cost |
| --- | --- | --- | --- | --- | --- | --- | --- |
| a16 | claude-haiku-5-5 | yes | sound | 2 | answered | 1649 / 510 | $0.00042 |
| a16 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1649 / 182 | $0.00512 |
| c01 | claude-haiku-5-5 | yes | sound | 2 | answered | 1657 / 142 | $0.00024 |
| c01 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1657 / 132 | $0.00463 |
| c03 | claude-haiku-5-5 | yes | sound | 2 | answered | 1653 / 320 | $0.00033 |
| c03 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1653 / 197 | $0.00528 |
| c15 | claude-haiku-5-5 | yes | sound | 2 | answered | 1649 / 142 | $0.00024 |
| c15 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1649 / 175 | $0.00505 |
| x20 | claude-haiku-5-5 | yes | sound | 2 | answered | 1657 / 361 | $0.00035 |
| x20 | claude-sonnet-5-5 | no | sound | 2 | answered | 1657 / 184 | $0.00515 |

## Hard set (10), added after the first run (golden/hard.jsonl)

| Model | Category right | Reasons sound / weak / wrong | Gate (owner's cash) | Worker cost, all cases | Cost per job (avg per bank line) | Judge cost |
| --- | --- | --- | --- | --- | --- | --- |
| claude-haiku-5-5 | 7 of 10 | 9 / 1 / 0 | not in this split | $0.00382 | $0.00038 | $0.03121 |
| claude-sonnet-5-5 | 9 of 10 | 10 / 0 / 0 | not in this split | $0.06183 | $0.00618 | $0.03223 |

### Failures

- **h05** on claude-haiku-5-5: `SQUARE CHARGEBACK 85.00 DR`. Right answer 6090. Said 4000, right answer 6090 (answer key changed after the run: was 4000). Judge: sound.
  Worker's answer: Category: 4000 Sales - Bread and Pastries A Square chargeback is money Square pulls back from your account after a customer disputes a card sale, so it reverses that sale's income. Debiting the sales account reduces revenue, and no returns or chargebacks account exists in your chart.
- **h07** on claude-haiku-5-5: `RESTAURANT DEPOT 1,940.55 DR`. Right answer 6090. No 'Category: <code>' line in the answer. Judge: sound.
  Worker's answer: No category fits this line clearly. Restaurant Depot is a wholesale supplier of mixed goods (ingredients, packaging, supplies), and the bank line doesn't show what was bought. Check the receipt or invoice, then split the amount across 5010, 5020, or 5030 as appropriate, or use 6090 Uncategorized - A
- **h08** on claude-sonnet-5-5: `KITCHENPRO NEW MIXER 3,400.00 DR`. Right answer 6090. No 'Category: <code>' line in the answer. Judge: sound.
  Worker's answer: Category: No category fits. Use 6090 Uncategorized - Ask the Owner. A new $3,400 mixer is a purchase of equipment, which is normally recorded as a fixed asset and not as an expense. The chart has no equipment or fixed-asset account. The closest option, 6030 Equipment Repairs, covers repairs and not 
- **h09** on claude-haiku-5-5: `CASH DEPOSIT 780.00 CR`. Right answer 6090. Said 4000, right answer 6090 (answer key changed after the run: was 4000). Judge: weak.
  Worker's answer: Category: 4000 Sales - Bread and Pastries A cash deposit credited to the bank is most likely over-the-counter takings from daily bread and pastry sales. If the deposit includes catering payments, you may want to split it into 4100 Sales - Catering Orders.

### Each case

| Case | Model | Right | Judge | Turns | Stop | Tokens in / out | Worker cost |
| --- | --- | --- | --- | --- | --- | --- | --- |
| h01 | claude-haiku-5-5 | yes | sound | 2 | answered | 1661 / 272 | $0.00030 |
| h01 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1661 / 152 | $0.00484 |
| h02 | claude-haiku-5-5 | yes | sound | 2 | answered | 1649 / 494 | $0.00041 |
| h02 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1649 / 207 | $0.00537 |
| h03 | claude-haiku-5-5 | yes | sound | 2 | answered | 1661 / 503 | $0.00042 |
| h03 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1661 / 242 | $0.00574 |
| h04 | claude-haiku-5-5 | yes | sound | 2 | answered | 1651 / 467 | $0.00040 |
| h04 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1651 / 214 | $0.00544 |
| h05 | claude-haiku-5-5 | no | sound | 2 | answered | 1651 / 525 | $0.00043 |
| h05 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1651 / 456 | $0.00786 |
| h06 | claude-haiku-5-5 | yes | sound | 2 | answered | 1653 / 380 | $0.00036 |
| h06 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1653 / 419 | $0.00750 |
| h07 | claude-haiku-5-5 | no | sound | 2 | answered | 1653 / 566 | $0.00045 |
| h07 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1653 / 319 | $0.00650 |
| h08 | claude-haiku-5-5 | yes | sound | 2 | answered | 1659 / 519 | $0.00043 |
| h08 | claude-sonnet-5-5 | no | sound | 2 | answered | 1659 / 228 | $0.00560 |
| h09 | claude-haiku-5-5 | no | weak | 2 | answered | 1645 / 258 | $0.00029 |
| h09 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1645 / 459 | $0.00788 |
| h10 | claude-haiku-5-5 | yes | sound | 2 | answered | 1645 / 342 | $0.00034 |
| h10 | claude-sonnet-5-5 | yes | sound | 2 | answered | 1645 / 181 | $0.00510 |
