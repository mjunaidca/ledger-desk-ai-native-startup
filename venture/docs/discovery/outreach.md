# Outreach messages and follow-ups

Version 3, drafted by Claude on 6 December 2026 (13:05 UTC); the whole file, with its later changes, confirmed by me in the chat on 7 December 2026 at 05:53 UTC ("I have confirmed outreach as well"). The history:

- **Version 1** (03:05 UTC) asked for 20 minutes and read like a sales email. My review (12:24 UTC): "too Claude pilled and generic. I get similar questions every week on email, it's just bad and blocked by me... Coming on call to a stranger is effort."
- **Version 2** (12:42 UTC) made the ask smaller and added the video test (my decisions, in the decision log).
- **Version 3** is Claude's own review of version 2; what it changed is listed at the end.
- **Version 4** (7 December 2026, step 12): my new outreach plan, checked against this file by Claude. My decisions are in the decision log (step 12, rows 4 to 6); the section "Version 4" below has the new rules and templates. Where this file still shows version 3 text, version 4 wins.

*10 December 2026 (Claude):* the drafts in this file were written before `consent.md` gained the sentence that a course reviewer and an AI assistant read the notes, and until 10:33 UTC that day they ended with the shorter line ("in notes that are part of a public course project"). *Changed at 10:33 UTC (Claude, as my developer):* every draft below that could still be sent now ends with the whole line from `consent.md`, and a draft that offers a call offers 15 minutes (four of them said 10; version 4's already said 15). The drafts changed are the owners' email, form, LinkedIn message and community post, the practices' email and LinkedIn message, the last line of the personal video, and version 4's first message. The phone line marked "Replaced" was left as it was. The two LinkedIn drafts are longer now; whether they still fit LinkedIn's limit for a first message was not checked, and that route is paused (version 4). None of these drafts is the message in use. That is version 6 in `venture/toolkit/outreach-pipeline/message.md`, which is step 12's: it does not carry the sentence, and as far as these files show no message sent so far carried it (`outreach-flow.md`, under the sequence table). That gap is carried to step 12 and not changed here.

Square brackets are filled in by hand for each firm, from that firm's own public page. The filled-in copies, the videos' links and the list of firms stay outside the repo.

## My decisions this file follows (decision log, step 11)

- **A smaller ask:** 3 short questions they can answer by reply, or 10 minutes at a time they pick. *(10 December 2026: the call I offer is now 15 minutes; "When a reply arrives" below, and `interview-guide.md`, section 7, "Time".)*
- **Written like a person:** short lines, one real detail about them first, no polished sales phrases.
- **Three groups, as a test:** 20 firms get a 60 to 90 second personal video, 20 get one recorded cash-tip video (the same for all), and the rest get the plain message.
- **At most 2 follow-ups.**
- **What counts toward step 7's 5:** a booked call, or a written reply that answers all 3 questions with a real past event. *(10 December 2026: these are the decision log's words of 6 December 2026, kept as history. The rule in force is under "When a reply arrives", "The rule in force for a written reply".)*
- **Practices hear upfront** that I am a founder in Pakistan with accounting training.

## Rules for every message

1. **I approve every message and make every call myself.** *(Changed 7 December 2026, step 12.)* Claude finds public sources and writes drafts into my private sheet; I edit each one and mark it approved or skip. When I say "send" in the chat, Claude sends the approved emails exactly as approved, after checking opt-outs, duplicates and the daily cap, and marks them in the tracker. Claude never fills in or submits a contact form, never calls and never posts in a community. Scheduled runs only prepare and draft; they never send.
2. **No pitch.** Ledger Desk is not described, priced or offered. *(Changed 7 December 2026, step 12:)* a free gift may name public tools (the one-page guide names Claude and its Small Business plugin), but it never mentions books, cash or month-end, and never names Ledger Desk.
3. **One real detail about their firm first,** re-read on their own site the day I send. If I can't find one, the firm waits.
4. **Truthful about who I am.** Owners hear who I am, and where I am whenever they ask.
5. **Easy to say no.** Every written message ends with "Reply 'no' and I won't write again". A no becomes `opted_out` in the tracker and the firm is never contacted again, on any channel.
6. **They know how their answer is kept** before they give it: one line in every message (see the templates), because a written reply never hears the consent script in `consent.md`. *(10 December 2026: the line is a notice, not consent. Before anything from a reply is written down I ask in writing: `consent.md`, "In writing", and "The written consent message" below. The drafts in this file carry the whole line since that day; as far as these files show, the messages already sent carried only its first half.)*
7. **Privacy** *(changed 7 December 2026, step 12):* a firm's name and its public business contacts may be in my private sheet, my Gmail and the sessions that draft messages, because they are published business details. A person's own name, a personal email or phone, and anything from the sheet except tracker IDs and statuses, never go in a repo file. A guide shared with a firm carries the firm's name only, never a person's, because anyone with the link can open it.

