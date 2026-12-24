# Bug triage

*Step 42, 24 December 2026. Drafted by Claude. Approved by the founder on 24 December 2026 ("Reviewed and approvng all temps"), with its response times. No real firm uses Ledger Desk, so nothing here has met a real report.*

Take the **first** question that gets a yes. If you can't tell, answer yes: a report is true until it is shown to be false.

```text
1. Could anyone have seen or changed another firm's or client's data?   yes -> SEVERITY 1
2. Is something wrong in a client's books, or might it be?
   Does a person say a figure, a name or an entry is wrong?
   Or did something happen twice, or without approval?                  yes -> SEVERITY 1
3. Can people not sign in, or not open Ledger Desk?
   Is a month late, stopped, or with an unknown outcome?                yes -> SEVERITY 2
4. Has someone found a message or a page that says something untrue,
   with no figure, name or entry in it?                                 yes -> SEVERITY 2
5. Can someone not finish their work, though there is a way round it?   yes -> SEVERITY 3
6. Anything else: wording, looks, an idea                                   -> SEVERITY 4
```

| Severity | First answer | Who acts | What happens |
| --- | --- | --- | --- |
| **1** | Stop at once; tell the firm within the hour | The founder, called | [Runbook](../../product/docs/runbook.md) incident 5. If data crossed firms, the product is closed first. No release until the failing case is a test that passes |
| **2** | Within 4 hours. For a late month, before 4 hours have passed since the **month was started**, not since the report | Claude finds the cause; the founder approves the fix's release | Runbook incidents 1 to 4 and 6. It goes ahead of the sprint's goal |
| **3** | The next working day | Claude, from a short spec (lines 1, 3 and 4) | The next sprint |
| **4** | At the Friday review | Claude lists; the founder picks or drops | An idea goes through the [spec template](spec-template.md) |

**Rules**

- **Harm decides, never who reported it.** A big firm's severity 4 waits behind a small firm's severity 3.
- **Severity goes up at once and down only with a reason** written beside it.
- Three reports of the same severity 3 make it a 2.
- An unknown outcome is never retried by hand (runbook incident 4).
- Every severity 1 and 2 ends with a test that failed before the fix and passes after it.
- A report is written with the firm's ID and the job number, never a person's name or a client's figures.

**The weak point:** every severity 1 needs the founder, and there is no second person yet. The runbook says one must be in place before the first real firm.

## Tried on made-up reports

| Report | Severity | Question |
| --- | --- | --- |
| "I can see a client that isn't ours" | 1 | 1 |
| "The approval page shows an entry nobody here approved, already in QuickBooks" | 1 | 2 |
| "December has said 'preparing' since this morning" | 2 | 3 |
| "The dashboard total doesn't match the trial balance" | 1 | 2 |
| "The page says the month is signed, but I haven't signed it" | 2 | 4 |
| "The button is off the screen on my phone; I used my laptop" | 3 | 5 |
| "Can it be dark blue?" | 4 | 6 |

## Changed after the founder's approval

On 24 December 2026 the Codex review found two places where this page was slower than the runbook. Claude changed both and showed them to the founder, who answered "your picks for eah are good" the same day.

- A report of a wrong figure is now severity 1, because the runbook sends it to incident 5 at once. It was severity 2.
- For a late month, the 4 hours run from the start of the month, as the runbook says. They ran from the report.

## Assumed by Claude

- Four hours matches the promise in `service-levels.md`; "within the hour" matches runbook incident 5. The other times are guesses.
- "Three reports make it a 2" is a guess.
