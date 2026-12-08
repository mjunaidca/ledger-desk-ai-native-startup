# Skills, connectors and tools: what each is for and how far it is proven

Drafted by Claude on 7 December 2026 (19:25 UTC), from the day's notes. The founder asked for this at 19:07 UTC: "document everything how we work ... each skill we use as you will forget it over time."

How to read the last column:

- **Proven:** used on real work more than once, and the result was checked.
- **Tried once:** worked one time; do not rely on it yet.
- **Planned:** given a job in a plan, with no record of a run.
- **Dropped:** tried and given up, with the reason.

## Skills

| Skill | The job we give it | What it gave us | State |
| --- | --- | --- | --- |
| `cold-email:cold-email-review` | Read a message before it is used: is the ask clear, are the claims supported, why might nobody reply | On version 4: the personal detail should relate to getting paid; the message had two asks. On template A (7 December): the ask is buried under the gift; check delivery before rewriting copy | Tried twice |
| `cold-email:cold-email-write` | Draft a first message from supported facts only, in short plain sentences | The rewrite that became versions 5 and 6. Its word and subject ranges were used for templates B and C | Tried twice |
| `cold-email:cold-email-check` | A last check before a batch: merge slots, opt-out line, sender setup | No record of a run. Each email is checked on screen before Send instead (`runbook.md`, part 4) | Planned |
| `cold-email:cold-email-hooks` | One opening line per firm from notes | Not used. The line is written from the firm's own site and re-read before drafting | Planned |
| `interview-debrief` (this repo, `venture/skills/`) | Turn the founder's anonymized call notes into an interview file and a tracker update | Built and tested on 3 made-up cases on 7 December, guard broken on purpose. No real call yet | Tried on test cases only |
| `sales:call-prep`, `sales:call-summary`, `sales:handle-objection` | Before and after a call | Given jobs in `venture/docs/discovery/scheduled-tasks.md`. No call has happened | Planned |
| `sales:inbox-sweep` | Sort replies | Not used: Claude does not read owners' replies (the academy's privacy rule) | Dropped |

Rules for using the copywriting skills here: they work only from facts we supply; they never send or create drafts in a mail tool; a figure from their reference notes is quoted with its source and opened that day before it goes in a file.

## Connectors and tools

| Tool | The job | What we learned | State |
| --- | --- | --- | --- |
| Google Sheets connector | The private list: read rows, write drafts, statuses, sent times | Write an exact range, then read it back and compare. A cell that looks empty may hold "not shown" | Proven |
| Gmail connector | Find sent mail and bounces by id; never the text of a reply | It rewrites links, so it is not used to send | Proven for searches; dropped for sending |
| Claude in Chrome, on the founder's Mac | Type and send each email in Gmail's compose page; set a guide page to "Anyone with the link" | Nothing can follow a page load in one batch, but the load can be its last action; read the Send button's place from a fresh screenshot; use the keyboard in the share box | Proven (83 emails, 88 pages) |
| Claude pages (Artifacts) | One guide page per firm, filed in the folder "Personalised guides" | About 13 pages a minute before a rate limit; moving a page keeps its link | Proven for publishing. Not proven: what a visitor on a free account sees |
| Web search and page reader | Find firms and read each firm's own site | Block the directory sites; about 3 in 10 firms publish an email; some hide it from automated readers | Proven for heating and air (two tests). Untested for plumbing and electrical |
| Scheduled tasks | Morning report, evening reply check, lead finder | A run cannot ask for approval and must never send. Test each by hand and break its guard first | Morning report and lead finder tested by hand. No task has yet been watched running on its own schedule |
| `scripts/mark_sent.py`, tracker check | Mark the tracker before each send; undo on failure | Never restore the tracker with git | Proven (80 rows marked sent and 4 put back after bounces on 7 December 2026; 8 guard tests) |
| `scripts/build_pages.py` | One page per firm from the template | Stops if the page names our product or misses the name slot | Proven (62 pages, 3 guard tests) |
| Apollo | Staff size and owner names | Staff estimates did not hold up on 10 firms; owner names are not in the free plan. 170 lead credits left; any spend needs the founder's go | Dropped for now |
| Contact forms | A route for firms with no email | 22 of 23 need a phone number or a robot check | Dropped |

## What the pipeline has not proven at all

- That any owner replies. 0 replies from 39 on the first evening.
- That email lands in the inbox and not in spam.
- Replies, "sync", follow-ups and calls: none has happened yet, so parts 6 and 7 of `runbook.md` are untested.
- That 50 or more emails a day from a personal Gmail account is safe for the account.
