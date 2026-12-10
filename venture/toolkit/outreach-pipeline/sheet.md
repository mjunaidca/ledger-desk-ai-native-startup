# The private sheet: columns and formulas

Drafted by Claude on 7 December 2026 (18:09 UTC), from the live sheet as it stood then.

Where a cell pattern or a formula below shows `<my first name>`, the live sheet holds the founder's first name in that place. Put the name back when a formula is copied from this file into the sheet, or the formula will not match the drafts. The name was replaced here on 10 December 2026 at the founder's choice (decision log, 2026-12-10).

The sheet is the desk where firms are listed, drafted, approved and followed. It holds firm names and public business contacts, so it lives in the founder's own Google Drive and **never in this repo**. Only tracker IDs and statuses cross into Git (`venture/evidence/discovery-tracker.csv`). This file holds the layout and the formulas, which carry no names.

The first tab must stay first and keep the name `Sheet1`: the scheduled tasks and the dashboard read ranges from it.

## Sheet1: one row per firm

| Col | Header | Who fills it | What it holds |
| --- | --- | --- | --- |
| A | ID | Claude | Tracker ID. `H-` heating and air, `P-` plumbing, `E-` electrical, `A-` practices, `C-` a candidate the lead finder found and the founder has not screened |
| B | Profile | Claude | For example "HVAC owner" |
| C | Firm | Claude | Name as the firm writes it |
| D | Town and state | Claude | |
| E | Website | Claude | Domain only. The lead finder skips a firm whose domain is already here |
| F | Contact page | Claude | Link, with "(check)" where the form was not seen |
| G | Maps reviews | Claude | Count at listing time, where the firm came from a Maps search |
| H | Sites | Claude | Number of offices on the firm's own site. 4 or more is dropped |
| I | Trades | Claude | |
| J | Real detail | Claude | One fact the firm states about itself. Re-read it on the site before it goes in a message |
| K | Screen | Founder's rule | "pass", "pass, sites unknown", or "candidate: not screened" |
| L | Status | Claude | `listed`, `sent`, `candidate` |
| M | Notes | Claude | Anything odd about the row |
| N | Phone | Claude | The business line the site publishes |
| O | Business email | Claude | The address the site publishes, or "not shown" |
| P | Named contact | Claude | Only a name the site itself shows, marked "(per site, verify)" |
| Q | Route | Claude | `email`, `email (reason)`, or `form` |
| R | Template letter | Rule | `A`, `B` or `C` for rows drafted from 7 December 2026, 20:22 UTC, set by the order rule in `experiments.md`. Older rows say `guide` or `plain` and count as A |
| S | Draft subject | Claude | A: "A one-page estimate guide for (short firm name)". B: "Three questions for (short firm name)". C: "A question for (short firm name)" |
| T | Draft body | Claude | Holds the sentence "I saw that ...". Rows drafted before 20:22 UTC on 7 December 2026 hold a whole early draft. Later rows hold only `I saw that <detail>. I'm <my first name> (the full message is in column AB)`, which is all the formula in AA needs |
| U | Decision | **Founder** | `approved` or `skip`. Claude writes here only when a decision card says the tap approves named rows |
| V | Sent at | Claude | Karachi time, typed as `7 Dec 10:37 pm`. Sheets turns it into a date and time |
| W | Reply status | Claude, on the founder's "sync" | `replied_yes`, `replied_no`, `answered_partial`, `answered_full`, `booked`, `opted_out` |
| X | Counted | Claude, on "sync" | Whether the reply counts toward the kill rule |
| Y | Size flag | Claude | A doubt about staff size |
| Z | Apollo staff estimate | Claude | From the 10-firm test. Unreliable; not used for decisions |
| AA | Per-firm sentence | Formula | Pulled out of T |
| AB | The full message | Formula | Built from the letter in R: B and C get their own text, anything else gets template A (v6) |
| AC | Who reads the email | Formula | A guess from the address |
| AD | Guide link | Claude | The public page made for this firm |
| AE | Gmail thread id | Claude | Of the email that was sent. The evening task matches replies and bounces on it |
| AF | Open the sent email | Formula | Link built from AE |
| AG | Follow-ups sent | Claude | Empty, `1` or `2` |
| AH | Next step and date | Formula | What is due for this firm and when |
| AI | Email re-check (lead finder) | The lead finder task | What the daily task found when it re-read a listed firm's own site for an email, and the date. Added 7 December 2026. Since 8 December 2026 Claude also writes here, on a candidate's row, what opening its contact page in a real browser showed (address and first line) |

