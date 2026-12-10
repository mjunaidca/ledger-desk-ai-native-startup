# The first message (version 6) and the guide page

Drafted by Claude on 7 December 2026 (18:09 UTC). The wording below is the version the founder approved for sending on 7 December; the history of versions 1 to 5 is in `venture/docs/discovery/outreach.md` and the decision log.

`<my first name>` stands for the founder's first name. Every email that was sent carried the name in that place, and so does the closing line of each guide page ("From ..., who wrote to you"), which takes the name when a page is built (`scripts/fill_sender.py`). The name was replaced by this slot on 10 December 2026 at the founder's choice (decision log, 2026-12-10). No other word of any message was changed.

## What the message is for

It is research, not sales. It gives the owner something free that is useful on its own (a one-page guide), then asks one favor: one question about the last time a customer paid late. It never names our product and offers nothing to buy.

## Subject

```text
A one-page estimate guide for <short firm name>
```

The short name is the name the firm uses for itself in running text, without "LLC" or "Inc".

## Body, sent by email

Five short paragraphs with a blank line between them:

```text
Hi, I'm <my first name>. I saw that <one real detail from the firm's own site>.

I made a free one-page guide for your company: say the job out loud and Claude, a free AI assistant, types up the estimate with your prices. Here it is: <the firm's guide link>

One favor for my research, only if you want to, from the owner or whoever chases the invoices: when did a customer last pay late for a finished job, and how long did it take to get the money?

I'm an independent founder and I'm not selling anything. I keep answers without your name or company name, in notes for a public course project. Reply "no" and I won't write again.

<my first name>
```

Through a contact form the sign-off is left out, because the form has its own name field.

## Rules for the per-firm sentence

- It starts "I saw that" and states one fact the firm's own site states: how long it has traded, who owns it, the area it serves, a warranty.
- Read it on the site again just before the draft is written. On 7 December, 3 of 20 details were wrong as first worded.
- Never a person's name, never a guess about size or money, never praise.
- A detail about how the firm gets paid (financing, the cards it takes, when payment is due) is the best kind, because it is what the question is about. Few sites show one.

## The question

One question, about the last time it happened, never "what would you do". An owner who answers with an event and a length of time has given a full answer; the follow-up about how wages were covered that week comes in the reply or on a call (`venture/docs/discovery/interview-guide.md`).

## The guide page

`guide-page/template.html` is the page: "Say the job. Get the estimate typed up." It shows an owner how to speak a job into the free Claude app and get a typed estimate, then how to teach it the firm's prices once. `scripts/build_pages.py` makes one copy per firm with the firm's name in three places. Each copy is published as its own Claude page and shared as "Anyone with the link" (`runbook.md`).

Rules for the page:

- No mention of Ledger Desk, no email address, no mail link. The builder stops if it finds one.
- The page is public by link and shows the firm's name, so the list of links is private (never in Git).
- Not proven: that an owner on a free Claude account gets the same result the page promises, and how often a visitor meets claude.ai's "security verification" screen before the page. One signed-out visit worked on 7 December; a check of many pages from Claude's cloud machine was stopped by that screen.

## The promise that goes with this message

These emails go out from the founder's own Gmail with no postal address and no unsubscribe link, on the reading that they are research and not advertising (Claude's reading, not legal advice; decision log, 7 December 2026). **The day an email or the guide page pitches Ledger Desk, that email needs the founder's postal address and an unsubscribe line.** Keep the page and the message free of any pitch, or change the footer first.

## Templates under test

