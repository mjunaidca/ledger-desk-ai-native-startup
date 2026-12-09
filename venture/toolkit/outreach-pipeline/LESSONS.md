# Lessons from building the outreach pipeline

Drafted by Claude on 7 December 2026 (18:11 UTC). These are Claude's notes from one day of work, written so the next session does not repeat the same mistakes. The founder's own lessons go in his `bootcamp-feedback.md` and `NOTES.md`, in his words.

## About reaching owners

| # | Lesson | What showed it |
| --- | --- | --- |
| 1 | Contact forms are not a route. | 22 of 23 forms needed a phone number or a robot check |
| 2 | Between 3 and 4 in 10 firms publish an email. Plan volume on that, not on the size of the list. | 83 of 201 in the first list; 5 of 17 in the lead finder test |
| 3 | The address a contact page displays can be dead while the page's email link works. Use the link's address, and check for a bounce within a minute. | One of 39 emails bounced this way and was sent again |
| 4 | A real detail is wrong more often than it feels. Re-read it on the firm's site just before drafting. | 3 of 20 details were wrong as first worded |
| 5 | Staff size cannot be seen from outside. | 0 of 17 sites showed it; Apollo's estimates did not hold up on 10 firms |
| 6 | Sending is the cheap part. Finding, reading and drafting take the time. | 20 emails went out in 20 minutes; the list, the pages and the drafts took most of the day |

## About the tools

| # | Lesson | What showed it |
| --- | --- | --- |
| 7 | Never send a link through the Gmail connector: it rewrites it into a long tracking link. Type the email into Gmail's compose page. | First test email, 7 December |
| 8 | In a browser batch nothing can follow a page load. Send, then load, then type in a new call. | A batch that tried was refused whole; nothing ran |
| 9 | Read a button's position from a fresh screenshot. The founder resizes his window while working. | The window changed size twice in one run |
| 10 | In a dialog that changes height, use the keyboard. | 17 of 42 clicks on a confirm button missed |
| 11 | Check for bounces before reading a sent thread back. A sent-mail search counts one message even when a bounce sits in the thread. | The bounce in lesson 3 was found by opening the thread, not by the count |
| 12 | A plain web search finds directories, not firms. Block the directory sites. | Lead finder test: 12 searches found nothing usable, then 3 blocked searches found 27 firm sites |
| 13 | claude.ai shows a security screen to an automated visitor. Do not work around it. Check a public page from the publishing tool, and ask a person to open one link in a private window. | A check of 42 pages from the cloud machine was stopped |
| 14 | Mark the tracker before the send, in place, and never restore the file with git: other threads add rows to it. | The tracker gained 135 rows from another thread while 40 rows were being reset |
| 15 | Write every time from the clock, not from memory. | Three guessed times had to be corrected on 5 December, one more on 7 December |

## About working with the founder

| # | Lesson | What showed it |
| --- | --- | --- |
| 16 | Agree the one-sentence definition of a thing before building versions of it. | Three different free gifts were built before the sentence was agreed |
| 17 | Approval covers the rows it names and nothing after. | Each of the 3 batches had its own approval |
| 18 | Keep one live view. Two dashboards drift. | The founder chose one and retired the other |
| 19 | The pipeline is not the evidence. A sent count is reach; only replies and calls test the problem. | 39 sent, 0 replies at the time of writing |

## Added on the evening of 7 December 2026 (19:25 UTC)

| # | Lesson | What showed it |
| --- | --- | --- |
| 20 | A cell that means "nothing" is often not empty. Read real rows before writing a rule that says "empty". | The lead finder's re-check looked for an empty email cell and matched no row: the sheet writes "not shown" |
| 21 | A long run forgets its first reads. Write each town's rows before starting the next. | In the test run the first firms' names had to be read again before their rows could be written |
| 22 | The supply of firms sets the pace, not the mail provider. | Gmail allows 500 a day; 48 firms with an email were unsent on the evening the founder asked for 100 a day |
| 23 | Zero replies from a few dozen emails is not a result. Do the arithmetic before changing the message. | 0 from 39 happens about 1 time in 6 at an average reply rate |
| 24 | Put the ask where a skimming reader sees it. A gift and a link ahead of the question read as an ad. | The founder's own reading of the sent email, and the copywriting review |
| 25 | When the founder says plainly what he wants, act on it. Do not wait for an exact phrase. | He asked why no lead finder task existed while Claude was waiting for the words "add lead finder" |
| 26 | Re-read the firm's page on the day the sentence is written, not on the day the firm was listed. | Of 48 details in the list, 4 were only partly supported when re-read on 7 December 2026: one claimed a dealer status the page only describes, one named a region that is only in hidden keywords |
| 27 | When the founder is lost, send one question he can tap. Decide the small things yourself, say which way, and keep working. | A reply with three asks got "what to approve or edit i am lostt"; one card got an answer in four minutes |

## Added after the fourth batch (7 December 2026, 22:15 UTC)