Rows: `H-001` is row 2. From `H-006` to `H-161` the row is the ID number plus 16. Later IDs are not evenly spaced, so find a row by its ID, never by arithmetic.

### Formulas (each sits in row 2 and fills the column)

AA2, the per-firm sentence:

```text
=ARRAYFORMULA(IFERROR(REGEXEXTRACT(T2:T1000,"(I saw that .*?) I'm <my first name>"),""))
```

AB2, the full message by template letter (texts in `message.md` and `experiments.md`; forms get no sign-off because the form has a name field). Changed on 7 December 2026 at 20:24 UTC; before that it built template A for every row. Checked after the change: row 2 (an old `guide` row) still reads as the message that was sent, and one A, one B and one C row read as their templates.

```text
=ARRAYFORMULA(LET(sen,AA2:AA1000,ltr,R2:R1000,lnk,IF(AD2:AD1000="","[guide link]",AD2:AD1000),trd,IF(LEFT(B2:B1000,4)="Plum","plumbing",IF(LEFT(B2:B1000,4)="Elec","electrical","heating and air")),gap,CHAR(10)&CHAR(10),IF(sen="","","Hi, I'm <my first name>. "&sen&gap&IF(ltr="B","I'm studying how small "&trd&" companies deal with customers who pay late. I'm not selling anything. Could the owner, or whoever chases the invoices, answer three short questions? One line each is plenty."&gap&"1) When did a customer last pay late for a finished job?"&CHAR(10)&"2) How long did it take to get the money?"&CHAR(10)&"3) Who keeps your books today: you, someone on staff, or an outside bookkeeper?"&gap&"As a thank-you, here is a free one-page estimate guide I made for your company: "&lnk&gap&"I keep answers without your name or company name, in notes for a public course project. Reply ""no"" and I won't write again.",IF(ltr="C","I'm studying how small "&trd&" companies deal with customers who pay late, and I'm not selling anything. One question for the owner, or whoever chases the invoices:"&gap&"When did a customer last pay late for a finished job, and how long did it take to get the money?"&gap&"One line back is plenty. If you answer, I'll send you a free one-page guide I wrote for companies like yours. I keep answers without your name or company name, in notes for a public course project. Reply ""no"" and I won't write again.","I made a free one-page guide for your company: say the job out loud and Claude, a free AI assistant, types up the estimate with your prices. Here it is: "&lnk&gap&"One favor for my research, only if you want to, from the owner or whoever chases the invoices: when did a customer last pay late for a finished job, and how long did it take to get the money?"&gap&"I'm an independent founder and I'm not selling anything. I keep answers without your name or company name, in notes for a public course project. Reply ""no"" and I won't write again."))&IF(LEFT(Q2:Q1000,5)="email",gap&"<my first name>",""))))
```

The trade words come from column B: a profile that starts with "Plum" gives "plumbing", one that starts with "Elec" gives "electrical", anything else "heating and air".

AC2, who probably reads the address:

```text
=ARRAYFORMULA(IF(NOT(REGEXMATCH(O2:O1000&"","@")),"",IF(REGEXMATCH(O2:O1000&"","(?i)@(gmail|yahoo|aol|hotmail|outlook|icloud|msn|comcast|bellsouth|att)\."),"small-shop inbox (Gmail type)",IF(REGEXMATCH(O2:O1000&"","(?i)^(info|office|service|support|sales|contact|help|dispatch|dispatcher|customerservice|hello|admin|acaservice)@"),"office inbox","a person's own address"))))
```

AF2, a link to the sent email. `N` is the position of the outreach Gmail account in the founder's Chrome (0 for the first account signed in, 1 for the second, and so on):

```text
=ARRAYFORMULA(IF(AE2:AE1000="","",HYPERLINK("https://mail.google.com/mail/u/N/#all/"&AE2:AE1000,"open email")))
```

AH2, the next step. Follow-up 1 is due 2 working days after the first message and follow-up 2 after 5, as `venture/docs/discovery/outreach.md` sets them:

```text
=MAP(A2:A1000,Q2:Q1000,T2:T1000,U2:U1000,V2:V1000,W2:W1000,AG2:AG1000,LAMBDA(id,q,t,u,v,w,f,IF(id="","",IF(w<>"","Replied ("&w&")",IF(v<>"",LET(d,IF(ISNUMBER(v),INT(v),IFERROR(DATEVALUE(REGEXEXTRACT(v&"","^\d+ \w+")&" 2026"),0)),n,IF(f="",0,f),IF(d=0,"Sent (date not readable)",IF(n>=2,"Finished: 2 follow-ups sent, no reply",IF(n=1,"Follow-up 2 due "&TEXT(WORKDAY(d,5),"ddd d mmm"),"Follow-up 1 due "&TEXT(WORKDAY(d,2),"ddd d mmm"))))),IF(LOWER(u)="skip","Skipped",IF(t="","",IF(LEFT(q,5)="email",IF(LOWER(u)="approved","Approved: goes out on send","Email drafted: waits for approval"),"Form drafted: no working route yet"))))))))
```