## Before each send (a checklist for me)

- The firm passed the screen in `target-profile.md` and isn't `opted_out`.
- The real detail and the phone number or email match the firm's own site today.
- The group is the one the rule below gives, not one I picked.
- **Mark first, then send.** The tracker row goes from `listed` to `sent` with today's date before I press send, and a firm marked `sent` never gets a first message again. If I marked after sending and forgot once, a real person would get the same message twice; marking first means the worst case is a firm I didn't reach, which I can see and fix (set it back to `listed`).
- The check passes before the tracker is committed.

## Who gets which group (set before sending, so I can't pick the friendliest-looking firms)

By ID number, within each profile:

| Group | `variant` | IDs | Per profile | Across 4 profiles |
| --- | --- | --- | --- | --- |
| Personal video | `video` | ending in 0, up to 050 (010, 020, 030, 040, 050) | 5 | 20 |
| Cash-tip video | `tip_video` | ending in 5, up to 045 (005, 015, 025, 035, 045) | 5 | 20 |
| Plain message | `plain` | all others | the rest | the rest |

If a chosen firm was dropped at the screen, the next ID up takes its place. For the HVAC group, messages in all three groups count toward the 200. In the HVAC list built on 6 December the ten IDs in the two video groups (005 to 050) fall in nine different cities, because IDs were dealt across the cities in turn.

**What 20 can and can't show:** with 20 firms, one reply more or less moves a group's rate by 5 points. A group "wins" only if its counted rate is at least double the plain message's, and then the next 20 repeat it before it becomes the default (decision log).

## The 3 questions

Drafted by Claude from the audit rows in `interview-guide.md`; they change if I reject those rows. Cut to one part each on 7 December 2026 (my card at 05:25 UTC, the option Claude recommended, after the Codex review): each written question is now only the opener of the matching question in the interview guide.

Owners:

1. Who did your books last month?
2. When did a finished job last pay you late? (If that hasn't happened this year, just say so.)
3. In the last 12 months, was there a week when cash was short?

Practices (screening questions, drafted by Claude; my own hand-written practice questions for the interview guide are still owed):

1. About how many of your clients are contractors (HVAC, plumbing, electrical)?
2. In the last 12 months, did anyone outside your firm work on a client's books for you?
3. Which client's close took longest last month?

**What I ask next, by reply, one at a time (the follow-ups of the interview guide):**

| After their answer to | I reply with |
| --- | --- |
| Owners' question 1 | "Roughly what did that cost you last month?" |
| Owners' question 2, if they describe a late payment | "What did you do about payroll and bills that week?" (10 December 2026: not sent to someone who says it hasn't happened, because there is no such week to ask about) |
| Owners' question 3, if yes | "When did you first find out?" Then: "Where did that information come from?" |
| Practices' question 2, if yes | "Where were they based?" |
| Practices' question 2, if they used outside help and stopped | "What happened just before you stopped?" (added 7 December 2026, step 12, as "What would have made you keep going?"; changed 10 December 2026 because that asked about something that didn't happen) |
| Practices' question 3 | "Why was that?" |

