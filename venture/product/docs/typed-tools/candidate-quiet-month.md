# Candidate: quiet month

**Status: a draft by Claude. Not picked and not approved.** The founder writes or changes what is under "For the founder to decide".

## The activity

The month's Workflow asks the model to prepare the month every time, also when no document, answer or line is waiting. The model then reads the books and says that it drafted nothing.

## In the records

- Three rehearsals prepared a month and cost $0.036501, $0.034713 and $0.045939 in model calls (`venture/evidence/pilots/`, cycles 1 to 3). Cycle 1's file says "no entry drafted for any of them" about its six holding-account payments.
- No file separates the preparing call from the month's other calls, so what this tool would save for one month is **not measured yet**. The run that would show it: one rehearsal month with the model's cost read before and after the preparing step.

## What it would take and give

- **In:** counts and IDs that code already has: documents not yet used by an entry, answered questions not yet acted on, and whether the month's books could be read.
- **Out:** "nothing to draft", with the counts it saw, or "not mine".
- **"Not mine" when:** any count is above zero, or the books could not be read.

## Tests it would need

1. Nothing waiting: it answers, and no model is called.
2. One document waiting: "not mine", and the model is asked as today.
3. One answered question waiting: "not mine".
4. The books could not be read: "not mine", never "nothing to draft".
5. A document that arrives between the count and the answer is not lost.
6. Another client's waiting document does not change the answer.

## What speaks for it, and against it

- **For:** the check is a plain fact, and the same preparation runs for every client every month.
- **Against:** the model sometimes notices something nobody asked about. A quiet month would lose that second look. If real months nearly always have documents waiting, the tool almost never runs.

## For the founder to decide

- What must be true before a month counts as quiet:
- Whether the model should still look now and then, and how often:
- When this tool is retired:

## Assumed by Claude

- "Waiting" means no entry for that document exists in any state. The code has no single count for this today.
