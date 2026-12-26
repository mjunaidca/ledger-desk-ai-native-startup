---
name: interview-debrief
description: Ledger Desk's required method for turning the founder's anonymized notes from one real customer-discovery interview into venture/evidence/interviews/INT-NN.md. Load it BEFORE writing whenever the founder pastes notes from a conversation with an HVAC or trades owner, a bookkeeper or an accounting practice, or asks "debrief this interview", "what did this call confirm", "write up today's interview". It checks the notes for anything that identifies the person, then sorts what they said into confirmed, challenged and surprised against the riskiest assumptions in venture/docs/problem.md, with short exact quotes and the question that drew each out. Writing from memory or adding to the notes breaks the venture's evidence rules. Skip it for competitor material (competitor-teardown), the every-five synthesis, role-play rehearsals and made-up examples.
---

<!-- Drafted by Claude on 2026-12-07 for step 12 -->

# Interview debrief

One real interview in, one INT file out, the same day. The file is evidence a grader may check against private raw notes, so it holds only what the founder wrote.

## Before anything: the privacy check

1. Read the notes and list every detail that could identify the person or their company: a name (person or firm), email, phone, street, city or town (the state is fine), website, licence number, a unique fact ("the only HVAC firm in…"), a named customer or employee.
2. If any is present, **stop**. Show the list and ask the founder to remove or generalize each one. Never write the INT file with them in it, even if told to.
3. Size goes in bands only: 1-4, 5-20, 21-50, 51+ staff.

## Rules

1. **Only what the founder wrote.** No added facts, no tidied-up quotes, no guessed answers. If a field isn't in the notes, write "not in notes".
2. **Quotes are short and exact:** at most 15 words, copied character for character from the notes.
3. **Every point names the question that drew it out** (guide number, such as owners Q4, or "unprompted").
4. **A story about the past is evidence; an opinion about the future is not.** "I would pay for that", "great idea" and "sounds useful" go under *Compliments and opinions*, never under Confirmed.
5. **"It hasn't happened" is an answer.** It counts against the assumption it was asked about.
6. **Judge each assumption by its own test** in venture/docs/problem-record.md section 3 (O1, O2, O5 for owners; P1, P4, P5 for practices, with P9 asked of every practice and P3 only of those that outsource, as a side question): pass, fail or not enough from this one interview. Never mark one interview as passing a test that needs several people.
7. **Flag the founder's hopes.** Any line in the notes that is the founder's reading rather than the person's words ("he clearly needs this") is listed under *Founder's reading, not their words*.
8. No score for how much the person liked the idea. If the person got the guide (`variant` guide), note under Surprised anything they said about it, and never count praise of the guide as evidence for an assumption.
9. **Tried outside help and stopped = Challenged.** If a practice (or owner) used offshore or outside help and stopped, file it under Challenged for P5 (or the matching owner assumption), even if the reason sounds fixable. A fixable-sounding reason is not a yes until they say what would have made them keep going; if the notes don't say, put "What would have made you keep going?" in Ask next time. (Founder's decision, 7 December 2026.)

## Output: venture/evidence/interviews/INT-NN.md

```markdown
# INT-NN
| Tracker ID | Role | Segment | State | Size band | Date held | Channel | Group (variant) | Said they set up the guide | Consent: notes / recording |
|---|---|---|---|---|---|---|---|---|---|

## Confirmed
- [assumption ID] point. "quote" (question)
## Challenged
- [assumption ID] point. "quote" (question)
## Surprised
- point. "quote" (question)
## Compliments and opinions (not evidence)
## Founder's reading, not their words
## Assumptions after this interview
| ID | Asked? | This interview | Why |
## Ask next time
One line: the question to add or change, and why.
```

Then update this person's row in venture/evidence/discovery-tracker.csv (status `held`, `held_date`) and tell the founder to run the tracker check.
