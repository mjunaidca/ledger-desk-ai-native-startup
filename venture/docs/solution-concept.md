# Ledger Desk: solution concept

## Version 1 (7 December 2026, before any prototype session)

*Drafted by Claude from this step's thread and the venture's files; the core interaction is my pick on a card (11:17 UTC). Nothing here is tested with a real owner yet. Updated by Claude at 12:35 UTC after the Codex review: an 18-day warning instead of 11, narrower conclusions, and what the summary line misses.*

### The solution in one paragraph

Ledger Desk keeps the books for heating and air contractors with 5 to 20 staff, current every week and closed every month, from the owner's bank, card and QuickBooks data. Every Monday it sends the owner one short note on their phone: whether cash will cover the next two weeks of payroll and bills, which finished jobs are still unpaid, and one suggested action (chase an invoice, ask for a deposit, move a bill), drafted for the owner to approve. Every figure says where it came from, and a person checks each month's books before the owner gets them. On Books checked ($249 a month, guessed in step 13) an accountant checks each closed month; on Books ($149) a 30-minute spot check.

### The one core interaction

**The Monday cash note.** The owner opens a note that says cash runs short on a named payroll Friday, sees the two unpaid jobs behind it, and picks what to do, within about a minute and without help.

### Why this one (the riskiest)

- It tests **O2** in `problem.md`: that seeing the gap early would change what the owner does. If owners shrug at a $6,400 gap with the jobs named, books plus a cash note don't fix the owner's pain, and the weight moves to practices at the idea gate (step 15).
- It is where we differ from what owners can already do. Claude with the QuickBooks connector can run a 30-day cash forecast when asked, and QuickBooks Online has a cash flow planner the owner has to open (`market.md`, tier 2). Ours comes to the owner on Monday, names the jobs and drafts the action. If owners ignore a note that comes to them, the Monday note is a weak reason to choose us; if they act on it, that still doesn't show they would pay (a made-up demo can't show that).
- **My first pick was different:** the owner adds an expense (a receipt photo, typing or saying it). Claude argued it tests none of the riskiest assumptions (O1, O2, O5), QuickBooks already captures receipts, and at 5 to 20 staff the technicians hold most receipts; it does test my step 4 decision that owners send receipts every day. Decision log, step 14.

### What the prop measures (behaviour, then, kept apart, what they say)

1. Did they pick an action without help, and how long did it take?
2. Which action came first, and did they try another after reading the answer? (Moving the supply house bill alone still leaves them $500 short: does anyone notice?)
3. Did they open "How did you get these numbers?" (trust)?
4. Did they approve a drafted message?
5. Did they ask to see it with their own numbers, and then send their summary back? That reply is the costly signal: it starts a real follow-up. No price is shown (my decision, 12:11 UTC); price stays an interview question.
7. In their own words (kept apart from the taps): is their real problem something else, or is this no use to them?
6. Did they try something the prop doesn't support ("Something else…")?

**What these taps can and can't tell us.** A tap on "I'll handle it myself" is a real answer, not a failure: it can support O2 (they'd act on an early warning) while questioning our role (they'd act without us). Only what they say in the box or on a call tells those apart. A made-up firm can't show willingness to pay, so measure 5 is interest in a follow-up, nothing more. The summary line keeps the first choice and its seconds, the choices opened, the approvals, the follow-up tap and the total time; it does not keep how long each later step took, where they hesitated, or why they stopped, and an owner who doesn't reply leaves no record at all. That is why at least two of the five sessions are watched live (my decision, 7 December 2026: "2 looks ok").

### What the prop leaves out on purpose

- Where the numbers come from: no QuickBooks, bank or job-software connection, no sign-in, no database. Getting this data is MVP work (steps 17 to 21).
- Sending anything: approved reminders are not sent.
- The monthly close, the reviewer, prices and payment, and any second screen.
- Any AI call: the note is fixed, made-up data, so every person sees the same thing and nothing depends on whether they have a Claude account.
- Real people's or customers' data of any kind.

### Unverified (beliefs that drive this concept, and the step that checks them)

| Belief | Checked in |
| --- | --- |
| Owners run payroll every two weeks and feel it as the hard date | Step 12 interviews and this step's sessions |
| An 18-day warning is early enough to act on (chase, deposit) | This step's sessions; step 12 O2 question |
| Owners would let us draft reminders that go from their own email | This step (approve taps), then step 18 |
| Owners do not already open QuickBooks' cash flow planner weekly | Step 12 interviews ("which apps") |
| What owners pay today for books (O5), and whether they pay $100 more for a check | Step 12 and 13 interviews (no price on the prop) |

## Version 2 (11 December 2026, after the five prototype sessions)

*Worked out together on 11 December 2026. The change is the one Claude read from the sessions, and I chose to make it ("yes count these five and update solution concept", 11 December 2026). The sessions are in `venture/evidence/prototype-sessions.md` (S-01 to S-05). Version 1 above is kept as it was. Which side Ledger Desk builds first is decided at the Idea gate (step 15), not here.*

### What changed because of watching

**The accountant's prop changes from a quiz to a side-by-side comparison.** Version 1's accountant page ("Would you approve it?") asked an accountant to approve or send back ten entries one by one. Two of the four CAs stopped at its first screen (S-04, S-05), one said it sounded like a quiz (S-02), and one said (his own report, not seen) he already checks AI by running it on sample data and comparing its output with his own work (S-03). So the next accountant prop is: the AI keeps a month of books for a made-up business, and the accountant puts it next to the same month done their own way, with the differences listed. It tests what S-03 raised, reliability, the way he already checks it.

### What stays, and why

- **The Monday cash note stays as built.** The one owner-side session (S-01, a manager, not an owner) moved around it easily but saw no direct value he would pay for. One session with a manager is a signal, not a verdict, so the note is not rebuilt; whether the owner side goes on is my call at the Idea gate.
- **My call for the owner side: park.** "Thinking to park and decide in step 15 unless required here" (my words, 11 December 2026). The owner side is neither built further nor dropped; the Idea gate decides with whatever owner evidence comes in by then.
- **Everything in "What the prop leaves out on purpose"** still holds for both props: made-up data only, no sign-in, no database, nothing sent.

### Added after a watched session (27 December 2026)

Measure 4 above counts an approved message as behaviour. In [S-06](../evidence/prototype-sessions.md#s-06-the-monday-cash-note-a-ca-playing-the-owner-27-december-2026) a person approved two reminders without knowing whether the invoices were late. **So a press on approve can't be read as agreement** unless the page shows what the decision needs and we ask what the person checked. The concept is not changed; the fixes are listed there as open work, for me to decide.

### Unverified, added in version 2

| Belief | Checked in |
| --- | --- |
| Accountants would spend time comparing an AI's month with their own, where they would not answer ten items one by one | The next accountant sessions (after the Idea gate, if the accountant side goes on) |
| Seeing differences side by side builds the trust ("reliability") accountants say they need | The same sessions |

## Assumed by Claude (27 December 2026, for the part added that day)

- One person who approved while unsure is enough to stop reading an approval as agreement, and not enough to say how often it happens.
