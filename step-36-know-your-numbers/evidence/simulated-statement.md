SIMULATED: MADE-UP FIRMS AND FIGURES. NOT A PILOT.

# Contribution statement, 2026-11 (simulated, not a pilot)

5 client months signed.

Revenue is the planned price, nobody has paid it.

## Per client file (simulated, not a pilot)

|  | Revenue | Models | Runtime | Privacy filter | Database | Our support | Card fees | Contribution I | Plans | Learning | Contribution II |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Firm 1, file 1 | $25.00 | $0.1276 | $0.0800 | $0.2200 | $0.3000 | $2.03 | $1.03 | $21.22 | $1.00 | $0.00 | $20.22 |
| Firm 1, file 2 | $25.00 | $0.2552 | $0.0800 | $0.2200 | $0.3000 | $2.03 | $1.03 | $21.09 | $1.00 | $0.00 | $20.09 |
| Firm 1, file 3 | $25.00 | $0.7656 | $0.0800 | $0.2200 | $0.3000 | $2.03 | $1.03 | $20.58 | $1.00 | $0.00 | $19.58 |
| Firm 2, file 1 | $25.00 | $0.1276 | $0.0800 | $0.2200 | $0.3000 | $2.03 | $1.03 | $21.22 | $1.00 | $0.00 | $20.22 |
| Firm 2, file 2 | $25.00 | $0.3828 | $0.0800 | $0.2200 | $0.3000 | $2.03 | $1.03 | $20.96 | $1.00 | $0.00 | $19.96 |
| Total | $125.00 | $1.6588 | $0.4000 | $1.1000 | $1.5000 | $10.15 | $5.13 | $105.06 | $5.00 | $0.00 | $100.06 |

## Per firm (simulated, not a pilot)

|  | Revenue | Models | Runtime | Privacy filter | Database | Our support | Card fees | Contribution I | Plans | Learning | Contribution II |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Firm 1 | $75.00 | $1.1484 | $0.2400 | $0.6600 | $0.9000 | $6.09 | $3.08 | $62.88 | $3.00 | $0.00 | $59.88 |
| Firm 2 | $50.00 | $0.5104 | $0.1600 | $0.4400 | $0.6000 | $4.06 | $2.05 | $42.18 | $2.00 | $0.00 | $40.18 |

## Per worker (simulated, not a pilot)

|  | Revenue | Models | Runtime | Privacy filter | Database | Our support | Card fees | Contribution I | Plans | Learning | Contribution II |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| close | $125.00 | $1.6510 | $0.4000 | $1.1000 | $1.5000 | $10.15 | $5.13 | $105.07 | $5.00 | $0.00 | $100.07 |
| search | $0.00 | $0.0078 | $0.0000 | $0.0000 | $0.0000 | $0.00 | $0.00 | -$0.01 | $0.00 | $0.00 | -$0.01 |

The fee and the shared costs are all shown on "close": no usage row says which worker used the runtime or the database.

## The firm's side, outside our margin (simulated, not a pilot)

| | Checking time, at cost | With our fee |
| --- | --- | --- |
| Firm 1, file 1 | $8.12 | $33.12 |
| Firm 1, file 2 | $10.15 | $35.15 |
| Firm 1, file 3 | $18.27 | $43.27 |
| Firm 2, file 1 | $8.12 | $33.12 |
| Firm 2, file 2 | $12.18 | $37.18 |

The firm's own checking time: $56.84. With our fee, its months cost it $181.84.

70 model calls.

## One assumption changed at a time (simulated, not a pilot)

| Assumption | Case | Our Contribution I | The firm's checking time |
| --- | --- | --- | --- |
| none | as it is | $105.06 | $56.84 |
| review rate | half the checking | $105.06 | $28.42 |
| review rate | twice the checking | $105.06 | $113.68 |
| context length | half the text | $105.50 | $56.84 |
| context length | four times the text | $102.45 | $56.84 |
| model mix | all on Haiku | $106.63 | $56.84 |
| model mix | all on Sonnet | $105.06 | $56.84 |

## Price floor for one client month (simulated, not a pilot)

Direct cost of one signed month before the card fee: $2.96. Card fee: 2.9 percent and $0.30.

- 50 percent margin: ($2.96 + $0.30) / (1 - 0.5 - 0.029) = **$6.93**
- 70 percent margin: ($2.96 + $0.30) / (1 - 0.7 - 0.029) = **$12.04**
