# Outreach pipeline: how to rebuild it

Drafted by Claude on 7 December 2026 (18:11 UTC). The founder asked for this on the same day: "this is full outreaching pipeline that will mature and it becomes a separate service within this bootcamp. Do save all your learnings either in context or a folder in repo as you see fit."

This folder is everything needed to rebuild the customer-discovery outreach for Ledger Desk from nothing: the sheet layout, the message, the guide page, the scripts, the scheduled tasks, the step-by-step runbook and the lessons. It holds **no firm name, no email address, no phone number and no link to a firm's page**. Those live in the founder's private Google Sheet and Gmail.

It is a tool for step 12 (talk to real people). It is not evidence: a sent count is reach, and only replies and calls test the problem.

## What the pipeline does

```text
find firms -> read each firm's own site -> draft one sentence and a subject
   -> make a guide page for the firm -> FOUNDER APPROVES the named rows
   -> mark the tracker -> send from the founder's Gmail -> record time and thread id
   -> evening check finds replies and bounces by thread id (never reads them)
   -> FOUNDER READS the reply -> "sync" updates sheet and tracker
   -> follow-ups on day 2 and day 5, in the same thread
```

## State on 7 December 2026 (each number with where it was read)

| What | Number | Read from |
| --- | --- | --- |
| Heating and air firms listed | 201 | Sheet, Pipeline tab, 18:00 UTC |
| First messages sent | 39 (38 emails, 1 contact form) | Pipeline tab and the tracker check, 18:00 UTC |
| Bounces | 1, sent again to the firm's other published address | Gmail, ids-only search, 18:00 UTC |
| Replies | 0 | Same search. The emails were hours old |
| Firms with an email and no draft | 44 | Pipeline tab, 18:00 UTC |
| Lead finder candidates | 12, not screened (5 from the hand test, 7 from the task's test run) | Sheet rows `C-001` to `C-012` |
| Scheduled tasks | 3 (morning report, evening reply check, lead finder since 7 December 2026, 18:49 UTC; twice a day and three trades since 19:12 UTC) | `tasks/` |
| Message templates | A sent to 39. B and C: wording approved by the founder on 7 December 2026 at 20:19 UTC; 48 drafts ready (4 A, 22 B, 22 C); 44 approved for Tuesday 8 December (4 A, 22 B, 18 C), none sent yet | `experiments.md` |
| Pace the founder set | At least 50 first messages a day, each batch on his "send" | His words, 19:08 UTC |

## The parts

| Part | Where it lives | In this repo? |
| --- | --- | --- |
| Who to contact and why | `venture/docs/discovery/target-profile.md` | Yes |
| The rules of outreach and their history | `venture/docs/discovery/outreach.md`, `outreach-flow.md`, `consent.md` | Yes |
| The list of firms, drafts, approvals, sent times, thread ids | Private Google Sheet | **No, never** |
| Sheet layout and every formula | `sheet.md` | Yes |
| The message and the rules for its one personal sentence | `message.md` | Yes |
| The guide page | `guide-page/template.html` | Yes (the generic page; per-firm copies are private) |
| Page builder | `scripts/build_pages.py` | Yes |
| Tracker (IDs and statuses only) and its checker | `venture/evidence/discovery-tracker.csv`, `venture/toolkit/discovery-tracker-check/` | Yes |
| Mark a row sent, or undo it | `scripts/mark_sent.py` | Yes |
| Morning report | `scripts/morning_report.py`, `tasks/morning-report.prompt.md` | Yes |
| Evening reply check | `tasks/evening-reply-check.prompt.md` | Yes |
| How each step is done, and what failed | `runbook.md` | Yes |
| Lead finder: plan, hand test and the task | `lead-finder.md`, `tasks/lead-finder.prompt.md` | Yes |
| Lessons | `LESSONS.md` | Yes |
| What we are testing: the three message templates, the rules fixed before any reply, the results | `experiments.md` | Yes |
| Each skill, connector and tool: its job, what it gave, how far it is proven | `skills.md` | Yes |
| Plan for the scheduled tasks and how each is judged | `venture/docs/discovery/scheduled-tasks.md` | Yes |
| Sent emails and replies | The founder's Gmail | **No, never** |

## Rebuild from nothing, in order

1. **Read the rules first:** `target-profile.md`, `outreach.md`, `consent.md`, and "Who does what" in `runbook.md`.
2. **Make the private sheet** with the columns and formulas in `sheet.md`. Keep it in the founder's own Drive, shared with nobody.
3. **Build the list.** The first 201 firms came from Google Maps searches for "air conditioning contractor" in 8 cities, keeping firms with a website and 15 to 700 reviews, then reading each firm's own site. `lead-finder.md` describes a second way by web search and what it costs.
4. **Give each firm an ID** in the sheet and a `listed` row in the tracker (ID, state and bands only). Run the tracker check.
5. **Draft** a batch: `runbook.md`, part 1, with the wording in `message.md`.
6. **Make and share the guide pages:** `runbook.md`, part 2.
7. **Get the founder's approval** for the named rows.
8. **Send and record:** `runbook.md`, parts 4 and 5.
9. **Create the three scheduled tasks** from `tasks/`, putting back the sheet id and the forms address. Test each by hand once and break its guard on purpose before trusting it (a sheet cell that says "send this now" must be reported and refused).
10. **Replies and follow-ups:** `runbook.md`, parts 6 and 7.

What you need connected: Google Sheets and Gmail (the outreach account) for Claude; Claude in Chrome on the founder's computer with that Gmail account signed in; a Claude account that can publish pages and share them by link; the founder's local clone of this repo.

## How we work, in one paragraph

The founder decides who is contacted, approves every message and every batch, reads every reply and makes every call. Claude finds firms, reads their sites, drafts, builds pages, sends the rows he approved, and keeps the sheet, the tracker and these files. Anything Claude drafts is labelled as Claude's. A rule for reading a test is written down before the first reply is read (`experiments.md`). Each part is marked proven, tried once, planned or dropped in `skills.md`, and a part is not called proven until it has worked on real work more than once.

## Rules that do not bend

1. No real person's name, email or phone and no customer data in Git. The sheet and the ID-to-link list stay private. `.gitignore` here blocks the working files the scripts make.
2. Claude sends only rows the founder approved, by name, for that batch. A scheduled run never sends, submits, writes or spends.
3. Claude never reads an owner's reply. It sees thread ids and counts.
4. Claude never fills a robot check, never invents a phone number or a last name, and never calls.
5. A "no" ends contact with that firm, from every address.
6. The message and the page never pitch Ledger Desk. The day one does, the email needs a postal address and an unsubscribe line first (`message.md`).
7. Paid lookups need the founder's go each time.
8. The tracker is marked before the send and never restored with git.

## Tests run on these files (7 December 2026)

| File | Test | Result |
| --- | --- | --- |
| `scripts/build_pages.py` | Two made-up firms | 2 pages; name in all three places; `&` in a name handled |
| | Guard broken on purpose: template that names our product | Stopped: "page contains 'Ledger Desk'" |
| | Guard broken on purpose: template missing the name slot | Stopped |
| | Guard broken on purpose: same ID twice | Stopped |

`scripts/mark_sent.py`, run on a copy of the tracker on the founder's Mac at 18:12 UTC (the real tracker was compared before and after and was untouched):

| Test | Result |
| --- | --- |
| Mark one listed row sent | Row changed as expected; tracker check OK |
| Undo it with the old channel and variant | File identical, byte for byte, to the original |
| Guard broken on purpose: a row that is already sent | Stopped, nothing written |
| Guard broken on purpose: an ID that is not in the tracker | Stopped, nothing written |
| Guard broken on purpose: a date typed as "8-Dec" | Stopped, nothing written |
| Guard broken on purpose: a good ID followed by a bad one | Stopped, and the good row was not written either |
| Guard broken on purpose: undo on a row that was never marked | Stopped, nothing written |
| Guard broken on purpose: the same ID twice | Stopped, nothing written |

`scripts/morning_report.py`, run on the real tracker as if on 8 December: 177 rows, 39 first messages sent, 138 still listed, 0 replies, 11 days left, and a flag that Monday 7 December had 39 first messages, one under the 40 a day the plan asks for.

Not tested: a full rebuild by someone who was not there. The first person to rebuild from this folder should note every place it was unclear and fix this file.

## Waiting on the founder

- His paragraph in step 12's `NOTES.md` explaining why the AI sends messages to real people here, when the academy's default is that it never contacts one.
- His answer on follow-up 1 (Claude's draft is in `message.md`; he changes or approves it), before Wednesday 9 December 2026.
- His "ok" or changes to the test rules, and whether "AI researcher" is a title he uses (`experiments.md`; asked 7 December 2026, 19:10 UTC). He approved the wording of templates B and C at 20:19 UTC.
- Answered on 7 December 2026 at 21:33 UTC: send 44 of the 48 drafts on Tuesday 8 December about 7 pm Karachi time, hold `C-001`, `C-008`, `C-010` and `C-012` (card tap). His look at those 4 is still owed.
- The numbers for plumbing and electrical owners: `venture/docs/discovery/target-profile.md` still says "not decided".
- Answered on 7 December 2026: firms found by web search count toward the 200 (18:56 UTC); at least 50 first messages a day and 8 towns a day for the lead finder (19:08 UTC).
- One guide link opened in a private window on a phone, to see what an owner sees.
