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

## State on 8 December 2026, 14:45 UTC (each number with where it was read)

| What | Number | Read from |
| --- | --- | --- |
| Heating and air firms listed | 209 on 7 December 2026; 7 more were added and sent to on 8 December (`H-246` to `H-252`) | Sheet, Pipeline tab, 7 December 22:36 UTC; sheet column A, 8 December 14:41 UTC |
| First messages sent | To 137 firms; 133 reached (132 by email, 1 by contact form): 118 owners (90 heating and air, 9 plumbing, 19 electrical) and 15 bookkeeping practices | The tracker check (133 sent, 105 listed, 238 rows), 8 December 14:40 UTC |
| Bounces | 6 emails came back in all. 2 were sent again to the firm's other published address (`H-033`, `H-079`) and no notice came back. 4 firms were not reached: `H-165`, `H-167`, `H-221`, `P-008` | Gmail search for bounce notices, ids only, 8 December 14:40 UTC |
| Replies | 0 noted in the sheet | Sheet, column W, 8 December 14:41 UTC; the evening reply check had not yet run after the send |
| Firms with an email and no draft | 8 heating and air firms on 7 December; not counted again on 8 December | Pipeline tab, 7 December 22:51 UTC |
| Email drafts waiting for the founder | 6, all held by his card taps: `C-013`, `C-042`, `C-001`, `C-008`, `C-010`, `C-012`. No approved draft is waiting | `experiments.md`; sheet rows read 8 December 14:41 UTC |
| Lead finder candidates | 82 owner candidates found, `C-001` to `C-082`. 44 were sent to and renumbered (8 on 7 December; 36 on 8 December: `H-246` to `H-252`, `P-006` to `P-015`, `E-006` to `E-024`); 6 are held; the 32 of the second scheduled run (`C-051` to `C-082`) have no draft. Separately, 49 practice candidates (`A-025` to `A-073`), found by web search on 8 December, have no draft | Sheet, column A; `lead-finder.md`; `experiments.md` |
| Scheduled tasks | 3 (morning report, evening reply check, lead finder twice a day). The one-time task for the 7 pm send ran once on 8 December 2026 at 14:00 UTC and ended | The task list, read on 8 December after the send; `tasks/` |
| Message templates (owners) | A sent to 47 firms, B to 39, C to 36; reached 47, 37 and 34 | `experiments.md`, "Results" |
| Practice email | Wording 4 with the skill guide page, sent to 15 practices on 8 December; no bounce notice by 14:40 UTC | `experiments.md`, "The 7 pm send of 8 December 2026" |
| Pace the founder set | At least 50 first messages a day, each batch on his "send" | His words, 7 December 19:08 UTC |

**Changed since that table (9 December 2026, 06:10 UTC):** one more of the 8 December emails had bounced (`H-046`, address not found), so 132 firms are reached: 117 owners (89 heating and air, 9 plumbing, 19 electrical) and 15 practices. The tracker check says 132 sent, 106 listed, 238 rows. 5 firms were not reached: `H-165`, `H-167`, `H-221`, `P-008`, `H-046`. One 7 December email (`H-240`) is delayed, not failed. The lead finder's third run added 27 candidates (`C-083` to `C-109`), so 59 candidates wait for a browser check. Every send and follow-up has been on hold since 8 December 16:29 UTC, when the founder rejected the tone of the practice email (`experiments.md`, "After the send").

## The parts

| Part | Where it lives | In this repo? |
| --- | --- | --- |
| Who to contact and why | `venture/docs/discovery/target-profile.md` | Yes |
| The rules of outreach and their history | `venture/docs/discovery/outreach.md`, `outreach-flow.md`, `consent.md` | Yes |
| The list of firms, drafts, approvals, sent times, thread ids | Private Google Sheet | **No, never** |
| Sheet layout and every formula | `sheet.md` | Yes |
| The message and the rules for its one personal sentence | `message.md` | Yes |
| The guide pages | `guide-page/template.html` (heating and air), `guide-page/template-plumbing.html`, `guide-page/template-electrical.html`; the real runs behind the two new ones are in `guide-page/trade-runs.md`. For bookkeeping practices: `guide-page/template-practice.html`, with its runs in `guide-page/practice-runs.md` | Yes (the generic pages; per-firm copies are private) |
| Page builders | `scripts/build_pages.py` (one page per firm, from the template of the firm's trade), `scripts/build_trade_templates.py` (the plumbing and electrical templates from the heating and air one) and `scripts/fill_sender.py` (puts the sender's first name into a page; the templates hold the slot `{{SENDER_FIRST_NAME}}` and not the name, from 10 December 2026), with `scripts/test_fill_sender.py` | Yes |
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
| `scripts/build_pages.py`, changed on 8 December 2026 to take any trade's template | Two made-up firms on each of the three templates | The heating and air pages are byte for byte what the old script made; each trade's page holds its own job and not another trade's. Guards broken on purpose: a template without the "For small ... companies" line stops the script, and so does a page that names our product |
| | Guard broken on purpose: template that names our product | Stopped: "page contains 'Ledger Desk'" |
| | Guard broken on purpose: template missing the name slot | Stopped |
| | Guard broken on purpose: same ID twice | Stopped |
| `scripts/fill_sender.py` and `scripts/build_pages.py`, changed on 10 December 2026 so the sender's first name is given when a page is built and is no longer in the templates | 12 tests in `scripts/test_fill_sender.py`, written first, with made-up firms and a made-up name | 11 of 12 failed before the change (`evidence/failing-first-sender-slot-2026-12-10.txt`; the twelfth passed only because the script did not exist yet, and guard 3 below shows it fail); 12 of 12 pass after (`evidence/passing-12-sender-slot-2026-12-10.txt`) |
| | The same pages as before: two made-up firms on each of the three owner templates, and the practice page, built with the committed files and with the changed ones | 7 of 7 pages byte for byte the same; the two trade templates equal a fresh build from the new base (`evidence/same-pages-proof-sender-slot-2026-12-10.txt`) |
| | Six guards broken on purpose in a copy: any text accepted as the name; no check that the slot is there once; writing over the template allowed; a fixed name put back in a template; the build not filling the slot; the name checked only after the pages are written | Each one made at least one test fail (`evidence/broken-guards-sender-slot-2026-12-10.txt`) |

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