Known weak point: the formula assumes the year 2026 when "Sent at" is text and not a real date.

## The "Pipeline" tab: the view the founder reads

A second tab, built only from formulas, so it cannot drift from Sheet1. It lists every firm that was contacted, then every email draft still waiting, with the sent time, the reply status, the next step and date, the guide page and a link to the sent email. Row 1 is frozen.

A1:

```text
=ARRAYFORMULA(VSTACK({"ID","Firm","Town and state","Route","Sent at","Reply status","Next step and date","Guide page","Thread id"},IFERROR(FILTER({Sheet1!A2:A1000,Sheet1!C2:C1000,Sheet1!D2:D1000,Sheet1!Q2:Q1000,IF(ISNUMBER(Sheet1!V2:V1000),TEXT(Sheet1!V2:V1000,"ddd d mmm, h:mm am/pm"),Sheet1!V2:V1000),Sheet1!W2:W1000,Sheet1!AH2:AH1000,Sheet1!AD2:AD1000,Sheet1!AE2:AE1000},Sheet1!V2:V1000<>""),{"(nobody contacted yet)","","","","","","","",""}),IFERROR(FILTER({Sheet1!A2:A1000,Sheet1!C2:C1000,Sheet1!D2:D1000,Sheet1!Q2:Q1000,IF(Sheet1!V2:V1000="","not sent",""),Sheet1!W2:W1000,Sheet1!AH2:AH1000,Sheet1!AD2:AD1000,Sheet1!AE2:AE1000},Sheet1!V2:V1000="",REGEXMATCH(Sheet1!AH2:AH1000,"^(Email drafted|Approved)")),{"(no email drafts waiting)","","","","","","","",""})))
```

J1:

```text
={"Open the sent email";ARRAYFORMULA(IF(I2:I600="","",HYPERLINK("https://mail.google.com/mail/u/N/#all/"&I2:I600,"open email")))}
```

L1:M8, the summary:

| Label (column L) | Formula (column M) |
| --- | --- |
| First messages sent | `=COUNTA(Sheet1!V2:V1000)` |
| Replies noted | `=COUNTA(Sheet1!W2:W1000)` |
| Waiting for follow-up 1 | `=COUNTIF(Sheet1!AH2:AH1000,"Follow-up 1 due*")` |
| Waiting for follow-up 2 | `=COUNTIF(Sheet1!AH2:AH1000,"Follow-up 2 due*")` |
| Email drafts waiting for approval | `=COUNTIF(Sheet1!AH2:AH1000,"Email drafted*")` |
| Heating and air firms with an email, nothing drafted yet | `=SUMPRODUCT(ISNUMBER(SEARCH("@",Sheet1!O2:O1000))*(Sheet1!T2:T1000="")*(Sheet1!V2:V1000="")*(LEFT(Sheet1!A2:A1000,2)="H-"))` |
| Heating and air firms in the list | `=COUNTIF(Sheet1!A2:A1000,"H-*")` |

Read on 7 December 2026 at 18:00 UTC: 39 sent, 0 replies, 39 waiting for follow-up 1, 0 drafts waiting, 44 firms with an email and no draft, 201 firms. Read again at 20:25 UTC after the 48 drafts were written: 39 sent, 0 replies noted, 48 drafts waiting for approval, 8 heating and air firms with an email and no draft (the 8 held back earlier).

## The "Lead finder log" tab

Added 7 December 2026. One row per town the lead finder searched, so no town is searched twice and the yield of each can be compared. Columns A to I: run date, town searched, searches run, sites read, candidate IDs added, form-only firms, skipped as already listed, skipped as franchise or too large, notes. The first three rows are the hand test (Tampa, Ocala, Gilbert), whose counts were kept only for the three towns together.

## How to check the sheet after a change

1. The Pipeline tab's "First messages sent" equals the number of `sent` rows in the tracker (`mark_sent.py` prints the checker's result; on 7 December both said 39).
2. Every row with a "Sent at" has a thread id in AE, unless it went through a contact form.
3. Click one "open email" link: it must open the email that was sent to that firm (checked once, 7 December 2026, 18:00 UTC).

## Assumed by Claude

- 10 December 2026: the live sheet's formulas were not changed and still hold the name; only this description of them changed.