| # | Lesson | What showed it |
| --- | --- | --- |
| 28 | An address on a firm's own site can be dead. Count firms reached, not emails sent. | 5 of 83 emails came back "address not found" on 7 December; 4 firms were not reached |
| 29 | Look for bounces twice: right after the batch and again an hour later. Then compare every thread id in the sheet with sent mail. | One bounce arrived 6 minutes after its email and stayed unrecorded for 4 hours, until the check after the next batch |
| 30 | A page load can be the last action of a browser batch (this sharpens lesson 8). Send, read the notice and load the next compose page in one call. | 44 emails at two calls and about 27 seconds each |
| 31 | Wait 4 seconds after the compose page loads before typing. | With 2 seconds one page load was reported as unfinished. No text was lost, and the wait was raised |
| 32 | Compare the sheet with the send list by script just before sending. | 44 approved rows, 44 addresses and the sampled bodies matched; it took a minute |
| 33 | The sheet connector skips empty values in a write and drops trailing empty rows in a read. Use the first to fill scattered rows in one call; never assume a read has as many rows as its range. | 41 rows of three columns were written in three calls; a script that expected 130 rows got 129 |
| 34 | Gmail's search here does not take a time in seconds after `after:`. Search by subject, by recipient or with `newer_than:1d`. | Two searches with a seconds value found nothing while the mail was there |
| 35 | When the founder moves a planned send to "now", delete the reminder for the old time in the same sitting and tell him. | The Tuesday 7 pm reminder would have woken Claude to send a batch that was already out |

## Added after the first scheduled lead finder run (7 December 2026, 22:40 UTC)

| # | Lesson | What showed it |
| --- | --- | --- |
| 36 | A long run must write each town to the sheet before it starts the next one. | The run's working memory was cut down once, with the fourth town read and not yet written; the three towns before it were already safe in the sheet |
| 37 | Ask the page reader for "the business contact email address, written out exactly in full". | Twice it left out an address that contains what looks like a first name, and gave it when asked that way |
| 38 | Ask about a dead address with one card, then do the whole chain in one sitting: mark the tracker, send, check for a bounce, write the sheet. | `H-079`: card at 22:17 UTC, his yes at 22:28, sent at 22:29, sheet and tracker both at 80 by 22:36 |
| 39 | Supply is not the same as supply for the test. Count what can be sent with the templates that exist. | The first scheduled run found 38 firms with an email, but 30 are plumbers and electricians, and the guide page in templates A and B is made for heating and air |
| 40 | Only 100 new pages can be made in a day, and the count starts again at 00:00 UTC. Templates A and B need a page for each firm, so count the day's pages before promising a batch. | The fifth page of the evening was refused at about 22:46 UTC on 7 December; that draft shows "[guide link]" until its page exists |
| 41 | Open a re-checked address in a real browser before it goes into the email column. | 3 of 3 addresses the reader found were on the firm's contact page in Chrome; one of the three pages had loaded only partly for the reader |
| 42 | Run a page's example in an incognito chat. An ordinary chat on the founder's account uses saved memory, which a new owner does not have. | The first plumbing run began by reading memory and spoke of earlier test estimates under another company name; the incognito run gave a clean answer |
| 43 | Check every new page at 360 and 390 pixels wide before showing it. | The plumbing answer's four-column table ran off a 390-pixel screen until it was set smaller for phones |
| 44 | Open a candidate's contact page in a real browser before its first line is written, not after. The lead finder's reader gets the address right and the detail only roughly. | 8 December 2026: all 30 addresses matched, but 16 of 30 first lines had to change, 8 of them because a fact ("family owned", a year, a pricing claim) was not on the pages opened |
| 45 | Try a site with and without `www.` before calling it dead. | One firm's site answered "not found" without `www.` and opened normally with it |
| 46 | A page that fetches the firm's home and About pages from inside the open tab checks a detail in one step. A browser batch cannot act after it navigates, so each firm costs two calls: open the page, then read it. | 30 firms were checked in about 9 minutes this way |

## Added after the 7 pm send of 8 December 2026 (14:45 UTC)

- **Read the highest ID in the sheet before numbering new rows.** The stored task text said plumbing and electrical IDs start at 001; the sheet already held 001 to 005 from an older list. A number written into a task hours earlier is a guess by send time.
- **A step that fails after the Send click is not a failed send.** The window got shorter mid-run; the click had landed and only the close-up failed. Screenshot first, and never click Send again unseen.
- **Promise only a check Claude can run.** The card said Claude would open the practice guide page signed out. Its cloud browser got a robot check, and the founder's Chrome is signed in. Claude sent on the page's public status and said so. Next time the card says "its status reads public", and the founder opens one link in a private window before the send, not after.
- **The first tap on new words is provisional.** Three times on 8 December the founder changed a practice send in words within about a minute of tapping. Show the whole email and the gift before the card, and read the thread again before acting on a tap for a send.
- **Gmail leaves the lines "A." to "D." alone.** Typed into the compose page, the four lettered lines stayed plain text; no list formatting was added.

## Not known yet

- Whether email to these firms gets replies at all. The first reading is on Wednesday 9 December 2026.
- Whether owners open the guide page, and whether a free Claude account does what the page shows.
- Whether sending 20 emails in 20 minutes from a personal Gmail hurts delivery. No warning was shown; nothing proves it is safe. The same holds for 44 in 20 minutes later that evening.
- Whether 6 bounces in 100 emails hurts the account's standing with mail providers.
- Whether firms found by web search answer like firms found on Maps.
- Whether plumbers and electricians answer like heating and air firms, and whether a free mailbox (13 of 25 candidates in three towns) reaches the owner better than an office address.
- Whether a practice answers a one-letter question, and whether any opens the skill guide. The first reading is the evening reply check of 8 December 2026 and the days after.