From 7 December 2026 (19:07 UTC, the founder's ask) the first message is tested in three forms. A is the version above. B (three numbered questions first, guide last) and C (one question, no link, guide only after an answer) are Claude's drafts in `experiments.md`, with the rules for reading the test. The founder approved the wording of B and C on 7 December 2026 at 20:19 UTC (a card tap). Neither is sent until he says "send" for a batch. The sheet builds each firm's full message from its letter (`sheet.md`, column AB). For plumbing and electrical firms the words "heating and air" change to the firm's trade, and the guide page needs a version with a job from that trade before B can go to them.

## Follow-ups

Claude drafts them, the founder reads each draft and changes or approves the wording, and Claude sends approved rows only on his "send". The founder asked for this on 7 December 2026 at 18:16 UTC ("you will do followups right just discuss wit me?"), and Claude said yes. Before that hour this section said the founder writes them himself.

Rules: a follow-up does not repeat the question; it goes as a reply in the same Gmail thread, from the same address; a firm that replied, said no or bounced gets none. Follow-up 1 is due 2 working days after the first message and follow-up 2 after 5. The first 39 fall due on Wednesday 9 December 2026.

Follow-up 1, drafted by Claude on 7 December 2026 (18:23 UTC). The founder approved the wording at 18:38 UTC and asked for the guide link to be added back ("looks good the draft you can reaadd link aswell so they see it"); the version below has it. Approving the words is not approving a send: each batch still needs his "send" on the day.

```text
Hi, <my first name> again. Did the estimate guide I sent on Monday open for you? Here it is again: <the firm's guide link>

If the link gives you trouble, tell me and I'll send it another way. And if you have a minute for my question about late payers, one line back is plenty. Reply "no" and I won't write again.

<my first name>
```

"Monday" is the day the first message went; change the word for a batch sent on another day. Because it carries a link, it goes from Gmail in the founder's Chrome like the first message (`runbook.md`, part 4), as a reply in the same thread.

Follow-up 2 is not drafted yet. The follow-ups for templates B and C are not drafted either: the approved wording above asks about a guide, which template C has not sent.

### Follow-up 1, a new draft with a one-letter answer (8 December 2026)

Drafted by Claude on 8 December 2026 at 12:22 UTC, with the cold-email skills. **Not approved.** Until the founder approves it, the wording above is the approved follow-up 1 for template A, and B and C have none.

Why a new draft: on 8 December the founder asked for the emails to be written from the reader's side, with an easy reply, and to use what a qualified accountant told him that day (invoices that are never paid are one of the hard parts of the books). The first message asks for two facts in the owner's own words. This follow-up asks for the same thing as one letter, and option D lets an owner say the money never came. Option E is the answer the test rules already count: late payment has not happened in the last 12 months. The time bands are Claude's and are his to change.

For templates A and B, which sent the guide link (89 words):

```text
Hi, <my first name> again. Did the estimate guide I sent on Monday open for you? Here it is again: <the firm's guide link>

I've made my question easier. The last finished job that paid you late: how late did the money come?

A. Up to 2 weeks late
B. 2 to 8 weeks late
C. More than 8 weeks late
D. Still waiting, or gave up on it
E. Nobody paid late in the last 12 months

One letter back is plenty. Reply "no" and I won't write again.

<my first name>
```

For template C, which sent no link (81 words):

```text
Hi, <my first name> again. I've made Monday's question easier.

The last finished job that paid you late: how late did the money come?

A. Up to 2 weeks late
B. 2 to 8 weeks late
C. More than 8 weeks late
D. Still waiting, or gave up on it
E. Nobody paid late in the last 12 months

One letter back is plenty, and it gets you the free one-page estimate guide I mentioned. Reply "no" and I won't write again.

<my first name>
```

It still follows the rules above: same thread, same address, none to a firm that replied, said no or bounced. "Monday" is the day the first message went, in the owner's time zone. A reply of one letter counts as an answer under rule 3 of the template test (`experiments.md`), which was fixed before any reply was read: it answers one question. It does not tell us how the owner covered wages that week; that is asked by reply or on a call.

Follow-up 2 for owners is still not drafted.

## Assumed by Claude

- 10 December 2026: "the email wording" in the founder's choice covers every message in this file, the follow-ups included.
