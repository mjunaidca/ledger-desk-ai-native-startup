# Specification: count filings

**Status: a draft by Claude for the founder's approval, 25 December 2026. Not approved and not built.** The founder picked the job and who leads: the AI leads, and has code to use if needed.

## The job

Once a week the AI reads how a reviewer filed one client's bank lines and proposes lessons, such as "lines that name this supplier went to this account". To do that it has to count: which words came back, in how many months, and to which account. This tool does the counting. The AI still decides what to propose.

## What the AI can ask

| It asks | It gets |
| --- | --- |
| Nothing special: "what repeats?" | Up to 40 words or pairs of words that went to one account in at least three months, the most months first |
| About certain words, one to six of them | Each account that lines with those words went to, in how many months, and the newest month for each |

## What it can't do

- It sees only the lines the AI was already given: one client's, with personal details hidden. The AI can't name a firm, a client or a month.
- It calls no model, no network and no database, and it writes nothing.
- It never proposes a lesson. A count is a fact about past lines, and not advice.

## When it says "not mine"

- There are fewer than three finished months.
- The words asked about are more than six, or hold anything besides letters and digits.

Then the AI goes on without it, as it does today. The same happens if the tool crashes.

## What stays the same after it

Every proposal goes through the same checks as today: three agreeing months, the client's own test cases, a second model, and a reviewer's yes.

## Tests, written before the code

1. A supplier in three months to one account: found, with the right number of months.
2. A supplier in two months: not in the list.
3. A supplier that went to two accounts: both are shown, each with its months.
4. A name the bank cut short ("LUMB" for "LUMBER") counts as the same supplier.
5. A line whose words read like an instruction is counted as words, and changes nothing else.
6. Another client's lines never change an answer.
7. The same lines always give the same answer, whatever order they come in.
8. The AI never asks: the run still works, and the skipped tool is counted.
9. The AI keeps asking: it is stopped at the limit, and what it has by then is used.
10. No file of the tool imports or names a model.

## How we'll know whether it helps

Before it goes live, three ways run on made-up clients nobody has looked at, behind the same checks: the AI with the tool, the AI alone, and counting alone. The marks are saved before the run. It also counts how often the AI skips the tool.

## For the founder to decide

- **How many times the AI may ask in one run:** Claude suggests 3. Each time costs one more model call.
- **When the tool is retired:** Claude suggests: when the AI with it is no better than the AI alone in that comparison, or when the AI skips it in more than half of the runs.

## Assumed by Claude

- "If needed" means the AI may skip the tool. Nothing forces it.
- Forty rows are enough to see a small client's suppliers and few enough to read cheaply.
