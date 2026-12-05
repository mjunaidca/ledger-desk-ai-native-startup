---
type: Policy
generated: { by: "claude-code/fable-5.2", at: 2026-12-05T10:52:18Z }
title: "The setup sheet"
description: "One sheet of answers the rules depend on, collected once for each business from its accountant and its owner, and reviewed each year."
status: stable
sources:
  - { id: review, resource: "none", title: "Second AI review of the first drafts, 5 December 2026 (Claude, shared by the founder); not an official source" }
ksor:
  audience: [public]
  owner: human:expert
  approval: { by: "human:expert", at: 2026-12-05T10:59:46Z }
---

**Rule.** Before the first month is recorded, Ledger Desk collects one setup sheet for the business and reviews it each year. Each line names who answers it: the owner's accountant, the owner, or Ledger Desk. A rule that needs a line that is still empty opens a question or marks the payment pending, as that rule says; Ledger Desk never fills in a line by guessing.

| Setup line | Who answers | Used by rule |
| --- | --- | --- |
| Books on the cash or accrual basis | Accountant | 1, 2 |
| Business type and how it is taxed | Accountant | 5, 6, 8, 18 |
| Names of the owner accounts (draw, distribution, loan, due to owner, capital) | Accountant | 5, 6, 18 |
| Small items: whether the de minimis safe harbor is used this tax year, the limit per item or invoice, and the date the expensing policy started | Accountant | 3 |
| Materials: expensed when bought, or tracked as stock | Accountant | 3 |
| The Form 1099 reporting level for each tax year | Accountant | 4 |
| Sales tax: the accountant's standing written instruction for each type of contract the business uses, and for any contract that fits no type | Accountant | 7 |
| Vehicle method, and how the business share is applied | Accountant | 8 |
| How owners and employees are reimbursed | Accountant | 18 |
| Labour burden: charged to jobs or wages only, what it includes, and whether overtime premium stays on the job worked or is spread | Accountant, with the owner | 20 |
| Whether the owner has an accountant, and how to reach them | Owner | 0a, 11 |
| Business share of each vehicle, phone or similar item, in writing | Owner | 8 |
| The owner's list of personal suppliers | Owner | 5 |
| Each regular supplier's usual category | Owner | 12 |
| Dollar level above which a missing receipt goes to the accountant | Owner | 12 |
| Normal card-fee rate, from the processor agreement | Owner | 16 |
| The states, and the cities or counties, where the business does jobs | Owner | 7 |
| Warranty: the number of callbacks or share of a job's price that triggers a stop | Owner | 9 |
| The person who reviews and locks each month | Ledger Desk | 10 |

**Real case.** None. This rule lists the setup questions.

**Worked example (made-up numbers unless it says "from that case").** The accountant answers: sole proprietor, books on the accrual basis, safe harbor used for 2026 with a $2,500 limit and a policy in place since 1 January, 1099 level for 2026 $2,000. The owner answers: truck 80% business from the mileage log, three suppliers listed as personal, normal card fee 3%.

**Why.** Many of the rules ask the same people something "at setup". One sheet means each person is asked once, and every rule reads the same answer. This comes from several AI reviews of 5 December 2026, not from an official source.[^review]

**When to stop and ask.** A line is empty, or an answer is more than a year old.

*Written by Claude on 5 December 2026 and reworked the same day from several AI reviews that the founder shared and the CA finalist's one-line round 2 comments. Sources are official pages and public posts opened that day; every case link was opened again and its summary checked. Not from the committed expert, and not checked by a qualified professional. Real cases are as reported, not verified, with names left out. This rule is new; the CA finalist has not seen it.*

[^review]: Second AI review of the first drafts, 5 December 2026 (Claude, shared by the founder); not an official source
