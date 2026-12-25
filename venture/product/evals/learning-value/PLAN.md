# Is step 43's learning worth having? The plan, written before the first run

25 December 2026. Everything here is made up: firms, suppliers, lines and answers. It can show whether the mechanism works. It can't show that a firm would value it.

## The question

A reviewer answers the same question about the same supplier month after month. Does an approved lesson put the right account beside the question, and does it do so better than a plain rule that needs no AI?

## Four ways, on the same lines

| Way | What it does |
| --- | --- |
| Nothing | What the product shows today: the question, with no suggestion |
| Plain rule | Takes the first two words of the line that are not numbers or payment words. If the reviewer filed those words to one account in each of the last three months that had them, it suggests that account. |
| Word counting | Code looks for any word or pair of words that went to one account in three months and never to another. No AI and no person approves anything. |
| Lessons, at their best | The product's own evidence check, gate checks and suggestion code, fed by a perfect proposer that already knows every supplier. A judge that always says yes, a person who has written one held-out case for every regular supplier, and a reviewer who approves every pass. |

No model is called. The real AI can't do better than the perfect proposer, because the product's code refuses any proposal the evidence doesn't support. So if the plain rule keeps up with this one, it keeps up with the real AI too. If the lessons win here, the real AI still has to be tried.

## The made-up clients

200 clients with tidy lines (the supplier's name comes first) and 200 with messy ones (payment codes in front, names cut short, a town behind). Nine months each. The first three only teach; months 4 to 9 are scored, each using only the months before it. Each client has eight steady suppliers, one supplier with two accounts, two suppliers that share a first word, two suppliers whose account changes for good (from month 5 and from month 7), three that come twice, and four new ones a month, half of which share a trade word with a steady supplier. The reviewer files 3 lines in 100 wrongly. The account that counts as right is the supplier's true one.

Four of the clients also go through the real database code, to check that the fast version says the same.

## The marks, set before the first run

| | Pass | Unclear | Fail |
| --- | --- | --- | --- |
| Lessons improve on nothing | right on 40% or more of the lines, and at most 5% of suggestions wrong | in between | right on under 20%, or over 10% of suggestions wrong |
| It gets better with time | right share in month 9 is at least 10 points above month 4 | in between | no higher than month 4 |
| Lessons beat the plain rule | at least 10 points more lines right, and wrong lines at most 1 point more | in between | at most 3 points more right |
| Lessons beat word counting | the same marks | | |
| An out-of-date lesson stops | after the first month of a supplier's new account, no suggestion of the old one | | any |

Each set is marked by itself. The run is made once with the seeds in the file and kept whatever it says.

## Assumed by Claude

- The share of each kind of supplier, the 3 in 100 slips and the two kinds of line are guesses. No real bank feed was looked at.
- One held-out case for each regular supplier is generous to the lessons: nobody can write one in the product yet.
- The code was tried on one other made-up client first, to see that it ran and that the lines looked as described. No scores were printed.