Since 26 December 2026 a row goes back only with the result of a look in sent mail (`not_found` or `bounced`), so an unclear send can't be sent twice. `scripts/test_mark_sent.py`: 9 of 9 tests pass, and 4 of them failed on the script as it was before. Five guards broken one at a time in a copy: each made a test fail (`evidence/broken-guards-mark-sent-2026-12-26.txt`).

`scripts/morning_report.py`, run on the real tracker as if on 8 December: 177 rows, 39 first messages sent, 138 still listed, 0 replies, 11 days left, and a flag that Monday 7 December had 39 first messages, one under the 40 a day the plan asks for.

Not tested: a full rebuild by someone who was not there. The first person to rebuild from this folder should note every place it was unclear and fix this file.

## Waiting on the founder

- His paragraph in step 12's `NOTES.md` explaining why the AI sends messages to real people here, when the academy's default is that it never contacts one.
- **First of all: whether draft 5 of the practice email sounds like him** (shown 8 December 2026, 16:35 UTC; `experiments.md`, "After the send"). Until he says he likes the words, nothing is sent to anyone, and owner follow-up 1 (due 9 and 10 December) waits with it.
- The four facts about each of his three talks with local accountants (asked 9 December 2026, 06:04 UTC), then his wording of the change to `target-profile.md` and a pass mark set before the next talk. See section 5 of `venture/docs/discovery/interview-guide.md`.
- His choice of owner follow-up 1 before it goes on Wednesday 9 December 2026: the wording he approved on 7 December (18:38 UTC), or the one-letter draft in `message.md`. It goes only on his "send".
- His "ok" or changes to the test rules, and whether "AI researcher" is a title he uses (`experiments.md`; asked 7 December 2026, 19:10 UTC). He approved the wording of templates B and C at 20:19 UTC.
- Answered on 7 December 2026 at 21:33 UTC (card tap): send 44 of the 48 drafts, hold `C-001`, `C-008`, `C-010` and `C-012`. At 21:37 UTC he wrote "approved al now send noww", so the 44 went out at once (21:43 to 22:03 UTC) instead of on Tuesday evening. His look at the 4 held firms is still owed.
- Answered on 7 December 2026 at 22:28 UTC (card tap): yes, send `H-079`'s message again to the second address its site shows. It went at 22:29 UTC.
- Answered on 8 December 2026 at 03:23 UTC (card tap): plumbers and electricians get their own guide page. Claude built a plumbing and an electrical version and showed him both at 03:32 UTC, and he tapped "Yes, use both" at 03:39 UTC; see `experiments.md`.
- Answered on 8 December 2026 at 04:15 UTC (card tap "Send 39 at 7 pm, hold 2"): 39 of the drafts at positions 49 to 89 go out at 14:00 UTC that day (7 pm in Karachi), by a one-time scheduled task; `C-013` and `C-042` are held. His look at those two, and at the 4 held earlier, is owed. See `experiments.md`.
- Done on 8 December 2026: the 39 went out between 14:05 and 14:25 UTC (one came back: `P-008`), and the 15 practice emails between 14:32 and 14:40 UTC on his card tap of 13:13 UTC. See `experiments.md`, "The 7 pm send of 8 December 2026".
- The practice guide link opened once in a private window. Claude could not see the page signed out: a robot check stopped its browser.
- Practice follow-ups 1 and 2: drafted in `experiments.md`, not approved.
- Follow-up wording for templates B and C, which Claude drafts and he approves, before Thursday 10 December 2026.
- The numbers for plumbing and electrical owners: `venture/docs/discovery/target-profile.md` still says "not decided".
- Answered on 7 December 2026: firms found by web search count toward the 200 (18:56 UTC); at least 50 first messages a day and 8 towns a day for the lead finder (19:08 UTC).
- One guide link opened in a private window on a phone, to see what an owner sees.

## Assumed by Claude

- 10 December 2026 (the sender's first-name slot): the tests table above is still the place for a later change's tests, although its heading says 7 December 2026.
