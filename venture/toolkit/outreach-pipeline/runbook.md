# Runbook: how each part is done

Drafted by Claude on 7 December 2026 (18:11 UTC), from what was done that day. Each step says what was proven and what failed.

## Who does what

| Work | Who | Rule |
| --- | --- | --- |
| Choose who is contacted, approve each message, decide every change of plan | Founder | Approval is per batch of named rows: his mark in column U, his word "send", or a tap on a card that names the rows. Never a standing approval |
| Find firms, read their sites, draft, build pages, send approved rows, keep the sheet and the tracker | Claude | Only approved rows; tracker first, then the email |
| Read replies | Founder | Claude never reads an owner's reply (the academy's privacy rule: only anonymized notes go into the AI). Claude sees thread ids only |
| Calls | Founder | Always |

This pipeline has the AI send messages to real people on the founder's approval. The academy's default is that the AI co-founder never contacts a real person, so the founder's own paragraph in step 12's `NOTES.md` must explain the change.

## 1. Draft a batch

1. Pick rows that publish a business email (column O) and have no draft. Skip the video groups (IDs ending 0 up to 050 and 5 up to 045) unless the founder says otherwise.
2. Open each firm's own site and re-read the detail. Claude's cloud shell cannot reach firm sites; the page reader can.
3. Write S (subject) and T (the draft holding "I saw that ..."), Q = `email`, R = `guide`. The sheet builds the full message in AB. Before a lead finder candidate is drafted, open its contact page in a real browser and compare the address and the detail with it: on 8 December 2026 all 30 addresses matched and 16 of 30 first lines needed a change. Write what the check found in column AI.
4. While the template test in `experiments.md` runs, each row also gets its template letter (A, B or C) by the order rule written there, never by choice. The founder approved the wording of B and C on 7 December 2026 at 20:19 UTC. For a new row, column T holds only the per-firm sentence, written as `I saw that <detail>. I'm <my first name>`, and the sheet builds the rest from the letter. Guide pages are built for A and B rows only.

## 2. Make and share the guide pages

