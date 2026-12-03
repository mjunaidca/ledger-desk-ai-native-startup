# Worked examples

Synthetic examples written by Claude to show the method (no real shop or person). Updated 2026-12-03 after the expert removed rules 4 and 6.

## 1. Grocery shop: a warehouse-club run on the business card (Rules 1, 2, 5)
Receipt, $86.40, business debit card: paper towels for the shop $22.10, coffee pods for the shop's staff room $18.30, a birthday cake $46.00.
| Item | Label | Rule | Reason |
| --- | --- | --- | --- |
| Paper towels $22.10 | business | 1 | Shop cleaning supply, common in retail |
| Coffee pods $18.30 | business | 1 | Staff-room supplies at the shop, as the receipt says |

With no note on the coffee pods, the label would be `ask-owner` (Rule 5): food and drink could be for staff, for sale or for home.
| Birthday cake $46.00 | ask-owner | 2, 5 | Nothing on the receipt says who it was for; paid from the business card is only a clue. Question: "Was the cake for a staff or customer event, or for your family?" |

## 2. Clothing shop: owner's cash withdrawal (Rules 1, 2)
$500 ATM withdrawal from the business account, no receipt, owner says "for me".
Label: `personal`, Rules 1 and 2. Money the owner takes for themselves is not a business cost, so it doesn't lower the week's profit.

## 3. Gift shop: dinner with a supplier (Rules 5, 7)
$128 restaurant bill, business credit card, no note.
Label: `ask-owner`, Rules 5 and 7. Question: "Who was the dinner with, and what business was discussed?" If a supplier meeting, the label becomes `business` with purpose recorded; the meal limit is for the preparer.

## 4. HVAC worker: truck fuel (Rule 3)
$94 fuel. The truck carries tools to jobs and is also the family car. Mileage log for the month: 1,200 business miles out of 1,500.
Label: `mixed`, Rule 3. Business share 80% (1,200 / 1,500) from the log; personal 20%. Without the log the label would be `ask-owner`.

## 5. HVAC worker: phone bill (Rule 5; no approved rule for phones)
$85 monthly phone bill. The worker takes customer calls and books jobs on it, and uses it personally. He says "about 60% work".
Label: `ask-owner`, Rule 5. There is no approved rule for splitting a phone, so the 60% goes in the reason but is not applied. Question: "May your tax preparer set the work share for this phone?"
