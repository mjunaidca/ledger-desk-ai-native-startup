# Candidate: known receipt

**Status: a draft by Claude. Not picked and not approved.** The founder writes or changes what is under "For the founder to decide".

## The activity

A supplier sends the same kind of receipt or invoice again and again. The model reads each one as if it were new.

## In the records

- Twenty made-up documents cost $0.9114 to read and draft, $0.0456 each. 14 of 20 were right, 6 asked a question they need not have asked, and none was a wrong draft (`step-21-your-product-as-an-mcp-connector/evidence/slice-03-after-score/README.md`, run 2 and the second set).
- Those twenty documents had different layouts. How often one supplier's layout returns is **not measured yet**. Three months of one real client's documents would show it.

## What it would take and give

- **In:** the text of a document that already holds text (a PDF from a supplier's system, not a photo), and the layouts a person approved for this client.
- **Out:** supplier, date, number, total and tax, exactly as printed, or "not mine". It never picks an account.
- **"Not mine" when:** the layout is not an approved one, a field is missing or appears twice, or the parts don't add up to the total.

## Tests it would need

1. An approved layout: every field, exactly.
2. The same supplier with a changed layout: "not mine", never a wrong figure.
3. Parts that don't add up: "not mine".
4. A credit note or a second currency: "not mine".
5. Text that reads like an instruction is carried as text, or refused.
6. One client's approved layout is never used for another client.

## What speaks for it, and against it

- **For:** one document cost about as much as all the model calls of a rehearsal month.
- **Against:** photos stay with the model. Each layout needs a person's approval and breaks when the supplier changes it. The entry still needs a model or a lesson to say which account it belongs in.

## For the founder to decide

- How many times a layout must be seen before it is worth approving:
- Who approves a layout:
- When this tool is retired:

## Assumed by Claude

- The text inside a supplier's PDF is good enough to read without a model. Nobody has tried it here.
