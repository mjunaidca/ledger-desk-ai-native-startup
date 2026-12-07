# Step 14 prop: the Monday cash note

A one-screen demo of the core interaction in `venture/docs/solution-concept.md`: an HVAC owner opens a Monday note saying cash runs short on payroll Friday, sees the two unpaid jobs behind it, and picks what to do. **Made-up company, made-up numbers.** No sign-in, no database, no network calls, nothing saved.

*Drafted by Claude, 7 December 2026 (last updated 12:35 UTC, after the Codex review).*

## Run it

- **On your computer:** open `index.html` in a browser (double-click it). It loads `cash-note.js` from the same folder.
- **As a link to send:** the same two files are published as a Claude artifact, "Monday cash note (demo)", shared publicly by link (7 December 2026): https://claude.ai/artifact/YKrsiUaZZHr6GN4tTTYGsU. Open it in a private window, signed out, before sending it to anyone.
- **Tests (no packages):** from the repo root, with Node 22 or later:

  ```
  node --test venture/prototype/cash-note.test.mjs
  ```

  22 tests: the sums on the page, the chart's daily balances, the dates (payroll 18 days out, moved a day earlier if it lands on 25 December or 1 January), the summary line (including consent), the reply (taps kept apart from typed words), no prices, no network calls or storage, and no repeated ids. `evidence/broken-guards.txt` shows 14 guards broken on purpose, each caught.
- **Browser check (needs Playwright):** from the repo root:

  ```
  node venture/prototype/browser-check.mjs
  ```

  10 checks that click through the real page: the shortfall on payroll day, each choice opening under its button with the right verdict, "I'll handle it myself" staying neutral, typed words kept out of the tap line, a tap after "I'm done" reaching the copied reply, no outside requests, and the consent button. Without Playwright it prints "NOT RUN" and exits with code 2, so it never reports a pass it didn't run. `evidence/broken-guards-browser.txt` shows 6 guards broken on purpose, each caught, including a stub page that passes the node tests but fails all 10 browser checks.

The dates move with the day it is opened: the note is dated the Monday on or before today, and payroll Friday is 18 days later (O2 needs a warning of two weeks or more to be worth testing).

## What a person sees

1. A short intro: it's a demo with a made-up company, do what you'd really do, nothing you tap leaves the page. Under it, the consent line (what happens to a summary they send back, and how to have it deleted), and the start button "I agree, open Monday's note".
2. The note: "Payroll on Friday" and the shortfall in large red figures, a three-week cash line that drops below zero on payroll day, the two unpaid jobs ($5,300 and $2,900) with how long ago each was invoiced, the next three weeks line by line, and "How did you get these numbers?".
3. Five choices: chase the 2 invoices, ask for a deposit, ask the supply house to move the bill, I'll handle it myself, something else. Each opens right under the choice. The first three show what they would change, worked out from the same numbers (only chasing both invoices covers payroll; moving the bill leaves them $500 short). "I'll handle it myself" only says "OK. You'll handle it yourself.", with no verdict, so handling it yourself isn't shown as doing nothing.
4. "Want a note like this every Monday, with your own numbers?": "Yes, show me this with my own numbers" or "Not now". No price is shown (my decision, 12:11 UTC): a tap on a price isn't evidence of paying, and prices make the demo read like a sales page.
5. A one-line summary of what they tapped and when, an optional box ("Is your real problem something else, or is this no use to you?"), and a Copy button. The copied reply is the tap line, worked out again at the moment of copying, then a blank line, then "In my own words:" and what they typed (cut at 500 characters).

## The summary line

Example: `LD14 | consent: yes | first: delay (20s) | tried: delay+chase | how: opened | approved: chase | else: no | plan: own-numbers | time: 55s`

The line holds only taps and seconds: never typed text, a name, an email or a business detail (test 12). Words from the end box follow it, kept apart, so what they did and what they said stay separate (tests 18 and 19). What someone types under "Something else…" stays on their screen.

**What the line keeps and what it misses.** It keeps whether they agreed to start, the first choice and how many seconds it took, every choice they opened, whether they opened the sources, what they approved, whether they wrote something else, the follow-up tap, and the total time. It does **not** keep how long each later step took, where they hesitated or scrolled, or why they stopped. It also exists only for people who send it back: an owner who opens the link and doesn't reply leaves no record at all, so a missing reply is not a "no". That is why at least two of the five sessions are watched live.

## Running a session

- **Live (call or video), at least 2 of the 5 (my decision, 7 December 2026: "2 looks ok"):** say the consent script (`venture/docs/discovery/consent.md`) first, and ask before recording. Send the link, say "You've just got this on your phone on a Monday. Do what you'd do," then stay quiet. Hold every question they ask until the task is done, then ask it back ("Where would you expect it to come from?") rather than explaining (learned in the rehearsal, step 14 NOTES). Write raw notes outside the repo: what they did, where they hesitated, what they tried that the prop doesn't support. Ask them to send the summary line at the end.
- **By email (nobody watching):** only to someone who asked to see it. The message carries the written consent line from `consent.md`, and pressing "I agree, open Monday's note" is their consent for that session: the summary line says `consent: yes` (the line added to `consent.md` on 7 December 2026). Their reply with the summary line is the record of what they did; anything they write in the box is what they *said*, kept apart. The reply stays in my mailbox; only an anonymized note goes in `venture/evidence/prototype-sessions.md`.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page |
| `cash-note.js` | The made-up data and the sums (shared by the page and the tests) |
| `cash-note.test.mjs` | 22 node tests |
| `browser-check.mjs` | 10 checks in a real browser (Playwright) |
| `evidence/passing.txt` | The passing node run |
| `evidence/browser-check.txt` | The passing browser run |
| `evidence/broken-guards.txt` | 14 guards broken on purpose, one at a time, and the tests that caught each |
| `evidence/broken-guards-browser.txt` | 6 guards broken on purpose in the browser check, each caught |
| `evidence/first-run.txt` | Which tests failed first, which passed first time, and why |
