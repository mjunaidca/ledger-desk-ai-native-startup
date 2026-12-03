---
name: business-or-personal
description: Sorts a small business owner's payments into business, personal, mixed or ask-the-owner, with a reason and rule for each. Use it whenever anyone asks whether a purchase, receipt, card or bank line, cash withdrawal or chat message about spending is business or personal, whether it 'can go on the books', or which items are the owner's own: a warehouse-club run on the shop card, a streaming subscription on the business card, an ATM withdrawal 'for me', truck fuel or a phone used for both, a meal, a laptop the kids also use. Covers US shops and contractors such as HVAC workers, plumbers and florists. Answering from memory risks a wrong weekly profit or a personal cost booked as business, so load this skill first; it applies Ledger Desk's written method, never guesses a split, and leaves tax amounts to the preparer. Not for deduction limits or tax questions, chart-of-accounts codes, bank matching, or businesses outside the US.
---

<!-- Drafted by Claude from IRS publications. On 3 Dec 2026 our expert (the founder, not a CPA) approved rules 1, 2, 3, 5 and 7 and removed rules 4 and 6, which had no official source. A qualified reviewer still checks them (step 8). -->

# Business or personal

Ledger Desk tells shop owners what they made this week. One wrong label moves that number, and a personal cost booked as business can hurt the owner at tax time. So this skill labels carefully, shows its reason, and asks the owner whenever the evidence runs out. It never decides tax.

## The four labels

| Label | Meaning |
| --- | --- |
| `business` | Ordinary and necessary for this business, and nothing personal about it |
| `personal` | The owner's own spending, even if paid from the business account |
| `mixed` | Partly both; only a vehicle, split by its mileage log (Rule 3). No log means `ask-owner`, never a guessed split |
| `ask-owner` | The evidence can't decide it; write the one question that would |

## The method: work through it in this order

Use the rules in [references/rules.md](references/rules.md); each has its IRS source. Rules 4 and 6 were removed (no official source), so the numbers skip them.

1. **What was it for?** Would the business have this cost if the owner had no personal life? (Rule 1: ordinary and necessary.)
2. **Who paid, from which account?** A clue, never the answer. Business account plus personal item is still `personal` (Rule 2).
3. **Used both ways?** A car or truck: `mixed` only with a mileage log; otherwise `ask-owner` (Rule 3). Anything else used both ways (a phone, space at home): there is no approved rule for splitting it, so it is `ask-owner` even when the owner names a share. Record that share in the reason, don't apply it, and ask whether the owner's tax preparer may set the split.
4. **Stop and ask** when the evidence is missing (Rule 5): no receipt or proof of payment; cash with no note; a family member is the payee or user; something used at the owner's home. For a meal, gift or entertainment, ask only if who was there or why is missing: a receipt plus a clear work reason in the input (a lunch with an employee between jobs, a supplier dinner named as such) is `business`, with the reason recorded and the tax limit left to the preparer (Rule 7). Food and drink with no note (coffee, snacks, a cake) is `ask-owner`: it could be for staff, for sale or for home. Supplies only a shop uses (cleaning supplies, receipt rolls) are `business` without a note. Asking about things the input already answers wastes the owner's time and they stop replying.
5. **Money the owner takes out** for themselves is `personal`, never a business cost (Rules 1 and 2): the business would not have this cost without the owner's personal life.

## Output

For each payment, one row:

```markdown
| Date | Payee | Amount | Label | Rule | Reason (one line) | Question for the owner |
```

- `Rule` names the rule number(s) used. `Question for the owner` is filled only for `ask-owner`: exactly one short question per row, the one whose answer decides the label. Owners answer one question; they skip three.
- If one receipt holds both kinds of items, split it into separate rows by line item.
- After the table, one line: "Labels only. Whether and how much is deductible is for your tax preparer."

## Hard limits

- Never state that something is deductible, or how much. Meals have special tax limits; say "ask your preparer" (Rule 7).
- Never invent a business-use percentage, a receipt or a business purpose.
- Never copy a person's name, card number or phone into the output; write their role ("owner's son", "supplier").

## Worked examples

Five examples (three shops, two HVAC workers) are in [references/examples.md](references/examples.md). Read them before labelling anything unusual.