1. Put `[ID, sheet row, firm name]` for the batch in a private `firms.json` outside the repo.
2. `python3 scripts/build_pages.py <template of the firms' trade> <firms.json> <out dir> <my first name>`, once per trade (the last argument is the founder's first name, which the templates no longer hold; the script stops and writes nothing without it): `guide-page/template.html` for heating and air, `guide-page/template-plumbing.html`, `guide-page/template-electrical.html`. Only that trade's firms go in the `firms.json` of a run, so a plumber never gets the heating and air page.
3. Publish each `index.html` as a private Claude page titled as the page's own title. More than about 13 pages a minute hits a rate limit; wait 20 seconds and carry on.
4. Set each page to "Anyone with the link" in the share panel in the founder's Chrome: Share, the General access dropdown, "Anyone with the link", then **Tab and Enter** on the confirm box. Do not click the confirm button by position: the box changes height and 17 of 42 clicks missed that way. Opening a claude.ai page must be its own browser call, not part of a batch. Each share copies the link, which overwrites the founder's clipboard: warn him.
5. Confirm each page reads as public from the publishing tool, then write the link in AD. Keep the ID-to-link list private. If a page cannot be made (the limit is 100 new pages a day, counted from 00:00 UTC), AD stays empty and the message shows "[guide link]": that row is taken out of the batch until its page exists.
6. File each page in the folder "Personalised guides" on the founder's Artifacts page. Moving a page does not change its link or who can open it: on 7 December 2026 all 62 pages were moved, and the 3 checked afterwards still read as public at the same links.

Claude cannot see a claude.ai page signed out: its cloud browser gets a robot check, which it does not try to get past, and the founder's Chrome is signed in. What Claude can check is that the publishing tool reports the page as public. The signed-out look is the founder's: one link in a private window, before the send. Tried on 8 December 2026 with the practice guide page.

## 3. Approval

Show the founder where to read the drafts (the Pipeline tab lists them as "Email drafted: waits for approval"). Send nothing until he approves the named rows.

## 4. Send (from Gmail in the founder's Chrome)

The Gmail connector is not used to send: it rewrites every link into a long tracking link. The email is typed into Gmail's own compose page instead.

Before the first email of a batch, compare the sheet with the send list by script: the rows marked approved, each address, and a sample of the message bodies. Stop on any difference.

For each row:

1. **Tracker first:** `python3 scripts/mark_sent.py venture/evidence/discovery-tracker.csv sent <date> <ID>`. A firm with no tracker row yet gets its row added first. A lead finder candidate (`C-` ID) first gets the next free ID of its trade in the sheet's column A: `H-` for heating and air, `P-` for plumbing, `E-` for electrical (the tracker's checker ties the first letter to the profile). Read column A for the highest ID of that trade first: on 8 December 2026 the sheet already held `P-001` to `P-005` and `E-001` to `E-005`, so the new rows started at 006, not at 001 as the task's stored text said. Tried on 8 December 2026 on a copy of the tracker with a made-up `P-` and a made-up `E-` row: the script marked both and the checker passed; a plumbing row under an `H-` ID was refused. The script writes the variant `guide`; for a template C row the variant is then changed to `plain` (the tracker has no column for the letter).
2. Open the compose-only page: `https://mail.google.com/mail/u/N/?view=cm&fs=1` (`N` is the outreach account's position in Chrome). Check the tab title names the outreach account. Wait 4 seconds before typing. Never open or screenshot the inbox.
3. Type the subject, then the body with a blank line between paragraphs, then the address and Enter.
4. Take a screenshot and check five things: the address chip, the subject, the firm's own sentence, the firm's own guide link, the sign-off.
5. Click Send, reading the button's place from that screenshot (the window was resized twice during one run). Read the "Message sent" notice. If a step fails after the click, take a screenshot before anything else and never click Send a second time unseen: on 8 December 2026 the window got 56 pixels shorter mid-run, the click had landed and only the close-up of the notice failed.
6. Only then open the compose page for the next row. In one browser batch nothing can follow a page load, but the page load can be the batch's last action. So each email is two calls: type and screenshot; then send, read the notice and load the next compose page.

**If a send fails or its end is unclear, the row waits** (from 26 December 2026; before that the row was put back at once, which could have led to a second message). It stays `sent` in the tracker, so no later run can pick it up, and nothing more goes to that firm.

1. Look in sent mail for the subject and the address, ids and recipients only. If nothing is there, look again about an hour later.
2. **Found:** the message left. The row stays `sent`.
3. **Not found, both times, or bounced:** put the row back with `python3 scripts/mark_sent.py <tracker> revert --sent-mail not_found <UTC time of the last look> <old channel> <old variant> <ID>` (or `bounced`), using the old channel and variant it printed. The script refuses to put a row back without this. Copy the line it prints into the sheet's note in column M.
4. **Still unclear, or sent mail can't be opened:** the row keeps waiting, and the founder is told. A contact form leaves nothing in sent mail, so an unclear form is never sent again.
5. A row that went back needs the founder's approval again before anything is sent to it.

Pace on 7 December: about 30 seconds an email once its guide page was shared; the 20 emails of the last batch went out between 10:37 and 10:57 pm Karachi time. On 7 December the first three batches stayed at 20 or fewer; the fourth was 44 emails in 20 minutes (2:43 to 3:03 am Karachi time on 8 December), with no warning shown. On the same evening (19:08 UTC) the founder set the pace at 50 or more first messages a day. Gmail's own limit is 500 emails a day (Gmail Help, "Limits for sending & getting mail", stored copy of 6 December 2026); what number of spam reports locks a personal account is not published, so the risk at 50 a day is not known. Claude's suggestion: send the day's 50 in two or three sittings, and stop at once if Gmail shows a warning.

Pace on 8 December 2026: 39 owner emails in 20 minutes (7:05 to 7:25 pm Karachi time) and, a few minutes later, 15 practice emails in 8 minutes (7:32 to 7:40 pm). 54 in the day, no warning shown.

## 5. Record

1. Find the sent emails by a search of sent mail for the subject phrase, ids and recipients only.
2. **Bounce check before reading any thread back:** search for mail from `mailer-daemon` or `postmaster`, ids only. A sent-mail search reports one message in a thread even when a bounce sits in it. Run the check right after the batch and again about an hour later: one bounce on 7 December arrived 6 minutes after its email. A bounce can also arrive as a thread of its own, so match bounce notices to rows by time and address, not only by thread id.
3. Read back one or two of Claude's own sent emails in threads with no bounce, to confirm the link arrived as plain text.
4. Write L = `sent`, V = the Karachi time, AE = the thread id. The send time can be worked out from the message id without opening the email: the id is a hexadecimal number, and dropping its last five digits leaves the time in milliseconds since 1970 (checked against a known row).
5. Check: Pipeline tab's sent count equals the tracker's sent count.
6. Audit: compare each thread id in AE with the recipient of that thread in sent mail (ids and recipients only).

A bounce means the firm was not reached. Put the tracker row back with `mark_sent.py ... revert --sent-mail bounced <UTC time of the look> ...`, set L back to `listed`, leave V and AE empty (the send time and the thread id go in the note in column M), and re-read the firm's site for another address. If there is none, set Q to `form (email bounced <date>)` so that no follow-up is ever sent to the dead address. If there is one, send again only to an address the firm itself publishes, and keep one thread id (the delivered one) in AE. On 7 December one firm was sent again in the same sitting under its batch's approval (`H-033`); for a bounce found hours later (`H-079`) Claude asked the founder first. From 26 December 2026 Claude always asks first: a second address is a new message to approve.

## 6. Replies

1. The evening task (`tasks/evening-reply-check.prompt.md`) reports tracker IDs whose thread shows new mail or a bounce. It reads ids only.
2. The founder reads the reply in Gmail. He may paste it to Claude with the name and the firm removed.
3. He says "sync", the ID and the status. Claude writes W and X in the sheet and the status in the tracker.
4. A reply of "no" is `opted_out`: that firm is never written to again, from any address.
5. A reply asking for a call is the trigger the founder set for buying a US phone number.

## 7. Follow-ups

Due dates come from the sheet's AH column and from the morning report. Claude drafts the wording, the founder changes or approves it (`message.md`), and Claude sends approved rows only on his "send". Before sending, check each thread by id for a reply or a bounce and skip those firms. Each follow-up is a reply in the same thread from the same address, never from a second address. After sending, Claude writes 1 or 2 in AG, and raises `follow_ups` and `touches` in the tracker.

## 8. Every day

- 8:08 am Karachi: morning report (`tasks/morning-report.prompt.md`).
- 3:17 am and 3:17 pm Karachi: lead finder (`tasks/lead-finder.prompt.md`): four towns a run, three trades, new candidate rows and email re-checks in the sheet.
- 9:42 pm Karachi: evening reply check.
- After any tracker change the founder commits and pushes; the morning report reads GitHub and shows old numbers until he does.
- All three tasks end on 19 December 2026 and are deleted then.

## What was tried and dropped

- **Contact forms:** of 23 read, 22 need a phone number or a robot check, which Claude will not fill or pass. One form was sent. See `venture/evidence/research/step-12-form-survey-2026-12-07.md`.
- **A short link service on Cloudflare** for the guide: rejected by the founder; one Claude page per firm instead.
- **Checking the public pages from Claude's cloud machine:** stopped by claude.ai's security screen. Do not work around it; open one link in a private window instead.
- **Apollo for owner names:** not in the free plan. Its staff estimates were unreliable on a 10-firm test.

## Assumed by Claude

- 10 December 2026: none for the change to step 2 of the page build. In the cell pattern of step 4, `<my first name>` stands for the founder's first name, which the live sheet holds.
- (26 December 2026) About an hour between the two looks is Claude's choice, the same wait as the bounce check in section 5. Asking the founder before any second message is the cautious reading of "approval is per batch of named rows".