**What the cut changes (Claude's note; part of the file I confirmed at 05:53 UTC on 7 December):** a first reply now says less, so one reply can answer all 3 questions without any date, amount or job in it. The rule for what counts keeps its words (decision log, 6 December): all 3 answered, each with a real past event. So a reply counts as `answered_full` only once the thread, the first reply plus my follow-ups, holds a real past event for each question, or a plain "that hasn't happened". Until then it is `answered_partial`.

**A risk in question 1 for owners:** asking a stranger what they pay is personal. After the cut, the first message asks only who did the books, and the cost is asked in my reply, once they have answered something. O5 (owners already pay someone) still decides whether owners are buyers at all.

## Owners (HVAC, plumbing, electrical)

### Email or contact form (plain group)

> Subject: quick question from someone studying [trade] companies in [town]
>
> Hi [first name, or "there"],
>
> I saw [real detail]. I'm [my first name], and I'm studying how small [trade] companies handle cash when customers pay late. I'm not selling anything.
>
> Would you answer 3 quick questions by reply? One line each is plenty.
>
> 1. Who did your books last month?
> 2. When did a finished job last pay you late? (If that hasn't happened this year, just say so.)
> 3. In the last 12 months, was there a week when cash was short?
>
> If talking is easier, 15 minutes at a time that suits you works too. I keep answers without your name or your company's name, in notes that are part of a public course project; a course reviewer and an AI assistant read them.
>
> Thanks,
> [my first name]
> [postal address] · Reply "no" and I won't write again.

### Contact form on the firm's own site (the first channel, from 7 December 2026; my card at 04:37 UTC, the option Claude recommended; the text below is Claude's draft, confirmed by me with the rest of this file at 05:53 UTC)

Email needs a postal address in its footer and calls need a US number, and I have chosen neither yet. A firm's own contact form needs neither, so the first messages go there. Tracker `channel`: `web_form`.

> This isn't a service request, so please pass it to the owner.
>
> I saw [real detail]. I'm [my first name], and I'm studying how small [trade] companies handle cash when customers pay late. I'm not selling anything.
>
> Would you answer 3 quick questions by reply? One line each is plenty.
>
> 1. Who did your books last month?
> 2. When did a finished job last pay you late? (If that hasn't happened this year, just say so.)
> 3. In the last 12 months, was there a week when cash was short?
>
> If talking is easier, 15 minutes at a time that suits you works too. I keep answers without your name or your company's name, in notes that are part of a public course project; a course reviewer and an AI assistant read them. Reply "no" and I won't write again.
>
> [my first name]

Rules for forms (drafted by Claude):

- **I fill in and submit every form myself.** Claude finds the contact page; it never fills in, submits or passes a "not a robot" check.
- **My own name and my own email** go in the form's fields, typed by me. A phone number only if the form demands one and I'm willing to give mine. No marketing box is ticked.
- Where the form asks for a kind of request, I pick "other" or "general question", never a service or a quote.
- **A firm waits for email** if its form only books a service visit, has no box for a message, demands a service address, or cuts the message short.
- **The firms in the two video groups wait** until their video exists and I've chosen where videos are hosted. Until then each day's 40 are the next 40 plain-group firms in ID order.
- The `mark first, then send` rule above applies to forms too.

**What a form can't tell me (Claude's view):** a form goes to whoever answers service requests, often a dispatcher, so an owner may never see it; a low reply rate from forms says less about owners than the same rate from email or calls would. The tracker's `channel` column keeps the two apart.

### Phone call to the business line (only once I have a US number to call from)

> *(Replaced 7 December 2026 by my new call opening in `interview-guide.md`, section 3.)* Hi, I'm [my first name]. I'm not selling anything. I'm studying how [trade] companies around [town] deal with customers who pay late. Is the owner around for 10 minutes, now or later this week? ... When's a good time to call back?

Once the owner is on the line, I use my own opening, which is in `interview-guide.md` (section 3, "My call opening", my words). If someone other than the owner answers: ask when the owner is free; don't leave the whole message. If the owner agrees to a time: status `booked`. If the owner talks there and then: say the consent script first.

### LinkedIn (owners with a visible profile only; sent by hand)

> Hi [first name], I saw [real detail]. I'm studying how [trade] owners in [state] handle late-paying jobs. Could I ask you 3 quick questions? Not selling anything. I keep answers without names, in notes that are part of a public course project; a course reviewer and an AI assistant read them.

### Owner communities online (only where the group's rules allow a research post)

> Owners with a crew of 5 to 20: when did a finished job last pay you late? (If it hasn't happened this year, say so.) I'm studying this, not selling anything, and I keep answers without names, in notes that are part of a public course project; a course reviewer and an AI assistant read them.

## Practices

### Email or contact form (plain group)

> Subject: 3 quick questions about contractor clients
>
> Hi [first name, or "there"],
>
> I saw [real detail]. I'm [my first name], a founder in Pakistan with accounting training, studying how small US practices run monthly closes for contractor clients. I'm not selling anything.
>
> Would you answer 3 quick questions by reply?
>
> 1. About how many of your clients are contractors (HVAC, plumbing, electrical)?
> 2. In the last 12 months, did anyone outside your firm work on a client's books for you?
> 3. Which client's close took longest last month?
>
> Or 15 minutes before your busy season, at a time that suits you. I keep answers without your name or your firm's name, in notes that are part of a public course project; a course reviewer and an AI assistant read them.
>
> Thanks,
> [my first name]
> [postal address] · Reply "no" and I won't write again.

### LinkedIn (sent by hand)

> Hi [first name], I'm a founder in Pakistan with accounting training, studying how small US practices handle monthly closes for contractors. I saw [real detail]. Could I ask you 3 quick questions? Not selling anything. I keep answers without names, in notes that are part of a public course project; a course reviewer and an AI assistant read them.

### Accountant communities online, and phone

The same 3 questions, posted or said as a request for advice, under each group's rules. Phone before January only, and only with a US number.

## The personal video (`video` group, 20 firms)

Recorded by me, my face and voice, one take per firm, 60 to 90 seconds. Sent as an unlisted link in the plain email, with one line above it: "I recorded 60 seconds for you instead of a long email." The link is never put in the repo, and the video is deleted if the firm says no.

| Time | What I say or show |
| --- | --- |
| 0 to 15 s | Their own website or listing on screen. "Hi [first name], I'm looking at [real detail]." |
| 15 to 35 s | Who I am and why: "I'm [my first name]. I'm studying how [trade] companies handle cash when customers pay late. I'm not selling anything." (Practices: "a founder in Pakistan with accounting training".) |
| 35 to 70 s | The 3 questions, one by one. |
| 70 to 90 s | "Reply with a line for each, or pick 15 minutes that suits you. I keep answers without your name, in notes that are part of a public course project; a course reviewer and an AI assistant read them." |

## The cash-tip video (`tip_video` group, 20 firms, one recording for all)

Recorded once by me, 90 to 120 seconds, linked in the plain email with one line above it: "I recorded a 2-minute tip on getting paid sooner. Free, no catch." Then the 3 questions as usual.

Outline (Claude's draft from general knowledge, not evidence; **I check every claim against my own training and a source before recording, and cut anything I can't stand behind**):

| Time | What I say |
| --- | --- |
| 0 to 15 s | "I'm [my first name]. I've trained in accounting and I'm studying how [trade] companies handle late payers. Here's one thing that helps." |
| 15 to 90 s | One tip, not three. Candidates: take a deposit before ordering equipment; bill in stages on bigger jobs; send the invoice the day the job ends, not at month-end. |
| 90 to 120 s | "If you've got a minute, I'd love your answers to 3 quick questions in the email. Not selling anything." |

No figures unless the email links the source. No promise of results.

**A limit of this group:** the tip is about collecting sooner, which is `problem.md`'s own case against Ledger Desk ("books don't collect money"). An owner who hears it may answer question 2 with the tip in mind. Their answers are tagged `tip_video` so step 12 can read them separately.

## Follow-ups (at most 2)

The usual cadence, for plumbing, electrical and practices:

| When | What |
| --- | --- |
| Day 0 | First message, call or video |
| 4 working days later | Follow-up 1, same channel: "Just bumping this. Even one line on question 2 would help. If not, no problem." *(Out of date since the one-question message of 7 December 2026. The follow-up in use is under "Follow-ups" in `venture/toolkit/outreach-pipeline/message.md`.)* |
| 9 working days after day 0 | Follow-up 2, on a second channel if the firm has one. Then stop. |
| Any no, or a request to stop | `opted_out`. Never contacted again |

**The HVAC group needs a shorter cadence, or it can't finish by 19 December** (Claude's arithmetic; 19 December 2026 is a Saturday). With the usual cadence, a message sent on 11 December gets its second follow-up on 24 December. The shorter one:

| | Dates |
| --- | --- |
| First messages, 40 a day | Monday 7 to Friday 11 December |
| Follow-up 1, 2 working days after the first message | Wednesday 9 to Tuesday 15 December |
| Follow-up 2, 5 working days after the first message | Monday 14 to Friday 18 December |
| Last day a booking or a full written answer counts | Saturday 19 December |

A firm whose second follow-up goes out on 18 December has one day to answer. If the first messages start later than 7 December, the honest choices are fewer follow-ups for the late ones, or a "not finished" result on 19 December; moving the date is my decision, logged with its reason, never a quiet change.

## When a reply arrives

| Reply | Tracker status | What I do |
| --- | --- | --- |
| "No", "stop", "not interested" | `opted_out` (or `replied_no`) | Nothing more, ever |
| Yes to a call, time set | `booked`, with the date | Send the time back in their time zone; say the consent script at the start |
| All 3 questions answered, and the thread holds a real past event for each (a date, an amount or a job), or a plain "that hasn't happened" | `answered_full` | Thank them; offer 15 minutes (10 until 10 December 2026) |
| All 3 answered in one line each, with no event yet | `answered_partial` | Thank them; ask the follow-ups in the table under "The 3 questions", one per reply |
| Some answers, or answers with no event ("we manage") | `answered_partial` | Thank them; ask for the last time it happened |
| Yes, but no time yet | `replied_yes` | Offer two times in their time zone |

The reply itself stays in my mailbox. An anonymized note of it goes in the repo, in step 12, only after the person has said yes in writing to the written consent message below (since 10 December 2026, 10:33 UTC; `consent.md`, "In writing"). Until then this line read "Only an anonymized note goes in the repo, in step 12", with no step for asking.

**Since 10 December 2026: which rule judges a reply, and the call I offer (09:44 UTC; Claude's picks as my developer, which I went through in chat on 10 December 2026 of steps 9, 10, 11 and 13, and mine to change).** The table above was written for the three-question message. Until today no file said how a reply to a later message is handled, or how long a call I offer.

- **A reply is judged by the rule written for the message it answers, never by another message's rule.** A message that asks three questions, form B of the current test included, is judged by the three-question rule, and a message that asks one question by the one-question rule. Both are set out under "The rule in force for a written reply" below, in the same words as `target-profile.md`. *(10:33 UTC the same day, Claude: this bullet used to give both rules in its own words. They moved below so that the two files can't drift apart.)*
- **From a reply to a call, one question about their business at a time.** What my next reply asks depends on what theirs said. If a reply to a one-question message describes a late payment, I ask the payroll follow-up ("What did you do about payroll and bills that week?") and nothing else. If it says plainly that it hasn't happened in the last 12 months, there is no such week to ask about: the reply already counts (case (b) below), so I thank them and go to the offer of a call. If it is neither (for example "we manage"), I ask for the last time it happened. My first reply to anyone who answers in writing also opens with the written consent message below. Once a reply counts as `answered_full`, I thank them and offer a call of 15 minutes at a time that suits them, given in their time zone (the table above said "offer 10 minutes" until today; `interview-guide.md`, section 7, "Time", has the timing behind the change). On the call the consent script comes first, then the list in section 7 of the guide, with the questions that feed a scored test first. When the 15 minutes are up I say so, and ask whether they have a few more. The same day I write my anonymized notes, the interview file and the tracker row. *Corrected at 10:33 UTC the same day (Claude):* this bullet used to open "From a reply to a call, one ask at a time" and say "After an answer to a one-question message, my next reply asks only the payroll follow-up". That would have sent the payroll question to someone who had just said it never happened (Codex's fourth review of step 11).
- **Not changed here.** The messages in use and their follow-ups are step 12's (`venture/toolkit/outreach-pipeline/`), and so is `outreach-flow.md`, whose rows 4 and 5 still describe these two points as open.

**The rule in force for a written reply (10 December 2026, 10:33 UTC; the same words are in `target-profile.md`, under "Who first"):**

- *A reply to a message that asks three questions* (the version 3 drafts in `outreach.md`, and form B of the current test) counts when all three questions are answered and, for each one, the thread holds a real past event (a date, an amount or a job) or a plain statement that it hasn't happened. The thread is their first reply plus their answers to my follow-ups.
- *A reply to a message that asks one question* (version 4 onward) counts when it either (a) names a real late-payment event (a date, an amount or a job) and the thread also answers my payroll follow-up, or (b) says plainly that it hasn't happened in the last 12 months. The payroll follow-up is sent only in case (a): in case (b) there is no such week to ask about.
- *A booked call counts,* whichever message it answers.
- *A reply that counts* is `answered_full` in the tracker. Anything less is `answered_partial` or `replied_yes`: kept for step 12, not counted.
- *A plain "it hasn't happened"* counts toward reach and is evidence against the problem, never for it. That is my decision of 7 December 2026 for the one-question message; reading a three-question reply the same way is Claude's pick as my developer, which I went through in chat on 10 December 2026, and mine to change.

*What this settles (Claude's pick as my developer, which I went through in chat on 10 December 2026 of steps 9, 10, 11 and 13; mine to change):* until now `target-profile.md` gave the three-question rule in the decision log's words of 6 December 2026, "answering all 3 questions with a real past event", while this file had also accepted a plain "that hasn't happened" since the questions were cut to one part each on 7 December (the note under "The 3 questions"). The two files now say the second. The option not taken was to require an event for all three. That would refuse an answer the questions themselves invite (owners' question 2 says "If that hasn't happened this year, just say so", and question 3 can be answered with a no), and it would count only the people who have the problem. The 6 December words stay in the decision log, and in "My decisions this file follows" above, as history.

### The written consent message (drafted by Claude on 10 December 2026 at 10:33 UTC, as my developer; a draft that has been sent to nobody, and mine to rewrite in my own words before it is used)

Why it exists: `consent.md`, "In writing". It opens my first reply to anyone who answers in writing, before anything they wrote is written down. It is the call script put in writing, with the recording question left out because nothing is recorded. A reply that says no or stop gets no message at all.

> Thanks, that helps.
>
> Before I write anything down, here is how I work. I'm [my first name], an independent founder with accounting training, based in Pakistan. I'm learning how [owners like you / practices like yours] handle books, cash and month-end today. I'm not selling anything.
>
> If you say yes, I keep a short note of what you told me, with no names: you and your company are a code, and I keep only your role, trade, state and a size band. Those no-name notes go into a project folder that is public, and a course reviewer and an AI assistant read them. Your emails stay in my own mailbox.
>
> You're in control: you can stop answering at any time. If you later want it deleted, reply to this email. I'll delete what I hold of your answers, take the no-name note out of the project, and tell you when it's done. An older copy of that no-name note can stay in the project's history, which is one reason it never has your name in it.
>
> Is it OK if I keep that note? A "yes" or a "no" is all I need. If it's a no, nothing you wrote goes into the project.
>
> [Only when there is a follow-up to ask] One more question, if you're happy to go on: [the one follow-up].

What I do with the answer is in `consent.md`, "In writing": `consent_notes` on that firm's tracker row becomes `yes` or `no`, and without a yes no note is written.

**Three choices in this draft are Claude's, and mine to change.**

1. *The consent question and my one follow-up go in the same reply, consent first.* The other way is to ask for consent alone and wait for a yes before any follow-up. That is cleaner, but it turns one reply into two, and an answer to the follow-up without a yes is still not written down.
2. *Owners read "based in Pakistan" here,* although my first message to an owner does not say it (rule 4: owners hear where I am whenever they ask). The call script says it to everyone at this point, so the written one does too.
3. *Silence is a no.* If they answer the follow-up and not the consent question, I ask once more at most, inside a reply I would have sent anyway.

## Version 4 (7 December 2026, step 12)

Drafted by Claude from my plan and my answers in the chat on 7 December 2026 (07:56 to 08:10 UTC).

**Who I am, in writing:** "an independent founder with accounting training". On a call, the consent script also says I'm based in Pakistan. The Ledger Desk name isn't used until step 14. *(Settled: my call opening, version 2 of 7 December 2026 in `interview-guide.md`, says the same. Version 1, "a software builder and teacher", is kept there as the record.)*

**Groups, by ID** (set before sending, so I can't pick):

| IDs | Group | `variant` |
| --- | --- | --- |
| ending in 0, up to 050 | personal video (waits for the video) | `video` |
| ending in 5, up to 045 | cash-tip video (waits for the video) | `tip_video` |
| all other odd IDs | one question plus the one-page guide | `guide` |
| all other even IDs | one question only | `plain` |

The video groups keep version 3's size: 5 per profile (the table under "Who gets which group").  

The even group never sees an AI tool first, so the two can be compared: replies per 100 first touches, and what people said.

**The first message, one question, one part.** The payroll part is my follow-up, asked only after they answer.

> This isn't a service request, so please pass it to the owner. *(forms only)*
>
> I saw [real detail]. I'm [my first name], an independent founder with accounting training, and I'm studying how small heating and air companies handle customers who pay late. I'm not selling anything.
>
> [guide group only] As a thank-you either way, here's a one-page guide I wrote for [company name]: how to set up Claude to win more jobs in about 20 minutes. [link]
>
> One question, if you have a minute: when did a finished job last pay you late? (If that hasn't happened this year, just say so.)
>
> Or, if talking is easier, 15 minutes at a time that suits you. I keep answers without your name or your company's name, in notes that are part of a public course project; a course reviewer and an AI assistant read them. Reply "no" and I won't write again.
>
> [my first name]

Email adds a subject with no "AI" in it, and a postal address in the footer before any email is sent (the FTC's CAN-SPAM guide asks for one on email that promotes a product, with "no exception for business-to-business email"; a message built around a guide to a product may count).

**Follow-up after an answer:** "What did you do about payroll and bills that week?" *(10 December 2026: sent only when the answer describes a late payment. An answer that says it hasn't happened already counts, as case (b) below, and gets no payroll question.)*

**After a call:** a one-page thank-you note of AI shortcuts for the chores the owner described. Claude drafts it from my anonymized notes; I personalise and send it. One line says these are ideas, and their own accountant decides anything about the books.

**What counts in writing now** (my decision, 7 December 2026, 08:17 UTC; decision log step 12 row 7): `answered_full` is either (a) a reply that names a real late-payment event (a date, an amount or a job) and answers the payroll follow-up, or (b) a reply that says plainly it hasn't happened in the last 12 months. A booked call still counts. Case (b) counts toward reach only and is recorded as evidence against the problem. "Who did your books" leaves the written rule and moves to the call or a later follow-up. Replies to the old three-question message are judged by the old rule. *(10 December 2026: this rule, with the three-question rule beside it, is set out in one place under "When a reply arrives", "The rule in force for a written reply", and in the same words in `target-profile.md`.)*

**Paid recruiting:** suspended (my decision, 7 December 2026). If it is ever used, each interview file says "paid: yes".

**Email, from which mailbox** (my decision, 7 December 2026, 08:32 UTC; decision log step 12 row 9): my own Gmail. Claude sends only the rows I approved, when I say "send". No email goes out before the footer has a postal address. *(Claude's addition: the first email of any batch goes to me, so I see the sender name and the footer before an owner does.)*

**How every draft reads** (my instruction, 7 December 2026, 08:32 UTC): simple English, short, written as me. No technical words.

**Paused** (my decision, 7 December 2026, 08:32 UTC; row 11): the communities and LinkedIn route, stop rules per route and the Friday review from my outside plan.

**Touches:** the tracker's `touches` column counts the first message or call plus every follow-up to a firm, so reach is read per 100 touches by route.

## Lessons we work by (7 December 2026)

Taken from how Anthropic's own sales development team describes its work (my plan doc, section 6), at my request at 09:24 UTC. Written down by Claude; the status column is what the repo shows today.

| Lesson | How we use it | Status today |
| --- | --- | --- |
| Build the knowledge base before the workflows | This file, `consent.md` and `interview-guide.md` are what every draft is written from | In place |
| Give Claude examples of messages that worked | A message that gets a counted reply is copied here by tracker ID, without the firm's name | None yet: nothing is sent |
| Keep a human on every send | Rule 1: Claude sends only rows I approved, when I say "send"; I submit every form and make every call | In place |
| Record the reason for each correction where the work is done | When I change a draft, the reason goes in the table below, and Claude reads it before drafting again | Starts with my first edit |
| Share skills in a team plugin | Not needed for one founder; plugins are taught in step 39 | Parked |

**Corrections** (tracker ID, what I changed, why):

| Date | ID | What I changed | Why |
| --- | --- | --- | --- |

## What counts toward step 7's 5 (decision log, 6 December 2026, 12:55 UTC)

- `booked` (said yes and a time was set), `held` and `no_show` rows, and `answered_full` rows, in the HVAC group only.
- `answered_partial` and `replied_yes` are evidence for step 12 but don't count.
- Rates per profile, channel and group: replies / first messages, and counted / first messages. Never raw counts across groups of different sizes.

## Open, mine to decide

1. **The postal address** in the email footer. It should be one I'm willing to show strangers; a home address is a privacy cost. The FTC guide asks for a valid postal address on commercial email. `step-11-plan-customer-discovery/link-check.md`, row 1, records three things from it: "The law makes no exception for business-to-business email", "must include your valid physical postal address" and "Tell recipients how to opt out". Whether a message that only asks research questions is commercial email under that law is not in the link check, and I have not checked it; the footer was written to follow the rule anyway. *(Corrected on 10 December 2026 at 10:33 UTC, Claude, as my developer: this used to say "a research request isn't advertising", which is a legal conclusion that no page I have read supports. Row 8 of the link check is about survey calls under the do-not-call rules, not about email, and it leaves the same question open for calls. Since 7 December 2026 emails have gone out without a postal address, on my card of 14:11 UTC (item 4 under "What changed on 7 December 2026 after version 4"); that choice rests on the same unchecked question.)* Until I choose an address, emails can't go out with this footer.
2. **A US number to call from** (a monthly cost).
3. **How many first messages** for plumbing, electrical and practices.
4. **Where the videos are hosted** (an unlisted link I can delete).

## What Claude changed in version 3

1. **Two of its own questions assumed the answer.** "How did you cover payroll that week?" assumes there was a gap; "When did you first see that cash would be short?" assumes it was short. Both now let the owner say it didn't happen. The practice question "What made last month's slowest close slow?" became "Which client's close took longest, and why?"
2. **Written replies had no consent.** Each template now says how answers are kept. *(10 December 2026: a line that says how answers are kept is a notice, not consent. The written consent step was added that day: `consent.md`, "In writing".)*
3. **The follow-up dates didn't fit the deadline.** The HVAC group gets a shorter cadence, with the dates worked out.
4. **"The first 5 firms" would have been the best-known firms,** because the list is in Google Maps' order. Groups are now set by ID number.
5. **A table for what to do with each kind of reply,** so the statuses in the tracker are used the same way every time.
6. **The cash-tip video's bias is named:** it argues the case against our own problem statement.
7. **Open decisions listed** (address, US number, volumes, video hosting).

## What changed after the rehearsal (Claude, 7 December 2026, 04:36 UTC; my card at 04:34 UTC)

1. **Owners' question 3** asked "when did you first see it coming", which assumes the owner saw it coming. It now says "when did you first find out", the same words as the interview guide.
2. **The phone script** points to my own call opening for the moment the owner is on the line.
3. **A contact-form version of the plain message was added** (my card at 04:37 UTC): no postal address, and a first line saying it isn't a service request.
4. **The written questions held two parts each.** Claude first wrote here that a written message can't ask a follow-up; that was wrong, because a reply opens a thread (found by the Codex review). On 7 December (my card, 05:25 UTC) each was cut to one part.

## What changed after the Codex review (Claude, 7 December 2026, 05:22 UTC)

1. **Every message now says where answers go:** "in notes that are part of a public course project". Before, the line said only that names are left out, and the LinkedIn and community messages had no line at all. *(10 December 2026: "every message" meant every draft in this file on 7 December. The sentence about the course reviewer and the AI assistant was added to these drafts on 10 December; as far as these files show, the messages sent in between did not carry it.)*
2. **The community post** now lets an owner say it hasn't happened.
3. **How the groups in this file differ from the decision log's words.** The log's row says 20 firms get a personal video "for the first 200 messages". This file spreads the 20 as 5 per profile, so within the 200 HVAC messages 5 firms get a personal video and 5 the cash-tip video. The log says a group "wins" at double the plain rate after 20 messages each; this file adds that the next 20 must repeat it. Both differences are Claude's reading and stay open until I say which I meant.

## What changed on 7 December 2026 after version 4 (written by Claude at 17:08 UTC from my decisions that day; each is a row in the decision log's step 12 table)

1. **Who sends.** Claude may submit contact forms in my Chrome (my words, 11:57 UTC) and sends approved emails when I say "send". Calls stay mine. This departs from the academy's rule that the AI co-founder never contacts a real person; my paragraph on that deviation goes in the step's `NOTES.md` and is not written yet.
2. **One message for everyone.** Message version 6: a first line with one detail from the firm's own site, a free one-page estimate guide made for that firm, one question about the last late payment, and a way to say no. Every message carries the guide link, so the plain and guide groups above are no longer compared.
3. **The guide is one page per firm,** shared by link. It sells nothing. The day a message or the guide pitches Ledger Desk, that message needs my postal address and an unsubscribe line.
4. **Email goes without a postal address** (my card, 14:11 UTC), on Claude's reading of the FTC's guide for business email, which is not legal advice: these messages ask a question and sell nothing.
5. **Emails leave from Gmail in my Chrome** (my card, 16:21 UTC), because the Gmail connector rewrites every link. 18 went out on 7 December; one of them, H-004, carries the long link.
6. **Contact forms mostly don't work for this.** Of 23 forms Claude read, 22 need a phone number or a robot check. One form message went out (H-026).
7. **Replies.** I read them; Claude doesn't. The evening task tells me which tracker IDs have a reply or a bounce, by matching Gmail thread ids only (`scheduled-tasks.md`, section 2).
8. **Out of date above and still mine to settle:** the follow-up text ("Even one line on question 2 would help") no longer fits a message with one question; the `video` and `tip_video` groups still wait for recordings; firms that publish no email have no working route until I have a phone number or send their forms myself. *Pointer (10 December 2026):* the follow-up text was settled in step 12: see "Follow-ups" in `venture/toolkit/outreach-pipeline/message.md` (follow-up 1 was redrafted on 8 December 2026). The video groups and the firms with no email are still open.
9. **By 18:00 UTC, 39 first messages were out** (38 emails and 1 form). The last 20 went on my card answer "Send all 20 now" (17:34 UTC). One bounced and was sent again to the firm's other published address. How each part is done, my sheet's layout, the scripts and Claude's lessons are in `venture/toolkit/outreach-pipeline/` (written by Claude, added here at 18:13 UTC).

## What changed on 10 December 2026 after Codex's fourth review of step 11 (Claude, 10:33 UTC, as my developer)

1. **One rule for a written reply, in the same words here and in `target-profile.md`** ("When a reply arrives", "The rule in force for a written reply"). The profile still asked for an event on all three questions; both files now also accept a plain "it hasn't happened".
2. **The payroll follow-up goes only to someone who described a late payment.** The bullet written at 09:44 UTC would have sent it to someone who had just said it never happened.
3. **A written reply needs a written yes before anything in it is written down** (`consent.md`, "In writing"; the draft message is under "When a reply arrives"). Before, a note could go in the repo with the consent columns empty.
4. **Every draft that could still be sent carries the whole line about how answers are kept,** with the course reviewer and the AI assistant. The message in use is step 12's and still lacks it.
5. **The drafts that offer a call offer 15 minutes,** and so does the reply table.
6. **"A research request isn't advertising" is withdrawn** ("Open, mine to decide", item 1). No page I have read says so, and the question is open.
