# Spec: the weekly metrics brief

*Step 42, 24 December 2026. Drafted by Claude. Approved by the founder on 24 December 2026 ("Reviewed and approvng all temps"). Lines marked **founder** are still open, so this spec has **not passed its own template yet**: line 3 is empty and the exception in line 2 is not logged. The core was built ahead of both, on made-up data only.*

1. **Problem.** The founder finds out how the company is doing only by running reports by hand (`weekly-report.sh`, `contribution.sh`) and counting the tracker. A week nobody runs them is a week nobody sees.
2. **Evidence.** a. Signed engagement: **fail**, there is none. b. Data: pass, our own usage rows. c. Expert's rules: not needed, it changes no books. d. Core: pass. Under the scope rule this would wait. It goes ahead only because step 42 requires it, and it is for the founder, not a firm. That exception is the **founder's** to log.
3. **Done when.** **Founder.**
4. **Failure cases.**
   - The schedule fires twice for one Monday: one brief, not two.
   - The message is refused: the next day's run sends the saved words again, not new ones.
   - Nobody knows whether it arrived (a timeout): it is not sent again by itself. The next week's brief names it.
   - A source can't be read: the brief still arrives and says which part is missing. Never a 0 in its place.
   - No activity all week: it arrives and says so. Silence must always mean a fault.
   - No earlier week to compare: it says so, with no made-up change.
   - A figure nobody measured says "not measured".
   - A client or firm name is in the data: it never reaches the brief. IDs and counts only.
5. **What it changes outside.** One message a week to the founder. The key is the week's Monday. No approval each time: the recipient is fixed in settings and can't come from data.
6. **Tenant impact.** It reads totals across firms. The product's own login can't do that, and must stay unable to. So a separate identity, which nobody can log in as, does the counting inside one database function, and each run is recorded. Tests: that identity can't read books, case files or names, and the product's login still can't read a firm's rows across firms.
   **What this leaves open (Codex, 24 December 2026):** the product's login may *call* that function, because the product's own schedule has to. So a fault in the product could show the totals, never a row, or mark a week's brief as sent when it was not. With only two firms, one could work out the other's count from a total. No page, tool or API calls it. The stricter way is a second login used only by the schedule: one more secret to keep. The **founder** decides before a second real firm starts.
7. **Personal data.** None.
8. **Cost impact.** No model calls: every figure is computed in code. Close to $0, not measured.
9. **Not doing.** AI commentary, charts, a brief for firms, a daily version.
10. **Undo.** One setting turns it off. It only reads, so nothing needs undoing.

## What is on the page

Activated firms, months signed, months with a person within 4 hours, what is stopped or late now, cost per client month, accepted without correction, the funnel's stages, the number that moved most, and anything over a limit already written down (for example $1.00 of AI cost for one month, or 30 minutes late). Rehearsal and sample firms are left out, so today it would say **0 real firms**.

## When

Monday 03:00 UTC, which is 08:00 in Karachi. The product already runs a daily check at that minute, so no new schedule is needed.

## How it reaches the founder

**Telegram**, to the founder's own chat with the bot. Suggested by Claude, accepted by the founder on 24 December 2026. The chat is a setting, `BRIEF_TELEGRAM_CHAT`; without it the brief is off. The saved copy is kept in the database.

## Assumed by Claude

- "On time" means within the 4 hours in `service-levels.md`.
- The funnel is counted by hand in `funnel.md`. The brief carries a copy with its date, and a test fails when the two differ. After 14 days it says to count again; 14 is a guess.
- The brief shows months "with a person within 4 hours", because that is the promise that exists. It is not the same as signed on time, which nobody has defined.
